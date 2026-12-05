import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShellSkeleton, PageContentSkeleton } from './components/LoadingSkeleton';
import { useAnalyzeMessage } from './hooks/useAnalyzeMessage';
import { useScanHistory } from './hooks/useScanHistory';
import { useSettings } from './hooks/useSettings';
import { fetchHealthApi } from './services/scamShieldApi';

const MessageAnalyzerPage = lazy(() =>
  import('./pages/MessageAnalyzerPage').then((m) => ({ default: m.MessageAnalyzerPage }))
);
const AnalysisResultPage = lazy(() =>
  import('./pages/AnalysisResultPage').then((m) => ({ default: m.AnalysisResultPage }))
);
const ScanHistoryPage = lazy(() =>
  import('./pages/ScanHistoryPage').then((m) => ({ default: m.ScanHistoryPage }))
);
const ScamAwarenessPage = lazy(() =>
  import('./pages/ScamAwarenessPage').then((m) => ({ default: m.ScamAwarenessPage }))
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const HelpSupportPage = lazy(() =>
  import('./pages/HelpSupportPage').then((m) => ({ default: m.HelpSupportPage }))
);

export function App() {
  const { settings, updateSettings } = useSettings();
  const {
    items: historyItems,
    historySource,
    loading: historyLoading,
    error: historyError,
    refreshHistory,
    recordScan,
    clearAllHistory,
  } = useScanHistory();

  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);

  const checkHealth = useCallback(async () => {
    try {
      await fetchHealthApi();
      setBackendOnline(true);
    } catch {
      setBackendOnline(false);
    }
  }, []);

  useEffect(() => {
    void checkHealth();
  }, [checkHealth]);

  useEffect(() => {
    void refreshHistory();
  }, [refreshHistory]);

  const { isAnalyzing, error, clearError, analyzeWithBackend } = useAnalyzeMessage({
    maskPersonalIdentifiers: settings.maskPersonalIdentifiers,
    saveLocalHistory: settings.saveLocalHistory,
    onSuccessRecord: recordScan,
  });

  const messageAnalyzerPage = (
    <MessageAnalyzerPage
      backendOnline={backendOnline}
      settings={settings}
      isAnalyzing={isAnalyzing}
      analyzeError={error}
      onClearError={clearError}
      onAnalyze={analyzeWithBackend}
    />
  );

  return (
    <BrowserRouter>
      <Suspense fallback={<AppShellSkeleton />}>
        <Routes>
          <Route path="/" element={messageAnalyzerPage} />
          <Route path="/analyze" element={messageAnalyzerPage} />
          <Route path="/analyzer" element={<Navigate to="/analyze" replace />} />
          <Route
            path="/results"
            element={
              <Suspense fallback={<PageContentSkeleton />}>
                <AnalysisResultPage backendOnline={backendOnline} />
              </Suspense>
            }
          />
          <Route
            path="/history"
            element={
              <ScanHistoryPage
                items={historyItems}
                historySource={historySource}
                loading={historyLoading}
                error={historyError}
                backendOnline={backendOnline}
                onRefresh={refreshHistory}
                onClearHistory={clearAllHistory}
              />
            }
          />
          <Route
            path="/awareness"
            element={<ScamAwarenessPage backendOnline={backendOnline} />}
          />
          <Route
            path="/settings"
            element={
              <SettingsPage
                settings={settings}
                onUpdateSettings={updateSettings}
                backendOnline={backendOnline}
                onCheckHealth={checkHealth}
                onClearHistory={clearAllHistory}
              />
            }
          />
          <Route
            path="/help"
            element={<HelpSupportPage backendOnline={backendOnline} />}
          />
          <Route path="*" element={<Navigate to="/analyze" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
