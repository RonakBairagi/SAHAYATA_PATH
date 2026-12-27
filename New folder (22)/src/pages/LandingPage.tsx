import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  FileCheck2,
  HeartPulse,
  GraduationCap,
  Landmark,
  Lock,
  MessageSquareText,
  Printer,
  ShieldCheck,
  Users,
  Utensils,
  Briefcase,
  Search,
  Sparkles,
} from 'lucide-react';
import { AppConfigStatus, Language } from '../types/scheme';
import { UI_STRINGS } from '../data/i18n';
import { RESEARCH_OVERVIEW } from '../data/research';
import { DisclaimerBanner } from '../components/DisclaimerBanner';
import { DataModeBadge } from '../components/DataModeBadge';

interface LandingPageProps {
  language: Language;
  config: AppConfigStatus;
  activeSchemeId: string;
  onEnableHelperMode: () => void;
}

const FAQS = [
  {
    q: {
      en: 'Is Sahayata Path an official government portal?',
      bn: 'সহায়তা পথ কি কোনো সরকারি পোর্টাল?',
      hi: 'क्या सहायता पथ कोई आधिकारिक सरकारी पोर्टल है?',
    },
    a: {
      en: 'No. Sahayata Path is an independent Design Thinking guidance prototype by Team_IdeoVant (Techno India University). It never approves applications or confirms final eligibility. Always verify rules on official government portals.',
      bn: 'না। সহায়তা পথ হলো টেকনো ইন্ডিয়া ইউনিভার্সিটির Team_IdeoVant-এর একটি স্বাধীন সহায়তা প্রোটোটাইপ। এটি আবেদন অনুমোদন করে না। সব নিয়ম সরকারি পোর্টালে যাচাই করুন।',
      hi: 'नहीं। सहायता पथ टेक्नो इंडिया यूनिवर्सिटी की Team_IdeoVant द्वारा निर्मित एक स्वतंत्र मार्गदर्शन प्रोटोटाइप है। यह आवेदन स्वीकृत नहीं करता। हमेशा आधिकारिक पोर्टल पर पुष्टि करें।',
    },
  },
  {
    q: {
      en: 'Do I need to enter my Aadhaar number or bank details?',
      bn: 'আমাকে কি আধার নম্বর বা ব্যাঙ্ক অ্যাকাউন্ট নম্বর দিতে হবে?',
      hi: 'क्या मुझे आधार नंबर या बैंक विवरण देना होगा?',
    },
    a: {
      en: 'Never. Sahayata Path follows privacy-by-default. It only helps you check what to verify on your own documents — no Aadhaar, bank account numbers, OTPs, passwords, or document photos are ever collected.',
      bn: 'কখনোই না। সহায়তা পথ গোপনীয়তা বজায় রাখে। এখানে কোনো আধার নম্বর, ব্যাঙ্ক নম্বর, ওটিপি, পাসওয়ার্ড বা নথির ছবি নেওয়া হয় না।',
      hi: 'कभी नहीं। सहायता पथ गोपनीयता-प्रथम है। यहाँ कोई आधार नंबर, बैंक खाता नंबर, OTP, पासवर्ड या दस्तावेज फोटो नहीं लिया जाता।',
    },
  },
  {
    q: {
      en: 'What does "MAY FIT" mean?',
      bn: '“সম্ভবত প্রযোজ্য (MAY FIT)” এর মানে কী?',
      hi: '“संभवतः उपयुक्त (MAY FIT)” का क्या अर्थ है?',
    },
    a: {
      en: 'It only means your answers appear consistent with the basic listed conditions. It is NOT official approval or guaranteed eligibility. Only the relevant department can decide eligibility.',
      bn: 'এর মানে শুধু এই যে আপনার উত্তরগুলো তালিকাভুক্ত প্রাথমিক শর্তের সাথে মিলছে। এটি কোনো অনুমোদন বা নিশ্চিত যোগ্যতা নয়।',
      hi: 'इसका अर्थ केवल यह है कि आपके उत्तर सूचीबद्ध बुनियादी शर्तों के अनुरूप हैं। यह आधिकारिक स्वीकृति या गारंटी नहीं है।',
    },
  },
  {
    q: {
      en: 'Can I use Sahayata Path without a smartphone or with a local helper?',
      bn: 'স্মার্টফোন ছাড়া বা স্থানীয় সহায়কের সাথে এটি কি ব্যবহার করা যাবে?',
      hi: 'क्या इसे बिना स्मार्टफोन या स्थानीय सहायक के साथ उपयोग किया जा सकता है?',
    },
    a: {
      en: 'Yes. Print any 1-page checklist (or the blank template) in black & white or colour, or turn on Community Helper Mode for larger text and calm step-by-step explanations.',
      bn: 'হ্যাঁ। যেকোনো ১-পৃষ্ঠার চেকলিস্ট (বা ফাঁকা টেমপ্লেট) সাদাকালো বা রঙিনে প্রিন্ট করতে পারেন, অথবা কমিউনিটি হেল্পার মোড চালু করতে পারেন।',
      hi: 'हाँ। किसी भी 1-पृष्ठ चेकलिस्ट (या खाली टेम्पलेट) को प्रिंट करें, या कम्युनिटी हेल्पर मोड चालू करें।',
    },
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  language,
  config,
  activeSchemeId,
  onEnableHelperMode,
}) => {
  const strings = UI_STRINGS[language];
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const featuredCategories = [
    { id: 'women_child', label: { en: 'Women & Child', bn: 'নারী ও শিশু', hi: 'महिला एवं बाल' }, icon: Users, color: 'bg-[#FFF4E5] text-[#8A4A08]' },
    { id: 'health', label: { en: 'Health', bn: 'স্বাস্থ্য', hi: 'स्वास्थ्य' }, icon: HeartPulse, color: 'bg-[#DDF4EF] text-[#0A5A56]' },
    { id: 'food_ration', label: { en: 'Food & Ration', bn: 'খাদ্য ও রেশন', hi: 'खाद्य एवं राशन' }, icon: Utensils, color: 'bg-sky-50 text-sky-800' },
    { id: 'pension', label: { en: 'Pension', bn: 'পেনশন', hi: 'पेंशन' }, icon: Landmark, color: 'bg-indigo-50 text-indigo-800' },
    { id: 'education', label: { en: 'Education', bn: 'শিক্ষা', hi: 'शिक्षा' }, icon: GraduationCap, color: 'bg-amber-50 text-amber-800' },
    { id: 'employment', label: { en: 'Livelihood & Work', bn: 'কর্মসংস্থান ও জীবিকা', hi: 'रोजगार एवं आजीविका' }, icon: Briefcase, color: 'bg-slate-100 text-[#10243A]' },
  ];

  const stageIcons = [Search, ClipboardCheck, FileCheck2, Building2, CheckCircle2, Sparkles];

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative overflow-hidden px-4 pt-10 pb-14 sm:px-6 sm:pt-14 lg:pt-16">
        <div className="mx-auto max-w-7xl">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0E918A]/30 bg-[#DDF4EF]/90 px-3 py-1 text-xs font-semibold text-[#0A5A56]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {strings.landing.eyebrow}
                </span>
                <DataModeBadge mode={config.dataMode} language={language} compact />
              </div>

              <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-[#10243A] sm:text-4xl lg:text-5xl lg:leading-[1.12]">
                {strings.landing.headline}
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#475467] sm:text-lg">
                {strings.landing.subheadline}
              </p>

              {/* Primary CTAs */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to="/schemes"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0E918A] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-[#0E918A]/20 transition hover:bg-[#0A706A]"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                  <span>{strings.actions.findMyScheme}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <Link
                  to={`/documents?scheme=${encodeURIComponent(activeSchemeId)}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#10243A]/20 bg-white px-5 py-3 text-sm font-semibold text-[#10243A] shadow-xs transition hover:border-[#0E918A] hover:bg-[#DDF4EF]/40"
                >
                  <FileCheck2 className="h-4 w-4 text-[#0E918A]" aria-hidden="true" />
                  <span>{strings.actions.continueChecklist}</span>
                </Link>

                <button
                  type="button"
                  onClick={onEnableHelperMode}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-[#10243A] underline-offset-4 hover:underline"
                >
                  <Users className="h-4 w-4 text-[#F2A65A]" aria-hidden="true" />
                  <span>{strings.actions.helperMode}</span>
                </button>
              </div>

              <p className="mt-4 flex items-center gap-1.5 text-xs text-[#667085]">
                <Lock className="h-3.5 w-3.5 text-[#0E918A]" aria-hidden="true" />
                <span>{strings.landing.trustNote}</span>
              </p>

              <div className="mt-5 max-w-2xl">
                <DisclaimerBanner language={language} compact />
              </div>
            </motion.div>

            {/* Right Interactive Preview Card */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl border border-[#10243A]/12 bg-white/95 p-5 shadow-xl shadow-[#10243A]/8 backdrop-blur-sm sm:p-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                  <div>
                    <div className="text-[11px] font-semibold tracking-wider text-[#0E918A] uppercase">
                      Sample 1-Page Pathway
                    </div>
                    <div className="text-base font-bold text-[#10243A]">
                      {language === 'bn' ? 'লক্ষ্মীর ভাণ্ডার (ডেমো উদাহরণ)' : language === 'hi' ? 'लक्ष्मीर भंडार (डेमो उदाहरण)' : 'Lakshmir Bhandar (Demo Path)'}
                    </div>
                  </div>
                  <span className="rounded-full bg-[#FFF4E5] px-2.5 py-1 text-[10px] font-bold text-[#8A4A08]">
                    CHECKLIST
                  </span>
                </div>

                <ol className="mt-4 space-y-2.5">
                  {[
                    {
                      step: '1',
                      title: language === 'bn' ? 'ফিট-চেক (অনুমোদন নয়)' : language === 'hi' ? 'फिट-चेक (स्वीकृति नहीं)' : 'Fit Check (Never approval)',
                      status: language === 'bn' ? 'যাচাই বাকি' : language === 'hi' ? 'जांच शेष' : 'Check 1 condition',
                      tone: 'bg-[#FFF4E5] text-[#8A4A08]',
                    },
                    {
                      step: '2',
                      title: language === 'bn' ? 'বানান ও ব্যাঙ্ক সিডিং মিলান' : language === 'hi' ? 'वर्तनी व बैंक सीडिंग जांचें' : 'Verify name spelling & DBT link',
                      status: language === 'bn' ? 'প্রস্তুত হচ্ছে' : language === 'hi' ? 'तैयारी में' : '2 checks pending',
                      tone: 'bg-slate-100 text-[#10243A]',
                    },
                    {
                      step: '3',
                      title: language === 'bn' ? 'সঠিক অফিস ও প্রশ্ন' : language === 'hi' ? 'सही कार्यालय व प्रश्न' : 'Verified portal & office questions',
                      status: language === 'bn' ? 'প্রস্তুত' : language === 'hi' ? 'उपलब्ध' : 'Ready to view',
                      tone: 'bg-[#DDF4EF] text-[#0A5A56]',
                    },
                    {
                      step: '4',
                      title: language === 'bn' ? 'প্রিন্টযোগ্য চেকলিস্ট ও রশিদ' : language === 'hi' ? 'प्रिंट चेकलिस्ट व रसीद' : '1-page printable sheet & receipt',
                      status: language === 'bn' ? '১ পৃষ্ঠা' : language === 'hi' ? '1 पृष्ठ' : 'B&W ready',
                      tone: 'bg-[#DDF4EF] text-[#0A5A56]',
                    },
                  ].map((item) => (
                    <li
                      key={item.step}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-[#F8F6F0]/75 px-3 py-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#10243A] text-[11px] font-bold text-white">
                          {item.step}
                        </span>
                        <span className="text-xs font-semibold text-[#10243A]">{item.title}</span>
                      </div>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${item.tone}`}>
                        {item.status}
                      </span>
                    </li>
                  ))}
                </ol>

                <div className="mt-5 grid grid-cols-2 gap-2.5">
                  <Link
                    to="/fit-check?scheme=lakshmir-bhandar"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#10243A] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#193554]"
                  >
                    <ClipboardCheck className="h-3.5 w-3.5" />
                    <span>{language === 'bn' ? 'ফিট-চেক করুন' : language === 'hi' ? 'फिट-चेक करें' : 'Try Fit Check'}</span>
                  </Link>
                  <Link
                    to="/print?scheme=lakshmir-bhandar"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-[#10243A] transition hover:border-[#0E918A]"
                  >
                    <Printer className="h-3.5 w-3.5 text-[#0E918A]" />
                    <span>{language === 'bn' ? 'প্রিন্ট দেখুন' : language === 'hi' ? 'प्रिंट देखें' : 'Print Sheet'}</span>
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Six-Stage Process */}
      <section className="border-y border-[#10243A]/10 bg-white/80 px-4 py-12 backdrop-blur-xs sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-[#10243A]">
              {strings.landing.howItWorksTitle}
            </h2>
            <p className="mt-1.5 text-sm text-[#667085]">{strings.landing.howItWorksSub}</p>
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {RESEARCH_OVERVIEW.sixStages.map((stage, idx) => {
              const Icon = stageIcons[idx];
              return (
                <div
                  key={stage.step}
                  className="group rounded-2xl border border-slate-200/90 bg-[#F8F6F0]/60 p-4 transition hover:border-[#0E918A]/50 hover:bg-white hover:shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#10243A] text-xs font-bold text-white group-hover:bg-[#0E918A] transition">
                      {stage.step}
                    </span>
                    <Icon className="h-4 w-4 text-[#0E918A]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-[#10243A]">{stage.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#667085]">{stage.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-2xl font-bold tracking-tight text-[#10243A]">
              {strings.landing.categoriesTitle}
            </h2>
            <Link
              to="/schemes"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E918A] hover:underline"
            >
              <span>View all curated schemes</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {featuredCategories.map((cat) => (
              <Link
                key={cat.id}
                to={`/schemes?category=${cat.id}`}
                className="flex flex-col items-start rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-xs transition hover:-translate-y-0.5 hover:border-[#0E918A]/60 hover:shadow-md"
              >
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${cat.color}`}>
                  <cat.icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <span className="mt-3 text-xs font-bold text-[#10243A]">
                  {cat.label[language]}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trust & Privacy Strip + Quick Assistant Link */}
      <section className="px-4 py-6 sm:px-6">
        <div className="mx-auto grid max-w-7xl gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-[#10243A]/10 bg-[#10243A] p-5 text-white">
            <ShieldCheck className="h-6 w-6 text-[#DDF4EF]" aria-hidden="true" />
            <h3 className="mt-3 text-base font-bold">Official Source First</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-white/80">
              Every scheme rule, document check, and contact displays its verified source URL and date. Missing info is marked honestly instead of guessed.
            </p>
          </div>
          <div className="rounded-2xl border border-[#0E918A]/25 bg-[#DDF4EF]/75 p-5 text-[#0A5A56]">
            <Lock className="h-6 w-6 text-[#0E918A]" aria-hidden="true" />
            <h3 className="mt-3 text-base font-bold">Privacy by Default</h3>
            <p className="mt-1.5 text-xs leading-relaxed">
              No login, no Aadhaar/bank inputs, no ID photo uploads. Your checklist progress stays locally in your browser unless you print it.
            </p>
          </div>
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-xs">
            <div>
              <MessageSquareText className="h-6 w-6 text-[#F2A65A]" aria-hidden="true" />
              <h3 className="mt-3 text-base font-bold text-[#10243A]">Sahayata Assistant</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#667085]">
                Ask questions in Bengali, Hindi, or English — grounded strictly in verified official records.
              </p>
            </div>
            <Link
              to="/assistant"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E918A] hover:underline"
            >
              <span>{strings.actions.askAssistant}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="px-4 pt-8 pb-4 sm:px-6">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-center text-2xl font-bold tracking-tight text-[#10243A]">
            {strings.landing.faqTitle}
          </h2>
          <div className="mt-6 space-y-2.5">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white/95 shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#10243A]"
                    aria-expanded={isOpen}
                  >
                    <span>{item.q[language]}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#0E918A] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-100 px-5 py-3.5 text-xs leading-relaxed text-[#475467]">
                      {item.a[language]}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
