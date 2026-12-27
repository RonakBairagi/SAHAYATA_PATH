import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import app from './app.js';
import { getPublicConfigStatus, serverConfig } from './config.js';

// Serve built frontend when running locally as a standalone Node server.
// On Vercel, static assets and SPA routing are served directly from dist/.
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
