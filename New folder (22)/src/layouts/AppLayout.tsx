import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Building2,
  ClipboardCheck,
  FileCheck2,
  HelpCircle,
  Home,
  LayoutDashboard,
  Menu,
  MessageSquareText,
  Printer,
  RotateCcw,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { AppConfigStatus, Language } from '../types/scheme';
import { UI_STRINGS } from '../data/i18n';
import { AnimatedCivicBackground } from '../components/AnimatedCivicBackground';
import { BrandLogo } from '../components/BrandLogo';
import { DataModeBadge } from '../components/DataModeBadge';
import { HelperModeBar } from '../components/HelperModeBar';

interface AppLayoutProps {
  children: React.ReactNode;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  helperMode: boolean;
  onToggleHelperMode: () => void;
  simpleLanguage: boolean;
  onToggleSimpleLanguage: () => void;
  config: AppConfigStatus;
  onResetProgress: () => void;
}

const LANGUAGES: { code: Language; label: string; native: string }[] = [
  { code: 'bn', label: 'Bengali', native: 'বাংলা' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'en', label: 'English', native: 'EN' },
];

export const AppLayout: React.FC<AppLayoutProps> = ({
  children,
  language,
  onLanguageChange,
  helperMode,
  onToggleHelperMode,
  simpleLanguage,
  onToggleSimpleLanguage,
  config,
  onResetProgress,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const strings = UI_STRINGS[language];
  const isLanding = location.pathname === '/';

  const navItems = [
    { to: '/', label: strings.nav.home, icon: Home },
    { to: '/dashboard', label: strings.nav.dashboard, icon: LayoutDashboard },
    { to: '/schemes', label: strings.nav.schemes, icon: Search },
    { to: '/fit-check', label: strings.nav.fitCheck, icon: ClipboardCheck },
    { to: '/documents', label: strings.nav.documents, icon: FileCheck2 },
    { to: '/offices', label: strings.nav.offices, icon: Building2 },
    { to: '/tracker', label: strings.nav.tracker, icon: Sparkles },
    { to: '/print', label: strings.nav.print, icon: Printer },
    { to: '/assistant', label: strings.nav.assistant, icon: MessageSquareText },
    { to: '/about', label: strings.nav.about, icon: BookOpen },
  ];

  return (
    <div
      className={`relative min-h-screen bg-[#F8F6F0] text-[#243244] ${
        helperMode ? 'helper-mode-active' : ''
      } ${simpleLanguage ? 'simple-lang-active' : ''}`}
    >
      <AnimatedCivicBackground />

      {/* Accessible skip link for keyboard navigation */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-[#0E918A] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:shadow-lg"
      >
        {language === 'bn' ? 'মূল বিষয়ে যান' : language === 'hi' ? 'मुख्य सामग्री पर जाएं' : 'Skip to main content'}
      </a>

      {/* Top Navigation Bar */}
      <header className="no-print sticky top-0 z-40 border-b border-white/10 bg-[#0B1728]/95 text-white backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            {!isLanding && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white hover:bg-white/15 lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
            )}
            <Link to="/" className="shrink-0 focus-visible:outline-[#DDF4EF]">
              <BrandLogo subtitle={strings.tagline} />
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden xl:block">
              <DataModeBadge mode={config.dataMode} language={language} compact />
            </div>

            {/* Simple Language Toggle */}
            <button
              type="button"
              onClick={onToggleSimpleLanguage}
              className={`hidden items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition md:inline-flex ${
                simpleLanguage
                  ? 'border-[#0E918A] bg-[#0E918A] text-white'
                  : 'border-white/15 bg-white/5 text-white/85 hover:bg-white/15'
              }`}
              aria-pressed={simpleLanguage}
            >
              <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{strings.actions.simpleMode}</span>
            </button>

            {/* Helper Mode Toggle */}
            <button
              type="button"
              onClick={onToggleHelperMode}
              className={`hidden items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition sm:inline-flex ${
                helperMode
                  ? 'border-[#F2A65A] bg-[#F2A65A] text-[#0B1728]'
                  : 'border-white/15 bg-white/5 text-white/85 hover:bg-white/15'
              }`}
              aria-pressed={helperMode}
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden md:inline">{language === 'bn' ? 'সহায়ক মোড' : language === 'hi' ? 'हेल्पर मोड' : 'Helper Mode'}</span>
            </button>

            {/* Prominent Language Switcher */}
            <div
              role="group"
              aria-label="Language selector"
              className="inline-flex items-center rounded-lg border border-white/15 bg-white/5 p-0.5"
            >
              {LANGUAGES.map((l) => {
                const active = language === l.code;
                return (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => onLanguageChange(l.code)}
                    className={`rounded-md px-2 py-1 text-xs font-semibold transition ${
                      active
                        ? 'bg-[#0E918A] text-white shadow-xs'
                        : 'text-white/75 hover:bg-white/10 hover:text-white'
                    }`}
                    aria-pressed={active}
                    title={l.label}
                  >
                    {l.native}
                  </button>
                );
              })}
            </div>

            {isLanding && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white hover:bg-white/15 lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>

        {/* Landing secondary quick nav strip (desktop) */}
        {isLanding && (
          <nav
            aria-label="Primary navigation"
            className="hidden border-t border-white/10 bg-[#10243A]/90 lg:block"
          >
            <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-2">
              <div className="flex items-center gap-1">
                {navItems.slice(1).map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
                  >
                    <item.icon className="h-3.5 w-3.5 text-[#DDF4EF]/80" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                ))}
              </div>
              <DataModeBadge mode={config.dataMode} language={language} compact />
            </div>
          </nav>
        )}
      </header>

      {/* Active Helper Mode Banner */}
      {helperMode && <HelperModeBar language={language} onExit={onToggleHelperMode} />}

      {/* Mobile slide-over navigation drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0B1728]/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-[#10243A] text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
              <BrandLogo subtitle="Team_IdeoVant" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-white/80 hover:bg-white/10"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? 'bg-[#0E918A] text-white shadow-sm'
                        : 'text-white/80 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>
            <div className="space-y-2 border-t border-white/10 p-3">
              <button
                type="button"
                onClick={() => {
                  onToggleHelperMode();
                  setMobileMenuOpen(false);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10"
              >
                <Users className="h-3.5 w-3.5" />
                <span>{strings.actions.helperMode}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setMobileMenuOpen(false);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs text-white/70 hover:bg-white/10 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{strings.actions.resetDemo}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Layout */}
      <div className="relative z-10 mx-auto flex max-w-7xl">
        {/* Persistent Desktop Side Navigation (inside workspace routes) */}
        {!isLanding && (
          <aside className="no-print hidden w-60 shrink-0 lg:block">
            <div className="sticky top-20 p-4">
              <nav aria-label="Workspace navigation" className="space-y-1 rounded-2xl border border-[#10243A]/10 bg-white/90 p-2.5 shadow-sm backdrop-blur-xs">
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                        isActive
                          ? 'bg-[#10243A] text-white shadow-xs'
                          : 'text-[#243244] hover:bg-[#DDF4EF]/60 hover:text-[#10243A]'
                      }`
                    }
                  >
                    <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                ))}
                <div className="mt-3 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={onResetProgress}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#667085] hover:bg-slate-100 hover:text-[#10243A]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="truncate">{strings.actions.resetDemo}</span>
                  </button>
                </div>
              </nav>

              <div className="mt-3 rounded-2xl border border-[#0E918A]/20 bg-[#DDF4EF]/70 p-3.5 text-xs text-[#0A5A56]">
                <div className="font-semibold">Privacy first</div>
                <p className="mt-1 leading-relaxed">{strings.labels.privacyWarning}</p>
              </div>
            </div>
          </aside>
        )}

        <main id="main-content" tabIndex={-1} className={`min-w-0 flex-1 outline-none ${isLanding ? 'w-full' : 'px-4 py-6 sm:px-6 lg:px-6'}`}>
          {children}
        </main>
      </div>

      {/* Footer */}
      <footer className="no-print relative z-10 mt-12 border-t border-[#10243A]/10 bg-[#0B1728] text-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="grid gap-8 md:grid-cols-3">
            <div>
              <BrandLogo subtitle={strings.tagline} />
              <p className="mt-3 max-w-xs text-xs leading-relaxed text-white/70">
                {strings.labels.disclaimerFull}
              </p>
            </div>
            <div>
              <div className="text-xs font-semibold tracking-wider text-[#DDF4EF] uppercase">
                Verified Official Portals
              </div>
              <ul className="mt-3 space-y-1.5 text-xs text-white/75">
                <li>
                  <a href="https://www.myscheme.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-[#DDF4EF] hover:underline">
                    myScheme (National Portal)
                  </a>
                </li>
                <li>
                  <a href="https://socialsecurity.wb.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-[#DDF4EF] hover:underline">
                    WB Social Security Portal
                  </a>
                </li>
                <li>
                  <a href="https://swasthyasathi.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-[#DDF4EF] hover:underline">
                    Swasthya Sathi Portal
                  </a>
                </li>
                <li>
                  <a href="https://food.wb.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-[#DDF4EF] hover:underline">
                    Khadya Sathi (Food & Supplies)
                  </a>
                </li>
                <li>
                  <a href="https://bsk.wb.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-[#DDF4EF] hover:underline">
                    Bangla Sahayata Kendra (BSK)
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <div className="text-xs font-semibold tracking-wider text-[#DDF4EF] uppercase">
                Academic Project Context
              </div>
              <p className="mt-3 text-xs leading-relaxed text-white/75">
                Built for <strong>ESD Design Thinking</strong> at <strong>Techno India University</strong> (TalentFarm / IdeaLabs) by <strong>Team_IdeoVant</strong>.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <DataModeBadge mode={config.dataMode} language={language} compact />
                <Link
                  to="/about"
                  className="inline-flex items-center rounded-full border border-white/20 px-2.5 py-1 text-[11px] font-medium text-white/85 hover:bg-white/10"
                >
                  Research & Limitations
                </Link>
              </div>
            </div>
          </div>
          <div className="mt-8 border-t border-white/10 pt-4 text-center text-[11px] text-white/55">
            Sahayata Path Prototype · Independent civic-guidance concept (not a government website). Last curated record verification: 27 Dec 2026.
          </div>
        </div>
      </footer>
    </div>
  );
};
