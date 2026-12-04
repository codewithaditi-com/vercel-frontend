import { useMemo, useState } from 'react';
import ChevronRight from 'lucide-react/dist/esm/icons/chevron-right';
import RefreshCw from 'lucide-react/dist/esm/icons/refresh-cw';
import Search from 'lucide-react/dist/esm/icons/search';
import Trash2 from 'lucide-react/dist/esm/icons/trash-2';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { WidgetSkeleton } from '../components/LoadingSkeleton';
import { RiskBadge } from '../components/RiskBadge';
import { saveLatestReport } from '../hooks/useScanHistory';
import type { AnalysisReportRecord, RiskLevel, ScanHistoryItem } from '../types/analysis';
import { formatTimestamp, getRiskVisuals } from '../utils/formatters';

interface ScanHistoryPageProps {
  items: ScanHistoryItem[];
  historySource: 'backend' | 'local';
  loading: boolean;
  error?: string | null;
  backendOnline: boolean | null;
  onRefresh: () => Promise<void>;
  onClearHistory: () => Promise<void>;
}

type RiskFilter = 'ALL' | RiskLevel;

export function ScanHistoryPage({
  items,
  historySource,
  loading,
  error = null,
  backendOnline,
  onRefresh,
  onClearHistory,
}: ScanHistoryPageProps) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchText, setSearchText] = useState(searchParams.get('q') ?? '');
  const [riskFilter, setRiskFilter] = useState<RiskFilter>('ALL');
  const [confirmClear, setConfirmClear] = useState(false);

  const filteredItems = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return items.filter((item) => {
      const matchesRisk = riskFilter === 'ALL' || item.risk_level === riskFilter;
      const matchesQuery =
        !q ||
        item.messagePreview.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.detected_language.toLowerCase().includes(q) ||
        item.risk_level.toLowerCase().includes(q);
      return matchesRisk && matchesQuery;
    });
  }, [items, riskFilter, searchText]);

  const handleSearchChange = (value: string) => {
    setSearchText(value);
    if (value.trim()) {
      setSearchParams({ q: value.trim() }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const handleOpenItem = (item: ScanHistoryItem) => {
    const fallbackResult = item.fullResult ?? {
      risk_level: item.risk_level,
      risk_score: item.risk_score,
      summary: item.summary,
      detected_language: item.detected_language,
      warning_signs: [],
      suspicious_phrases: [],
      recommended_actions: [
        'Re-run this message in the Message Analyzer for a full interactive breakdown.',
      ],
      disclaimer: item.isDemo
        ? '[DEMO FALLBACK] Historical summary record.'
        : 'This analysis is AI-generated and is not a guarantee of fraud.',
      analysis_mode: item.isDemo ? ('demo_fallback' as const) : ('ai' as const),
      is_demo: item.isDemo,
    };

    const report: AnalysisReportRecord = {
      id: item.id,
      reportCode: item.reportCode,
      analyzedAt: item.analyzedAt,
      messagePreview: item.messagePreview,
      analyzedTextForHighlight: item.messagePreview,
      result: fallbackResult,
      source: item.source === 'backend' ? 'backend_history' : 'local',
    };
    saveLatestReport(report);
    navigate('/results', { state: { report } });
  };

  const handleClear = async () => {
    if (!confirmClear) {
      setConfirmClear(true);
      window.setTimeout(() => setConfirmClear(false), 4000);
      return;
    }
    setConfirmClear(false);
    await onClearHistory();
  };

  const filterButtons: { key: RiskFilter; label: string; hoverBorder: string }[] = [
    { key: 'ALL', label: `All (${items.length})`, hoverBorder: 'hover:border-electric-blue' },
    { key: 'HIGH RISK', label: 'High Risk', hoverBorder: 'hover:border-light-error' },
    { key: 'SUSPICIOUS', label: 'Suspicious', hoverBorder: 'hover:border-warning' },
    { key: 'LOW RISK', label: 'Low Risk', hoverBorder: 'hover:border-safe' },
  ];

  return (
    <Layout
      title="Scan History"
      subtitle="Review previous message inspections, risk scores, and AI evidence."
      maxWidthClass="max-w-[1100px]"
      backendOnline={backendOnline}
    >
      <div className="lg:hidden flex flex-col gap-1">
        <h1 className="font-display text-display-lg-mobile text-light-on-surface">Scan History</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Review previous message inspections and risk scores.
        </p>
      </div>

      {/* Search & Risk Filter Bar */}
      <section
        aria-label="Filter scan history"
        className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-gutter-md flex flex-col gap-gutter-md"
      >
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-gutter-md">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-[18px] h-[18px] text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="history-search"
              type="search"
              value={searchText}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search message preview, keyword, or language..."
              aria-label="Search scan history"
              className="w-full pl-10 pr-3.5 py-2.5 rounded bg-light-surface-container-low/40 border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-electric-blue focus:ring-2 focus:ring-electric-blue/20 focus:outline-none transition-colors duration-state-change"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by risk level">
            {filterButtons.map((btn) => {
              const active = riskFilter === btn.key;
              return (
                <button
                  key={btn.key}
                  type="button"
                  onClick={() => setRiskFilter(btn.key)}
                  className={`min-h-[40px] px-3.5 py-2 rounded-full font-label text-label-md transition-colors duration-state-change ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : `bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant/60 ${btn.hoverBorder}`
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant/40">
          <span className="font-mono text-label-sm text-light-on-surface-variant">
            Source: {historySource === 'backend' ? 'MongoDB History' : 'Local Browser Storage'} · Redacted previews only
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void onRefresh()}
              disabled={loading}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant/60 font-label text-label-md text-light-on-surface hover:border-electric-blue transition-colors duration-state-change"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>Refresh</span>
            </button>
            {items.length > 0 && (
              <button
                type="button"
                onClick={() => void handleClear()}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded bg-light-error-container text-light-on-error-container border border-light-error/20 font-label text-label-md hover:bg-light-error hover:text-light-on-error transition-colors duration-state-change"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{confirmClear ? 'Click again to confirm' : 'Clear History'}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-lg bg-light-error-container/55 border border-light-error/30 px-gutter-md py-3 font-body text-body-md text-light-on-error-container"
        >
          {error}
        </div>
      )}

      {/* History List */}
      <section aria-label="Previous analyses" className="flex flex-col gap-gutter-sm">
        {loading && items.length === 0 ? (
          <div className="flex flex-col gap-gutter-sm" aria-label="Loading scan history">
            <WidgetSkeleton heightClass="h-24" />
            <WidgetSkeleton heightClass="h-24" />
            <WidgetSkeleton heightClass="h-24" />
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
            <p className="font-headline text-title-lg text-light-on-surface">
              {items.length === 0 ? 'No scans recorded yet' : 'No scans match your filter'}
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
              {items.length === 0
                ? 'Analyze a suspicious message to see redacted scan history records here.'
                : 'Try clearing the search query or switching to All risk levels.'}
            </p>
            <Link
              to="/analyze"
              className="mt-2 px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
            >
              Analyze a Message
            </Link>
          </div>
        ) : (
          filteredItems.map((item) => {
            const visuals = getRiskVisuals(item.risk_level);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleOpenItem(item)}
                className="w-full text-left bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-gutter-md lg:p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md hover:border-electric-blue/50 transition-colors duration-state-change"
              >
                <div className="flex flex-col gap-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <RiskBadge riskLevel={item.risk_level} />
                    <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                      {formatTimestamp(item.analyzedAt)}
                    </span>
                    <span className="font-mono text-label-sm text-light-primary bg-light-surface-container px-2 py-0.5 rounded-full">
                      {item.detected_language}
                    </span>
                    {item.isDemo && (
                      <span className="font-mono text-label-sm text-on-warning-container bg-warning-container px-2 py-0.5 rounded-full">
                        Demo
                      </span>
                    )}
                  </div>
                  <p className="font-body text-body-lg text-light-on-surface truncate">
                    {item.messagePreview}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-gutter-md shrink-0">
                  <div className="text-left sm:text-right">
                    <span
                      className={`font-mono text-mono-metric ${visuals.scoreText} tabular-nums block leading-none`}
                    >
                      {item.risk_score}/100
                    </span>
                    <span className="font-mono text-label-sm text-light-on-surface-variant">
                      Risk Score
                    </span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-light-on-surface-variant" aria-hidden="true" />
                </div>
              </button>
            );
          })
        )}
      </section>
    </Layout>
  );
}
