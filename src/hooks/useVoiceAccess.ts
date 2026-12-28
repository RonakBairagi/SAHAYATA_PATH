import { useCallback, useEffect, useRef, useState } from 'react';
import { Language } from '../types/scheme';

const SPEECH_LOCALE: Record<Language, string> = {
  bn: 'bn-IN',
  hi: 'hi-IN',
  en: 'en-IN',
};

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function useVoiceAccess(language: Language) {
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  const SpeechRecognitionCtor =
    typeof window !== 'undefined'
      ? (window as unknown as {
          SpeechRecognition?: new () => BrowserSpeechRecognition;
          webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
        }).SpeechRecognition ||
        (window as unknown as {
          webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
        }).webkitSpeechRecognition
      : undefined;

  const sttSupported = Boolean(SpeechRecognitionCtor);
  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    setListening(false);
  }, []);

  const startListening = useCallback(
    (onTranscript: (text: string) => void) => {
      setVoiceError(null);
      if (!SpeechRecognitionCtor) {
        setVoiceError('Voice input is not supported in this browser. Please type your question below.');
        return;
      }
      try {
        const rec = new SpeechRecognitionCtor();
        rec.lang = SPEECH_LOCALE[language];
        rec.continuous = false;
        rec.interimResults = false;
        rec.onresult = (event) => {
          const lastIdx = event.results.length - 1;
          const transcript = event.results[lastIdx]?.[0]?.transcript || '';
          if (transcript) onTranscript(transcript);
        };
        rec.onerror = (event) => {
          setListening(false);
          if (event.error === 'not-allowed') {
            setVoiceError('Microphone permission was denied. You can continue typing normally.');
          } else {
            setVoiceError('Could not capture voice clearly. Please review or type your question.');
          }
        };
        rec.onend = () => {
          setListening(false);
        };
        recognitionRef.current = rec;
        setListening(true);
        rec.start();
      } catch {
        setListening(false);
        setVoiceError('Unable to start microphone right now. Please type instead.');
      }
    },
    [SpeechRecognitionCtor, language]
  );

  const speak = useCallback(
    (text: string) => {
      if (!ttsSupported) return;
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = SPEECH_LOCALE[language];
        utterance.rate = 0.95;
        utterance.onend = () => setSpeaking(false);
        utterance.onerror = () => setSpeaking(false);
        setSpeaking(true);
        window.speechSynthesis.speak(utterance);
      } catch {
        setSpeaking(false);
      }
    },
    [language, ttsSupported]
  );

  const stopSpeaking = useCallback(() => {
    if (!ttsSupported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [ttsSupported]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return {
    sttSupported,
    ttsSupported,
    listening,
    speaking,
    voiceError,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
  };
}
