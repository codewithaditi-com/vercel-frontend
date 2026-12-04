import { useState } from 'react';
import CheckCircle2 from 'lucide-react/dist/esm/icons/check-circle-2';
import RefreshCw from 'lucide-react/dist/esm/icons/refresh-cw';
import ShieldCheck from 'lucide-react/dist/esm/icons/shield-check';
import WifiOff from 'lucide-react/dist/esm/icons/wifi-off';
import { Layout } from '../components/Layout';
import { UserAvatarCircle } from '../components/UserAvatar';
import type { LanguageOption, UserSettings } from '../types/analysis';

interface SettingsPageProps {
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  backendOnline: boolean | null;
  onCheckHealth: () => Promise<void>;
  onClearHistory: () => Promise<void>;
  account: { name: string; email: string };
  onLogout: () => Promise<void>;
}

export function SettingsPage({
  settings,
  onUpdateSettings,
  backendOnline,
  onCheckHealth,
  onClearHistory,
  account,
  onLogout,
}: SettingsPageProps) {
  const [historyCleared, setHistoryCleared] = useState(false);
  const [clearError, setClearError] = useState<string | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(false);

  const handleClear = async () => {
    setClearError(null);
    try {
      await onClearHistory();
      setHistoryCleared(true);
      window.setTimeout(() => setHistoryCleared(false), 3000);
    } catch {
      setClearError('Could not clear history completely. Please try again.');
    }
  };

  const handleRefreshHealth = async () => {
    setCheckingHealth(true);
    try {
      await onCheckHealth();
    } finally {
      setCheckingHealth(false);
    }
  };

  return (
    <Layout
      title="Settings & Profile"
      subtitle="Manage language detection, privacy preferences, and local scan data."
      maxWidthClass="max-w-[900px]"
      backendOnline={backendOnline}
      mobileHeaderRight={
        <span className="font-mono text-label-sm text-light-on-surface-variant">Settings</span>
      }
    >
      <div className="lg:hidden flex flex-col gap-1">
        <h1 className="font-display text-display-lg-mobile text-light-on-surface">
          Settings &amp; Profile
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Manage language detection, privacy, and scan data.
        </p>
      </div>

      {/* Profile Identity Block */}
      <section
        aria-labelledby="profile-heading"
        className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
      >
        <div className="flex items-center gap-gutter-md">
          <UserAvatarCircle size="lg" />
          <div>
            <h2 id="profile-heading" className="font-headline text-title-lg text-light-on-surface">
              {account.name}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {account.email}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void onLogout()}
          className="inline-flex items-center justify-center px-gutter-md py-2 rounded border border-light-outline-variant font-label text-label-md text-light-on-surface hover:border-warning"
        >
          Sign out
        </button>
      </section>

      {/* Language Preferences */}
      <section
        aria-labelledby="lang-heading"
        className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div>
          <h2 id="lang-heading" className="font-headline text-title-lg text-light-on-surface">
            Language Preferences
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Choose how ScamShield AI detects and summarizes suspicious messages.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">Detection Mode</span>
            <select
              value={settings.detectionMode}
              onChange={(e) =>
                onUpdateSettings({ detectionMode: e.target.value as LanguageOption })
              }
              className="rounded bg-light-surface-container-low/40 border border-light-outline-variant text-body-md text-light-on-surface px-3.5 py-2.5 focus:border-electric-blue focus:ring-2 focus:ring-electric-blue/20 focus:outline-none"
            >
              <option value="auto">Auto-detect (English, Hindi, Hinglish)</option>
              <option value="English">English only</option>
              <option value="Hindi">Hindi (Devanagari)</option>
              <option value="Hinglish">Hinglish (Romanized Hindi)</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">
              Report Summary Language
            </span>
            <select
              value={settings.summaryLanguage}
              onChange={(e) =>
                onUpdateSettings({
                  summaryLanguage: e.target.value as UserSettings['summaryLanguage'],
                })
              }
              className="rounded bg-light-surface-container-low/40 border border-light-outline-variant text-body-md text-light-on-surface px-3.5 py-2.5 focus:border-electric-blue focus:ring-2 focus:ring-electric-blue/20 focus:outline-none"
            >
              <option value="English">English</option>
              <option value="Hindi">Hindi</option>
            </select>
          </label>
        </div>
      </section>

      {/* Privacy Settings */}
      <section
        aria-labelledby="privacy-heading"
        className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div>
          <h2 id="privacy-heading" className="font-headline text-title-lg text-light-on-surface">
            Privacy Settings
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Control how your pasted messages and scan history are handled.
          </p>
        </div>

        <div className="flex flex-col divide-y divide-light-outline-variant/40">
          <label className="py-3 first:pt-0 flex items-center justify-between gap-gutter-md cursor-pointer">
            <div>
              <p className="font-label text-label-lg text-light-on-surface">
                Mask personal identifiers before analysis
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Automatically redact phone numbers, OTPs, and UPI IDs during pattern scoring and history previews.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.maskPersonalIdentifiers}
              onChange={(e) =>
                onUpdateSettings({ maskPersonalIdentifiers: e.target.checked })
              }
              className="w-5 h-5 rounded text-light-primary border-light-outline-variant focus:ring-electric-blue"
            />
          </label>

          <label className="py-3 last:pb-0 flex items-center justify-between gap-gutter-md cursor-pointer">
            <div>
              <p className="font-label text-label-lg text-light-on-surface">
                Save local scan history
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Store recent redacted risk reports in your browser for quick reference.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.saveLocalHistory}
              onChange={(e) => onUpdateSettings({ saveLocalHistory: e.target.checked })}
              className="w-5 h-5 rounded text-light-primary border-light-outline-variant focus:ring-electric-blue"
            />
          </label>
        </div>
      </section>

      {/* Service Status */}
      <section
        aria-labelledby="service-heading"
        className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-gutter-lg flex items-center justify-between gap-gutter-md"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-md bg-light-surface-container flex items-center justify-center text-light-primary shrink-0">
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 id="service-heading" className="font-headline text-title-lg text-light-on-surface">
              ScamShield Service
            </h2>
            {backendOnline ? (
              <p className="font-body text-body-md text-safe flex items-center gap-1.5 mt-1">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Available</span>
              </p>
            ) : (
              <p className="font-body text-body-md text-warning flex items-center gap-1.5 mt-1">
                <WifiOff className="w-4 h-4" aria-hidden="true" /> Temporarily unavailable
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => void handleRefreshHealth()}
          disabled={checkingHealth}
          className="inline-flex items-center justify-center gap-1.5 px-gutter-md py-2 rounded bg-light-surface-container-low border border-light-outline-variant font-label text-label-md text-light-on-surface hover:border-electric-blue shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${checkingHealth ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh Status</span>
        </button>
      </section>

      {/* About ScamShield AI */}
      <section
        aria-labelledby="about-heading"
        className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-gutter-lg flex flex-col sm:flex-row items-center gap-gutter-lg"
      >
        <div className="w-28 h-24 rounded-md bg-gradient-to-br from-light-primary to-violet-accent flex items-center justify-center text-light-on-primary shrink-0">
          <ShieldCheck className="w-10 h-10" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <h2 id="about-heading" className="font-headline text-title-lg text-light-on-surface">
              About ScamShield AI
            </h2>
            <span className="font-mono text-label-sm text-light-primary bg-light-surface-container px-2 py-0.5 rounded-full">
              v2.4.0
            </span>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            &ldquo;Think Before You Trust.&rdquo; ScamShield AI helps students and everyday internet users evaluate suspicious messages across English, Hindi, and Hinglish using transparent risk indicators.
          </p>
        </div>
      </section>

      {/* Destructive Action: Clear History */}
      <section
        aria-labelledby="danger-heading"
        className="bg-light-surface-container-lowest border border-light-error/25 rounded-lg p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
      >
        <div>
          <h2 id="danger-heading" className="font-headline text-title-md text-light-on-surface">
            Clear Scan History
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Permanently remove all saved message analyses from this device and backend history.
          </p>
          {clearError && (
            <p role="alert" className="font-body text-body-md text-light-error mt-1">
              {clearError}
            </p>
          )}
        </div>
        <button
          type="button"
          disabled={historyCleared}
          onClick={() => void handleClear()}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-error-container text-light-on-error-container border border-light-error/20 font-label text-label-lg hover:bg-light-error hover:text-light-on-error disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error transition-colors duration-state-change ease-state-change shrink-0"
        >
          <span>{historyCleared ? 'History Cleared' : 'Clear History'}</span>
        </button>
      </section>
    </Layout>
  );
}
