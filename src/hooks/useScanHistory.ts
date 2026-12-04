import { useCallback, useEffect, useState } from 'react';
import { ApiServiceError, clearHistoryApi, fetchHistoryApi } from '../services/scamShieldApi';
import type { AnalysisReportRecord, AnalysisResponse, ScanHistoryItem } from '../types/analysis';
import { buildMessagePreview, generateReportCode } from '../utils/formatters';

const LOCAL_HISTORY_KEY = 'scamshield_local_history_v1';
const LATEST_REPORT_KEY = 'scamshield_latest_report_v1';

function readLocalHistory(): ScanHistoryItem[] {
  try {
    const raw = localStorage.getItem(LOCAL_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ScanHistoryItem[]) : [];
  } catch {
    return [];
  }
}

function writeLocalHistory(items: ScanHistoryItem[]): void {
  try {
    // Store capped redacted history (max 50 items)
    localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(items.slice(0, 50)));
  } catch {
    // Ignore storage errors
  }
}

export function saveLatestReport(report: AnalysisReportRecord): void {
  try {
    sessionStorage.setItem(LATEST_REPORT_KEY, JSON.stringify(report));
  } catch {
    // Ignore storage errors
  }
}

export function loadLatestReport(): AnalysisReportRecord | null {
  try {
    const raw = sessionStorage.getItem(LATEST_REPORT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AnalysisReportRecord;
  } catch {
    return null;
  }
}

export function clearLatestReport(): void {
  try {
    sessionStorage.removeItem(LATEST_REPORT_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function useScanHistory() {
  const [items, setItems] = useState<ScanHistoryItem[]>(() => readLocalHistory());
  const [historySource, setHistorySource] = useState<'backend' | 'local'>('local');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    const localItems = readLocalHistory();

    try {
      const backendData = await fetchHistoryApi(50);
      if (backendData.history_enabled) {
        const mapped: ScanHistoryItem[] = backendData.items.map((row) => {
          const matchingLocal = localItems.find(
            (loc) =>
              loc.risk_score === row.risk_score &&
              loc.detected_language === row.detected_language &&
              loc.messagePreview === row.message_preview
          );
          return {
            id: `backend-${row.id}`,
            reportCode: matchingLocal?.reportCode ?? `#SS-${8500 + row.id}`,
            messagePreview: row.message_preview,
            risk_level: row.risk_level,
            risk_score: row.risk_score,
            detected_language: row.detected_language,
            summary: row.summary,
            analyzedAt: row.created_at,
            isDemo: row.is_demo,
            source: 'backend',
            fullResult: matchingLocal?.fullResult,
          };
        });
        setItems(mapped);
        setHistorySource('backend');
        setLoading(false);
        return;
      }
      setItems(localItems);
      setHistorySource('local');
    } catch (err) {
      if (err instanceof ApiServiceError && err.kind !== 'network' && err.kind !== 'timeout') {
        setError(err.message);
      }
      setItems(localItems);
      setHistorySource('local');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshHistory();
  }, [refreshHistory]);

  const recordScan = useCallback(
    (
      rawMessage: string,
      result: AnalysisResponse,
      options: { saveLocal: boolean; maskIdentifiers: boolean; isOfflineDemo?: boolean }
    ): AnalysisReportRecord => {
      const reportCode = generateReportCode();
      const analyzedAt = new Date().toISOString();
      const preview = buildMessagePreview(rawMessage, options.maskIdentifiers);

      const reportRecord: AnalysisReportRecord = {
        id: `scan-${Date.now()}`,
        reportCode,
        analyzedAt,
        messagePreview: preview,
        analyzedTextForHighlight: rawMessage,
        result,
        source: options.isOfflineDemo ? 'offline_demo' : 'backend_live',
      };

      saveLatestReport(reportRecord);

      if (options.saveLocal) {
        const nextEntry: ScanHistoryItem = {
          id: reportRecord.id,
          reportCode,
          messagePreview: preview,
          risk_level: result.risk_level,
          risk_score: result.risk_score,
          detected_language: result.detected_language,
          summary: result.summary,
          analyzedAt,
          isDemo: Boolean(result.is_demo),
          source: 'local',
          fullResult: result,
        };
        const updated = [nextEntry, ...readLocalHistory()];
        writeLocalHistory(updated);
        setItems((prev) => [nextEntry, ...prev.filter((i) => i.id !== nextEntry.id)]);
      }

      return reportRecord;
    },
    []
  );

  const clearAllHistory = useCallback(async () => {
    setError(null);
    writeLocalHistory([]);
    try {
      await clearHistoryApi();
    } catch (err) {
      if (err instanceof ApiServiceError && err.kind !== 'network' && err.kind !== 'timeout') {
        setError(err.message);
      }
    }
    setItems([]);
  }, []);

  return {
    items,
    historySource,
    loading,
    error,
    refreshHistory,
    recordScan,
    clearAllHistory,
  };
}
