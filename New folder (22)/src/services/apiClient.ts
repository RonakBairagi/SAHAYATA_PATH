import { CURATED_SCHEMES } from '../data/schemes';
import { OFFICES } from '../data/offices';
import {
  AppConfigStatus,
  AssistantResponse,
  FitEvaluationResult,
  Language,
  OfficeContact,
  SchemeCategory,
  SchemeRecord,
} from '../types/scheme';
import { evaluateSchemeFit } from '../utils/eligibilityEngine';

const DEFAULT_CONFIG: AppConfigStatus = {
  dataMode: 'demo',
  dataModeLabel: 'DEMO DATA — illustrative records from official portals, not live government information.',
  geminiConfigured: false,
  geminiModel: 'gemini-2.5-flash',
  mySchemeConfigured: false,
  mapsConfigured: false,
  serverHealthy: false,
};

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers || {}),
      },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timeout);
  }
}

export async function getHealthStatus(): Promise<AppConfigStatus> {
  try {
    const data = await fetchJson<{ ok: boolean; config: AppConfigStatus }>('/api/health');
    return data.config;
  } catch {
    return DEFAULT_CONFIG;
  }
}

export async function searchSchemesApi(filters: {
  q?: string;
  category?: SchemeCategory | 'all';
  state?: string;
  beneficiary?: string;
  jurisdiction?: 'state' | 'central' | 'all';
  sort?: 'relevance' | 'name' | 'verified';
}): Promise<{ mode: 'demo' | 'live_myscheme'; schemes: SchemeRecord[] }> {
  try {
    const params = new URLSearchParams();
    if (filters.q) params.set('q', filters.q);
    if (filters.category && filters.category !== 'all') params.set('category', filters.category);
    if (filters.state && filters.state !== 'all') params.set('state', filters.state);
    if (filters.beneficiary && filters.beneficiary !== 'all') params.set('beneficiary', filters.beneficiary);
    if (filters.jurisdiction && filters.jurisdiction !== 'all') params.set('jurisdiction', filters.jurisdiction);
    if (filters.sort) params.set('sort', filters.sort);

    const data = await fetchJson<{ mode: 'demo' | 'live_myscheme'; schemes: SchemeRecord[] }>(
      `/api/schemes?${params.toString()}`
    );
    return data;
  } catch {
    // Graceful client-side demo fallback if backend is unavailable
    const q = (filters.q || '').trim().toLowerCase();
    const list = CURATED_SCHEMES.filter((s) => {
      if (filters.category && filters.category !== 'all' && s.category !== filters.category) return false;
      if (filters.jurisdiction && filters.jurisdiction !== 'all' && s.jurisdiction !== filters.jurisdiction) return false;
      if (filters.state && filters.state !== 'all' && !s.state.toLowerCase().includes(filters.state.toLowerCase())) return false;
      if (filters.beneficiary && filters.beneficiary !== 'all' && !s.beneficiaryGroups.includes(filters.beneficiary)) return false;
      if (q) {
        return `${s.name.en} ${s.name.bn} ${s.name.hi} ${s.shortSummary.en} ${s.category}`.toLowerCase().includes(q);
      }
      return true;
    });
    return { mode: 'demo', schemes: list };
  }
}

export async function getSchemeByIdApi(
  id: string
): Promise<{ scheme: SchemeRecord | null; offices: OfficeContact[]; mode: 'demo' | 'live_myscheme' }> {
  try {
    return await fetchJson(`/api/schemes/${encodeURIComponent(id)}`);
  } catch {
    const scheme = CURATED_SCHEMES.find((s) => s.id === id || s.slug === id) ?? null;
    const offices = scheme
      ? OFFICES.filter((o) => scheme.officeIds.includes(o.id) || o.applicableSchemes.includes(scheme.id))
      : [];
    return { scheme, offices, mode: 'demo' };
  }
}

export async function evaluateFitApi(
  scheme: SchemeRecord,
  answers: Record<string, string>
): Promise<FitEvaluationResult> {
  try {
    const data = await fetchJson<{ result: FitEvaluationResult }>(
      `/api/schemes/${encodeURIComponent(scheme.id)}/fit-check`,
      {
        method: 'POST',
        body: JSON.stringify({ answers }),
      }
    );
    return data.result;
  } catch {
    return evaluateSchemeFit(scheme, answers);
  }
}

export async function getOfficesApi(schemeId?: string): Promise<{ offices: OfficeContact[]; mapsConfigured: boolean }> {
  try {
    const q = schemeId ? `?schemeId=${encodeURIComponent(schemeId)}` : '';
    return await fetchJson(`/api/offices${q}`);
  } catch {
    const offices = schemeId
      ? OFFICES.filter((o) => o.applicableSchemes.includes(schemeId))
      : OFFICES;
    return { offices, mapsConfigured: false };
  }
}

export async function askAssistantApi(payload: {
  message: string;
  language: Language;
  schemeId?: string;
}): Promise<AssistantResponse> {
  try {
    return await fetchJson<AssistantResponse>('/api/assistant/chat', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch {
    return {
      reply:
        payload.language === 'bn'
          ? 'সার্ভারের সাথে সংযোগ করা যায়নি। অনুগ্রহ করে ব্যাকএন্ড চালু আছে কি না দেখুন বা সরাসরি প্রকল্পের পৃষ্ঠা ও সরকারি সূত্র দেখুন।'
          : payload.language === 'hi'
          ? 'सर्वर से संपर्क नहीं हो सका। कृपया बैकएंड जांचें या सीधे योजना पृष्ठ और आधिकारिक स्रोत देखें।'
          : 'Could not reach the assistant backend. Please make sure the local API server is running, or review the verified scheme page and official source directly.',
      grounded: true,
      mode: 'local_grounded_fallback',
      language: payload.language,
      citations: [],
      suggestedActions: [],
    };
  }
}

export async function summarizeNoticeApi(payload: {
  noticeText: string;
  language: Language;
}): Promise<{ summary: string; mode: 'gemini_live' | 'local_grounded_fallback'; caution: string }> {
  try {
    return await fetchJson('/api/assistant/summarize', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch {
    return {
      summary: payload.noticeText.slice(0, 320),
      mode: 'local_grounded_fallback',
      caution: 'Backend offline — showing brief excerpt of supplied text only. Verify with original official notice.',
    };
  }
}
