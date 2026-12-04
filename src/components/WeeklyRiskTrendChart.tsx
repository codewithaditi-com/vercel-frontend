export function WeeklyRiskTrendChart() {
  return (
    <section
      aria-labelledby="risk-trend-heading"
      className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
    >
      <header className="flex items-center justify-between gap-gutter-sm">
        <div>
          <h2 id="risk-trend-heading" className="font-headline text-title-lg text-light-on-surface">
            Weekly Risk Trend
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Flagged messages over 7 days
          </p>
        </div>
        <span className="font-mono text-label-sm text-light-primary bg-light-surface-container px-2.5 py-1 rounded-full">
          Last 7d
        </span>
      </header>

      <div className="w-full pt-2">
        <svg
          viewBox="0 0 320 120"
          className="w-full h-32 overflow-visible"
          role="img"
          aria-label="7-day flagged message trend chart"
        >
          <defs>
            <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563EB" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.0" />
            </linearGradient>
          </defs>
          <line
            x1="0"
            y1="25"
            x2="320"
            y2="25"
            stroke="#C4C5D7"
            strokeOpacity="0.35"
            strokeDasharray="3 3"
          />
          <line
            x1="0"
            y1="60"
            x2="320"
            y2="60"
            stroke="#C4C5D7"
            strokeOpacity="0.35"
            strokeDasharray="3 3"
          />
          <line x1="0" y1="95" x2="320" y2="95" stroke="#C4C5D7" strokeOpacity="0.5" />
          <path
            d="M16 78 L66 64 L116 72 L166 40 L216 52 L266 28 L304 34 L304 95 L16 95 Z"
            fill="url(#trendGrad)"
          />
          <path
            d="M16 78 L66 64 L116 72 L166 40 L216 52 L266 28 L304 34"
            fill="none"
            stroke="#2563EB"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="78" r="3.5" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2" />
          <circle cx="66" cy="64" r="3.5" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2" />
          <circle cx="116" cy="72" r="3.5" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2" />
          <circle cx="166" cy="40" r="3.5" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2" />
          <circle cx="216" cy="52" r="3.5" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2" />
          <circle cx="266" cy="28" r="4" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="304" cy="34" r="3.5" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2" />
          <text x="16" y="112" textAnchor="middle" fill="#747686" fontSize="10" fontFamily="Spline Sans Mono, monospace">
            Mon
          </text>
          <text x="66" y="112" textAnchor="middle" fill="#747686" fontSize="10" fontFamily="Spline Sans Mono, monospace">
            Tue
          </text>
          <text x="116" y="112" textAnchor="middle" fill="#747686" fontSize="10" fontFamily="Spline Sans Mono, monospace">
            Wed
          </text>
          <text x="166" y="112" textAnchor="middle" fill="#747686" fontSize="10" fontFamily="Spline Sans Mono, monospace">
            Thu
          </text>
          <text x="216" y="112" textAnchor="middle" fill="#747686" fontSize="10" fontFamily="Spline Sans Mono, monospace">
            Fri
          </text>
          <text
            x="266"
            y="112"
            textAnchor="middle"
            fill="#131B2E"
            fontSize="10"
            fontWeight="700"
            fontFamily="Spline Sans Mono, monospace"
          >
            Sat
          </text>
          <text x="304" y="112" textAnchor="middle" fill="#747686" fontSize="10" fontFamily="Spline Sans Mono, monospace">
            Sun
          </text>
        </svg>
      </div>
    </section>
  );
}
