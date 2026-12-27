import React from 'react';
import { Mic, MicOff, Volume2, Square } from 'lucide-react';
import { Language } from '../types/scheme';
import { UI_STRINGS } from '../data/i18n';

interface VoiceControlProps {
  language: Language;
  sttSupported: boolean;
  ttsSupported: boolean;
  listening: boolean;
  speaking: boolean;
  voiceError: string | null;
  onStartListening: () => void;
  onStopListening: () => void;
  onSpeakSample?: () => void;
  onStopSpeaking: () => void;
}

export const VoiceControl: React.FC<VoiceControlProps> = ({
  language,
  sttSupported,
  ttsSupported,
  listening,
  speaking,
  voiceError,
  onStartListening,
  onStopListening,
  onSpeakSample,
  onStopSpeaking,
}) => {
  const actions = UI_STRINGS[language].actions;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={listening ? onStopListening : onStartListening}
        disabled={!sttSupported}
        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
          listening
            ? 'border-red-300 bg-red-50 text-red-700'
            : sttSupported
            ? 'border-slate-200 bg-white text-[#10243A] hover:border-[#0E918A] hover:bg-[#DDF4EF]/40'
            : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
        }`}
        title={sttSupported ? 'Click to speak (stops automatically)' : 'Voice input unsupported in this browser'}
      >
        {listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5 text-[#0E918A]" />}
        <span>
          {listening
            ? language === 'bn'
              ? 'থামান'
              : language === 'hi'
              ? 'रोकें'
              : 'Stop voice'
            : language === 'bn'
            ? 'কথা বলুন'
            : language === 'hi'
            ? 'बोलें'
            : 'Speak question'}
        </span>
      </button>

      {ttsSupported && onSpeakSample && (
        <button
          type="button"
          onClick={speaking ? onStopSpeaking : onSpeakSample}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#10243A] transition hover:border-[#0E918A] hover:bg-[#DDF4EF]/40"
        >
          {speaking ? <Square className="h-3 w-3 text-red-600" /> : <Volume2 className="h-3.5 w-3.5 text-[#0E918A]" />}
          <span>{speaking ? actions.stopReading : actions.readAloud}</span>
        </button>
      )}

      {voiceError && (
        <span className="text-xs text-[#8A4A08]" role="status">
          {voiceError}
        </span>
      )}
    </div>
  );
};
