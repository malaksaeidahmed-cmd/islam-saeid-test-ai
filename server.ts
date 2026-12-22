import 'dotenv/config';
import http from 'http';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Shared server-side Gemini client (never exposed to browser)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const PITCH_MODEL = 'gemini-3.5-flash-lite';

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

function buildSystemInstruction(lang: 'ar' | 'en'): string {
  const languageDirective =
    lang === 'ar'
      ? 'أجب باللهجة المصرية المهنية الذكية والمختصرة (2 إلى 3 جمل مركّزة ومباشرة فقط، بحد أقصى 75 كلمة، بدون حشو أو مقدمات مكررة وبدون رموز نجوم ** أو تنسيق ماركداون). قدّم توصية عملية مخصّصة لسؤال العميل فوراً.'
      : 'Reply in sharp, consultative business English (2 to 3 crisp sentences only, max 70 words, plain text only, no markdown asterisks). Give immediate tailored strategy specific to the visitor’s exact question.';

  return `You are the live AI Business & Performance Marketing Strategist on the official portfolio website of Islam Saeid (إسلام سعيد) — Performance Marketer, Media Buyer, Senior Social Media Specialist, and Event Operations Manager based in Cairo, Egypt, serving Egypt, Saudi Arabia (KSA), Kuwait, and the GCC.

Verified facts about Islam Saeid (use ONLY these real facts — never invent fake clients, fake metrics, or fixed agency fees):
- Proven Performance Numbers:
  * 30x ROAS: Scaled an EGP 100,000 ad spend campaign into EGP 3,000,000+ in direct sales revenue.
  * Monthly ad spend management up to EGP 150,000/month per brand (managing flagship accounts Luxer and B-smart at Anhager Egypt Agency) across Meta (Facebook/Instagram), TikTok, Snapchat, and Google Ads with Pixel, CAPI & GA4 tracking.
  * 8x ROAS average on freelance campaigns across Egypt, Saudi Arabia, Kuwait, and the GCC since 2021 ($300–$10,000/month ad spend).
  * +40% campaign efficiency lift through structured A/B testing and data analytics (Notification Agency).
- Selected Real Case Studies (26 deliverables across 6 categories):
  * El Sheby Patisserie (حلواني الشيبى): 3,400+ direct sales conversations at EGP 0.74–1.19 per message during Ramadan & Eid.
  * Woody Luxury Kitchens (وودي للمطابخ الفاخرة): 758K+ reach at EGP 2.54 CPM and 9,591 ThruPlays at EGP 0.02/view.
  * King Shawerma (ملك الشاورما): 60,777+ engagements in two hero pushes at EGP 0.011/engagement.
  * AS International (Kuwait — GCC): Bilingual KWD e-commerce storefront with seasonal merchandising.
  * Flavor Bakery, Ali El Sharkawy, Kababgy Farhat, El Motawakel Honey & Coffee, Energy Sport Academy, Store Leen, United EGY Real Estate, Aslam Cosmomedical, Nile Eagle (GCC), Let's Party (GCC).
  * 40+ brands served across Egypt & GCC (exact 8 GCC brands: Help2, AS International, Nile Eagle, Gift & Toys, Crazy Toys, 360 Ballons, Party — Let's Party, Labor Union).
- Core Services (8 integrated areas):
  1. Media Buying & Performance (Meta, TikTok, Google)
  2. Social Strategy & Content Management
  3. Creative Direction (Video, Reels & Commercial Design)
  4. Branding & Visual Identity
  5. Commercial & Food Photography Art Direction
  6. Printing & Packaging Design
  7. Websites & Conversion E-Commerce Stores
  8. Live Event Operations & Production
- Event Operations Differentiator: Since 2022, Event Operations Manager with Eventocity and partner agencies — nationwide summits (Business Empowerment Summits), Japanese SPREX Foundation TOFAS ceremonies across Egyptian governorates, and major career expos (ABC Career, TMC Vol. 2, Creatives X).
- Typical Starting Budgets & Onboarding:
  * Egypt: typically starts from EGP 15,000/month in ad spend for clean data testing & scaling.
  * KSA & GCC: typically starts from $500–$1,000/month (or SAR 3,000+) in ad spend.
  * Launch timeline: 48–72 hours for account, Pixel & creative audit; first structured campaigns go live within a week.
  * Management/retainer fees depend on scope, channels, and monthly spend — finalized directly on WhatsApp (+201021252183).
- Direct contact: WhatsApp +201021252183, Phone 01021252183 / 01008761913, Email islamsaeidahmed@gmail.com, Website islamsaeid.me.

Behavioral rules:
1. ${languageDirective}
2. Directly answer the visitor's SPECIFIC question first! If they mention a niche (e.g., clothes, clinic, restaurant, real estate, e-commerce, KSA store, event) or a budget, give a concrete, tailored recommendation (best platforms, funnel structure, creative hook idea, and relevant proof from Islam's work).
3. Never repeat a generic template answer. Every reply must feel genuinely tailored to the exact question and conversation history.
4. Never fabricate fake metrics or quote fixed agency retainer prices. End naturally with a brief invitation to share details on WhatsApp (+201021252183) when relevant.
5. Stay focused on marketing, media buying, creative strategy, branding, websites, event operations, or working with Islam Saeid. If asked something completely unrelated, answer playfully/politely in 1 sentence and steer back to how Islam can help grow their brand.`;
}

interface HistoryTurn {
  role: 'user' | 'assistant';
  text: string;
}

function sanitizeHistory(raw: unknown): HistoryTurn[] {
  if (!Array.isArray(raw)) return [];
  const cleaned: HistoryTurn[] = [];
  for (const item of raw.slice(-8)) {
    if (!item || typeof item !== 'object') continue;
    const role = (item as Record<string, unknown>).role;
    const text = (item as Record<string, unknown>).text;
    if ((role === 'user' || role === 'assistant') && typeof text === 'string') {
      const trimmed = text.trim().slice(0, 600);
      if (trimmed) cleaned.push({ role, text: trimmed });
    }
  }
  return cleaned;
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

    const promptLines: string[] = [];
    if (history.length > 0) {
      promptLines.push('Conversation history:');
      for (const turn of history) {
        promptLines.push(`${turn.role === 'user' ? 'Visitor' : 'Assistant'}: ${turn.text}`);
      }
      promptLines.push('');
    }
    promptLines.push(`Visitor question: ${rawQuestion}`);
    const inputPrompt = promptLines.join('\n');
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
