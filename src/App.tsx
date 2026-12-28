import React, { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppConfigStatus } from './types/scheme';
import { getHealthStatus } from './services/apiClient';
import { useLocalProgress } from './hooks/useLocalProgress';
import { useToast } from './hooks/useToast';
import { AppLayout } from './layouts/AppLayout';
import { ToastContainer } from './components/ToastContainer';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { SchemesPage } from './pages/SchemesPage';
import { SchemeDetailPage } from './pages/SchemeDetailPage';
import { FitCheckPage } from './pages/FitCheckPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { OfficesPage } from './pages/OfficesPage';
import { TrackerPage } from './pages/TrackerPage';
import { ChecklistPrintPage } from './pages/ChecklistPrintPage';
import { AssistantPage } from './pages/AssistantPage';
import { AboutResearchPage } from './pages/AboutResearchPage';

export const App: React.FC = () => {
  const {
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
  } = useLocalProgress();

  const { toasts, pushToast, dismissToast } = useToast();

  const [config, setConfig] = useState<AppConfigStatus>({
    dataMode: 'demo',
    dataModeLabel: 'DEMO DATA — illustrative records, not live government information.',
    geminiConfigured: false,
    geminiModel: 'gemini-2.5-flash',
    mySchemeConfigured: false,
    mapsConfigured: false,
    serverHealthy: false,
  });

  useEffect(() => {
    getHealthStatus().then(setConfig);
  }, []);

  const savedAnswersByScheme: Record<string, Record<string, string>> = {};
  for (const [id, progress] of Object.entries(state.progressByScheme)) {
    savedAnswersByScheme[id] = progress.fitAnswers || {};
  }

  return (
    <BrowserRouter>
      <AppLayout
        language={state.language}
        onLanguageChange={(lang) => {
          setLanguage(lang);
          pushToast(
            lang === 'bn'
              ? 'ভাষা বাংলায় পরিবর্তন হয়েছে।'
              : lang === 'hi'
              ? 'भाषा हिन्दी में बदली गई।'
              : 'Language switched to English.',
            'info'
          );
        }}
        helperMode={state.helperMode}
        onToggleHelperMode={() => {
          const next = !state.helperMode;
          setHelperMode(next);
          pushToast(
            next
              ? 'Community Helper Mode turned ON (larger text & helper reminder).'
              : 'Community Helper Mode turned OFF.',
            'success'
          );
        }}
        simpleLanguage={state.simpleLanguage}
        onToggleSimpleLanguage={() => setSimpleLanguage(!state.simpleLanguage)}
        config={config}
        onResetProgress={() => {
          resetAllProgress();
          pushToast('Saved local demo progress has been reset.', 'warning');
        }}
      >
        <Routes>
          <Route
            path="/"
            element={
              <LandingPage
                language={state.language}
                config={config}
                activeSchemeId={state.activeSchemeId}
                onEnableHelperMode={() => setHelperMode(true)}
              />
            }
          />
          <Route
            path="/dashboard"
            element={
              <DashboardPage
                language={state.language}
                config={config}
                state={state}
                onAddAction={(text, schemeId) => {
                  addCustomAction(text, schemeId);
                  pushToast('Action step saved locally.', 'success');
                }}
                onToggleAction={toggleCustomAction}
                onRemoveAction={removeCustomAction}
              />
            }
          />
          <Route
            path="/schemes"
            element={<SchemesPage language={state.language} config={config} />}
          />
          <Route
            path="/schemes/:id"
            element={
              <SchemeDetailPage
                language={state.language}
                onViewed={markSchemeViewed}
              />
            }
          />
          <Route
            path="/fit-check"
            element={
              <FitCheckPage
                language={state.language}
                savedAnswersByScheme={savedAnswersByScheme}
                onSaveFit={updateFitAnswers}
                onNotify={pushToast}
              />
            }
          />
          <Route
            path="/documents"
            element={
              <DocumentsPage
                language={state.language}
                progressByScheme={state.progressByScheme}
                onUpdateStatus={updateDocumentStatus}
                onNotify={pushToast}
              />
            }
          />
          <Route
            path="/offices"
            element={<OfficesPage language={state.language} />}
          />
          <Route
            path="/tracker"
            element={
              <TrackerPage
                language={state.language}
                progressByScheme={state.progressByScheme}
                onUpdateTracker={updateTracker}
                onNotify={pushToast}
              />
            }
          />
          <Route
            path="/print"
            element={
              <ChecklistPrintPage
                language={state.language}
                progressByScheme={state.progressByScheme}
              />
            }
          />
          <Route
            path="/assistant"
            element={
              <AssistantPage
                language={state.language}
                config={config}
                onAddAction={addCustomAction}
                onNotify={pushToast}
              />
            }
          />
          <Route
            path="/about"
            element={<AboutResearchPage language={state.language} config={config} />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </BrowserRouter>
  );
};

export default App;
