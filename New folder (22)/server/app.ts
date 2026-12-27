import cors from 'cors';
import express from 'express';
import { buildApiRouter } from './api/routes.js';
import { serverConfig } from './config.js';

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

// Best-effort burst rate limit for assistant routes (per warm instance; stateless across serverless cold starts)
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

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[ServerError]', err.message);
  res.status(500).json({ error: 'An unexpected error occurred.' });
});

export default app;
