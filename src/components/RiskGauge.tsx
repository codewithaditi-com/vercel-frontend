import type { RiskLevel } from '../types/analysis';
import { getRiskVisuals } from '../utils/formatters';

interface RiskGaugeProps {
  score: number;
  riskLevel: RiskLevel;
}

const CIRCUMFERENCE = 2 * Math.PI * 50; // ~314.16

export function RiskGauge({ score, riskLevel }: RiskGaugeProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const dashOffset = CIRCUMFERENCE * (1 - clamped / 100);
  const visuals = getRiskVisuals(riskLevel);

  return (
    <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
      <svg
        viewBox="0 0 120 120"
        className="w-full h-full -rotate-90"
        role="img"
        aria-label={`Risk score ${clamped} out of 100`}
      >
        <circle cx="60" cy="60" r="50" fill="none" stroke="#E0E1F4" strokeWidth="10" />
        <circle
          cx="60"
          cy="60"
          r="50"
          fill="none"
          stroke={visuals.strokeHex}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE.toFixed(2)}
          strokeDashoffset={dashOffset.toFixed(2)}
          className="transition-all duration-surface-enter ease-surface-enter"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={`font-mono text-display-lg-mobile ${visuals.scoreText} tabular-nums leading-none`}
        >
          {clamped}
        </span>
        <span className="font-mono text-label-sm text-light-on-surface-variant mt-1">
          / 100 RISK
        </span>
      </div>
    </div>
  );
}
