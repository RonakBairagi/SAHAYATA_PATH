import React from 'react';
import { AlertCircle, CheckCircle2, HelpCircle } from 'lucide-react';
import { FitLabel, Language } from '../types/scheme';
import { UI_STRINGS } from '../data/i18n';

interface FitResultBadgeProps {
  label: FitLabel;
  language: Language;
  size?: 'sm' | 'lg';
}

export const FitResultBadge: React.FC<FitResultBadgeProps> = ({
  label,
  language,
  size = 'sm',
}) => {
  const strings = UI_STRINGS[language].labels;
  const padding = size === 'lg' ? 'px-4 py-2 text-sm' : 'px-2.5 py-1 text-xs';
  const iconSize = size === 'lg' ? 'h-4 w-4' : 'h-3.5 w-3.5';

  if (label === 'MAY_FIT') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border border-[#0E918A]/35 bg-[#DDF4EF] font-semibold tracking-wide text-[#0A5A56] ${padding}`}
      >
        <CheckCircle2 className={iconSize} aria-hidden="true" />
        <span>{strings.mayFit}</span>
      </span>
    );
  }

  if (label === 'CHECK_ONE_MORE_CONDITION') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border border-[#F2A65A]/55 bg-[#FFF4E5] font-semibold tracking-wide text-[#8A4A08] ${padding}`}
      >
        <AlertCircle className={iconSize} aria-hidden="true" />
        <span>{strings.checkOneMore}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-slate-100 font-semibold tracking-wide text-slate-700 ${padding}`}
    >
      <HelpCircle className={iconSize} aria-hidden="true" />
      <span>{strings.notEnoughInfo}</span>
    </span>
  );
};
