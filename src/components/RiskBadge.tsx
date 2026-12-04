import AlertTriangle from 'lucide-react/dist/esm/icons/alert-triangle';
import ShieldAlert from 'lucide-react/dist/esm/icons/shield-alert';
import ShieldCheck from 'lucide-react/dist/esm/icons/shield-check';
import type { RiskLevel } from '../types/analysis';
import { getRiskVisuals } from '../utils/formatters';

interface RiskBadgeProps {
  riskLevel: RiskLevel;
  bordered?: boolean;
}

export function RiskBadge({ riskLevel, bordered = false }: RiskBadgeProps) {
  const visuals = getRiskVisuals(riskLevel);

  return (
    <span
      role="status"
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-label-sm ${visuals.badgeBg} ${visuals.badgeText} ${
        bordered ? `border ${visuals.badgeBorder}` : ''
      }`}
    >
      {riskLevel === 'HIGH RISK' && <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
      {riskLevel === 'SUSPICIOUS' && (
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      )}
      {riskLevel === 'LOW RISK' && <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
      <span>{riskLevel}</span>
    </span>
  );
}
