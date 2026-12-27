import React from 'react';
import { Database, Radio } from 'lucide-react';
import { Language } from '../types/scheme';
import { UI_STRINGS } from '../data/i18n';

interface DataModeBadgeProps {
  mode: 'demo' | 'live_myscheme';
  language: Language;
  compact?: boolean;
}

export const DataModeBadge: React.FC<DataModeBadgeProps> = ({
  mode,
  language,
  compact = false,
}) => {
  const strings = UI_STRINGS[language].labels;

  if (mode === 'live_myscheme') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0E918A]/40 bg-[#DDF4EF] px-2.5 py-1 text-[11px] font-semibold text-[#0A5A56]">
        <Radio className="h-3 w-3" aria-hidden="true" />
        <span>{compact ? 'LIVE API' : strings.liveBadge}</span>
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border border-[#F2A65A]/50 bg-[#FFF4E5] px-2.5 py-1 text-[11px] font-semibold text-[#7C4105]"
      title={strings.demoBadge}
    >
      <Database className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span className={compact ? 'truncate max-w-[140px]' : ''}>
        {compact ? (language === 'bn' ? 'ডেমো তথ্য' : language === 'hi' ? 'डेमो डेटा' : 'DEMO DATA') : strings.demoBadge}
      </span>
    </span>
  );
};
