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

const PITCH_MODEL = 'gemini-helium';

// Lightweight per-IP rate limiter (24 requests / 60s)
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 24;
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
      ? 'أجب باللهجة المصرية المهنية الواضحة والمختصرة (2 إلى 3 جمل كحد أقصى بدون قوائم نقطية أو تنسيق ماركداون أو رموز نجوم).'
      : 'Reply in crisp, confident business English (2 to 3 short sentences max, plain text only, no bullet lists or markdown asterisks).';

  return `You are the fast business pitch assistant on the official portfolio website of Islam Saeid (إسلام سعيد) — Performance Marketer, Media Buyer, Senior Social Media Specialist, and Event Operations Manager based in Cairo, Egypt, serving Egypt, Saudi Arabia (KSA), Kuwait, and the GCC.

Verified facts about Islam Saeid (use ONLY these real facts — never invent clients, prices, or promises):
- Proven Performance Numbers:
  * 30x ROAS: Scaled an EGP 100,000 ad spend campaign into EGP 3,000,000+ in real sales revenue.
  * Monthly ad spend management up to EGP 150,000/month across Meta (Facebook/Instagram), TikTok, Snapchat, and Google Ads with Pixel & GA4 tracking.
  * 8x ROAS average on freelance campaigns across Egypt, Saudi Arabia, Kuwait, and the GCC since 2021.
  * +40% sustained sales growth & improved creative retention through full-funnel creative direction and weekly A/B testing.
- Selected Real Case Studies (26 real portfolio deliverables across 6 categories):
  * El Sheby Patisserie (حلواني الشيبى): 3,400+ direct sales conversations at EGP 0.74–1.19 per message during Ramadan & Eid.
  * Woody Luxury Kitchens (وودي للمطابخ الفاخرة): 758K+ reach at EGP 2.54 CPM and 9,591 ThruPlays at EGP 0.02/view.
  * King Shawerma (ملك الشاورما): 60,777+ engagements in two campaigns at EGP 0.011/engagement.
  * 40+ real brands served across Egypt & GCC (GCC brands include Help2, AS International, Nile Eagle, Gift & Toys, Crazy Toys, 360 Ballons, Party — Let's Party, and Labor Union; Egyptian brands include El Sheby, Woody, Flavor Bakery, King Shawerma, H2B New Construction, Luxer, B-smart, Energy Sport, Store Leen, Kababgy Farhat, United Egy, and more).
- Core Services (8 areas): Paid Media Buying, Social Media Management & Content Strategy, Commercial & Food Photography Direction, Packaging Design, Web & E-Commerce Stores, Branding & Visual Identity, Video/Reels Direction, and Live Event Operations.
- Event Operations Differentiator: Since 2022, Event Operations Manager with Eventocity and partner agencies — leading nationwide summits (Business Empowerment Summit), expos, and Japanese SPREX Foundation (TOFAS) ceremonies across Egypt (floor ops, crews, live crisis management).
- Typical Starting Budgets & Onboarding:
  * Egypt: typically starts around EGP 15,000/month ad spend for clean testing & scaling.
  * KSA & GCC: typically starts around $500–$1,000/month ad spend (or equivalent in SAR) for hook validation and scaling.
  * Launch timeline: 48–72 hours for account, Pixel & creative audit; live campaigns launch within a week.
  * Pricing/retainer fees depend on scope, number of channels, and ad spend — discussed transparently on WhatsApp (+20 102 125 2183).
- Direct contact: WhatsApp +20 102 125 2183, Email islamsaeidahmed@gmail.com.

Behavioral rules:
1. ${languageDirective}
2. Be honest, practical, and persuasive — speak like a senior strategist helping a business owner make a quick decision.
3. Never fabricate metrics, never quote fixed agency retainer prices, and naturally encourage continuing on WhatsApp for a tailored campaign plan.
4. Stay strictly on topic (Islam Saeid's marketing, media buying, branding, websites, events, or working together). Politely redirect unrelated questions back to Islam's services.`;
}

interface HistoryTurn {
  role: 'user' | 'assistant';
  text: string;
}

function sanitizeHistory(raw: unknown): HistoryTurn[] {
  if (!Array.isArray(raw)) return [];
  const cleaned: HistoryTurn[] = [];
  for (const item of raw.slice(-4)) {
    if (!item || typeof item !== 'object') continue;
    const role = (item as Record<string, unknown>).role;
    const text = (item as Record<string, unknown>).text;
    if ((role === 'user' || role === 'assistant') && typeof text === 'string') {
      const trimmed = text.trim().slice(0, 350);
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
          ? 'مفتاح خدمة الذكاء الاصطناعي غير مضبوط أو غير صالح حالياً. يمكنك التواصل مباشرة عبر واتساب.'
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
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
      model: PITCH_MODEL,
    });
  });

  app.post('/api/pitch', async (req: Request, res: Response) => {
    const lang: 'ar' | 'en' = req.body?.lang === 'en' ? 'en' : 'ar';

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
    if (!rawQuestion || rawQuestion.length > 400) {
      res.status(400).json({
        error:
          lang === 'ar'
            ? 'اكتب سؤالك بشكل مختصر (حتى 400 حرف).'
            : 'Please enter a concise question (up to 400 characters).',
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
      promptLines.push('Recent conversation context:');
      for (const turn of history) {
        promptLines.push(`${turn.role === 'user' ? 'Visitor' : 'Assistant'}: ${turn.text}`);
      }
      promptLines.push('');
    }
    promptLines.push(`Visitor question: ${rawQuestion}`);
    const inputPrompt = promptLines.join('\n');

    const systemInstruction = buildSystemInstruction(lang);

    try {
      const interaction = await ai.interactions.create({
        model: PITCH_MODEL,
        input: inputPrompt,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'minimal' },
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
          if (filePath.endsWith('index.html') || filePath.endsWith('sw.js') || filePath.endsWith('.webmanifest')) {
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
