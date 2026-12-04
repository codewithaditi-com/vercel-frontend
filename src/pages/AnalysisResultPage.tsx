import { useState } from 'react';
import AlertTriangle from 'lucide-react/dist/esm/icons/alert-triangle';
import ArrowLeft from 'lucide-react/dist/esm/icons/arrow-left';
import Check from 'lucide-react/dist/esm/icons/check';
import Clock from 'lucide-react/dist/esm/icons/clock';
import Copy from 'lucide-react/dist/esm/icons/copy';
import CreditCard from 'lucide-react/dist/esm/icons/credit-card';
import Flag from 'lucide-react/dist/esm/icons/flag';
import Globe from 'lucide-react/dist/esm/icons/globe';
import Highlighter from 'lucide-react/dist/esm/icons/highlighter';
import Info from 'lucide-react/dist/esm/icons/info';
import Radar from 'lucide-react/dist/esm/icons/radar';
import RotateCcw from 'lucide-react/dist/esm/icons/rotate-ccw';
import ShieldCheck from 'lucide-react/dist/esm/icons/shield-check';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { HighlightedText } from '../components/HighlightedText';
import { Layout } from '../components/Layout';
import { RiskBadge } from '../components/RiskBadge';
import { RiskGauge } from '../components/RiskGauge';
import { clearLatestReport, loadLatestReport } from '../hooks/useScanHistory';
import type { AnalysisReportRecord } from '../types/analysis';
import { formatTimestamp } from '../utils/formatters';

interface AnalysisResultPageProps {
  backendOnline: boolean | null;
}

export function AnalysisResultPage({ backendOnline }: AnalysisResultPageProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = location.state as { report?: AnalysisReportRecord } | null;
  const report = routeState?.report ?? loadLatestReport();

  const [copied, setCopied] = useState(false);

  if (!report) {
    return (
      <Layout
        title="AI Risk Analysis Report"
        subtitle="No recent analysis selected."
        maxWidthClass="max-w-[1100px]"
        backendOnline={backendOnline}
        activeNavOverride="/analyze"
      >
        <section className="bg-light-surface-container-lowest border border-light-outline-variant/70 rounded-xl p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
          <Radar className="w-10 h-10 text-light-primary" aria-hidden="true" />
          <h2 className="font-headline text-headline-md text-light-on-surface">
            No Analysis Report Loaded
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
            Paste a suspicious message in the Message Analyzer or select a previous scan from Scan History to inspect its breakdown.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              to="/analyze"
              className="px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
            >
              Open Message Analyzer
            </Link>
            <Link
              to="/history"
              className="px-gutter-lg py-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low"
            >
              View Scan History
            </Link>
          </div>
        </section>
      </Layout>
    );
  }

  const { result } = report;
  const isDemo = Boolean(result.is_demo || result.analysis_mode === 'demo_fallback');
  const displayMessage = report.analyzedTextForHighlight || report.messagePreview;
  const confidencePct =
    typeof result.confidence === 'number' ? Math.round(result.confidence * 100) : null;

  const handleCopyReport = async () => {
    const summaryText = [
      `ScamShield AI Report (${report.reportCode})`,
      `Classification: ${result.risk_level} (${result.risk_score}/100)`,
      `Detected Language: ${result.detected_language}`,
      confidencePct !== null ? `Confidence: ${confidencePct}%` : '',
      `Summary: ${result.summary}`,
      result.warning_signs.length > 0
        ? `Warning Signs: ${result.warning_signs.map((w) => `${w.indicator} - ${w.explanation}`).join('; ')}`
        : 'Warning Signs: None identified',
      `Recommended Actions: ${result.recommended_actions.join(' ')}`,
      `Disclaimer: ${result.disclaimer}`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const getWarningCardStyle = (indicator: string, index: number) => {
    const lower = indicator.toLowerCase();
    if (
      lower.includes('otp') ||
      lower.includes('payment') ||
      lower.includes('fee') ||
      lower.includes('credential') ||
      index === 0
    ) {
      return {
        box: 'bg-light-error-container/40 border-light-error/15',
        iconClass: 'text-light-error',
        Icon: CreditCard,
      };
    }
    if (lower.includes('urg') || lower.includes('pressure') || index === 1) {
      return {
        box: 'bg-warning-container/45 border-warning/15',
        iconClass: 'text-warning',
        Icon: Clock,
      };
    }
    return {
      box: 'bg-light-surface-container-low border-light-outline-variant/60',
      iconClass: 'text-light-primary',
      Icon: Globe,
    };
  };

  const handleResetResult = () => {
    clearLatestReport();
    navigate('/analyze', { replace: true });
  };

  const desktopContextualHeader = (
    <>
      <div className="flex items-center gap-gutter-md min-w-0">
        <Link
          to="/analyze"
          className="inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change shrink-0"
          aria-label="Back to Message Analyzer"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        </Link>
        <div className="min-w-0">
          <h1 className="font-display text-headline-lg text-light-on-surface">
            AI Risk Analysis Report
          </h1>
          <p className="font-mono text-label-sm text-light-on-surface-variant truncate">
            {report.reportCode} · {result.detected_language} · {formatTimestamp(report.analyzedAt)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-gutter-sm shrink-0">
        <button
          type="button"
          onClick={handleResetResult}
          className="inline-flex items-center justify-center gap-1.5 px-gutter-md py-2.5 rounded text-light-on-surface-variant font-label text-label-lg whitespace-nowrap hover:bg-light-surface-container-low hover:text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue transition-colors duration-state-change ease-state-change"
        >
          <RotateCcw className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>Reset</span>
        </button>

        <button
          type="button"
          onClick={() => void handleCopyReport()}
          className="inline-flex items-center justify-center gap-1.5 px-gutter-md py-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg whitespace-nowrap hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue transition-colors duration-state-change ease-state-change"
        >
          {copied ? (
            <Check className="w-[18px] h-[18px] text-safe" aria-hidden="true" />
          ) : (
            <Copy className="w-[18px] h-[18px]" aria-hidden="true" />
          )}
          <span>{copied ? 'Report Copied' : 'Copy Report'}</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/analyze')}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue transition-colors duration-state-change ease-state-change"
        >
          <Radar className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>Analyze Another Message</span>
        </button>
      </div>
    </>
  );

  return (
    <Layout
      title="AI Risk Analysis Report"
      maxWidthClass="max-w-[1100px]"
      backendOnline={backendOnline}
      activeNavOverride="/analyze"
      contextualHeader={desktopContextualHeader}
      mobileHeaderRight={
        <span className="font-mono text-label-sm text-light-on-surface-variant">
          {report.reportCode}
        </span>
      }
    >
      {/* Mobile Back Link */}
      <div className="lg:hidden flex items-center justify-between gap-2">
        <Link
          to="/analyze"
          className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-on-surface"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          <span>Analysis Report</span>
        </Link>
        <span className="font-mono text-label-sm text-light-on-surface-variant">
          {report.reportCode} · {result.detected_language}
        </span>
      </div>

      {/* Explicit Demo Fallback Banner */}
      {isDemo && (
        <div
          role="status"
          className="rounded-lg bg-warning-container/60 border border-warning/30 px-gutter-md py-3 flex items-start gap-2.5 text-on-warning-container"
        >
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-lg">Demo / Heuristic Fallback Result</span>
            <p className="font-body text-body-md">
              This report was generated in explicit demo mode rather than live AI model inference. Connect an active AI provider key in the backend for full contextual analysis.
            </p>
          </div>
        </div>
      )}

      {/* 1. ANALYSIS VERDICT & RADIAL SCORE */}
      <section
        aria-labelledby="verdict-heading"
        className="bg-light-surface-container-lowest border border-light-outline-variant/70 rounded-xl p-gutter-lg lg:p-gutter-xl flex flex-col md:flex-row items-center gap-gutter-xl"
      >
        <RiskGauge score={result.risk_score} riskLevel={result.risk_level} />

        <div className="flex-1 flex flex-col gap-gutter-sm text-center md:text-left">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
            <RiskBadge riskLevel={result.risk_level} bordered />
            <span className="font-mono text-label-sm text-light-on-surface-variant">
              Language: {result.detected_language}
            </span>
            {confidencePct !== null && (
              <span className="font-mono text-label-sm text-light-primary bg-light-surface-container px-2.5 py-0.5 rounded-full">
                Confidence: {confidencePct}%
              </span>
            )}
          </div>

          <h2
            id="verdict-heading"
            className="font-headline text-headline-md text-light-on-surface text-balance"
          >
            {result.risk_level === 'HIGH RISK'
              ? 'Multiple high-risk digital fraud indicators detected.'
              : result.risk_level === 'SUSPICIOUS'
                ? 'Suspicious patterns found—verify before trusting.'
                : 'No major fraud indicators detected.'}
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty max-w-prose">
            {result.summary}
          </p>
        </div>
      </section>

      {/* 2. EVIDENCE: WARNING SIGNS & HIGHLIGHTED PHRASES */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        {/* Warning Signs (5 cols) */}
        <section
          aria-labelledby="warning-signs-heading"
          className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
        >
          <header className="flex items-center gap-2">
            <Flag
              className={`w-5 h-5 ${
                result.risk_level === 'LOW RISK' ? 'text-safe' : 'text-light-error'
              }`}
              aria-hidden="true"
            />
            <h2 id="warning-signs-heading" className="font-headline text-title-lg text-light-on-surface">
              Detected Warning Signs
            </h2>
          </header>

          {result.warning_signs.length === 0 ? (
            <div className="p-gutter-md rounded-md bg-safe-container/40 border border-safe/20 flex items-start gap-2.5">
              <ShieldCheck className="w-5 h-5 text-safe shrink-0 mt-0.5" aria-hidden="true" />
              <p className="font-body text-body-md text-light-on-surface">
                No urgent pressure tactics, upfront fee requests, or credential harvesting patterns were flagged.
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-gutter-sm">
              {result.warning_signs.map((sign, idx) => {
                const style = getWarningCardStyle(sign.indicator, idx);
                const SignIcon = style.Icon;
                return (
                  <li
                    key={`${sign.indicator}-${idx}`}
                    className={`p-3 rounded-md border flex items-start gap-2.5 ${style.box}`}
                  >
                    <SignIcon
                      className={`w-[18px] h-[18px] mt-0.5 shrink-0 ${style.iconClass}`}
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-label text-label-lg text-light-on-surface">
                        {sign.indicator}
                      </p>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {sign.explanation}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Highlighted Message Evidence (7 cols) */}
        <section
          aria-labelledby="evidence-heading"
          className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md"
        >
          <div className="flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Highlighter className="w-5 h-5 text-electric-blue" aria-hidden="true" />
                <h2 id="evidence-heading" className="font-headline text-title-lg text-light-on-surface">
                  Suspicious Phrases Highlighted
                </h2>
              </div>
              <span className="font-mono text-label-sm text-light-on-surface-variant">
                {result.suspicious_phrases.length} flagged span
                {result.suspicious_phrases.length === 1 ? '' : 's'}
              </span>
            </header>

            <div className="p-gutter-md rounded-md bg-light-surface-container-low/60 border border-light-outline-variant/60 font-body text-body-lg text-light-on-surface leading-relaxed break-words">
              <HighlightedText
                text={displayMessage}
                phrases={result.suspicious_phrases}
                riskLevel={result.risk_level}
              />
            </div>

            {result.suspicious_phrases.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {result.suspicious_phrases.map((phrase, idx) => (
                  <span
                    key={`${phrase}-${idx}`}
                    className="px-2.5 py-1 rounded-full bg-light-surface-container text-light-on-surface font-mono text-label-sm border border-light-outline-variant/60"
                  >
                    &ldquo;{phrase}&rdquo;
                  </span>
                ))}
              </div>
            )}

            {/* Passive URL Inspection Component (when returned by backend) */}
            {result.url_analysis && result.url_analysis.urls_found.length > 0 && (
              <div className="p-3 rounded-md bg-light-surface-container-low/80 border border-light-outline-variant/60 flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-md text-light-on-surface">
                    Passive URL Inspection ({result.url_analysis.urls_found.length} link
                    {result.url_analysis.urls_found.length === 1 ? '' : 's'})
                  </span>
                  <span className="font-mono text-label-sm text-light-on-surface-variant">
                    Not opened
                  </span>
                </div>
                {result.url_analysis.suspicious_urls.length > 0 ? (
                  result.url_analysis.suspicious_urls.map((u) => (
                    <div key={u.url} className="font-body text-body-md text-light-on-surface-variant">
                      <span className="font-mono text-light-error break-all">{u.url}</span>
                      {u.reasons.length > 0 && <span> — {u.reasons.join(' ')}</span>}
                    </div>
                  ))
                ) : (
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Extracted {result.url_analysis.urls_found.join(', ')} — no heuristic URL flags triggered; links were not opened.
                  </p>
                )}
              </div>
            )}
          </div>

          <p className="font-body text-body-md text-light-on-surface-variant border-t border-light-outline-variant/40 pt-3 flex items-start gap-2">
            <Info
              className="w-[18px] h-[18px] text-light-on-surface-variant mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <span>{result.disclaimer}</span>
          </p>
        </section>
      </div>

      {/* 3. RECOMMENDED SAFETY ACTIONS */}
      <section
        aria-labelledby="actions-heading"
        className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
      >
        <header className="flex items-center gap-2">
          <ShieldCheck className="w-[22px] h-[22px] text-safe" aria-hidden="true" />
          <h2 id="actions-heading" className="font-headline text-title-lg text-light-on-surface">
            Recommended Safety Actions
          </h2>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          {result.recommended_actions.map((action, index) => (
            <div
              key={`${action}-${index}`}
              className="p-gutter-md rounded-md bg-light-surface-container-low/50 border border-light-outline-variant/50 flex flex-col gap-1.5"
            >
              <span className="font-label text-label-lg text-light-on-surface">
                {index + 1}. Safety Step
              </span>
              <p className="font-body text-body-md text-light-on-surface-variant">{action}</p>
            </div>
          ))}
        </div>

        {/* Mobile Action Buttons */}
        <div className="lg:hidden flex flex-col sm:flex-row gap-gutter-sm pt-2">
          <button
            type="button"
            onClick={handleResetResult}
            className="inline-flex items-center justify-center gap-1.5 px-gutter-md py-3 rounded bg-light-surface-container-low border border-light-outline-variant/60 text-light-on-surface-variant font-label text-label-lg"
          >
            <RotateCcw className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={() => void handleCopyReport()}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-gutter-md py-3 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg"
          >
            <Copy className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>{copied ? 'Report Copied' : 'Copy Report'}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/analyze')}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-gutter-md py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg"
          >
            <Radar className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Analyze Another Message</span>
          </button>
        </div>
      </section>
    </Layout>
  );
}
