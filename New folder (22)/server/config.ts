import dotenv from 'dotenv';

dotenv.config();

const PLACEHOLDER_MARKERS = ['your_', 'not available', 'example', 'changeme', 'xxx'];

function isRealSecret(val: string | undefined): boolean {
  if (!val) return false;
  const trimmed = val.trim();
  if (trimmed.length < 10) return false;
  const lower = trimmed.toLowerCase();
  return !PLACEHOLDER_MARKERS.some((marker) => lower.includes(marker));
}

export const serverConfig = {
  port: Number(process.env.PORT || 3001),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  geminiApiKey: isRealSecret(process.env.GEMINI_API_KEY) ? process.env.GEMINI_API_KEY!.trim() : '',
  geminiModel: (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim(),
  mySchemeClientId: isRealSecret(process.env.MYSCHEME_CLIENT_ID) ? process.env.MYSCHEME_CLIENT_ID!.trim() : '',
  mySchemeApiKey: isRealSecret(process.env.MYSCHEME_API_KEY) ? process.env.MYSCHEME_API_KEY!.trim() : '',
  mySchemeApiBaseUrl: (process.env.MYSCHEME_API_BASE_URL || '').trim(),
  mapsApiKey: isRealSecret(process.env.GOOGLE_MAPS_API_KEY) ? process.env.GOOGLE_MAPS_API_KEY!.trim() : '',
};

export function getPublicConfigStatus() {
  const mySchemeConfigured = Boolean(
    serverConfig.mySchemeClientId &&
      serverConfig.mySchemeApiKey &&
      serverConfig.mySchemeApiBaseUrl
  );

  return {
    dataMode: mySchemeConfigured ? ('live_myscheme' as const) : ('demo' as const),
    dataModeLabel: mySchemeConfigured
      ? 'LIVE API — myScheme API Setu connected'
      : 'DEMO DATA — illustrative records from official portals, not live government information.',
    geminiConfigured: Boolean(serverConfig.geminiApiKey),
    geminiModel: serverConfig.geminiModel,
    mySchemeConfigured,
    mapsConfigured: Boolean(serverConfig.mapsApiKey),
    serverHealthy: true,
  };
}
