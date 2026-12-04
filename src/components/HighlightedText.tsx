import type { RiskLevel } from '../types/analysis';

interface HighlightedTextProps {
  text: string;
  phrases: string[];
  riskLevel: RiskLevel;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function HighlightedText({ text, phrases, riskLevel }: HighlightedTextProps) {
  const cleanPhrases = Array.from(
    new Set(phrases.map((p) => p.trim()).filter((p) => p.length > 0))
  ).sort((a, b) => b.length - a.length);

  if (cleanPhrases.length === 0) {
    return <span>{text}</span>;
  }

  const pattern = new RegExp(`(${cleanPhrases.map(escapeRegExp).join('|')})`, 'gi');
  const parts = text.split(pattern);

  const markStyle =
    riskLevel === 'HIGH RISK'
      ? 'bg-light-error-container text-light-on-error-container'
      : riskLevel === 'SUSPICIOUS'
        ? 'bg-warning-container text-on-warning-container'
        : 'bg-safe-container text-on-safe-container';

  return (
    <>
      {parts.map((part, index) => {
        const isMatch = cleanPhrases.some(
          (phrase) => phrase.toLowerCase() === part.toLowerCase()
        );
        if (!isMatch) {
          return <span key={index}>{part}</span>;
        }
        return (
          <mark
            key={index}
            className={`px-1.5 py-0.5 rounded font-medium ${markStyle}`}
          >
            {part}
          </mark>
        );
      })}
    </>
  );
}
