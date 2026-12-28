import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Printer,
  ShieldAlert,
} from 'lucide-react';
import { Language, SavedSchemeProgress, TrackerStatus } from '../types/scheme';
import { CURATED_SCHEMES } from '../data/schemes';
import { UI_STRINGS } from '../data/i18n';
import { containsSensitiveNumber } from '../utils/formatters';
import { DisclaimerBanner } from '../components/DisclaimerBanner';

interface TrackerPageProps {
  language: Language;
  progressByScheme: Record<string, SavedSchemeProgress>;
  onUpdateTracker: (
    schemeId: string,
    patch: Partial<{
      trackerStatus: TrackerStatus;
      submittedDate: string;
      privateNote: string;
      retainedAcknowledgement: boolean;
      retainedSmsAlert: boolean;
    }>
  ) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'warning') => void;
}

const TRACKER_STATES: TrackerStatus[] = [
  'not_started',
  'preparing_documents',
  'ready_to_apply',
  'submitted',
  'waiting_for_response',
  'need_clarification',
  'need_to_contact_authority',
  'completed',
];

export const TrackerPage: React.FC<TrackerPageProps> = ({
  language,
  progressByScheme,
  onUpdateTracker,
  onNotify,
}) => {
  const strings = UI_STRINGS[language];
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get('scheme') || CURATED_SCHEMES[0].id;
  const scheme = CURATED_SCHEMES.find((s) => s.id === selectedId) || CURATED_SCHEMES[0];

  const progress = progressByScheme[scheme.id] || {
    schemeId: scheme.id,
    fitAnswers: {},
    documentStatuses: {},
    trackerStatus: 'not_started' as TrackerStatus,
    updatedAt: '',
  };

  const [noteWarning, setNoteWarning] = useState(false);

  const handleNoteChange = (val: string) => {
    if (containsSensitiveNumber(val)) {
      setNoteWarning(true);
    } else {
      setNoteWarning(false);
    }
    onUpdateTracker(scheme.id, { privateNote: val });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#10243A]">
            {strings.tracker.title}
          </h1>
          <p className="mt-1 text-sm text-[#667085]">{strings.tracker.subtitle}</p>
        </div>

        <select
          value={scheme.id}
          onChange={(e) => setSearchParams({ scheme: e.target.value })}
          aria-label="Select scheme to track"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#10243A] focus:border-[#0E918A]"
        >
          {CURATED_SCHEMES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name[language]}
            </option>
          ))}
        </select>
      </div>

      {/* Explicit Not-Live Notice */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-[#F2A65A]/50 bg-[#FFF4E5] px-4 py-3 text-xs font-semibold text-[#7C4105]">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{strings.tracker.localOnlyNotice}</span>
      </div>

      {/* 8-State Manual Progress Selector */}
      <section className="rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-xs">
        <h2 className="text-base font-bold text-[#10243A]">Current Personal Step</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {TRACKER_STATES.map((st, idx) => {
            const active = progress.trackerStatus === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => {
                  onUpdateTracker(scheme.id, { trackerStatus: st });
                  onNotify(`Personal status updated: ${strings.tracker.statuses[st]}`, 'success');
                }}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition ${
                  active
                    ? 'border-[#0E918A] bg-[#DDF4EF] text-[#0A5A56]'
                    : 'border-slate-200 bg-[#F8F6F0]/50 text-[#243244] hover:border-[#0E918A]/50'
                }`}
                aria-pressed={active}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                    active ? 'bg-[#0E918A] text-white' : 'bg-slate-200 text-[#10243A]'
                  }`}
                >
                  {idx + 1}
                </span>
                <span>{strings.tracker.statuses[st]}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Receipt Retention & Private Record */}
      <div className="grid gap-5 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-xs">
          <h2 className="text-base font-bold text-[#10243A]">
            {language === 'bn' ? 'আবেদনের পর কী রাখবেন' : language === 'hi' ? 'आवेदन के बाद क्या संभालें' : 'What to Retain After Applying'}
          </h2>
          <ul className="mt-3 space-y-2 text-xs text-[#243244]">
            {scheme.followUp.retainItems.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2 rounded-lg bg-[#F8F6F0] px-3 py-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0E918A]" />
                <span>{item[language]}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-2 text-xs">
            <label className="flex items-center gap-2.5 font-medium text-[#10243A]">
              <input
                type="checkbox"
                checked={Boolean(progress.retainedAcknowledgement)}
                onChange={(e) =>
                  onUpdateTracker(scheme.id, { retainedAcknowledgement: e.target.checked })
                }
                className="h-4 w-4 rounded accent-[#0E918A]"
              />
              <span>
                {language === 'bn'
                  ? 'আমি কাগজের রশিদটি নিরাপদে রেখেছি।'
                  : language === 'hi'
                  ? 'मैंने कागज़ की रसीद सुरक्षित रख ली है।'
                  : 'I have kept the paper acknowledgement slip safely.'}
              </span>
            </label>
            <label className="flex items-center gap-2.5 font-medium text-[#10243A]">
              <input
                type="checkbox"
                checked={Boolean(progress.retainedSmsAlert)}
                onChange={(e) =>
                  onUpdateTracker(scheme.id, { retainedSmsAlert: e.target.checked })
                }
                className="h-4 w-4 rounded accent-[#0E918A]"
              />
              <span>
                {language === 'bn'
                  ? 'আমি প্রাপ্ত সরকারি এসএমএস বার্তা সংরক্ষণ করেছি।'
                  : language === 'hi'
                  ? 'मैंने प्राप्त आधिकारिक SMS सुरक्षित रख लिया है।'
                  : 'I have saved any official SMS alert received.'}
              </span>
            </label>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-xs">
          <h2 className="text-base font-bold text-[#10243A]">
            {language === 'bn' ? 'ব্যক্তিগত তারিখ ও নোট' : language === 'hi' ? 'निजी तिथि व नोट' : 'Private Date & Reference Note'}
          </h2>
          <p className="mt-1 text-xs text-[#667085]">
            {language === 'bn'
              ? 'শুধু এই ব্রাউজারে সংরক্ষিত। আধার, ব্যাঙ্ক নম্বর বা ওটিপি লিখবেন না।'
              : language === 'hi'
              ? 'केवल इस डिवाइस पर सहेजा जाएगा। आधार, बैंक नंबर या OTP न लिखें।'
              : 'Stored only on this device. Do NOT type Aadhaar, bank account numbers, or OTPs.'}
          </p>

          <label className="mt-3 block text-xs font-semibold text-[#10243A]">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-[#0E918A]" />
              Date visited / submitted (optional)
            </span>
            <input
              type="date"
              value={progress.submittedDate || ''}
              onChange={(e) => onUpdateTracker(scheme.id, { submittedDate: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#F8F6F0]/60 px-3 py-2 text-xs text-[#10243A] focus:border-[#0E918A] focus:bg-white focus:outline-none"
            />
          </label>

          <label className="mt-3 block text-xs font-semibold text-[#10243A]">
            Private reminder note (optional)
            <textarea
              rows={3}
              value={progress.privateNote || ''}
              onChange={(e) => handleNoteChange(e.target.value)}
              placeholder="e.g., Asked at Borough counter; told to check bank seeding and return Tuesday."
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#F8F6F0]/60 px-3 py-2 text-xs font-normal text-[#10243A] focus:border-[#0E918A] focus:bg-white focus:outline-none"
            />
          </label>

          {noteWarning && (
            <div className="mt-2 flex items-start gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-[11px] font-semibold text-red-700">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>This looks like an ID or bank account number. Please remove sensitive numbers!</span>
            </div>
          )}
        </section>
      </div>

      {/* Follow-up & Delay Route */}
      <section className="rounded-2xl border border-[#0E918A]/25 bg-[#DDF4EF]/65 p-5 text-xs text-[#0A5A56]">
        <h2 className="text-sm font-bold">Official Follow-up & Delay Route</h2>
        <p className="mt-1.5 leading-relaxed">
          <strong>Channel:</strong> {scheme.followUp.channel[language]}
        </p>
        <p className="mt-1 leading-relaxed">
          <strong>If delayed or rejected:</strong> {scheme.followUp.delayOrIssueRoute[language]}
        </p>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <a
            href={scheme.followUp.officialTrackingUrl || scheme.applicationChannel.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E918A] px-4 py-2 font-semibold text-white hover:bg-[#0A706A]"
          >
            <span>Open Official Portal</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <Link
            to={`/print?scheme=${scheme.id}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#0E918A]/40 bg-white px-4 py-2 font-semibold text-[#0A5A56] hover:bg-[#10243A] hover:text-white"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>{strings.actions.printChecklist}</span>
          </Link>
        </div>
      </section>

      <DisclaimerBanner language={language} />
    </div>
  );
};
