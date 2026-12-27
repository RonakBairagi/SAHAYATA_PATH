import cors from 'cors';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildApiRouter } from './api/routes.js';
import { getPublicConfigStatus, serverConfig } from './config.js';

const app = express();

// Minimal security headers (no secret leakage)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

const allowedOrigins = [
  serverConfig.corsOrigin,
  ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
  ...(!process.env.VERCEL ? ['http://localhost:5173', 'http://127.0.0.1:5173'] : []),
].filter((origin): origin is string => Boolean(origin && origin !== '*'));

app.use(
  cors({
    origin: serverConfig.corsOrigin === '*' ? true : allowedOrigins,
    methods: ['GET', 'POST'],
  })
);
app.use(express.json({ limit: '64kb' }));

// Simple in-memory rate limit for assistant routes (per IP)
const requestCounts = new Map<string, { count: number; resetAt: number }>();
app.use('/api/assistant', (req, res, next) => {
  const ip = req.ip || 'local';
  const now = Date.now();
  const entry = requestCounts.get(ip);
  if (!entry || now > entry.resetAt) {
    requestCounts.set(ip, { count: 1, resetAt: now + 60_000 });
    next();
    return;
  }
  if (entry.count >= 30) {
    res.status(429).json({ error: 'Too many assistant requests. Please wait a moment and try again.' });
    return;
  }
  entry.count += 1;
  next();
});

app.use('/api', buildApiRouter());

// Serve built frontend locally (on Vercel, the Vite frontend service handles static assets & SPA fallback)
if (!process.env.VERCEL) {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const clientDist = path.resolve(__dirname, '../../dist');
  app.use(express.static(clientDist));
  app.get('*', (_req, res, next) => {
    if (_req.path.startsWith('/api')) {
      next();
      return;
    }
    res.sendFile(path.join(clientDist, 'index.html'), (err) => {
      if (err) next();
    });
  });
}

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[ServerError]', err.message);
  res.status(500).json({ error: 'An unexpected error occurred.' });
});

if (!process.env.VERCEL) {
  app.listen(serverConfig.port, () => {
    const status = getPublicConfigStatus();
    console.log(`\n  Sahayata Path API running at http://localhost:${serverConfig.port}`);
    console.log(`  Data mode : ${status.dataModeLabel}`);
    console.log(`  Gemini AI : ${status.geminiConfigured ? `Enabled (${status.geminiModel})` : 'Fallback grounded mode (no GEMINI_API_KEY)'}`);
    console.log(`  myScheme  : ${status.mySchemeConfigured ? 'Configured' : 'Demo adapter active'}`);
    console.log(`  Maps API  : ${status.mapsConfigured ? 'Configured' : 'Fallback official contact cards'}\n`);
  });
}

export default app;
