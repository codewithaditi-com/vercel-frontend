import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShellSkeleton, PageContentSkeleton } from './components/LoadingSkeleton';
import { API_BASE_URL } from './config/api';
import { useAnalyzeMessage } from './hooks/useAnalyzeMessage';
import { useScanHistory } from './hooks/useScanHistory';
import { useSettings } from './hooks/useSettings';
import {
  fetchHealthApi,
  registerUnauthorizedHandler,
} from './services/scamShieldApi';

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
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);

interface AccountInfo {
  name: string;
  email: string;
}

function readStoredSession(): { token: string | null; account: AccountInfo | null } {
  try {
    const token = sessionStorage.getItem('scamshield_auth_token');
    const rawAccount = sessionStorage.getItem('scamshield_account');
    const account = rawAccount ? (JSON.parse(rawAccount) as AccountInfo) : null;
    if (!token) {
      return { token: null, account: null };
    }
    return { token, account };
  } catch {
    return { token: null, account: null };
  }
}

export function App() {
  const [initialSession] = useState(readStoredSession);
  const [account, setAccount] = useState<AccountInfo | null>(initialSession.account);
  const [restoringSession, setRestoringSession] = useState<boolean>(
    Boolean(initialSession.token && !initialSession.account)
  );
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);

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
    registerUnauthorizedHandler(() => {
      setAccount(null);
      setSessionNotice('Your session expired. Please sign in again.');
    });
    return () => registerUnauthorizedHandler(null);
  }, []);

  useEffect(() => {
    void checkHealth();
  }, [checkHealth]);

  useEffect(() => {
    if (account) {
      setSessionNotice(null);
      void refreshHistory();
    }
  }, [account, refreshHistory]);

  useEffect(() => {
    const token = sessionStorage.getItem('scamshield_auth_token');
    if (!token) {
      setRestoringSession(false);
      return;
    }

    let cancelled = false;
    const controller = new AbortController();

    fetch(`${API_BASE_URL}/api/v1/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (cancelled) return;
        if (response.status === 401) {
          sessionStorage.removeItem('scamshield_auth_token');
          sessionStorage.removeItem('scamshield_account');
          setAccount(null);
          return;
        }
        if (response.ok) {
          const freshAccount = (await response.json()) as AccountInfo;
          sessionStorage.setItem('scamshield_account', JSON.stringify(freshAccount));
          setAccount(freshAccount);
        }
      })
      .catch(() => {
        // Keep existing cached session if backend is temporarily unreachable
      })
      .finally(() => {
        if (!cancelled) {
          setRestoringSession(false);
        }
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  const { isAnalyzing, error, clearError, analyzeWithBackend } = useAnalyzeMessage({
    maskPersonalIdentifiers: settings.maskPersonalIdentifiers,
    saveLocalHistory: settings.saveLocalHistory,
    onSuccessRecord: recordScan,
  });

  const handleLogout = useCallback(async () => {
    const token = sessionStorage.getItem('scamshield_auth_token');
    if (token) {
      try {
        await fetch(`${API_BASE_URL}/api/v1/auth/logout`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // Session cleanup still proceeds locally if the backend is unavailable.
      }
    }
    sessionStorage.removeItem('scamshield_auth_token');
    sessionStorage.removeItem('scamshield_account');
    setAccount(null);
  }, []);

  if (restoringSession) {
    return <AppShellSkeleton />;
  }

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
      {account ? (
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
                  account={account}
                  onLogout={handleLogout}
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
      ) : (
        <Suspense fallback={<AppShellSkeleton />}>
          <Routes>
            <Route
              path="*"
              element={
                <LoginPage
                  sessionNotice={sessionNotice}
                  onAuthenticated={(acc) => {
                    setSessionNotice(null);
                    setAccount(acc);
                  }}
                />
              }
            />
          </Routes>
        </Suspense>
      )}
    </BrowserRouter>
  );
}

export default App;
