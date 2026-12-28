import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  ExternalLink,
  Mail,
  MapPin,
  MessageSquareQuote,
  Phone,
} from 'lucide-react';
import { Language, OfficeContact } from '../types/scheme';
import { CURATED_SCHEMES } from '../data/schemes';
import { UI_STRINGS } from '../data/i18n';
import { getOfficesApi } from '../services/apiClient';
import { formatVerifiedDate } from '../utils/formatters';
import { DisclaimerBanner } from '../components/DisclaimerBanner';

interface OfficesPageProps {
  language: Language;
}

export const OfficesPage: React.FC<OfficesPageProps> = ({ language }) => {
  const strings = UI_STRINGS[language];
  const [searchParams, setSearchParams] = useSearchParams();
  const schemeFilter = searchParams.get('scheme') || 'all';

  const [offices, setOffices] = useState<OfficeContact[]>([]);
  const [mapsConfigured, setMapsConfigured] = useState(false);

  useEffect(() => {
    getOfficesApi(schemeFilter === 'all' ? undefined : schemeFilter).then((res) => {
      setOffices(res.offices);
      setMapsConfigured(res.mapsConfigured);
    });
  }, [schemeFilter]);

  const selectedScheme =
    schemeFilter !== 'all' ? CURATED_SCHEMES.find((s) => s.id === schemeFilter) : CURATED_SCHEMES[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#10243A]">
            {language === 'bn'
              ? 'যাচাইকৃত অফিস ও যোগাযোগ সূত্র'
              : language === 'hi'
              ? 'सत्यापित कार्यालय व संपर्क स्रोत'
              : 'Verified Official Offices & Contacts'}
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Official portals and verified helplines. Local ward counters always need confirmation before visiting.
          </p>
        </div>

        <select
          value={schemeFilter}
          onChange={(e) =>
            setSearchParams(e.target.value === 'all' ? {} : { scheme: e.target.value })
          }
          aria-label="Filter offices by scheme"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#10243A] focus:border-[#0E918A]"
        >
          <option value="all">All verified offices</option>
          {CURATED_SCHEMES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name[language]}
            </option>
          ))}
        </select>
      </div>

      {/* Maps Status Notice */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-xs text-[#475467]">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0E918A]" />
        <p>
          {mapsConfigured
            ? 'Google Maps Platform is configured server-side. Remember: nearby map search results alone do NOT prove an office handles a particular welfare scheme — verify using the official department portal.'
            : 'Map embed is paused (no Google Maps API key configured or running in local demo mode). Use the verified official portal links and helplines below; map pins are never treated as proof that an office handles a specific scheme.'}
        </p>
      </div>

      {/* Office Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {offices.map((o) => {
          const verifiedPortal = o.verificationStatus === 'verified_official_portal';
          return (
            <article
              key={o.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-xs"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      verifiedPortal
                        ? 'bg-[#DDF4EF] text-[#0A5A56]'
                        : 'bg-[#FFF4E5] text-[#8A4A08]'
                    }`}
                  >
                    {verifiedPortal ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <AlertCircle className="h-3 w-3" />
                    )}
                    <span>
                      {verifiedPortal ? 'Official Portal / Helpline' : 'Confirm Local Counter'}
                    </span>
                  </span>
                  <span className="text-[11px] text-[#667085]">
                    {strings.labels.verifiedOn}: {formatVerifiedDate(o.lastVerifiedDate)}
                  </span>
                </div>

                <h2 className="mt-3 flex items-start gap-2 text-base font-bold text-[#10243A]">
                  <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0E918A]" />
                  <span>{o.name[language]}</span>
                </h2>
                <div className="mt-0.5 text-[11px] font-medium text-[#667085]">
                  {o.department[language]}
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[#243244]">
                  {o.address[language]}
                </p>

                {!verifiedPortal && (
                  <div className="mt-2.5 rounded-xl border border-[#F2A65A]/45 bg-[#FFF4E5] px-3 py-2 text-[11px] font-semibold text-[#7C4105]">
                    {strings.labels.needsLocalConfirmation}
                  </div>
                )}

                <div className="mt-3 space-y-1.5 text-xs">
                  {o.contactNumber && (
                    <div className="flex items-center gap-2 font-semibold text-[#10243A]">
                      <Phone className="h-3.5 w-3.5 text-[#0E918A]" />
                      <a href={`tel:${o.contactNumber.split('/')[0].trim()}`} className="hover:underline">
                        {o.contactNumber}
                      </a>
                    </div>
                  )}
                  {o.email && (
                    <div className="flex items-center gap-2 text-[#475467]">
                      <Mail className="h-3.5 w-3.5 text-[#0E918A]" />
                      <span>{o.email}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3 flex flex-wrap items-center justify-between gap-2">
                <a
                  href={o.officialWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E918A] hover:underline"
                >
                  <span>Visit Official Website</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={o.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] text-[#667085] hover:underline"
                >
                  Source record
                </a>
              </div>
            </article>
          );
        })}
      </div>

      {/* Questions to ask at the office */}
      {selectedScheme && (
        <section className="rounded-2xl border border-[#10243A]/10 bg-[#10243A] p-5 text-white">
          <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#DDF4EF] uppercase">
            <MessageSquareQuote className="h-4 w-4" />
            <span>
              {language === 'bn'
                ? `অফিসে যে প্রশ্নগুলো করবেন (${selectedScheme.name.bn})`
                : language === 'hi'
                ? `कार्यालय में पूछने योग्य प्रश्न (${selectedScheme.name.hi})`
                : `Questions to Ask at the Office (${selectedScheme.name.en})`}
            </span>
          </div>
          <ul className="mt-3 grid gap-2.5 md:grid-cols-2">
            {selectedScheme.questionsToAskAtOffice.map((q, idx) => (
              <li key={idx} className="rounded-xl bg-white/10 px-3.5 py-2.5 text-xs leading-relaxed">
                {idx + 1}. {q[language]}
              </li>
            ))}
          </ul>
        </section>
      )}

      <DisclaimerBanner language={language} />
    </div>
  );
};
