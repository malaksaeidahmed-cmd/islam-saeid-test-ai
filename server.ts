import 'dotenv/config';
import http from 'http';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  PITCH_MODEL,
  buildInteractionInput,
  buildSystemInstruction,
  sanitizeHistory,
} from './src/utils/pitchPrompt';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Shared server-side Gemini client (never exposed to browser)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

// Lightweight per-IP rate limiter (30 requests / 60s)
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 30;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (bucket.count >= RATE_MAX_REQUESTS) {
    return false;
  }
  bucket.count += 1;
  return true;
}

function mapGeminiError(err: unknown, lang: 'ar' | 'en'): { status: number; message: string } {
  const errObj = err as { status?: number; code?: number; message?: string };
  const rawMsg = typeof errObj?.message === 'string' ? errObj.message : '';
  const status = Number(errObj?.status || errObj?.code) || 500;

  if (
    status === 403 ||
    status === 401 ||
    rawMsg.includes('API_KEY_INVALID') ||
    rawMsg.includes('PERMISSION_DENIED')
  ) {
    return {
      status: 503,
      message:
        lang === 'ar'
          ? 'مفتاح خدمة الذكاء الاصطناعي غير مضبوط أو غير صالح حالياً في الإعدادات. يمكنك التواصل مباشرة عبر واتساب.'
          : 'AI service key is currently unavailable or invalid. Please check Settings > Secrets or message directly on WhatsApp.',
    };
  }

  if (status === 429 || rawMsg.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        lang === 'ar'
          ? 'تم الوصول للحد المؤقت لطلبات المساعد. جرّب مرة أخرى بعد لحظات أو تواصل مباشرة عبر واتساب.'
          : 'Temporary request limit reached. Please retry in a moment or continue directly on WhatsApp.',
    };
  }

  return {
    status: 502,
    message:
      lang === 'ar'
        ? 'تعذر الاتصال بالمساعد الذكي حالياً. جرّب مرة أخرى أو تواصل مع إسلام مباشرة على واتساب.'
        : 'Could not reach the AI assistant right now. Please try again or reach Islam directly on WhatsApp.',
  };
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '24kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(
        process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
      ),
      model: PITCH_MODEL,
    });
  });

  app.post('/api/pitch', async (req: Request, res: Response) => {
    const lang: 'ar' | 'en' = req.body?.lang === 'en' ? 'en' : 'ar';
    const wantsStream =
      req.body?.stream === true ||
      (req.headers.accept ?? '').includes('text/event-stream');

    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error:
          lang === 'ar'
            ? 'طلبات كثيرة خلال دقيقة واحدة. انتظر ثوانٍ قليلة أو كلمني واتساب مباشرة.'
            : 'Too many requests in a minute. Please wait a few seconds or message on WhatsApp.',
      });
      return;
    }

    const rawQuestion = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
    if (!rawQuestion || rawQuestion.length > 500) {
      res.status(400).json({
        error:
          lang === 'ar'
            ? 'اكتب سؤالك بشكل مختصر (حتى 500 حرف).'
            : 'Please enter a concise question (up to 500 characters).',
      });
      return;
    }

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error:
          lang === 'ar'
            ? 'المساعد الذكي يحتاج تفعيل مفتاح GEMINI_API_KEY في الإعدادات. يمكنك التواصل مباشرة عبر واتساب.'
            : 'AI assistant requires GEMINI_API_KEY in Settings > Secrets. You can reach out directly on WhatsApp.',
      });
      return;
    }

    const history = sanitizeHistory(req.body?.history);
    const inputPrompt = buildInteractionInput(rawQuestion, history);
    const systemInstruction = buildSystemInstruction(lang);

    if (wantsStream) {
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');
      res.flushHeaders?.();

      try {
        const stream = await ai.interactions.create({
          model: PITCH_MODEL,
          input: inputPrompt,
          system_instruction: systemInstruction,
          generation_config: { thinking_level: 'minimal', max_output_tokens: 280 },
          stream: true,
          store: false,
        });

        let emitted = false;
        for await (const event of stream) {
          if (
            event.event_type === 'step.delta' &&
            event.delta.type === 'text' &&
            event.delta.text
          ) {
            emitted = true;
            res.write(`data: ${JSON.stringify({ delta: event.delta.text })}\n\n`);
          } else if (event.event_type === 'interaction.completed') {
            break;
          }
        }

        if (!emitted) {
          res.write(
            `data: ${JSON.stringify({
              error:
                lang === 'ar'
                  ? 'لم يتم استلام إجابة من المساعد الذكي. جرّب صياغة السؤال مرة أخرى.'
                  : 'No response returned by the AI assistant. Please try again.',
            })}\n\n`
          );
        } else {
          res.write(`data: ${JSON.stringify({ done: true, model: PITCH_MODEL })}\n\n`);
        }
        res.end();
      } catch (err) {
        console.error('[api/pitch stream error]', err);
        const mapped = mapGeminiError(err, lang);
        res.write(`data: ${JSON.stringify({ error: mapped.message })}\n\n`);
        res.end();
      }
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: PITCH_MODEL,
        input: inputPrompt,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'minimal', max_output_tokens: 280 },
        store: false,
      });

      const answer = (interaction.output_text ?? '').trim();
      if (!answer) {
        res.status(502).json({
          error:
            lang === 'ar'
              ? 'لم يتم استلام إجابة من المساعد الذكي. جرّب صياغة السؤال مرة أخرى.'
              : 'No response was returned by the AI assistant. Please try asking again.',
        });
        return;
      }

      res.json({ answer, model: PITCH_MODEL });
    } catch (err) {
      console.error('[api/pitch error]', err);
      const mapped = mapGeminiError(err, lang);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        maxAge: '7d',
        setHeaders: (res, filePath) => {
          if (
            filePath.endsWith('index.html') ||
            filePath.endsWith('sw.js') ||
            filePath.endsWith('.webmanifest')
          ) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`[server] Listening on http://0.0.0.0:${PORT} (${IS_PROD ? 'production' : 'dev'})`);
  });
}

startServer().catch((err) => {
  console.error('[server] Failed to start:', err);
  process.exit(1);
});
