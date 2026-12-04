import type { RiskLevel } from '../types/analysis';

export function maskSensitiveIdentifiers(text: string): string {
  // Redact long digit sequences (phone numbers, OTPs, account numbers) and UPI IDs
  return text
    .replace(/\b[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\b/g, '[redacted-id]')
    .replace(/\b\d{4,}\b/g, (match) => '*'.repeat(Math.min(match.length, 8)));
}

export function buildMessagePreview(text: string, maskDigits = true, maxLength = 130): string {
  const collapsed = text.replace(/\s+/g, ' ').trim();
  const safe = maskDigits ? maskSensitiveIdentifiers(collapsed) : collapsed;
  if (safe.length <= maxLength) {
    return safe;
  }
  return `${safe.slice(0, maxLength - 3).trimEnd()}...`;
}

export function detectClientLanguageLabel(text: string): string {
  if (!text.trim()) {
    return 'Language: Auto-detect';
  }
  if (/[\u0900-\u097F]/.test(text)) {
    return /[A-Za-z]/.test(text) ? 'Detected: Hinglish' : 'Detected: Hindi';
  }
  if (/\b(aapka|aapke|karne|karein|karo|turant|paisa|paise|raha|hai|ho|khata|jaldi|warna|bhejo)\b/i.test(text)) {
    return 'Detected: Hinglish';
  }
  return 'Detected: English';
}

export function formatTimestamp(isoString: string): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return isoString;
  }
  return parsed.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function generateReportCode(): string {
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `#SS-${suffix}`;
}

export interface RiskVisualConfig {
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  scoreText: string;
  strokeHex: string;
  tintCardBg: string;
  tintCardBorder: string;
  shortLabel: 'HIGH' | 'SUSPICIOUS' | 'LOW';
}

export function getRiskVisuals(riskLevel: RiskLevel): RiskVisualConfig {
  if (riskLevel === 'HIGH RISK') {
    return {
      badgeBg: 'bg-light-error-container',
      badgeText: 'text-light-on-error-container',
      badgeBorder: 'border-light-error/20',
      scoreText: 'text-light-error',
      strokeHex: '#BA1A1A',
      tintCardBg: 'bg-light-error-container/40',
      tintCardBorder: 'border-light-error/15',
      shortLabel: 'HIGH',
    };
  }
  if (riskLevel === 'SUSPICIOUS') {
    return {
      badgeBg: 'bg-warning-container',
      badgeText: 'text-on-warning-container',
      badgeBorder: 'border-warning/20',
      scoreText: 'text-warning',
      strokeHex: '#B45309',
      tintCardBg: 'bg-warning-container/45',
      tintCardBorder: 'border-warning/15',
      shortLabel: 'SUSPICIOUS',
    };
  }
  return {
    badgeBg: 'bg-safe-container',
    badgeText: 'text-on-safe-container',
    badgeBorder: 'border-safe/20',
    scoreText: 'text-safe',
    strokeHex: '#0F766E',
    tintCardBg: 'bg-safe-container/40',
    tintCardBorder: 'border-safe/15',
    shortLabel: 'LOW',
  };
}
