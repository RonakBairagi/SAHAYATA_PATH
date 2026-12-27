import app from '../server/app.js';

/**
 * Vercel Serverless Function entry point (catch-all for /api and /api/*).
 * Preserves the exact Express routes, validation, privacy guards, and Gemini grounding.
 */
export default app;
