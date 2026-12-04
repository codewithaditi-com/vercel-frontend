import { useEffect } from 'react';
import X from 'lucide-react/dist/esm/icons/x';
import type { AwarenessGuide } from '../data/awarenessGuides';

interface AwarenessModalProps {
  guide: AwarenessGuide | null;
  onClose: () => void;
  onTrySample: (samplePrompt: string) => void;
}

export function AwarenessModal({ guide, onClose, onTrySample }: AwarenessModalProps) {
  useEffect(() => {
    if (!guide) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [guide, onClose]);

  if (!guide) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-light-on-surface/40 backdrop-blur-sm flex items-center justify-center p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={onClose}
    >
      <div
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl max-w-lg w-full p-gutter-lg flex flex-col gap-gutter-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 border-b border-light-outline-variant/40 pb-3">
          <h3 id="modal-title" className="font-headline text-headline-md text-light-on-surface">
            {guide.modalTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="w-11 h-11 rounded bg-light-surface-container-low flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          {guide.modalBody}
        </p>

        <div className="bg-light-surface-container-low/70 rounded-md p-gutter-md flex flex-col gap-1.5">
          <span className="font-label text-label-md text-light-primary">How to stay safe</span>
          <p className="font-body text-body-md text-light-on-surface">{guide.safetyTip}</p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={() => onTrySample(guide.samplePrompt)}
            className="px-gutter-md py-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change"
          >
            Test Example in Analyzer
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
