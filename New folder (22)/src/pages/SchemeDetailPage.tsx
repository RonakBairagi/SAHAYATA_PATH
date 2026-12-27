import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  ClipboardCheck,
  ExternalLink,
  FileCheck2,
  MessageSquareText,
  Printer,
  ShieldAlert,
} from 'lucide-react';
import { Language, OfficeContact, SchemeRecord } from '../types/scheme';
import { UI_STRINGS } from '../data/i18n';
import { getSchemeByIdApi } from '../services/apiClient';
import { SourcePopover } from '../components/SourcePopover';
import { DisclaimerBanner } from '../components/DisclaimerBanner';
import { SkeletonCard } from '../components/SkeletonCard';

interface SchemeDetailPageProps {
  language: Language;
  onViewed: (schemeId: string) => void;
}

export const SchemeDetailPage: React.FC<SchemeDetailPageProps> = ({ language, onViewed }) => {
  const { id } = useParams();
  const strings = UI_STRINGS[language];
  const [loading, setLoading] = useState(true);
  const [scheme, setScheme] = useState<SchemeRecord | null>(null);
  const [offices, setOffices] = useState<OfficeContact[]>([]);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    getSchemeByIdApi(id).then((res) => {
      if (!active) return;
      setScheme(res.scheme);
      setOffices(res.offices);
      setLoading(false);
      if (res.scheme) onViewed(res.scheme.id);
    });
    return () => {
      active = false;
    };
  }, [id, onViewed]);

  if (loading) {
    return (
      <div className="space-y-4">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (!scheme) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <h1 className="text-lg font-bold text-[#10243A]">Scheme not found</h1>
        <Link to="/schemes" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E918A] hover:underline">
          <ArrowLeft className="h-4 w-4" />
          Back to schemes
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Link to="/schemes" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E918A] hover:underline">
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to curated schemes</span>
      </Link>

      {/* Main Header Card */}
      <div className="rounded-3xl border border-slate-200 bg-white/95 p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#DDF4EF] px-2.5 py-0.5 text-[11px] font-semibold text-[#0A5A56]">
            {scheme.jurisdiction === 'state' ? strings.labels.stateScheme : strings.labels.centralScheme}
          </span>
          <span className="text-xs font-medium text-[#667085]">{scheme.state}</span>
          <span className="rounded-full bg-[#FFF4E5] px-2.5 py-0.5 text-[11px] font-semibold text-[#8A4A08]">
            DEMO DATA — Official Reference
          </span>
        </div>

        <h1 className="mt-3 text-2xl font-extrabold text-[#10243A] sm:text-3xl">
          {scheme.name[language]}
        </h1>
        <p className="mt-1 text-xs font-medium text-[#667085]">{scheme.department[language]}</p>
        <p className="mt-3 text-sm leading-relaxed text-[#243244]">{scheme.shortSummary[language]}</p>

        <div className="mt-4 rounded-xl bg-[#F8F6F0] p-3.5 text-xs text-[#243244]">
          <span className="font-bold text-[#10243A]">Benefit overview: </span>
          {scheme.benefitOverview[language]}
        </div>

        <div className="mt-4">
          <SourcePopover
            source={scheme.officialSource}
            language={language}
            explanatory={scheme.translationNote === 'explanatory'}
          />
        </div>

        {/* Action buttons */}
        <div className="mt-6 flex flex-wrap gap-2.5">
          <Link
            to={`/fit-check?scheme=${scheme.id}`}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0E918A] px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-[#0A706A]"
          >
            <ClipboardCheck className="h-4 w-4" />
            <span>{strings.actions.startFitCheck}</span>
          </Link>
          <Link
            to={`/documents?scheme=${scheme.id}`}
            className="inline-flex items-center gap-2 rounded-xl bg-[#10243A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#193554]"
          >
            <FileCheck2 className="h-4 w-4" />
            <span>{strings.actions.openChecklist}</span>
          </Link>
          <Link
            to={`/print?scheme=${scheme.id}`}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#10243A] hover:border-[#0E918A]"
          >
            <Printer className="h-4 w-4 text-[#0E918A]" />
            <span>{strings.actions.printChecklist}</span>
          </Link>
          <Link
            to={`/assistant?scheme=${scheme.id}`}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#10243A] hover:border-[#F2A65A]"
          >
            <MessageSquareText className="h-4 w-4 text-[#F2A65A]" />
            <span>{strings.actions.askAssistant}</span>
          </Link>
        </div>
      </div>

      {/* Key Conditions & Documents */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-xs">
          <h2 className="text-base font-bold text-[#10243A]">Key Conditions to Verify</h2>
          <ul className="mt-3 space-y-2 text-xs text-[#243244]">
            {scheme.keyConditionsSummary.map((cond, idx) => (
              <li key={idx} className="flex items-start gap-2 rounded-lg bg-[#F8F6F0]/75 px-3 py-2">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#0E918A]/15 text-[10px] font-bold text-[#0E918A]">
                  {idx + 1}
                </span>
                <span>{cond[language]}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#FFF4E5] p-3 text-xs text-[#7C4105]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{scheme.caveat[language]}</span>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-xs">
          <h2 className="text-base font-bold text-[#10243A]">Required Documents Preview</h2>
          <ul className="mt-3 space-y-2 text-xs text-[#243244]">
            {scheme.documents.map((doc) => (
              <li key={doc.id} className="rounded-lg border border-slate-100 bg-[#F8F6F0]/60 px-3 py-2">
                <div className="font-semibold text-[#10243A]">{doc.name[language]}</div>
                <div className="mt-0.5 text-[11px] text-[#667085]">{doc.whatToCheck[language]}</div>
              </li>
            ))}
          </ul>
          <Link
            to={`/documents?scheme=${scheme.id}`}
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0E918A] hover:underline"
          >
            Open interactive document match checklist →
          </Link>
        </section>
      </div>

      {/* Application Channel & Offices */}
      <section className="rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#10243A]">Official Channel & Office Guidance</h2>
          <a
            href={scheme.applicationChannel.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E918A] hover:underline"
          >
            <span>Open Official Portal</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[#475467]">
          {scheme.applicationChannel.summary[language]}
        </p>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {offices.map((o) => (
            <div key={o.id} className="rounded-xl border border-slate-100 bg-[#F8F6F0]/65 p-3.5 text-xs">
              <div className="flex items-start gap-2 font-bold text-[#10243A]">
                <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0E918A]" />
                <span>{o.name[language]}</span>
              </div>
              <p className="mt-1.5 text-[11px] text-[#667085]">{o.address[language]}</p>
              {o.contactNumber && (
                <div className="mt-1.5 font-semibold text-[#10243A]">Helpline: {o.contactNumber}</div>
              )}
              {o.verificationStatus === 'needs_local_confirmation' && (
                <div className="mt-1.5 rounded bg-[#FFF4E5] px-2 py-1 text-[10px] font-semibold text-[#8A4A08]">
                  {strings.labels.needsLocalConfirmation}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <DisclaimerBanner language={language} />
    </div>
  );
};
