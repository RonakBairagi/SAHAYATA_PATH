import React, { useState } from 'react';
import { Calendar, ExternalLink, Info } from 'lucide-react';
import { Language, SourceReference } from '../types/scheme';
import { UI_STRINGS } from '../data/i18n';
import { formatVerifiedDate, isSafeHttpUrl } from '../utils/formatters';

interface SourcePopoverProps {
  source: SourceReference;
  language: Language;
  explanatory?: boolean;
}

export const SourcePopover: React.FC<SourcePopoverProps> = ({
  source,
  language,
  explanatory = false,
}) => {
  const [open, setOpen] = useState(false);
  const strings = UI_STRINGS[language].labels;
  const safe = isSafeHttpUrl(source.url);

  return (
    <div className="relative inline-flex flex-wrap items-center gap-2 text-xs text-[#667085]">
      <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-medium text-[#243244]">
        <Calendar className="h-3 w-3 text-[#0E918A]" aria-hidden="true" />
        {strings.verifiedOn}: {formatVerifiedDate(source.lastVerifiedDate)}
      </span>
      {safe && (
        <a
          href={source.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-medium text-[#0E918A] underline-offset-2 hover:underline"
        >
          {source.name}
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      )}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-[#667085] hover:bg-slate-100 hover:text-[#10243A]"
        aria-expanded={open}
        aria-label="Source verification note"
      >
        <Info className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      {open && (
        <div className="absolute top-full left-0 z-30 mt-1.5 w-72 rounded-xl border border-slate-200 bg-white p-3 text-xs text-[#243244] shadow-lg">
          <div className="font-semibold text-[#10243A]">
            {language === 'bn' ? 'সূত্রের স্বচ্ছতা' : language === 'hi' ? 'स्रोत की पारदर्शिता' : 'Source transparency'}
          </div>
          <p className="mt-1 text-[#667085]">
            {source.recordMode === 'live_myscheme'
              ? language === 'bn'
                ? 'সংযুক্ত সরকারি API থেকে সংগৃহীত।'
                : language === 'hi'
                ? 'कनेक्टेड आधिकारिक API से प्राप्त।'
                : 'Retrieved from connected official API.'
              : language === 'bn'
              ? 'সরকারি পোর্টালের তথ্যের ভিত্তিতে সংকলিত ডেমো রেকর্ড। আবেদনের আগে সর্বশেষ সরকারি নির্দেশিকা যাচাই করুন।'
              : language === 'hi'
              ? 'आधिकारिक पोर्टल संदर्भों से तैयार डेमो रिकॉर्ड। आवेदन से पहले नवीनतम सरकारी आदेश जांचें।'
              : 'Curated demo record prepared from public official portal references. Always confirm latest government orders before applying.'}
          </p>
          {explanatory && (
            <p className="mt-1.5 rounded-lg bg-[#FFF4E5] px-2 py-1 text-[11px] text-[#7C4105]">
              {strings.explanatoryTranslation}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
