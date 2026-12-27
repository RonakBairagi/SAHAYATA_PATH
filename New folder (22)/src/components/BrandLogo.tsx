import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  darkText?: boolean;
  subtitle?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  compact = false,
  darkText = false,
  subtitle,
}) => {
  return (
    <div className="inline-flex items-center gap-2.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#10243A] shadow-sm ring-1 ring-white/15">
        <svg width="24" height="24" viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path
            d="M7 25C11 16 18 11 28 11"
            stroke="#0E918A"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <circle cx="7" cy="25" r="3" fill="#F2A65A" />
          <path
            d="M21 11.5l3 3 5.5-6"
            stroke="#DDF4EF"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className={`text-[15px] font-bold tracking-tight ${darkText ? 'text-[#10243A]' : 'text-white'}`}>
            Sahayata Path
          </div>
          {subtitle && (
            <div className={`text-[11px] font-medium ${darkText ? 'text-[#667085]' : 'text-[#DDF4EF]/80'}`}>
              {subtitle}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
