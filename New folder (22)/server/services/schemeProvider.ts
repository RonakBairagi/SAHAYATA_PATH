import { CURATED_SCHEMES } from '../../src/data/schemes.js';
import { OFFICES } from '../../src/data/offices.js';
import { OfficeContact, SchemeCategory, SchemeRecord } from '../../src/types/scheme.js';
import { serverConfig } from '../config.js';

export interface SchemeQueryFilters {
  q?: string;
  category?: SchemeCategory | 'all';
  state?: string;
  beneficiary?: string;
  jurisdiction?: 'state' | 'central' | 'all';
  sort?: 'relevance' | 'name' | 'verified';
}

export interface SchemeProvider {
  readonly mode: 'demo' | 'live_myscheme';
  searchSchemes(filters?: SchemeQueryFilters): Promise<SchemeRecord[]>;
  getSchemeById(idOrSlug: string): Promise<SchemeRecord | null>;
  getOfficesForScheme(schemeId: string): Promise<OfficeContact[]>;
  getAllOffices(): Promise<OfficeContact[]>;
}

/**
 * Curated demonstration provider grounded in verified official portal references.
 * Transparently marks all records as `demo_curated`.
 */
export class DemoSchemeProvider implements SchemeProvider {
  readonly mode = 'demo' as const;

  async searchSchemes(filters: SchemeQueryFilters = {}): Promise<SchemeRecord[]> {
    const query = (filters.q || '').trim().toLowerCase();
    const category = filters.category || 'all';
    const state = (filters.state || '').trim().toLowerCase();
    const beneficiary = (filters.beneficiary || '').trim().toLowerCase();
    const jurisdiction = filters.jurisdiction || 'all';

    let results = CURATED_SCHEMES.filter((s) => {
      if (category !== 'all' && s.category !== category) return false;
      if (jurisdiction !== 'all' && s.jurisdiction !== jurisdiction) return false;
      if (state && state !== 'all' && !s.state.toLowerCase().includes(state)) return false;
      if (
        beneficiary &&
        beneficiary !== 'all' &&
        !s.beneficiaryGroups.some((g) => g.toLowerCase() === beneficiary)
      ) {
        return false;
      }

      if (query) {
        const haystack = [
          s.name.en,
          s.name.bn,
          s.name.hi,
          s.shortSummary.en,
          s.shortSummary.bn,
          s.shortSummary.hi,
          s.department.en,
          s.category,
          s.beneficiaryGroups.join(' '),
          s.state,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(query);
      }
      return true;
    });

    if (filters.sort === 'name') {
      results = [...results].sort((a, b) => a.name.en.localeCompare(b.name.en));
    } else if (filters.sort === 'verified') {
      results = [...results].sort((a, b) =>
        b.officialSource.lastVerifiedDate.localeCompare(a.officialSource.lastVerifiedDate)
      );
    } else {
      // Relevance: primary demo scheme first, then exact name hits
      results = [...results].sort((a, b) => {
        if (query) {
          const aExact = a.name.en.toLowerCase().includes(query) ? 1 : 0;
          const bExact = b.name.en.toLowerCase().includes(query) ? 1 : 0;
          if (aExact !== bExact) return bExact - aExact;
        }
        if (a.isPrimaryDemo && !b.isPrimaryDemo) return -1;
        if (!a.isPrimaryDemo && b.isPrimaryDemo) return 1;
        return 0;
      });
    }

    return results;
  }

  async getSchemeById(idOrSlug: string): Promise<SchemeRecord | null> {
    const key = idOrSlug.trim().toLowerCase();
    return (
      CURATED_SCHEMES.find(
        (s) => s.id.toLowerCase() === key || s.slug.toLowerCase() === key
      ) ?? null
    );
  }

  async getOfficesForScheme(schemeId: string): Promise<OfficeContact[]> {
    const scheme = await this.getSchemeById(schemeId);
    if (!scheme) return [];
    return OFFICES.filter(
      (o) => scheme.officeIds.includes(o.id) || o.applicableSchemes.includes(scheme.id)
    );
  }

  async getAllOffices(): Promise<OfficeContact[]> {
    return OFFICES;
  }
}

/**
 * Adapter placeholder for future official myScheme / API Setu integration.
 * Does NOT invent API endpoint paths, auth headers, or response schemas.
 * Safely falls back to DemoSchemeProvider whenever live credentials or base URL are absent.
 */
export class MySchemeApiSetuProvider implements SchemeProvider {
  readonly mode = 'live_myscheme' as const;
  private readonly fallback = new DemoSchemeProvider();

  private isConfigured(): boolean {
    return Boolean(
      serverConfig.mySchemeClientId &&
        serverConfig.mySchemeApiKey &&
        serverConfig.mySchemeApiBaseUrl
    );
  }

  async searchSchemes(filters?: SchemeQueryFilters): Promise<SchemeRecord[]> {
    if (!this.isConfigured()) {
      return this.fallback.searchSchemes(filters);
    }
    // Live myScheme API Setu endpoint mapping requires the tenant's approved API contract.
    // To avoid guessing unverified endpoints or schemas, we fall back to curated demo records.
    console.warn(
      '[MySchemeApiSetuProvider] Live endpoint contract not configured; falling back to curated demo records.'
    );
    return this.fallback.searchSchemes(filters);
  }

  async getSchemeById(idOrSlug: string): Promise<SchemeRecord | null> {
    return this.fallback.getSchemeById(idOrSlug);
  }

  async getOfficesForScheme(schemeId: string): Promise<OfficeContact[]> {
    return this.fallback.getOfficesForScheme(schemeId);
  }

  async getAllOffices(): Promise<OfficeContact[]> {
    return this.fallback.getAllOffices();
  }
}

export function createSchemeProvider(): SchemeProvider {
  if (
    serverConfig.mySchemeClientId &&
    serverConfig.mySchemeApiKey &&
    serverConfig.mySchemeApiBaseUrl
  ) {
    return new MySchemeApiSetuProvider();
  }
  return new DemoSchemeProvider();
}
