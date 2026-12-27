import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FileText, Printer } from 'lucide-react';
import { Language, SavedSchemeProgress } from '../types/scheme';
import { CURATED_SCHEMES } from '../data/schemes';
import { OFFICES } from '../data/offices';
import { UI_STRINGS } from '../data/i18n';
import { evaluateSchemeFit } from '../utils/eligibilityEngine';
import { formatVerifiedDate } from '../utils/formatters';

interface ChecklistPrintPageProps {
  language: Language;
  progressByScheme: Record<string, SavedSchemeProgress>;
}

export const ChecklistPrintPage: React.FC<ChecklistPrintPageProps> = ({
  language,
  progressByScheme,
}) => {
  const strings = UI_STRINGS[language];
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get('scheme') || CURATED_SCHEMES[0].id;
  const scheme = CURATED_SCHEMES.find((s) => s.id === selectedId) || CURATED_SCHEMES[0];

  const [blankTemplate, setBlankTemplate] = useState(false);

  const progress = progressByScheme[scheme.id];
  const fitResult = evaluateSchemeFit(scheme, progress?.fitAnswers || {});
  const schemeOffices = OFFICES.filter(
    (o) => scheme.officeIds.includes(o.id) || o.applicableSchemes.includes(scheme.id)
  );

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      {/* Screen-only toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={scheme.id}
            onChange={(e) => setSearchParams({ scheme: e.target.value })}
            disabled={blankTemplate}
            aria-label="Choose scheme for printable checklist"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#10243A] disabled:opacity-50"
          >
            {CURATED_SCHEMES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name[language]}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setBlankTemplate((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              blankTemplate
                ? 'border-[#10243A] bg-[#10243A] text-white'
                : 'border-slate-200 bg-white text-[#10243A] hover:border-[#0E918A]'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>
              {blankTemplate
                ? language === 'bn'
                  ? 'প্রকল্পের চেকলিস্ট দেখান'
                  : language === 'hi'
                  ? 'योजना चेकलिस्ट दिखाएं'
                  : 'Show Filled Scheme Sheet'
                : language === 'bn'
                ? 'ফাঁকা টেমপ্লেট'
                : language === 'hi'
                ? 'खाली टेम्पलेट'
                : 'Blank Reusable Template'}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0E918A] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#0A706A]"
        >
          <Printer className="h-4 w-4" />
          <span>
            {language === 'bn'
              ? 'প্রিন্ট / PDF সংরক্ষণ'
              : language === 'hi'
              ? 'प्रिंट / PDF सहेजें'
              : 'Print / Save as PDF'}
          </span>
        </button>
      </div>

      {/* Printable 1-Page Sheet (readable in both B&W and Color) */}
      <article className="print-sheet rounded-2xl border-2 border-[#10243A] bg-white p-6 text-[#10243A] shadow-md">
        <header className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-[#10243A] pb-3">
          <div>
            <div className="text-[11px] font-bold tracking-wider uppercase text-[#0E918A]">
              SAHAYATA PATH · 1-PAGE WELFARE ACTION CHECKLIST
            </div>
            <h1 className="mt-0.5 text-xl font-extrabold text-[#10243A]">
              {blankTemplate ? 'Scheme Name: ______________________________' : scheme.name[language]}
            </h1>
            <p className="mt-0.5 text-xs text-[#475467]">
              {blankTemplate
                ? 'State / Jurisdiction: __________________   Official Source: __________________'
                : `${scheme.state} · Source: ${scheme.officialSource.name} (${scheme.officialSource.url})`}
            </p>
          </div>
          <div className="text-right text-[11px]">
            <div className="font-bold">
              {blankTemplate
                ? 'Date Checked: ___ / ___ / _____'
                : `Last Verified: ${formatVerifiedDate(scheme.officialSource.lastVerifiedDate)}`}
            </div>
            <div className="mt-0.5 rounded border border-[#10243A] px-2 py-0.5 font-semibold">
              {blankTemplate ? 'GUIDANCE TEMPLATE' : 'DEMO RECORD — VERIFY OFFICIALLY'}
            </div>
          </div>
        </header>

        <div className="print-grid mt-4 grid gap-4 md:grid-cols-2">
          {/* STEP 1: Fit Check */}
          <section className="rounded-lg border border-slate-400 p-3">
            <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase">
              Step 1 · Does It Fit? (Never Approval)
            </h2>
            {blankTemplate ? (
              <div className="mt-2 space-y-2 text-xs">
                <p>☐ Condition 1: ________________________ (☐ Yes ☐ No ☐ Unsure)</p>
                <p>☐ Condition 2: ________________________ (☐ Yes ☐ No ☐ Unsure)</p>
                <p>☐ Condition 3: ________________________ (☐ Yes ☐ No ☐ Unsure)</p>
                <p className="pt-1 font-semibold">Guidance: ☐ May fit ☐ Check 1 more ☐ Not enough info</p>
              </div>
            ) : (
              <div className="mt-2 space-y-1.5 text-xs">
                <div>
                  <strong>Current label: </strong>
                  <span className="rounded border border-slate-500 px-1.5 py-0.5 font-bold">
                    {fitResult.label.replace(/_/g, ' ')}
                  </span>
                </div>
                <p className="text-[11px] text-[#475467]">{fitResult.summary[language]}</p>
                <div className="pt-1 text-[11px]">
                  <strong>Confirm these conditions:</strong>
                  <ul className="mt-1 list-disc pl-4 space-y-0.5">
                    {scheme.keyConditionsSummary.map((c, i) => (
                      <li key={i}>{c[language]}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </section>

          {/* STEP 2: Papers Match */}
          <section className="rounded-lg border border-slate-400 p-3">
            <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase">
              Step 2 · Do Papers Match? (Before Paying Fees)
            </h2>
            {blankTemplate ? (
              <ul className="mt-2 space-y-2 text-xs">
                <li>☐ Name spelled identically on all papers</li>
                <li>☐ Ration card / category matches scheme rule</li>
                <li>☐ Bank account Aadhaar/DBT link confirmed at branch</li>
                <li>☐ Extra required paper: _______________________</li>
              </ul>
            ) : (
              <ul className="mt-2 space-y-1.5 text-[11px]">
                {scheme.documents.map((doc) => {
                  const st = progress?.documentStatuses[doc.id];
                  const mark = st === 'ready' ? '☑' : '☐';
                  return (
                    <li key={doc.id} className="flex items-start gap-1.5">
                      <span className="font-bold">{mark}</span>
                      <span>
                        <strong>{doc.name[language]}</strong>
                        {st ? ` [${strings.documents.statuses[st]}]` : ''} — {doc.whatToCheck[language]}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* STEP 3: Where to Go & Questions */}
          <section className="rounded-lg border border-slate-400 p-3">
            <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase">
              Step 3 · Where to Go & What to Ask
            </h2>
            {blankTemplate ? (
              <div className="mt-2 space-y-2 text-xs">
                <p>Apply at (verified office/portal): _____________________</p>
                <p>Fix mismatch at: ___________________________________</p>
                <p>Verified helpline: __________________________________</p>
                <p>Question to ask: ___________________________________</p>
              </div>
            ) : (
              <div className="mt-2 space-y-1.5 text-[11px]">
                <div>
                  <strong>Official channel:</strong> {scheme.applicationChannel.officialUrl}
                </div>
                {schemeOffices.slice(0, 2).map((o) => (
                  <div key={o.id}>
                    <strong>{o.name[language]}</strong>
                    {o.contactNumber ? ` · Helpline: ${o.contactNumber}` : ''}
                    {o.verificationStatus === 'needs_local_confirmation'
                      ? ' (Confirm ward counter officially)'
                      : ''}
                  </div>
                ))}
                <div className="pt-1">
                  <strong>Questions to ask:</strong>
                  <ul className="list-disc pl-4 space-y-0.5">
                    {scheme.questionsToAskAtOffice.slice(0, 2).map((q, i) => (
                      <li key={i}>{q[language]}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </section>

          {/* STEP 4: Apply & Follow Up */}
          <section className="rounded-lg border border-slate-400 p-3">
            <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase">
              Step 4 · After Applying (Retain & Follow Up)
            </h2>
            {blankTemplate ? (
              <div className="mt-2 space-y-2 text-xs">
                <p>☐ Kept paper acknowledgement slip & SMS alert</p>
                <p>Date submitted: ___ / ___ / _____</p>
                <p>Official tracking portal: ____________________________</p>
                <p>If delayed/rejected, contact: ________________________</p>
              </div>
            ) : (
              <div className="mt-2 space-y-1.5 text-[11px]">
                <ul className="list-disc pl-4 space-y-0.5">
                  {scheme.followUp.retainItems.map((item, i) => (
                    <li key={i}>☐ {item[language]}</li>
                  ))}
                </ul>
                <div>
                  <strong>Date noted:</strong> {progress?.submittedDate || '____ / ____ / ______'}
                </div>
                <div>
                  <strong>Follow-up route:</strong> {scheme.followUp.delayOrIssueRoute[language]}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Privacy Reminder & Disclaimer Footer */}
        <footer className="mt-4 border-t border-slate-400 pt-2.5 text-[10px] leading-snug text-[#243244]">
          <p className="font-bold">
            PRIVACY: Do NOT write Aadhaar numbers, full bank account numbers, OTPs, or passwords on this sheet.
          </p>
          <p className="mt-1">
            <strong>DISCLAIMER:</strong> {strings.labels.disclaimerFull}
          </p>
        </footer>
      </article>
    </div>
  );
};
