import React from 'react';
import { Users, X } from 'lucide-react';
import { Language } from '../types/scheme';
import { UI_STRINGS } from '../data/i18n';

interface HelperModeBarProps {
  language: Language;
  onExit: () => void;
}

export const HelperModeBar: React.FC<HelperModeBarProps> = ({ language, onExit }) => {
  const hb = UI_STRINGS[language].helperBar;
  return (
    <div className="no-print border-b border-[#0E918A]/30 bg-[#DDF4EF] px-4 py-2 text-[#0A5A56]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
        <div className="flex items-start gap-2">
          <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#0E918A]" aria-hidden="true" />
          <div>
            <span className="font-bold">{hb.title}</span> — <span>{hb.desc}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1 rounded-lg border border-[#0E918A]/35 bg-white px-2.5 py-1 text-xs font-semibold text-[#0A5A56] hover:bg-[#0E918A] hover:text-white transition"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{hb.exit}</span>
        </button>
      </div>
    </div>
  );
};
