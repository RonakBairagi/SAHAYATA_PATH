import { useCallback, useEffect, useState } from 'react';
import {
  DocumentCheckStatus,
  FitLabel,
  Language,
  SavedSchemeProgress,
  TrackerStatus,
} from '../types/scheme';

export interface StoredAppState {
  language: Language;
  helperMode: boolean;
  simpleLanguage: boolean;
  activeSchemeId: string;
  recentlyViewed: string[];
  progressByScheme: Record<string, SavedSchemeProgress>;
  customActions: { id: string; text: string; done: boolean; schemeId?: string; createdAt: string }[];
}

const STORAGE_KEY = 'sahayata_path_state_v1';

const DEFAULT_STATE: StoredAppState = {
  language: 'en',
  helperMode: false,
  simpleLanguage: false,
  activeSchemeId: 'lakshmir-bhandar',
  recentlyViewed: ['lakshmir-bhandar', 'swasthya-sathi'],
  progressByScheme: {
    'lakshmir-bhandar': {
      schemeId: 'lakshmir-bhandar',
      fitAnswers: {},
      documentStatuses: {
        'lb-doc-aadhaar': 'needs_checking',
        'lb-doc-swasthya': 'ready',
        'lb-doc-bank': 'unsure',
      },
      trackerStatus: 'preparing_documents',
      retainedAcknowledgement: false,
      retainedSmsAlert: false,
      updatedAt: '2026-12-27T10:00:00.000Z',
    },
  },
  customActions: [
    {
      id: 'seed-1',
      text: 'Check name spelling across Aadhaar, Swasthya Sathi card, and bank passbook before photocopying.',
      done: false,
      schemeId: 'lakshmir-bhandar',
      createdAt: '2026-12-27T10:00:00.000Z',
    },
    {
      id: 'seed-2',
      text: 'Ask home bank branch to confirm Aadhaar/DBT seeding for single-holder savings account.',
      done: false,
      schemeId: 'lakshmir-bhandar',
      createdAt: '2026-12-27T10:00:00.000Z',
    },
  ],
};

function loadInitialState(): StoredAppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<StoredAppState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      progressByScheme: parsed.progressByScheme || DEFAULT_STATE.progressByScheme,
      recentlyViewed: parsed.recentlyViewed || DEFAULT_STATE.recentlyViewed,
      customActions: parsed.customActions || DEFAULT_STATE.customActions,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useLocalProgress() {
  const [state, setState] = useState<StoredAppState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota / privacy mode storage errors
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.lang = state.language;
  }, [state.language]);

  const setLanguage = useCallback((language: Language) => {
    setState((prev) => ({ ...prev, language }));
  }, []);

  const setHelperMode = useCallback((helperMode: boolean) => {
    setState((prev) => ({ ...prev, helperMode }));
  }, []);

  const setSimpleLanguage = useCallback((simpleLanguage: boolean) => {
    setState((prev) => ({ ...prev, simpleLanguage }));
  }, []);

  const markSchemeViewed = useCallback((schemeId: string) => {
    setState((prev) => {
      const next = [schemeId, ...prev.recentlyViewed.filter((id) => id !== schemeId)].slice(0, 6);
      return { ...prev, activeSchemeId: schemeId, recentlyViewed: next };
    });
  }, []);

  const ensureProgress = (prev: StoredAppState, schemeId: string): SavedSchemeProgress => {
    return (
      prev.progressByScheme[schemeId] || {
        schemeId,
        fitAnswers: {},
        documentStatuses: {},
        trackerStatus: 'not_started',
        updatedAt: new Date().toISOString(),
      }
    );
  };

  const updateFitAnswers = useCallback(
    (schemeId: string, fitAnswers: Record<string, string>, fitLabel?: FitLabel) => {
      setState((prev) => {
        const current = ensureProgress(prev, schemeId);
        return {
          ...prev,
          activeSchemeId: schemeId,
          progressByScheme: {
            ...prev.progressByScheme,
            [schemeId]: {
              ...current,
              fitAnswers,
              fitLabel,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    []
  );

  const updateDocumentStatus = useCallback(
    (schemeId: string, docId: string, status: DocumentCheckStatus) => {
      setState((prev) => {
        const current = ensureProgress(prev, schemeId);
        return {
          ...prev,
          activeSchemeId: schemeId,
          progressByScheme: {
            ...prev.progressByScheme,
            [schemeId]: {
              ...current,
              documentStatuses: {
                ...current.documentStatuses,
                [docId]: status,
              },
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    []
  );

  const updateTracker = useCallback(
    (
      schemeId: string,
      patch: Partial<{
        trackerStatus: TrackerStatus;
        submittedDate: string;
        privateNote: string;
        retainedAcknowledgement: boolean;
        retainedSmsAlert: boolean;
      }>
    ) => {
      setState((prev) => {
        const current = ensureProgress(prev, schemeId);
        return {
          ...prev,
          activeSchemeId: schemeId,
          progressByScheme: {
            ...prev.progressByScheme,
            [schemeId]: {
              ...current,
              ...patch,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    []
  );

  const addCustomAction = useCallback((text: string, schemeId?: string) => {
    const clean = text.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      customActions: [
        {
          id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          text: clean,
          done: false,
          schemeId,
          createdAt: new Date().toISOString(),
        },
        ...prev.customActions,
      ].slice(0, 30),
    }));
  }, []);

  const toggleCustomAction = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      customActions: prev.customActions.map((a) => (a.id === id ? { ...a, done: !a.done } : a)),
    }));
  }, []);

  const removeCustomAction = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      customActions: prev.customActions.filter((a) => a.id !== id),
    }));
  }, []);

  const resetAllProgress = useCallback(() => {
    setState(DEFAULT_STATE);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  return {
    state,
    setLanguage,
    setHelperMode,
    setSimpleLanguage,
    markSchemeViewed,
    updateFitAnswers,
    updateDocumentStatus,
    updateTracker,
    addCustomAction,
    toggleCustomAction,
    removeCustomAction,
    resetAllProgress,
  };
}
