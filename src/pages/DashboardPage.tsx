import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  MessageSquareText,
  Plus,
  Printer,
  Search,
  Trash2,
} from 'lucide-react';
import { AppConfigStatus, Language } from '../types/scheme';
import { CURATED_SCHEMES } from '../data/schemes';
import { UI_STRINGS } from '../data/i18n';
import { StoredAppState } from '../hooks/useLocalProgress';
import { FitResultBadge } from '../components/FitResultBadge';
import { DataModeBadge } from '../components/DataModeBadge';
import { DisclaimerBanner } from '../components/DisclaimerBanner';

interface DashboardPageProps {
  language: Language;
  config: AppConfigStatus;
  state: StoredAppState;
  onAddAction: (text: string, schemeId?: string) => void;
  onToggleAction: (id: string) => void;
  onRemoveAction: (id: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  language,
  config,
  state,
  onAddAction,
  onToggleAction,
  onRemoveAction,
}) => {
  const strings = UI_STRINGS[language];
  const navigate = useNavigate();
  const [quickQuery, setQuickQuery] = useState('');
  const [newActionText, setNewActionText] = useState('');

  const activeScheme =
    CURATED_SCHEMES.find((s) => s.id === state.activeSchemeId) || CURATED_SCHEMES[0];
  const activeProgress = state.progressByScheme[activeScheme.id];

  const docStatuses = activeProgress?.documentStatuses || {};
  const readyCount = activeScheme.documents.filter((d) => docStatuses[d.id] === 'ready').length;
  const pendingDocsCount = activeScheme.documents.filter((d) => {
    const st = docStatuses[d.id];
    return !st || st === 'needs_checking' || st === 'unsure' || st === 'not_available';
  }).length;

  const recentSchemes = state.recentlyViewed
    .map((id) => CURATED_SCHEMES.find((s) => s.id === id))
    .filter((s): s is (typeof CURATED_SCHEMES)[number] => Boolean(s));

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/schemes${quickQuery.trim() ? `?q=${encodeURIComponent(quickQuery.trim())}` : ''}`);
  };

  const handleAddAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActionText.trim()) return;
    onAddAction(newActionText.trim(), activeScheme.id);
    setNewActionText('');
  };

  return (
    <div className="space-y-6">
      {/* Header & Quick Search */}
      <div className="rounded-3xl border border-[#10243A]/10 bg-[#10243A] p-6 text-white shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold tracking-wider text-[#DDF4EF] uppercase">
              {strings.nav.dashboard}
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight">
              {language === 'bn'
                ? 'স্বাগতম — আপনার সহায়তা পথ'
                : language === 'hi'
                ? 'स्वागत है — आपका सहायता पथ'
                : 'Welcome back to your Sahayata Path'}
            </h1>
          </div>
          <DataModeBadge mode={config.dataMode} language={language} compact />
        </div>

        <form onSubmit={handleQuickSearch} className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder={
                language === 'bn'
                  ? 'প্রকল্প খুঁজুন (যেমন: লক্ষ্মীর ভাণ্ডার, স্বাস্থ্য সাথী, পেনশন)…'
                  : language === 'hi'
                  ? 'योजना खोजें (जैसे: लक्ष्मीर भंडार, स्वास्थ्य साथी, पेंशन)…'
                  : 'Search a welfare scheme (e.g. Lakshmir Bhandar, Health, Pension)…'
              }
              className="w-full rounded-xl bg-white py-3 pr-4 pl-10 text-sm text-[#10243A] placeholder:text-slate-400 focus:outline-2 focus:outline-[#0E918A]"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0E918A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0A706A]"
          >
            <span>{strings.actions.findMyScheme}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            to={`/fit-check?scheme=${activeScheme.id}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
          >
            <ClipboardCheck className="h-3.5 w-3.5 text-[#DDF4EF]" />
            <span>{strings.actions.startFitCheck}</span>
          </Link>
          <Link
            to="/assistant"
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
          >
            <MessageSquareText className="h-3.5 w-3.5 text-[#F2A65A]" />
            <span>{strings.actions.askAssistant}</span>
          </Link>
          <Link
            to={`/print?scheme=${activeScheme.id}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
          >
            <Printer className="h-3.5 w-3.5 text-[#DDF4EF]" />
            <span>{strings.actions.printChecklist}</span>
          </Link>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Continue Saved Checklist */}
        <div className="space-y-5 lg:col-span-7">
          <section className="rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-semibold tracking-wider text-[#0E918A] uppercase">
                  {strings.actions.continueChecklist}
                </div>
                <h2 className="mt-1 text-lg font-bold text-[#10243A]">
                  {activeScheme.name[language]}
                </h2>
                <p className="mt-1 text-xs text-[#667085]">
                  {activeScheme.department[language]}
                </p>
              </div>
              {activeProgress?.fitLabel ? (
                <FitResultBadge label={activeProgress.fitLabel} language={language} />
              ) : (
                <FitResultBadge label="NOT_ENOUGH_INFORMATION" language={language} />
              )}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[#DDF4EF]/65 p-3">
                <div className="text-lg font-bold text-[#0A5A56]">{readyCount}</div>
                <div className="text-[11px] font-medium text-[#0A5A56]">{strings.documents.summaryReady}</div>
              </div>
              <div className="rounded-xl bg-[#FFF4E5] p-3">
                <div className="text-lg font-bold text-[#8A4A08]">{pendingDocsCount}</div>
                <div className="text-[11px] font-medium text-[#8A4A08]">
                  {language === 'bn' ? 'যাচাই বাকি' : language === 'hi' ? 'जांच शेष' : 'Pending / Unsure'}
                </div>
              </div>
              <div className="rounded-xl bg-slate-100 p-3">
                <div className="text-xs font-bold text-[#10243A]">
                  {strings.tracker.statuses[activeProgress?.trackerStatus || 'not_started']}
                </div>
                <div className="mt-0.5 text-[11px] text-[#667085]">Personal status</div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                to={`/fit-check?scheme=${activeScheme.id}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E918A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0A706A]"
              >
                <ClipboardCheck className="h-3.5 w-3.5" />
                <span>{strings.nav.fitCheck}</span>
              </Link>
              <Link
                to={`/documents?scheme=${activeScheme.id}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#10243A] hover:border-[#0E918A]"
              >
                <FileCheck2 className="h-3.5 w-3.5 text-[#0E918A]" />
                <span>{strings.nav.documents}</span>
              </Link>
              <Link
                to={`/print?scheme=${activeScheme.id}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#10243A] hover:border-[#0E918A]"
              >
                <Printer className="h-3.5 w-3.5 text-[#10243A]" />
                <span>{strings.nav.print}</span>
              </Link>
            </div>
          </section>

          {/* My Action Steps */}
          <section className="rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-xs">
            <h2 className="text-base font-bold text-[#10243A]">
              {language === 'bn' ? 'আমার করণীয় পদক্ষেপ' : language === 'hi' ? 'मेरे अगले कदम' : 'My Action Steps'}
            </h2>
            <p className="mt-1 text-xs text-[#667085]">
              Saved only in this browser — never add Aadhaar, phone, or bank numbers here.
            </p>

            <form onSubmit={handleAddAction} className="mt-3 flex gap-2">
              <input
                type="text"
                value={newActionText}
                onChange={(e) => setNewActionText(e.target.value)}
                placeholder={
                  language === 'bn'
                    ? 'একটি ব্যক্তিগত করণীয় লিখুন…'
                    : language === 'hi'
                    ? 'एक निजी कार्य लिखें…'
                    : 'Add a non-sensitive reminder (e.g. ask branch about DBT link)…'
                }
                className="flex-1 rounded-xl border border-slate-200 bg-[#F8F6F0]/60 px-3 py-2 text-xs text-[#10243A] focus:border-[#0E918A] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-[#10243A] px-3 py-2 text-xs font-semibold text-white hover:bg-[#193554]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </button>
            </form>

            <ul className="mt-4 space-y-2">
              {state.customActions.map((item) => (
                <li
                  key={item.id}
                  className={`flex items-start justify-between gap-2.5 rounded-xl border px-3 py-2.5 text-xs ${
                    item.done
                      ? 'border-slate-100 bg-slate-50 text-[#667085] line-through'
                      : 'border-slate-200 bg-white text-[#243244]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onToggleAction(item.id)}
                    className="flex flex-1 items-start gap-2 text-left"
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        item.done ? 'text-[#0E918A]' : 'text-slate-300'
                      }`}
                    />
                    <span>{item.text}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveAction(item.id)}
                    className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    aria-label="Remove action item"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Right Column: Pending Alerts + Recently Viewed */}
        <div className="space-y-5 lg:col-span-5">
          <section className="rounded-2xl border border-[#F2A65A]/40 bg-[#FFF4E5]/70 p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#7C4105]">
              <AlertCircle className="h-4 w-4" />
              <span>
                {language === 'bn'
                  ? 'গুরুত্বপূর্ণ যাচাই বাকি'
                  : language === 'hi'
                  ? 'महत्वपूर्ण लंबित जांच'
                  : 'Important Pending Checks'}
              </span>
            </div>
            <ul className="mt-3 space-y-2 text-xs text-[#7C4105]">
              {activeScheme.documents
                .filter((d) => docStatuses[d.id] !== 'ready' && docStatuses[d.id] !== 'not_applicable')
                .slice(0, 3)
                .map((d) => (
                  <li key={d.id} className="rounded-lg bg-white/80 px-3 py-2">
                    <div className="font-semibold">{d.name[language]}</div>
                    <div className="mt-0.5 text-[11px] opacity-85">{d.whatToCheck[language]}</div>
                  </li>
                ))}
            </ul>
            <Link
              to={`/documents?scheme=${activeScheme.id}`}
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#7C4105] hover:underline"
            >
              <span>Review all documents</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-xs">
            <h2 className="text-sm font-bold text-[#10243A]">
              {language === 'bn' ? 'সম্প্রতি দেখা প্রকল্প' : language === 'hi' ? 'हाल ही में देखी गई योजनाएं' : 'Recently Viewed Schemes'}
            </h2>
            <div className="mt-3 space-y-2">
              {recentSchemes.map((s) => (
                <Link
                  key={s.id}
                  to={`/schemes/${s.id}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-[#F8F6F0]/60 px-3 py-2.5 transition hover:border-[#0E918A]/50 hover:bg-white"
                >
                  <div>
                    <div className="text-xs font-bold text-[#10243A]">{s.name[language]}</div>
                    <div className="text-[11px] text-[#667085]">{s.state}</div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-[#0E918A]" />
                </Link>
              ))}
            </div>
          </section>

          <DisclaimerBanner language={language} compact />
        </div>
      </div>
    </div>
  );
};
