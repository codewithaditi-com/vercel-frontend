import { lazy, Suspense, useEffect, useState } from 'react';
import AlertCircle from 'lucide-react/dist/esm/icons/alert-circle';
import ClipboardPaste from 'lucide-react/dist/esm/icons/clipboard-paste';
import Loader2 from 'lucide-react/dist/esm/icons/loader-2';
import ScanText from 'lucide-react/dist/esm/icons/scan-text';
import ShieldAlert from 'lucide-react/dist/esm/icons/shield-alert';
import Sparkles from 'lucide-react/dist/esm/icons/sparkles';
import Trash2 from 'lucide-react/dist/esm/icons/trash-2';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { WidgetSkeleton } from '../components/LoadingSkeleton';
import { MAX_MESSAGE_LENGTH } from '../config/api';
import { ANALYZER_SAMPLES } from '../data/samples';
import type { AnalysisReportRecord, LanguageOption, UserSettings } from '../types/analysis';
import { detectClientLanguageLabel } from '../utils/formatters';

const ScamMessageScanner = lazy(() =>
  import('../components/ScamMessageScanner').then((m) => ({ default: m.ScamMessageScanner }))
);

interface MessageAnalyzerPageProps {
  backendOnline: boolean | null;
  settings: UserSettings;
  isAnalyzing: boolean;
  analyzeError: string | null;
  onClearError: () => void;
  onAnalyze: (message: string, language: LanguageOption) => Promise<AnalysisReportRecord | null>;
}

const DRAFT_STORAGE_KEY = 'scamshield_analyzer_draft_v1';

export function MessageAnalyzerPage({
  backendOnline,
  settings,
  isAnalyzing,
  analyzeError,
  onClearError,
  onAnalyze,
}: MessageAnalyzerPageProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { prefillMessage?: string } | null;

  const [message, setMessage] = useState<string>(() => {
    if (state?.prefillMessage) return state.prefillMessage;
    try {
      return sessionStorage.getItem(DRAFT_STORAGE_KEY) ?? '';
    } catch {
      return '';
    }
  });
  const [language, setLanguage] = useState<LanguageOption>(settings.detectionMode);
  const [clipboardNotice, setClipboardNotice] = useState<string | null>(null);

  useEffect(() => {
    if (state?.prefillMessage) {
      setMessage(state.prefillMessage);
    }
  }, [state?.prefillMessage]);

  useEffect(() => {
    try {
      if (message) {
        sessionStorage.setItem(DRAFT_STORAGE_KEY, message);
      } else {
        sessionStorage.removeItem(DRAFT_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [message]);

  const detectedHint =
    language === 'auto' ? detectClientLanguageLabel(message) : `Language: ${language}`;

  const handlePaste = async () => {
    setClipboardNotice(null);
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        setClipboardNotice('Clipboard is empty. You can type or choose a sample below.');
        return;
      }
      setMessage(text);
      onClearError();
    } catch {
      setClipboardNotice('Clipboard access blocked by browser. Use Ctrl+V inside the text box.');
    }
  };

  const handleClear = () => {
    setMessage('');
    setClipboardNotice(null);
    onClearError();
    try {
      sessionStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleAnalyze = async () => {
    const report = await onAnalyze(message, language);
    if (report) {
      try {
        sessionStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
      navigate('/results', { state: { report } });
    }
  };

  const getTagClasses = (tone: 'primary' | 'secondary' | 'warning' | 'safe') => {
    if (tone === 'secondary') return 'text-light-secondary bg-light-secondary-container';
    if (tone === 'warning') return 'text-on-warning-container bg-warning-container';
    if (tone === 'safe') return 'text-on-safe-container bg-safe-container';
    return 'text-light-primary bg-light-surface-container';
  };

  return (
    <Layout
      title="Message Analyzer"
      subtitle="Deep pattern inspection for WhatsApp, SMS, job offers, and links."
      maxWidthClass="max-w-[1000px]"
      backendOnline={backendOnline}
    >
      <div className="lg:hidden flex flex-col gap-1">
        <h1 className="font-display text-display-lg-mobile text-light-on-surface">
          Message Analyzer
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Deep pattern inspection for WhatsApp, SMS, job offers, and links.
        </p>
      </div>

      {/* Intelligent Input Workspace */}
      <section
        aria-labelledby="analyzer-card-heading"
        className="bg-light-surface-container-lowest border border-light-outline-variant/70 rounded-xl p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant/40 pb-gutter-md">
          <div className="flex items-center gap-2.5">
            <ScanText className="w-[22px] h-[22px] text-electric-blue" aria-hidden="true" />
            <h2 id="analyzer-card-heading" className="font-headline text-title-lg text-light-on-surface">
              Suspicious Content Input
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container text-light-primary font-mono text-label-sm">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{detectedHint}</span>
            </span>

            <label className="inline-flex items-center gap-1.5">
              <span className="sr-only">Select message language</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageOption)}
                className="rounded-full bg-light-surface-container-low border border-light-outline-variant/80 font-mono text-label-sm text-light-on-surface px-3 py-1 focus:border-electric-blue focus:ring-2 focus:ring-electric-blue/20 focus:outline-none"
              >
                <option value="auto">Auto-detect (EN/HI/Hinglish)</option>
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Hinglish">Hinglish</option>
              </select>
            </label>
          </div>
        </div>

        {/* Large Textarea */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="analyzer-textarea" className="font-label text-label-md text-light-on-surface">
              Message text or URL
            </label>
            <span
              className={`font-mono text-label-sm tabular-nums ${
                message.length > MAX_MESSAGE_LENGTH
                  ? 'text-light-error font-semibold'
                  : 'text-light-on-surface-variant'
              }`}
            >
              {message.length.toLocaleString()} / {MAX_MESSAGE_LENGTH.toLocaleString()} characters
            </span>
          </div>
          <textarea
            id="analyzer-textarea"
            rows={8}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              setClipboardNotice(null);
              if (analyzeError) onClearError();
            }}
            placeholder="Paste the full message here—including sender details, urgency claims, payment instructions, or links..."
            className="w-full rounded-lg bg-light-surface-container-low/40 border border-light-outline-variant text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant p-gutter-md focus:bg-light-surface-container-lowest focus:border-electric-blue focus:ring-2 focus:ring-electric-blue/20 focus:outline-none transition-colors duration-state-change resize-y"
          />
        </div>

        <Suspense fallback={<WidgetSkeleton heightClass="h-44" />}>
          <ScamMessageScanner message={message} />
        </Suspense>

        {clipboardNotice && (
          <p className="font-body text-body-md text-light-on-surface-variant">{clipboardNotice}</p>
        )}

        {analyzeError && (
          <div
            role="alert"
            className="rounded-lg bg-light-error-container/55 border border-light-error/30 p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2.5 text-light-on-error-container">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="flex flex-col gap-1">
                <p className="font-label text-label-lg">Analysis service unavailable</p>
                <p className="font-body text-body-md">{analyzeError}</p>
              </div>
            </div>
            <Link
              to="/settings"
              className="px-gutter-md py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md text-light-on-surface hover:border-electric-blue shrink-0 text-center"
            >
              Check Connection
            </Link>
          </div>
        )}

        {/* Toolbar Actions */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-1">
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => void handlePaste()}
              className="inline-flex items-center justify-center gap-1.5 px-gutter-md py-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue transition-colors duration-state-change ease-state-change"
            >
              <ClipboardPaste className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Paste Message</span>
            </button>

            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center justify-center gap-1.5 px-gutter-md py-2.5 rounded text-light-on-surface-variant font-label text-label-lg hover:bg-light-surface-container-low hover:text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue transition-colors duration-state-change ease-state-change"
            >
              <Trash2 className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>

          <button
            type="button"
            disabled={isAnalyzing}
            onClick={() => void handleAnalyze()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
          >
            {isAnalyzing ? (
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
            ) : (
              <ShieldAlert className="w-5 h-5" aria-hidden="true" />
            )}
            <span>{isAnalyzing ? 'Analyzing Message...' : 'Analyze Message'}</span>
          </button>
        </div>
      </section>

      {/* Sample Message Buttons */}
      <section aria-labelledby="samples-heading" className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="samples-heading" className="font-headline text-title-lg text-light-on-surface">
            Try a Realistic Sample
          </h2>
          <span className="font-body text-body-md text-light-on-surface-variant">
            Test English, Hindi &amp; Hinglish detection
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
          {ANALYZER_SAMPLES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => {
                setMessage(sample.message);
                setLanguage(sample.language);
                setClipboardNotice(null);
                onClearError();
              }}
              className="h-full text-left bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-gutter-md flex flex-col gap-2 hover:border-electric-blue/60 hover:bg-light-surface-container-low/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue transition-colors duration-state-change"
            >
              <div className="w-full flex items-center justify-between gap-2">
                <span className="font-title text-title-md text-light-on-surface">{sample.title}</span>
                <span
                  className={`font-mono text-label-sm px-2 py-0.5 rounded-full shrink-0 ${getTagClasses(
                    sample.tagTone
                  )}`}
                >
                  {sample.tag}
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {sample.description}
              </p>
            </button>
          ))}
        </div>
      </section>
    </Layout>
  );
}
