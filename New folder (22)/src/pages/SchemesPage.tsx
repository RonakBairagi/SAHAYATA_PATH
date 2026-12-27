import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ExternalLink, Search, SlidersHorizontal, X } from 'lucide-react';
import { AppConfigStatus, Language, SchemeCategory, SchemeRecord } from '../types/scheme';
import { CURATED_SCHEMES, SCHEME_CATEGORIES } from '../data/schemes';
import { UI_STRINGS } from '../data/i18n';
import { searchSchemesApi } from '../services/apiClient';
import { DataModeBadge } from '../components/DataModeBadge';
import { SourcePopover } from '../components/SourcePopover';
import { SkeletonCard } from '../components/SkeletonCard';

interface SchemesPageProps {
  language: Language;
  config: AppConfigStatus;
}

export const SchemesPage: React.FC<SchemesPageProps> = ({ language, config }) => {
  const strings = UI_STRINGS[language];
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState<SchemeCategory | 'all'>(
    (searchParams.get('category') as SchemeCategory) || 'all'
  );
  const [jurisdiction, setJurisdiction] = useState<'all' | 'state' | 'central'>('all');
  const [beneficiary, setBeneficiary] = useState('all');
  const [sort, setSort] = useState<'relevance' | 'name' | 'verified'>('relevance');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<'demo' | 'live_myscheme'>(config.dataMode);
  const [schemes, setSchemes] = useState<SchemeRecord[]>([]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    searchSchemesApi({ q: query, category, jurisdiction, beneficiary, sort }).then((res) => {
      if (!active) return;
      setMode(res.mode);
      setSchemes(res.schemes);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [query, category, jurisdiction, beneficiary, sort]);

  const suggestions = useMemo(() => {
    const clean = query.trim().toLowerCase();
    if (!clean) return [];
    return CURATED_SCHEMES.filter(
      (s) =>
        s.name.en.toLowerCase().includes(clean) ||
        s.name.bn.includes(query) ||
        s.name.hi.includes(query)
    ).slice(0, 5);
  }, [query]);

  const clearAll = () => {
    setQuery('');
    setCategory('all');
    setJurisdiction('all');
    setBeneficiary('all');
    setSort('relevance');
    setSearchParams({});
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#10243A]">
            {language === 'bn' ? 'প্রকল্প অনুসন্ধান' : language === 'hi' ? 'योजना निर्देशिका' : 'Curated Welfare Schemes'}
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            {language === 'bn'
              ? 'সরকারি সূত্র ও সর্বশেষ যাচাই তারিখসহ উদাহরণ রেকর্ড।'
              : language === 'hi'
              ? 'आधिकारिक स्रोत और अंतिम सत्यापन तिथि सहित उदाहरण रिकॉर्ड।'
              : 'Curated demonstration records with traceable official sources and verification dates.'}
          </p>
        </div>
        <DataModeBadge mode={mode} language={language} />
      </div>

      {/* Search & Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-xs">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowSuggestions(true);
              }}
              placeholder={
                language === 'bn'
                  ? 'নাম বা বিষয় দিয়ে খুঁজুন…'
                  : language === 'hi'
                  ? 'नाम या विषय से खोजें…'
                  : 'Search by scheme name or topic…'
              }
              aria-label="Search schemes"
              className="w-full rounded-xl border border-slate-200 bg-[#F8F6F0]/60 py-2.5 pr-8 pl-10 text-sm text-[#10243A] focus:border-[#0E918A] focus:bg-white focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}

            {/* Autocomplete suggestions */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full right-0 left-0 z-20 mt-1 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                {suggestions.map((s) => (
                  <Link
                    key={s.id}
                    to={`/schemes/${s.id}`}
                    className="flex items-center justify-between px-3.5 py-2 text-xs hover:bg-[#DDF4EF]/50"
                  >
                    <span className="font-semibold text-[#10243A]">{s.name[language]}</span>
                    <span className="text-[#667085]">{s.state}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as SchemeCategory | 'all')}
            aria-label="Filter by category"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-[#10243A] focus:border-[#0E918A] md:col-span-2"
          >
            <option value="all">All categories</option>
            {SCHEME_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label[language]}
              </option>
            ))}
          </select>

          <select
            value={jurisdiction}
            onChange={(e) => setJurisdiction(e.target.value as 'all' | 'state' | 'central')}
            aria-label="Filter by state or central"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-[#10243A] focus:border-[#0E918A] md:col-span-2"
          >
            <option value="all">State & Central</option>
            <option value="state">{strings.labels.stateScheme} (WB)</option>
            <option value="central">{strings.labels.centralScheme}</option>
          </select>

          <select
            value={beneficiary}
            onChange={(e) => setBeneficiary(e.target.value)}
            aria-label="Filter by beneficiary group"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-[#10243A] focus:border-[#0E918A] md:col-span-2"
          >
            <option value="all">All groups</option>
            <option value="women">Women</option>
            <option value="elderly">Senior citizens</option>
            <option value="families">Families</option>
            <option value="students">Students</option>
            <option value="workers">Workers</option>
            <option value="low_income">Low-income households</option>
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as 'relevance' | 'name' | 'verified')}
            aria-label="Sort schemes"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-[#10243A] focus:border-[#0E918A] md:col-span-1"
          >
            <option value="relevance">Sort</option>
            <option value="name">A–Z</option>
            <option value="verified">Verified</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#667085]">
          <span className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#0E918A]" />
            Showing <strong>{schemes.length}</strong> curated scheme(s)
          </span>
          <button
            type="button"
            onClick={clearAll}
            className="font-semibold text-[#0E918A] hover:underline"
          >
            {strings.actions.clearFilters}
          </button>
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : schemes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white/90 p-10 text-center">
          <div className="text-base font-bold text-[#10243A]">No matching curated schemes</div>
          <p className="mt-1 text-xs text-[#667085]">
            This demo covers 6 curated schemes. Try clearing filters or checking the official national portal myscheme.gov.in.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={clearAll}
              className="rounded-xl bg-[#0E918A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0A706A]"
            >
              {strings.actions.clearFilters}
            </button>
            <a
              href="https://www.myscheme.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#10243A] hover:border-[#0E918A]"
            >
              <span>Visit myScheme</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {schemes.map((scheme) => (
            <article
              key={scheme.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-xs transition hover:border-[#0E918A]/60 hover:shadow-md"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      scheme.jurisdiction === 'state'
                        ? 'bg-[#DDF4EF] text-[#0A5A56]'
                        : 'bg-[#10243A]/10 text-[#10243A]'
                    }`}
                  >
                    {scheme.jurisdiction === 'state' ? strings.labels.stateScheme : strings.labels.centralScheme}
                  </span>
                  <span className="text-[11px] font-medium text-[#667085]">{scheme.state}</span>
                  {scheme.isPrimaryDemo && (
                    <span className="rounded-full bg-[#FFF4E5] px-2 py-0.5 text-[10px] font-bold text-[#8A4A08]">
                      PRIMARY DEMO
                    </span>
                  )}
                </div>

                <h2 className="mt-3 text-lg font-bold text-[#10243A]">
                  <Link to={`/schemes/${scheme.id}`} className="hover:text-[#0E918A]">
                    {scheme.name[language]}
                  </Link>
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#475467]">
                  {scheme.shortSummary[language]}
                </p>

                <div className="mt-3">
                  <SourcePopover
                    source={scheme.officialSource}
                    language={language}
                    explanatory={scheme.translationNote === 'explanatory'}
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                <Link
                  to={`/schemes/${scheme.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#10243A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#193554]"
                >
                  <span>View details</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to={`/fit-check?scheme=${scheme.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E918A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0A706A]"
                >
                  <span>{strings.nav.fitCheck}</span>
                </Link>
                <Link
                  to={`/print?scheme=${scheme.id}`}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-[#10243A] hover:border-[#0E918A]"
                >
                  <span>{strings.nav.print}</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
