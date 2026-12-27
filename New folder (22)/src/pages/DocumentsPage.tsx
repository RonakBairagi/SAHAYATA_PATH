import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Lock,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { DocumentCheckStatus, Language, SavedSchemeProgress } from '../types/scheme';
import { CURATED_SCHEMES } from '../data/schemes';
import { UI_STRINGS } from '../data/i18n';
import { DisclaimerBanner } from '../components/DisclaimerBanner';

interface DocumentsPageProps {
  language: Language;
  progressByScheme: Record<string, SavedSchemeProgress>;
  onUpdateStatus: (schemeId: string, docId: string, status: DocumentCheckStatus) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'warning') => void;
}

const MATCH_TAG_LABELS: Record<string, { en: string; bn: string; hi: string }> = {
  name_spelling: { en: 'Name spelling', bn: 'নামের বানান', hi: 'नाम वर्तनी' },
  category_match: { en: 'Card category', bn: 'কার্ড বিভাগ', hi: 'कार्ड श्रेणी' },
  bank_link: { en: 'Aadhaar–bank link', bn: 'আধার–ব্যাঙ্ক লিঙ্ক', hi: 'आधार–बैंक लिंक' },
  age_proof: { en: 'Age match', bn: 'বয়সের মিল', hi: 'आयु मिलान' },
  active_mobile: { en: 'Active mobile', bn: 'চালু মোবাইল', hi: 'सक्रिय मोबाइल' },
  address_match: { en: 'Address match', bn: 'ঠিকানার মিল', hi: 'पता मिलान' },
};

const STATUS_OPTIONS: DocumentCheckStatus[] = [
  'ready',
  'needs_checking',
  'not_available',
  'not_applicable',
  'unsure',
];

export const DocumentsPage: React.FC<DocumentsPageProps> = ({
  language,
  progressByScheme,
  onUpdateStatus,
  onNotify,
}) => {
  const strings = UI_STRINGS[language];
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get('scheme') || CURATED_SCHEMES[0].id;
  const scheme = CURATED_SCHEMES.find((s) => s.id === selectedId) || CURATED_SCHEMES[0];

  const statuses = progressByScheme[scheme.id]?.documentStatuses || {};

  const readyCount = scheme.documents.filter((d) => statuses[d.id] === 'ready').length;
  const checkCount = scheme.documents.filter((d) => statuses[d.id] === 'needs_checking').length;
  const missingOrUnsure = scheme.documents.filter((d) => {
    const st = statuses[d.id];
    return !st || st === 'unsure' || st === 'not_available';
  }).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#10243A]">
            {strings.documents.title}
          </h1>
          <p className="mt-1 text-sm text-[#667085]">{strings.documents.subtitle}</p>
        </div>

        <select
          value={scheme.id}
          onChange={(e) => setSearchParams({ scheme: e.target.value })}
          aria-label="Select scheme for document checklist"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#10243A] focus:border-[#0E918A]"
        >
          {CURATED_SCHEMES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name[language]}
            </option>
          ))}
        </select>
      </div>

      {/* Privacy Notice */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-[#0E918A]/30 bg-[#DDF4EF]/75 p-4 text-xs text-[#0A5A56]">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#0E918A]" />
        <div>
          <span className="font-bold">
            {language === 'bn' ? 'গোপনীয়তা সুরক্ষা: ' : language === 'hi' ? 'गोपनीयता सुरक्षा: ' : 'Privacy by default: '}
          </span>
          {strings.labels.privacyWarning}{' '}
          {language === 'bn'
            ? 'এই চেকলিস্টে শুধু হাতে টিক দেওয়া হয় — কোনো নথি আপলোড বা সংরক্ষণ করা হয় না।'
            : language === 'hi'
            ? 'इस चेकलिस्ट में केवल मैन्युअल टिक होते हैं — कोई दस्तावेज अपलोड या सहेजा नहीं जाता।'
            : 'This checklist uses manual ticks only — zero document uploads or ID storage.'}
        </div>
      </div>

      {/* Summary Counters */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-[#0E918A]/25 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0A5A56]">
            <CheckCircle2 className="h-4 w-4 text-[#0E918A]" />
            <span>{strings.documents.summaryReady}</span>
          </div>
          <div className="mt-1 text-2xl font-extrabold text-[#10243A]">{readyCount}</div>
        </div>
        <div className="rounded-2xl border border-[#F2A65A]/45 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#8A4A08]">
            <AlertTriangle className="h-4 w-4 text-[#F2A65A]" />
            <span>{strings.documents.summaryNeedsCheck}</span>
          </div>
          <div className="mt-1 text-2xl font-extrabold text-[#10243A]">{checkCount}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#667085]">
            <HelpCircle className="h-4 w-4" />
            <span>{strings.documents.summaryPending}</span>
          </div>
          <div className="mt-1 text-2xl font-extrabold text-[#10243A]">{missingOrUnsure}</div>
        </div>
      </div>

      {/* Cross-document Match Comparison Reminder */}
      <section className="rounded-2xl border border-[#10243A]/10 bg-[#10243A] p-4 text-white">
        <div className="flex items-center gap-2 text-xs font-bold text-[#DDF4EF] uppercase tracking-wide">
          <ShieldCheck className="h-4 w-4" />
          <span>
            {language === 'bn'
              ? 'ফটোকপির আগে নথিপত্র মিলিয়ে দেখুন'
              : language === 'hi'
              ? 'फोटोकॉपी से पहले दस्तावेज मिलान जांच'
              : 'Quick Cross-Document Check (Before Photocopying)'}
          </span>
        </div>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-3 text-xs">
          <div className="rounded-xl bg-white/10 p-3">
            <div className="font-semibold">
              {language === 'bn' ? '১. নামের বানান' : language === 'hi' ? '1. नाम की वर्तनी' : '1. Name Spelling'}
            </div>
            <p className="mt-1 text-white/75">
              {language === 'bn'
                ? 'আধার, রেশন কার্ড ও ব্যাঙ্ক পাসবুকের প্রতিটি অক্ষর মিলিয়ে নিন।'
                : language === 'hi'
                ? 'आधार, राशन कार्ड और बैंक पासबुक में हर अक्षर मिलाएं।'
                : 'Check every letter & middle name across Aadhaar, Ration Card, and Bank Passbook.'}
            </p>
          </div>
          <div className="rounded-xl bg-white/10 p-3">
            <div className="font-semibold">
              {language === 'bn' ? '২. কার্ডের বিভাগ' : language === 'hi' ? '2. कार्ड श्रेणी' : '2. Card Category'}
            </div>
            <p className="mt-1 text-white/75">
              {language === 'bn'
                ? 'রেশন কার্ড বিভাগ (AAY/PHH/SPHH/RKSY-I/II) বা প্রযোজ্য শংসাপত্র যাচাই করুন।'
                : language === 'hi'
                ? 'राशन कार्ड श्रेणी (AAY/PHH/SPHH/RKSY-I/II) या लागू प्रमाण पत्र जांचें।'
                : 'Confirm ration card category (AAY/PHH/SPHH/RKSY-I/II) or SC/ST certificate if applicable.'}
            </p>
          </div>
          <div className="rounded-xl bg-white/10 p-3">
            <div className="font-semibold">
              {language === 'bn' ? '৩. ব্যাঙ্ক / ডিবিটি লিঙ্ক' : language === 'hi' ? '3. बैंक / DBT लिंक' : '3. Bank / DBT Link'}
            </div>
            <p className="mt-1 text-white/75">
              {language === 'bn'
                ? 'ডিবিটি প্রকল্পে ব্যাঙ্ক শাখায় গিয়ে আধার/NPCI সিডিং সক্রিয় আছে কি না জানুন।'
                : language === 'hi'
                ? 'DBT योजना में बैंक शाखा में आधार/NPCI सीडिंग सक्रिय होने की पुष्टि करें।'
                : 'If the scheme pays via DBT, ask your bank branch whether Aadhaar/NPCI seeding is active.'}
            </p>
          </div>
        </div>
      </section>

      {/* Document Checklist Cards */}
      <div className="space-y-3">
        {scheme.documents.map((doc) => {
          const currentStatus = statuses[doc.id] || 'unsure';
          return (
            <article
              key={doc.id}
              className="rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[#10243A]">{doc.name[language]}</h2>
                  <p className="mt-1 text-xs text-[#667085]">{doc.whyRequired[language]}</p>
                </div>
                <a
                  href={doc.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0E918A] hover:underline"
                >
                  <span>Source</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <div className="mt-3 rounded-xl bg-[#F8F6F0] px-3.5 py-2.5 text-xs text-[#243244]">
                <span className="font-semibold text-[#10243A]">What to check: </span>
                {doc.whatToCheck[language]}
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {doc.matchCheckTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-[#243244]"
                  >
                    {MATCH_TAG_LABELS[tag]?.[language] || tag}
                  </span>
                ))}
                {doc.requiredWhen && (
                  <span className="rounded-full bg-[#FFF4E5] px-2.5 py-0.5 text-[10px] font-semibold text-[#8A4A08]">
                    {doc.requiredWhen[language]}
                  </span>
                )}
              </div>

              {/* 5 Interactive Statuses */}
              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3.5">
                {STATUS_OPTIONS.map((opt) => {
                  const active = currentStatus === opt;
                  const activeStyle =
                    opt === 'ready'
                      ? 'border-[#0E918A] bg-[#DDF4EF] text-[#0A5A56]'
                      : opt === 'needs_checking'
                      ? 'border-[#F2A65A] bg-[#FFF4E5] text-[#8A4A08]'
                      : 'border-[#10243A] bg-[#10243A] text-white';
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        onUpdateStatus(scheme.id, doc.id, opt);
                        onNotify(`Updated "${doc.name.en}" to ${strings.documents.statuses[opt]}.`, 'info');
                      }}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? activeStyle
                          : 'border-slate-200 bg-white text-[#475467] hover:border-[#0E918A]/50'
                      }`}
                      aria-pressed={active}
                    >
                      {strings.documents.statuses[opt]}
                    </button>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>

      {/* Next Actions */}
      <div className="flex flex-wrap gap-3">
        <Link
          to={`/offices?scheme=${scheme.id}`}
          className="inline-flex items-center gap-2 rounded-xl bg-[#10243A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#193554]"
        >
          <Building2 className="h-4 w-4" />
          <span>Find Official Office & Questions</span>
        </Link>
        <Link
          to={`/print?scheme=${scheme.id}`}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0E918A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0A706A]"
        >
          <Printer className="h-4 w-4" />
          <span>{strings.actions.printChecklist}</span>
        </Link>
      </div>

      <DisclaimerBanner language={language} />
    </div>
  );
};
