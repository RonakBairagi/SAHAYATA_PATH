import React from 'react';

/**
 * Subtle, purposeful, GPU-accelerated animated civic background.
 * Features abstract document outlines, checklist marks, fine connecting lines,
 * faint multilingual typographic accents, and soft drifting gradients.
 * Automatically stays static when prefers-reduced-motion is enabled.
 */
export const AnimatedCivicBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Soft radial gradient depth washes */}
      <div
        className="animate-civic-a absolute -top-32 -left-24 h-[520px] w-[520px] rounded-full opacity-35"
        style={{
          background:
            'radial-gradient(circle, rgba(14,145,138,0.16) 0%, rgba(221,244,239,0.08) 45%, rgba(248,246,240,0) 75%)',
        }}
      />
      <div
        className="animate-civic-b absolute top-[28%] -right-28 h-[560px] w-[560px] rounded-full opacity-30"
        style={{
          background:
            'radial-gradient(circle, rgba(16,36,58,0.10) 0%, rgba(242,166,90,0.09) 48%, rgba(248,246,240,0) 74%)',
        }}
      />
      <div
        className="animate-civic-a absolute -bottom-36 left-[25%] h-[460px] w-[460px] rounded-full opacity-25"
        style={{
          background:
            'radial-gradient(circle, rgba(14,145,138,0.12) 0%, rgba(248,246,240,0) 70%)',
        }}
      />

      {/* Subtle architectural dot grid */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.14]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="civic-dots" x="0" y="0" width="36" height="36" patternUnits="userSpaceOnUse">
            <circle cx="1.5" cy="1.5" r="1" fill="#10243A" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#civic-dots)" />
      </svg>

      {/* Fine connecting flow lines */}
      <svg
        className="animate-civic-pulse absolute inset-0 h-full w-full opacity-25"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <path
          d="M-40 210 C 220 120, 380 340, 680 260 S 1120 120, 1480 230"
          stroke="#0E918A"
          strokeWidth="1"
          strokeDasharray="6 10"
        />
        <path
          d="M-60 660 C 260 540, 520 760, 860 610 S 1220 500, 1500 600"
          stroke="#10243A"
          strokeWidth="0.9"
          strokeDasharray="4 12"
        />
        <circle cx="290" cy="212" r="3" fill="#0E918A" />
        <circle cx="680" cy="260" r="3.5" fill="#F2A65A" />
        <circle cx="1115" cy="182" r="2.8" fill="#10243A" />
        <circle cx="480" cy="654" r="3" fill="#0E918A" />
        <circle cx="860" cy="610" r="3.5" fill="#10243A" />
      </svg>

      {/* Floating abstract document & checklist outlines */}
      <div className="animate-civic-float absolute top-[14%] left-[4%] hidden opacity-[0.14] md:block">
        <svg width="92" height="118" viewBox="0 0 92 118" fill="none">
          <rect x="2" y="2" width="88" height="114" rx="10" stroke="#10243A" strokeWidth="1.5" />
          <path d="M18 26h40M18 44h56M18 62h48M18 80h36" stroke="#10243A" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M62 82l5 5 10-12" stroke="#0E918A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      <div className="animate-civic-b absolute right-[5%] top-[18%] hidden opacity-[0.13] lg:block">
        <svg width="108" height="108" viewBox="0 0 108 108" fill="none">
          <rect x="8" y="8" width="92" height="92" rx="16" stroke="#0E918A" strokeWidth="1.4" transform="rotate(8 54 54)" />
          <circle cx="34" cy="36" r="5" stroke="#10243A" strokeWidth="1.4" />
          <path d="M46 36h28" stroke="#10243A" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="34" cy="56" r="5" stroke="#0E918A" strokeWidth="1.6" />
          <path d="M31.5 56l2 2 4-4.5M46 56h24" stroke="#0E918A" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="34" cy="76" r="5" stroke="#F2A65A" strokeWidth="1.5" />
          <path d="M46 76h20" stroke="#10243A" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </div>

      <div className="animate-civic-a absolute bottom-[12%] right-[12%] hidden opacity-[0.11] md:block">
        <svg width="78" height="98" viewBox="0 0 78 98" fill="none">
          <path d="M12 6h40l20 20v60a6 6 0 01-6 6H12a6 6 0 01-6-6V12a6 6 0 016-6z" stroke="#10243A" strokeWidth="1.4" />
          <path d="M52 6v20h20M18 46h42M18 60h34M18 74h22" stroke="#10243A" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </div>

      {/* Faint multilingual typographic fragments (Bengali, Devanagari, check) */}
      <div className="animate-civic-float absolute top-[46%] left-[7%] text-6xl font-semibold text-[#10243A]/[0.045]">
        প
      </div>
      <div className="animate-civic-b absolute bottom-[22%] left-[14%] text-5xl font-semibold text-[#0E918A]/[0.06]">
        स
      </div>
      <div className="animate-civic-a absolute top-[62%] right-[6%] text-5xl font-semibold text-[#10243A]/[0.04]">
        সহ
      </div>
      <div className="animate-civic-float absolute top-[10%] left-[44%] hidden text-4xl font-semibold text-[#0E918A]/[0.05] lg:block">
        ✓
      </div>
    </div>
  );
};
