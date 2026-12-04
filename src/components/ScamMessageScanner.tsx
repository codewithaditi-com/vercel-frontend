import { useEffect, useState, type FormEvent } from 'react';
import Plus from 'lucide-react/dist/esm/icons/plus';
import ScanText from 'lucide-react/dist/esm/icons/scan-text';
import {
  DEFAULT_SCAM_PATTERNS,
  loadCustomScamPatterns,
  saveCustomScamPatterns,
  scanScamMessage,
} from '../utils/scamMessageDetection';
import type { ScamPattern, ScamScanResult } from '../utils/scamMessageDetection';

interface ScamMessageScannerProps {
  message: string;
}

const SAFETY_ADVICE =
  'Do not click links, share OTP/PIN, or send money. Verify the sender through official channels.';

export function ScamMessageScanner({ message }: ScamMessageScannerProps) {
  const [customPatterns, setCustomPatterns] = useState<ScamPattern[]>([]);
  const [result, setResult] = useState<ScamScanResult | null>(null);
  const [category, setCategory] = useState('');
  const [keywordsInput, setKeywordsInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    try {
      setCustomPatterns(loadCustomScamPatterns());
    } catch {
      setStorageError('Could not load saved scam patterns. Check browser storage and try again.');
    }
  }, []);

  useEffect(() => {
    setResult(null);
  }, [message]);

  const patterns = [...DEFAULT_SCAM_PATTERNS, ...customPatterns];

  const handleScan = () => {
    if (!message.trim()) {
      setFormError('Enter a message before scanning.');
      setResult(null);
      return;
    }
    setFormError(null);
    setResult(scanScamMessage(message, patterns));
  };

  const handleAddPattern = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedCategory = category.trim();
    const keywords = [...new Set(
      keywordsInput
        .split(',')
        .map((keyword) => keyword.trim().toLowerCase())
        .filter(Boolean)
    )];

    if (!normalizedCategory || keywords.length === 0) {
      setFormError('Enter a category and at least one comma-separated keyword.');
      return;
    }

    const nextPatterns = [...customPatterns, { category: normalizedCategory, keywords }];
    try {
      saveCustomScamPatterns(nextPatterns);
      setCustomPatterns(nextPatterns);
      setCategory('');
      setKeywordsInput('');
      setFormError(null);
      setStorageError(null);
    } catch {
      setStorageError('Could not save this pattern to browser storage. Check available storage and try again.');
    }
  };

  const resultTone =
    result?.risk === 'high'
      ? 'border-light-error/40 bg-light-error-container text-light-on-error-container'
      : result?.risk === 'suspicious'
        ? 'border-warning/40 bg-warning-container text-on-warning-container'
        : 'border-safe/30 bg-safe-container text-on-safe-container';

  return (
    <section
      aria-label="Scam Message Detection System"
      className="flex flex-col gap-gutter-md rounded-lg border border-light-outline-variant/60 bg-light-surface-container-low/40 p-gutter-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-2">
          <ScanText className="h-5 w-5 text-electric-blue" aria-hidden="true" />
          <h3 className="font-title text-title-md text-light-on-surface">Scam Message Detection System</h3>
        </div>
        <button
          type="button"
          onClick={handleScan}
          className="inline-flex items-center justify-center gap-2 rounded bg-light-primary px-gutter-md py-2.5 font-label text-label-lg text-light-on-primary transition-colors hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue focus-visible:ring-offset-2"
        >
          <ScanText className="h-4 w-4" aria-hidden="true" />
          <span>Scan Message</span>
        </button>
      </div>

      {formError && (
        <p role="alert" className="font-body text-body-md text-light-error">
          {formError}
        </p>
      )}

      {storageError && (
        <p role="alert" className="font-body text-body-md text-light-error">
          {storageError}
        </p>
      )}

      {result && (
        <div
          role="status"
          aria-live="polite"
          className={`flex flex-col gap-2 rounded-md border p-gutter-md ${resultTone}`}
        >
          <h4 className="font-label text-label-lg">{result.title}</h4>
          {result.matchedKeywords.length > 0 ? (
            <>
              <p className="font-body text-body-md">
                Matched keywords: {result.matchedKeywords.join(', ')}
              </p>
              <p className="font-body text-body-md">
                Categories: {result.categories.join(', ')}
              </p>
            </>
          ) : (
            <p className="font-body text-body-md">No matching keywords were found in this message.</p>
          )}
          <p className="font-body text-body-md">{SAFETY_ADVICE}</p>
        </div>
      )}

      <form onSubmit={handleAddPattern} className="flex flex-col gap-gutter-sm border-t border-light-outline-variant/50 pt-gutter-md">
        <h4 className="font-label text-label-lg text-light-on-surface">Add a scam category</h4>
        <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2">
          <label className="flex flex-col gap-1 font-label text-label-md text-light-on-surface">
            Category name
            <input
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              placeholder="e.g. Rental Scam"
              className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface focus:border-electric-blue focus:ring-2 focus:ring-electric-blue/20"
            />
          </label>
          <label className="flex flex-col gap-1 font-label text-label-md text-light-on-surface">
            Comma-separated keywords
            <input
              value={keywordsInput}
              onChange={(event) => setKeywordsInput(event.target.value)}
              placeholder="e.g. deposit first, rental fee"
              className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface focus:border-electric-blue focus:ring-2 focus:ring-electric-blue/20"
            />
          </label>
        </div>
        <button
          type="submit"
          className="inline-flex w-fit items-center gap-1.5 rounded px-3 py-2 font-label text-label-md text-light-primary hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add pattern
        </button>
      </form>
    </section>
  );
}
