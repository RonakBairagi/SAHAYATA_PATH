import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { Language } from '../types/scheme';
import { UI_STRINGS } from '../data/i18n';

interface DisclaimerBannerProps {
  language: Language;
  compact?: boolean;
}

export const DisclaimerBanner: React.FC<DisclaimerBannerProps> = ({
  language,
  compact = false,
}) => {
  const strings = UI_STRINGS[language].labels;
  return (
    <div
      role="note"
      className="flex items-start gap-2.5 rounded-xl border border-[#10243A]/15 bg-white/85 px-3.5 py-2.5 text-xs text-[#243244] shadow-xs"
    >
      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0E918A]" aria-hidden="true" />
      <p className="leading-relaxed">
        {compact ? strings.disclaimerShort : strings.disclaimerFull}
      </p>
    </div>
  );
};
