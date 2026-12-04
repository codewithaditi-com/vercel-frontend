interface BrandLogoProps {
  compact?: boolean;
}

export function BrandLogo({ compact = false }: BrandLogoProps) {
  return (
    <div className="flex items-center gap-3">
      <div
        className={`${
          compact ? 'w-8 h-8' : 'w-10 h-10'
        } rounded-md bg-light-primary flex items-center justify-center text-light-on-primary shrink-0`}
      >
        <svg
          width={compact ? 18 : 22}
          height={compact ? 18 : 22}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 2L4 5.5V11.5C4 16.8 7.4 21.6 12 23C16.6 21.6 20 16.8 20 11.5V5.5L12 2Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 12.2L11.2 13.9L14.8 10.2"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {compact ? (
        <span className="font-headline text-title-md text-light-on-surface">ScamShield AI</span>
      ) : (
        <div className="flex flex-col">
          <span className="font-headline text-title-lg text-light-on-surface leading-tight">
            ScamShield AI
          </span>
          <span className="font-mono text-label-sm text-light-on-surface-variant">
            Think Before You Trust.
          </span>
        </div>
      )}
    </div>
  );
}
