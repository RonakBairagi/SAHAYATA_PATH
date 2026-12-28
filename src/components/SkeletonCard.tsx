import React from 'react';

export const SkeletonCard: React.FC = () => (
  <div className="animate-pulse rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-xs">
    <div className="flex items-center justify-between">
      <div className="h-5 w-24 rounded-full bg-slate-200" />
      <div className="h-4 w-16 rounded bg-slate-200" />
    </div>
    <div className="mt-4 h-5 w-3/4 rounded bg-slate-200" />
    <div className="mt-2 h-4 w-full rounded bg-slate-100" />
    <div className="mt-1.5 h-4 w-5/6 rounded bg-slate-100" />
    <div className="mt-5 flex gap-2">
      <div className="h-9 w-28 rounded-xl bg-slate-200" />
      <div className="h-9 w-24 rounded-xl bg-slate-100" />
    </div>
  </div>
);
