import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Bot,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Lock,
  Plus,
  Send,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  AppConfigStatus,
  AssistantActionSuggestion,
  AssistantCitation,
  Language,
} from '../types/scheme';
import { CURATED_SCHEMES } from '../data/schemes';
import { UI_STRINGS } from '../data/i18n';
import { askAssistantApi, summarizeNoticeApi } from '../services/apiClient';
import { useVoiceAccess } from '../hooks/useVoiceAccess';
import { VoiceControl } from '../components/VoiceControl';
import { DisclaimerBanner } from '../components/DisclaimerBanner';

interface AssistantPageProps {
  language: Language;
  config: AppConfigStatus;
  onAddAction: (text: string, schemeId?: string) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'warning') => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  mode?: 'gemini_live' | 'local_grounded_fallback';
  citations?: AssistantCitation[];
  uncertaintyNote?: string;
  suggestedActions?: AssistantActionSuggestion[];
  toolsUsed?: string[];
}

export const AssistantPage: React.FC<AssistantPageProps> = ({
  language,
  config,
  onAddAction,
  onNotify,
}) => {
  const strings = UI_STRINGS[language];
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialSchemeId = searchParams.get('scheme') || 'lakshmir-bhandar';

  const [tab, setTab] = useState<'chat' | 'summarize'>('chat');
  const [schemeId, setSchemeId] = useState(initialSchemeId);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [noticeText, setNoticeText] = useState('');
  const [noticeSummary, setNoticeSummary] = useState<{
    summary: string;
    mode: string;
    caution: string;
  } | null>(null);
  const [summarizing, setSummarizing] = useState(false);

  const voice = useVoiceAccess(language);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text:
        language === 'bn'
          ? 'নমস্কার! আমি সহায়তা অ্যাসিস্ট্যান্ট। সরকারি প্রকল্পের যাচাইকৃত তথ্য সহজ ভাষায় বোঝাই — কখনো অনুমোদনের নিশ্চয়তা দিই না। আধার বা ব্যাঙ্ক নম্বর লিখবেন না।'
          : language === 'hi'
          ? 'नमस्ते! मैं सहायता असिस्टेंट हूँ। मैं सत्यापित योजना जानकारी सरल भाषा में समझाता हूँ — स्वीकृति की गारंटी नहीं देता। आधार या बैंक नंबर न लिखें।'
          : 'Hello! I am Sahayata Assistant. I explain verified welfare scheme information in plain language and help plan your next step. I never guarantee eligibility or approval. Never share Aadhaar or bank numbers.',
      mode: config.geminiConfigured ? 'gemini_live' : 'local_grounded_fallback',
    },
  ]);

  const suggestedPrompts =
    language === 'bn'
      ? [
          'লক্ষ্মীর ভাণ্ডারের জন্য কোন নথি যাচাই করব?',
          '“সম্ভবত প্রযোজ্য” আর “অনুমোদিত”-এর পার্থক্য কী?',
          'স্বাস্থ্য সাথী হেল্পলাইন ও অফিসে কী জিজ্ঞাসা করব?',
        ]
      : language === 'hi'
      ? [
          'लक्ष्मीर भंडार के लिए कौन से दस्तावेज जांचें?',
          '“संभवतः उपयुक्त” और “स्वीकृत” में क्या अंतर है?',
          'स्वास्थ्य साथी हेल्पलाइन और कार्यालय में क्या पूछें?',
        ]
      : [
          'What documents should I check for Lakshmir Bhandar?',
          'Difference between "may fit" and official approval?',
          'Which helpline or questions apply to Swasthya Sathi?',
        ];

  const handleSend = async (customText?: string) => {
    const query = (customText ?? input).trim();
    if (!query || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: query,
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!customText) setInput('');
    setSending(true);

    const res = await askAssistantApi({
      message: query,
      language,
      schemeId,
    });

    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: res.reply,
        mode: res.mode,
        citations: res.citations,
        uncertaintyNote: res.uncertaintyNote,
        suggestedActions: res.suggestedActions,
        toolsUsed: res.toolsUsed,
      },
    ]);
    setSending(false);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      onNotify('Copy failed — please select text manually.', 'warning');
    }
  };

  const handleActionClick = (action: AssistantActionSuggestion) => {
    const target = action.schemeId || schemeId;
    if (action.type === 'fit_check') navigate(`/fit-check?scheme=${target}`);
    else if (action.type === 'document') navigate(`/documents?scheme=${target}`);
    else if (action.type === 'office') navigate(`/offices?scheme=${target}`);
    else if (action.type === 'print') navigate(`/print?scheme=${target}`);
    else navigate(`/tracker?scheme=${target}`);
  };

  const handleSummarize = async (e: React.FormEvent) => {
    e.preventDefault();
    if (noticeText.trim().length < 10) return;
    setSummarizing(true);
    const res = await summarizeNoticeApi({ noticeText, language });
    setNoticeSummary(res);
    setSummarizing(false);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-[#10243A]">
            <Sparkles className="h-5 w-5 text-[#0E918A]" />
            <span>Sahayata Assistant</span>
          </h1>
          <p className="mt-1 text-xs text-[#667085]">
            {config.geminiConfigured
              ? `Gemini live backend enabled (${config.geminiModel}) with controlled official-record tool calling.`
              : 'Running in grounded local fallback mode (no live GEMINI_API_KEY configured). Still strictly cited to verified curated records.'}
          </p>
        </div>

        <select
          value={schemeId}
          onChange={(e) => setSchemeId(e.target.value)}
          aria-label="Focus scheme for assistant"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#10243A]"
        >
          {CURATED_SCHEMES.map((s) => (
            <option key={s.id} value={s.id}>
              Context: {s.name[language]}
            </option>
          ))}
        </select>
      </div>

      {/* Mode Switch Tabs */}
      <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
        <button
          type="button"
          onClick={() => setTab('chat')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'chat' ? 'bg-[#10243A] text-white' : 'text-[#475467] hover:bg-slate-100'
          }`}
        >
          <Bot className="h-3.5 w-3.5" />
          <span>Grounded Q&A</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('summarize')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            tab === 'summarize' ? 'bg-[#10243A] text-white' : 'text-[#475467] hover:bg-slate-100'
          }`}
        >
          <FileText className="h-3.5 w-3.5" />
          <span>Summarise Official Notice</span>
        </button>
      </div>

      {tab === 'chat' ? (
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white/95 shadow-sm">
          {/* Privacy strip */}
          <div className="flex items-center gap-2 border-b border-slate-100 bg-[#DDF4EF]/55 px-4 py-2 text-[11px] font-medium text-[#0A5A56]">
            <Lock className="h-3.5 w-3.5 shrink-0" />
            <span>{strings.labels.privacyWarning}</span>
          </div>

          {/* Messages */}
          <div className="max-h-[460px] space-y-4 overflow-y-auto p-4 sm:p-5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#10243A] text-white'
                      : 'border border-slate-200 bg-[#F8F6F0] text-[#243244]'
                  }`}
                >
                  <div className="whitespace-pre-line">{msg.text}</div>

                  {msg.role === 'assistant' && msg.citations && msg.citations.length > 0 && (
                    <div className="mt-3 space-y-1.5 border-t border-slate-200 pt-2.5 text-[11px]">
                      <div className="font-bold text-[#10243A]">Sources cited:</div>
                      {msg.citations.map((c) => (
                        <div key={c.schemeId} className="flex flex-wrap items-center gap-1.5 text-[#475467]">
                          <span className="font-semibold text-[#10243A]">{c.schemeName}</span>
                          <span>· Verified {c.lastVerifiedDate}</span>
                          <a
                            href={c.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-0.5 font-semibold text-[#0E918A] hover:underline"
                          >
                            Verify with official source
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      ))}
                    </div>
                  )}

                  {msg.role === 'assistant' && msg.suggestedActions && msg.suggestedActions.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {msg.suggestedActions.map((a, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleActionClick(a)}
                          className="rounded-lg border border-[#0E918A]/35 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0A5A56] hover:bg-[#DDF4EF]"
                        >
                          {a.title} →
                        </button>
                      ))}
                    </div>
                  )}

                  {msg.role === 'assistant' && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] text-[#667085]">
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.id, msg.text)}
                        className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-white"
                      >
                        {copiedId === msg.id ? <Check className="h-3 w-3 text-[#0E918A]" /> : <Copy className="h-3 w-3" />}
                        <span>{copiedId === msg.id ? strings.actions.copied : strings.actions.copyAnswer}</span>
                      </button>

                      {voice.ttsSupported && (
                        <button
                          type="button"
                          onClick={() =>
                            voice.speaking ? voice.stopSpeaking() : voice.speak(msg.text)
                          }
                          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-white"
                        >
                          <Volume2 className="h-3 w-3 text-[#0E918A]" />
                          <span>{voice.speaking ? strings.actions.stopReading : strings.actions.readAloud}</span>
                        </button>
                      )}

                      {msg.id !== 'welcome' && (
                        <button
                          type="button"
                          onClick={() => {
                            onAddAction(msg.text.slice(0, 140), schemeId);
                            onNotify('Added summary to your personal Action Checklist.', 'success');
                          }}
                          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-white"
                        >
                          <Plus className="h-3 w-3 text-[#0E918A]" />
                          <span>{strings.actions.saveAsAction}</span>
                        </button>
                      )}

                      {msg.mode && (
                        <span className="ml-auto rounded bg-white/80 px-1.5 py-0.5 text-[10px]">
                          {msg.mode === 'gemini_live' ? 'Gemini Grounded' : 'Local Grounded Fallback'}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {sending && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-slate-200 bg-[#F8F6F0] px-4 py-3 text-xs text-[#667085]">
                  Checking verified scheme records…
                </div>
              </div>
            )}
          </div>

          {/* Suggested Prompts */}
          <div className="flex flex-wrap gap-1.5 border-t border-slate-100 bg-slate-50/70 px-4 py-2.5">
            {suggestedPrompts.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSend(p)}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-[#10243A] hover:border-[#0E918A] hover:bg-[#DDF4EF]/40"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Input & Voice Controls */}
          <div className="space-y-2 border-t border-slate-200 bg-white p-3 sm:p-4">
            <VoiceControl
              language={language}
              sttSupported={voice.sttSupported}
              ttsSupported={voice.ttsSupported}
              listening={voice.listening}
              speaking={voice.speaking}
              voiceError={voice.voiceError}
              onStartListening={() =>
                voice.startListening((transcript) => {
                  setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
                  onNotify('Review the captured text before clicking Send.', 'info');
                })
              }
              onStopListening={voice.stopListening}
              onStopSpeaking={voice.stopSpeaking}
            />
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  language === 'bn'
                    ? 'প্রকল্প সম্পর্কে সহজ প্রশ্ন লিখুন…'
                    : language === 'hi'
                    ? 'योजना के बारे में सरल प्रश्न लिखें…'
                    : 'Ask a question about eligibility checks, documents, or offices…'
                }
                aria-label="Ask Sahayata Assistant"
                className="flex-1 rounded-xl border border-slate-200 bg-[#F8F6F0]/60 px-3.5 py-2.5 text-sm text-[#10243A] focus:border-[#0E918A] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E918A] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0A706A] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      ) : (
        <section className="rounded-3xl border border-slate-200 bg-white/95 p-5 shadow-sm">
          <h2 className="text-base font-bold text-[#10243A]">
            Summarise a Long Official Notice (Supplied Text Only)
          </h2>
          <p className="mt-1 text-xs text-[#667085]">
            Paste non-sensitive text from an official public notice. Sahayata Assistant summarises strictly from what you paste — it will not add external eligibility claims.
          </p>
          <form onSubmit={handleSummarize} className="mt-4 space-y-3">
            <textarea
              rows={5}
              value={noticeText}
              onChange={(e) => setNoticeText(e.target.value)}
              placeholder="Paste official notice text here (never include personal Aadhaar/bank details)…"
              className="w-full rounded-xl border border-slate-200 bg-[#F8F6F0]/60 p-3 text-xs text-[#10243A] focus:border-[#0E918A] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={summarizing || noticeText.trim().length < 10}
              className="inline-flex items-center gap-2 rounded-xl bg-[#10243A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#193554] disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#DDF4EF]" />
              <span>{summarizing ? 'Summarising…' : 'Summarise Supplied Notice'}</span>
            </button>
          </form>

          {noticeSummary && (
            <div className="mt-4 rounded-2xl border border-[#0E918A]/25 bg-[#DDF4EF]/55 p-4 text-xs text-[#0A5A56]">
              <div className="font-bold">Plain-language Summary</div>
              <p className="mt-2 whitespace-pre-line leading-relaxed text-[#243244]">
                {noticeSummary.summary}
              </p>
              <p className="mt-2 text-[11px] font-medium opacity-90">{noticeSummary.caution}</p>
            </div>
          )}
        </section>
      )}

      <DisclaimerBanner language={language} />
    </div>
  );
};
