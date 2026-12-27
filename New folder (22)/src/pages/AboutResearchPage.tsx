import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Database,
  Layers,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { AppConfigStatus, Language } from '../types/scheme';
import { RESEARCH_OVERVIEW } from '../data/research';

interface AboutResearchPageProps {
  language: Language;
  config: AppConfigStatus;
}

export const AboutResearchPage: React.FC<AboutResearchPageProps> = ({ config }) => {
  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-[#10243A] p-6 text-white shadow-md">
        <div className="text-xs font-semibold tracking-wider text-[#DDF4EF] uppercase">
          ESD Design Thinking · Techno India University · TalentFarm / IdeaLabs
        </div>
        <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
          Sahayata Path — Research Evidence & 3-Minute Demo Guide
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-white/80">
          By <strong>{RESEARCH_OVERVIEW.team}</strong>: {RESEARCH_OVERVIEW.members.join(', ')}
        </p>
      </div>

      {/* 3-Minute Demo Script */}
      <section className="rounded-2xl border border-[#0E918A]/30 bg-[#DDF4EF]/65 p-5">
        <h2 className="text-base font-bold text-[#0A5A56]">
          Suggested 3-Minute Live Demo Flow
        </h2>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 text-xs text-[#0A5A56]">
          {[
            { t: '1. Discover (20s)', d: 'Open Schemes, show DEMO badge & official source date, pick Lakshmir Bhandar.' },
            { t: '2. Fit Check (45s)', d: 'Answer questions incl. "Not sure" on bank seeding → show CHECK ONE MORE CONDITION (never approval).' },
            { t: '3. Docs & Office (45s)', d: 'Mark name spelling & bank link checks; view verified helpline & questions to ask.' },
            { t: '4. Print & Follow-up (40s)', d: 'Toggle 1-page printable checklist & blank template; show manual tracker & Assistant.' },
          ].map((item) => (
            <div key={item.t} className="rounded-xl bg-white/85 p-3">
              <div className="font-bold text-[#10243A]">{item.t}</div>
              <p className="mt-1 text-[#475467]">{item.d}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to="/schemes" className="inline-flex items-center gap-1 rounded-lg bg-[#0E918A] px-3 py-1.5 text-xs font-semibold text-white">
            Start Demo <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link to="/print?scheme=lakshmir-bhandar" className="inline-flex items-center gap-1 rounded-lg border border-[#0E918A]/40 bg-white px-3 py-1.5 text-xs font-semibold text-[#0A5A56]">
            Open Printable Sheet
          </Link>
        </div>
      </section>

      {/* Problem & HMW */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-xs">
          <h2 className="text-base font-bold text-[#10243A]">Refined Problem Statement</h2>
          <p className="mt-2 text-xs leading-relaxed text-[#243244]">
            {RESEARCH_OVERVIEW.refinedProblem}
          </p>
          <div className="mt-4 rounded-xl bg-[#FFF4E5] p-3 text-xs text-[#7C4105]">
            <div className="font-bold uppercase tracking-wide text-[10px]">How Might We…?</div>
            <p className="mt-1 font-medium">{RESEARCH_OVERVIEW.hmwQuestion}</p>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-xs">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#10243A]">
            <Database className="h-4 w-4 text-[#0E918A]" />
            <span>Integration Status (Live vs Demo)</span>
          </h2>
          <ul className="mt-3 space-y-2 text-xs text-[#243244]">
            <li className="flex items-center justify-between rounded-lg bg-[#F8F6F0] px-3 py-2">
              <span>Scheme Catalogue Provider</span>
              <span className="font-bold text-[#8A4A08]">
                {config.mySchemeConfigured ? 'Live myScheme Adapter' : 'Curated Demo Mode'}
              </span>
            </li>
            <li className="flex items-center justify-between rounded-lg bg-[#F8F6F0] px-3 py-2">
              <span>Eligibility Fit Engine</span>
              <span className="font-bold text-[#0A5A56]">Deterministic (Local + API)</span>
            </li>
            <li className="flex items-center justify-between rounded-lg bg-[#F8F6F0] px-3 py-2">
              <span>Sahayata Assistant (Gemini)</span>
              <span className={`font-bold ${config.geminiConfigured ? 'text-[#0A5A56]' : 'text-[#8A4A08]'}`}>
                {config.geminiConfigured ? `Live (${config.geminiModel})` : 'Grounded Local Fallback'}
              </span>
            </li>
            <li className="flex items-center justify-between rounded-lg bg-[#F8F6F0] px-3 py-2">
              <span>Google Maps Platform</span>
              <span className="font-bold text-[#667085]">
                {config.mapsConfigured ? 'Configured' : 'Fallback Contact Cards'}
              </span>
            </li>
          </ul>
        </section>
      </div>

      {/* Three Separate Research Participants */}
      <section className="rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-xs">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-[#0E918A]" />
          <h2 className="text-base font-bold text-[#10243A]">
            Anonymous Field Research Participants (Kept Separate)
          </h2>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {RESEARCH_OVERVIEW.participants.map((p) => (
            <div key={p.code} className="rounded-xl border border-slate-200 bg-[#F8F6F0]/60 p-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#10243A]">{p.code}</span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${p.role.includes('Primary') ? 'bg-[#0E918A] text-white' : 'bg-slate-200 text-[#10243A]'}`}>
                  {p.role}
                </span>
              </div>
              <div className="mt-1 font-semibold text-[#475467]">{p.profile}</div>
              <p className="mt-2 leading-relaxed text-[#243244]">{p.evidence}</p>
              <p className="mt-2 border-t border-slate-200 pt-1.5 text-[10px] text-[#667085]">
                {p.notRecorded}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Concept Selection Scores */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-xs">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#10243A]">
            <Award className="h-4 w-4 text-[#0E918A]" />
            <span>Weighted Concept Scores (D 45% · F 30% · V 25%)</span>
          </h2>
          <div className="mt-3 space-y-2.5 text-xs">
            {RESEARCH_OVERVIEW.weightedConceptScores.map((c) => (
              <div key={c.name} className={`rounded-xl border p-3 ${c.selected ? 'border-[#0E918A] bg-[#DDF4EF]/55' : 'border-slate-200 bg-[#F8F6F0]/50'}`}>
                <div className="flex items-center justify-between font-bold text-[#10243A]">
                  <span>{c.name}</span>
                  <span>{c.total.toFixed(2)} / 5</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full ${c.selected ? 'bg-[#0E918A]' : 'bg-slate-400'}`}
                    style={{ width: `${(c.total / 5) * 100}%` }}
                  />
                </div>
                <div className="mt-1 text-[10px] text-[#667085]">
                  Raw scores — Desirability: {c.d}, Feasibility: {c.f}, Viability: {c.v}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-xs">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#10243A]">
            <Layers className="h-4 w-4 text-[#0E918A]" />
            <span>Eight Ideation Concepts (Max 30)</span>
          </h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[#667085]">
                  <th className="py-1.5 pr-2">Idea</th>
                  <th className="py-1.5 pr-2">Origin</th>
                  <th className="py-1.5 pr-2 text-right">Score</th>
                  <th className="py-1.5 text-right">Rank</th>
                </tr>
              </thead>
              <tbody>
                {RESEARCH_OVERVIEW.eightIdeas.map((i) => (
                  <tr key={i.id} className={i.id === 3 ? 'bg-[#DDF4EF]/50 font-semibold text-[#0A5A56]' : 'border-b border-slate-100'}>
                    <td className="py-1.5 pr-2">{i.name}</td>
                    <td className="py-1.5 pr-2 text-[11px] text-[#667085]">{i.origin}</td>
                    <td className="py-1.5 pr-2 text-right">{i.total}/30</td>
                    <td className="py-1.5 text-right">{i.rank}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Limitations & Validation Plan */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#F2A65A]/40 bg-[#FFF4E5]/70 p-5 text-xs text-[#7C4105]">
          <h2 className="flex items-center gap-2 text-sm font-bold">
            <AlertCircle className="h-4 w-4" />
            <span>Evidence Limits & Honesty Disclosures</span>
          </h2>
          <ul className="mt-2.5 space-y-1.5 list-disc pl-4">
            {RESEARCH_OVERVIEW.limitations.map((l, idx) => (
              <li key={idx}>{l}</li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-[#0E918A]/25 bg-white/95 p-5 text-xs text-[#243244] shadow-xs">
          <h2 className="flex items-center gap-2 text-sm font-bold text-[#10243A]">
            <ClipboardCheck className="h-4 w-4 text-[#0E918A]" />
            <span>Proposed Validation Plan (Not Yet Tested)</span>
          </h2>
          <ul className="mt-2.5 space-y-1.5">
            {RESEARCH_OVERVIEW.validationPlan.map((v, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0E918A]" />
                <span>{v}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-[#F8F6F0] px-3 py-2 text-[11px] font-medium text-[#10243A]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0E918A]" />
            <span>This prototype does not claim validated real-world impact or government approval.</span>
          </div>
        </section>
      </div>
    </div>
  );
};
