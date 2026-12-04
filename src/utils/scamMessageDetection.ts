export interface ScamPattern {
  category: string;
  keywords: string[];
}

export type ScamScanResult =
  | {
      risk: 'high' | 'suspicious';
      title: 'HIGH RISK SCAM ALERT' | 'SUSPICIOUS MESSAGE';
      matchedKeywords: string[];
      categories: string[];
    }
  | {
      risk: 'clear';
      title: 'No known scam keywords detected';
      matchedKeywords: [];
      categories: [];
    };

export const DEFAULT_SCAM_PATTERNS: ScamPattern[] = [
  {
    category: 'Bank / OTP Fraud',
    keywords: ['otp', 'cvv', 'share your pin', 'bank kyc', 'account blocked', 'verify your account'],
  },
  {
    category: 'Prize / Lottery Scam',
    keywords: ['you have won', 'claim your prize', 'lottery winner', 'lucky draw', 'processing fee'],
  },
  {
    category: 'Urgent Payment Scam',
    keywords: ['pay immediately', 'send money now', 'gift card', 'upi pin', 'urgent payment'],
  },
  {
    category: 'Phishing Link',
    keywords: ['click here', 'bit.ly', 'tinyurl', 'login to verify', 'suspended today'],
  },
  {
    category: 'Job Scam',
    keywords: ['registration fee', 'pay to start', 'guaranteed daily income', 'work from home income'],
  },
  {
    category: 'Fake Delivery Scam',
    keywords: ['parcel fee', 'delivery failed', 'customs charge', 'track your package'],
  },
];

const CUSTOM_PATTERNS_STORAGE_KEY = 'scamshield_custom_scam_patterns';

export function scanScamMessage(message: string, patterns: ScamPattern[]): ScamScanResult {
  const normalizedMessage = message.toLowerCase();
  const matchedKeywords = new Set<string>();
  const matchedCategories = new Set<string>();

  for (const pattern of patterns) {
    const categoryMatchedKeywords = pattern.keywords.filter((keyword) =>
      normalizedMessage.includes(keyword.toLowerCase())
    );
    if (categoryMatchedKeywords.length > 0) {
      matchedCategories.add(pattern.category);
      categoryMatchedKeywords.forEach((keyword) => matchedKeywords.add(keyword.toLowerCase()));
    }
  }

  const keywords = [...matchedKeywords];
  const categories = [...matchedCategories];

  if (keywords.length >= 3) {
    return {
      risk: 'high',
      title: 'HIGH RISK SCAM ALERT',
      matchedKeywords: keywords,
      categories,
    };
  }
  if (keywords.length > 0) {
    return {
      risk: 'suspicious',
      title: 'SUSPICIOUS MESSAGE',
      matchedKeywords: keywords,
      categories,
    };
  }
  return {
    risk: 'clear',
    title: 'No known scam keywords detected',
    matchedKeywords: [],
    categories: [],
  };
}

export function loadCustomScamPatterns(): ScamPattern[] {
  const storedPatterns = window.localStorage.getItem(CUSTOM_PATTERNS_STORAGE_KEY);
  if (!storedPatterns) return [];

  const parsed: unknown = JSON.parse(storedPatterns);
  if (
    !Array.isArray(parsed) ||
    !parsed.every(
      (pattern): pattern is ScamPattern =>
        typeof pattern === 'object' &&
        pattern !== null &&
        'category' in pattern &&
        typeof pattern.category === 'string' &&
        pattern.category.trim().length > 0 &&
        'keywords' in pattern &&
        Array.isArray(pattern.keywords) &&
        pattern.keywords.length > 0 &&
        pattern.keywords.every(
          (keyword: unknown) => typeof keyword === 'string' && keyword.trim().length > 0
        )
    )
  ) {
    throw new Error('Saved custom scam patterns are invalid.');
  }

  return parsed;
}

export function saveCustomScamPatterns(patterns: ScamPattern[]): void {
  window.localStorage.setItem(CUSTOM_PATTERNS_STORAGE_KEY, JSON.stringify(patterns));
}
