import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  HelpCircle,
  Info,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { FitEvaluationResult, FitLabel, Language } from '../types/scheme';
import { CURATED_SCHEMES } from '../data/schemes';
import { UI_STRINGS } from '../data/i18n';
import { evaluateFitApi } from '../services/apiClient';
import { FitResultBadge } from '../components/FitResultBadge';
import { SourcePopover } from '../components/SourcePopover';
import { DisclaimerBanner } from '../components/DisclaimerBanner';

interface FitCheckPageProps {
  language: Language;
  savedAnswersByScheme: Record<string, Record<string, string>>;
  onSaveFit: (schemeId: string, answers: Record<string, string>, label?: FitLabel) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'warning') => void;
}

export const FitCheckPage: React.FC<FitCheckPageProps> = ({
  language,
  savedAnswersByScheme,
  onSaveFit,
  onNotify,
}) => {
  const strings = UI_STRINGS[language];
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get('scheme') || CURATED_SCHEMES[0].id;
  const scheme =
    CURATED_SCHEMES.find((s) => s.id === selectedId) || CURATED_SCHEMES[0];

  const [answers, setAnswers] = useState<Record<string, string>>(
    savedAnswersByScheme[scheme.id] || {}
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [result, setResult] = useState<FitEvaluationResult | null>(null);
  const [evaluating, setEvaluating] = useState(false);

  useEffect(() => {
    setAnswers(savedAnswersByScheme[scheme.id] || {});
    setStepIndex(0);
    setResult(null);
  }, [scheme.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const visibleQuestions = useMemo(() => {
    return scheme.fitQuestions.filter((q) => {
      if (!q.showIf) return true;
      const parentVal = answers[q.showIf.questionId];
      return Boolean(parentVal && q.showIf.equals.includes(parentVal));
    });
  }, [scheme, answers]);

  const currentQ = visibleQuestions[stepIndex];
  const progressPct = result
    ? 100
    : visibleQuestions.length > 0
    ? Math.round(((stepIndex + 1) / visibleQuestions.length) * 100)
    : 0;

  const handleSelectOption = (questionId: string, value: string) => {
    const next = { ...answers, [questionId]: value };
    setAnswers(next);
    onSaveFit(scheme.id, next, undefined);
  };

  const handleFinish = async () => {
    setEvaluating(true);
    const evaluated = await evaluateFitApi(scheme, answers);
    setResult(evaluated);
    onSaveFit(scheme.id, answers, evaluated.label);
    setEvaluating(false);
    onNotify('Fit-check summary updated (guidance only, never official approval).', 'success');
  };

  const handleRestart = () => {
    setResult(null);
    setStepIndex(0);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#10243A]">
            {strings.fitCheck.title}
          </h1>
          <p className="mt-1 text-sm text-[#667085]">{strings.fitCheck.subtitle}</p>
        </div>

        <select
          value={scheme.id}
          onChange={(e) => setSearchParams({ scheme: e.target.value })}
          aria-label="Select scheme for fit check"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#10243A] focus:border-[#0E918A]"
        >
          {CURATED_SCHEMES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name[language]}
            </option>
          ))}
        </select>
      </div>

      {/* Progress Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-xs">
        <div className="flex items-center justify-between text-xs font-semibold text-[#10243A]">
          <span>{scheme.name[language]}</span>
          <span>
            {result
              ? strings.fitCheck.resultHeading
              : `${strings.fitCheck.stepOf} ${stepIndex + 1} / ${visibleQuestions.length}`}
          </span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-[#0E918A] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Active Question View */}
      {!result && currentQ && (
        <div className="rounded-3xl border border-slate-200 bg-white/95 p-6 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0E918A]">
            <HelpCircle className="h-4 w-4" />
            <span>{currentQ.conditionLabel[language]}</span>
            {currentQ.required && (
              <span className="rounded bg-[#FFF4E5] px-1.5 py-0.5 text-[10px] text-[#8A4A08]">
                Key check
              </span>
            )}
          </div>

          <h2 className="mt-3 text-xl font-bold text-[#10243A]">{currentQ.prompt[language]}</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#475467]">
            {currentQ.explanation[language]}
          </p>

          <div className="mt-5 space-y-2.5">
            {currentQ.options.map((opt) => {
              const selected = answers[currentQ.id] === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSelectOption(currentQ.id, opt.value)}
                  className={`flex w-full items-start justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left text-sm transition ${
                    selected
                      ? 'border-[#0E918A] bg-[#DDF4EF]/65 font-semibold text-[#0A5A56] shadow-xs'
                      : 'border-slate-200 bg-[#F8F6F0]/50 text-[#10243A] hover:border-[#0E918A]/50 hover:bg-white'
                  }`}
                  aria-pressed={selected}
                >
                  <div>
                    <div>{opt.label[language]}</div>
                    {opt.guidanceNote && selected && (
                      <div className="mt-1 text-xs font-normal text-[#7C4105]">
                        {opt.guidanceNote[language]}
                      </div>
                    )}
                  </div>
                  <div
                    className={`mt-0.5 h-5 w-5 shrink-0 rounded-full border-2 ${
                      selected
                        ? 'border-[#0E918A] bg-[#0E918A] shadow-[inset_0_0_0_3px_#FFFFFF]'
                        : 'border-slate-300'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Why asked box */}
          <div className="mt-5 flex items-start gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-[#667085]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0E918A]" />
            <div>
              <span className="font-semibold text-[#10243A]">{strings.fitCheck.whyAskedLabel}: </span>
              {currentQ.whyAsked[language]}
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={stepIndex === 0}
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-[#10243A] disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{strings.actions.back}</span>
            </button>

            {stepIndex < visibleQuestions.length - 1 ? (
              <button
                type="button"
                onClick={() => setStepIndex((i) => i + 1)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#10243A] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#193554]"
              >
                <span>{strings.actions.next}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={evaluating}
                onClick={handleFinish}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E918A] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0A706A] disabled:opacity-60"
              >
                <span>{evaluating ? 'Checking…' : 'See Guidance Result'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Result View (strictly 3 allowed labels) */}
      {result && (
        <div className="space-y-4 rounded-3xl border border-slate-200 bg-white/95 p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-semibold tracking-wider text-[#667085] uppercase">
                {strings.fitCheck.resultHeading}
              </div>
              <div className="mt-2">
                <FitResultBadge label={result.label} language={language} size="lg" />
              </div>
            </div>
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-[#10243A] hover:border-[#0E918A]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{strings.fitCheck.restartCheck}</span>
            </button>
          </div>

          <p className="text-sm leading-relaxed text-[#243244]">{result.summary[language]}</p>

          <div className="rounded-2xl border border-[#0E918A]/25 bg-[#DDF4EF]/65 p-4 text-xs text-[#0A5A56]">
            <div className="font-bold">{strings.fitCheck.nextActionHeading}</div>
            <p className="mt-1 leading-relaxed">{result.nextAction[language]}</p>
          </div>

          {result.matchedConditions.length > 0 && (
            <div>
              <h3 className="flex items-center gap-1.5 text-xs font-bold text-[#0A5A56]">
                <CheckCircle2 className="h-4 w-4" />
                <span>{strings.fitCheck.matchedHeading}</span>
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs">
                {result.matchedConditions.map((c) => (
                  <li key={c.questionId} className="rounded-lg bg-[#DDF4EF]/40 px-3 py-2 text-[#0A5A56]">
                    <span className="font-semibold">{c.label[language]}</span>: {c.selectedLabel[language]}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {result.uncertainConditions.length > 0 && (
            <div>
              <h3 className="flex items-center gap-1.5 text-xs font-bold text-[#8A4A08]">
                <AlertCircle className="h-4 w-4" />
                <span>{strings.fitCheck.uncertainHeading}</span>
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs">
                {result.uncertainConditions.map((c) => (
                  <li key={c.questionId} className="rounded-lg bg-[#FFF4E5] px-3 py-2 text-[#7C4105]">
                    <div className="font-semibold">{c.label[language]}</div>
                    <div className="mt-0.5">{c.reason[language]}</div>
                    {c.confirmAt && (
                      <div className="mt-1 font-medium underline decoration-[#F2A65A]">
                        Confirm at: {c.confirmAt[language]}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {result.mismatchConditions.length > 0 && (
            <div>
              <h3 className="flex items-center gap-1.5 text-xs font-bold text-[#8A4A08]">
                <AlertCircle className="h-4 w-4" />
                <span>{strings.fitCheck.mismatchHeading}</span>
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs">
                {result.mismatchConditions.map((c) => (
                  <li key={c.questionId} className="rounded-lg border border-[#F2A65A]/40 bg-[#FFF4E5]/70 px-3 py-2 text-[#7C4105]">
                    <div className="font-semibold">{c.label[language]}</div>
                    <div className="mt-0.5">{c.reason[language]}</div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {result.unansweredRequired.length > 0 && (
            <div>
              <h3 className="text-xs font-bold text-slate-700">
                {strings.fitCheck.unansweredHeading}
              </h3>
              <ul className="mt-2 space-y-1 text-xs text-slate-600">
                {result.unansweredRequired.map((c) => (
                  <li key={c.questionId} className="rounded-lg bg-slate-100 px-3 py-1.5">
                    • {c.label[language]}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="border-t border-slate-100 pt-4">
            <SourcePopover
              source={result.source}
              language={language}
              explanatory={scheme.translationNote === 'explanatory'}
            />
          </div>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <Link
              to={`/documents?scheme=${scheme.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E918A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0A706A]"
            >
              <FileCheck2 className="h-4 w-4" />
              <span>{strings.actions.openChecklist}</span>
            </Link>
            <Link
              to={`/print?scheme=${scheme.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-[#10243A] hover:border-[#0E918A]"
            >
              <Printer className="h-4 w-4" />
              <span>{strings.actions.printChecklist}</span>
            </Link>
          </div>
        </div>
      )}

      <DisclaimerBanner language={language} />
    </div>
  );
};
