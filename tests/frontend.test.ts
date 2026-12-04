import assert from 'node:assert/strict';
import test from 'node:test';

import {
  ApiServiceError,
  analyzeMessageApi,
  authRequestApi,
  registerUnauthorizedHandler,
  validateAnalysisResponse,
} from '../src/services/scamShieldApi.ts';
import {
  buildMessagePreview,
  detectClientLanguageLabel,
  maskSensitiveIdentifiers,
} from '../src/utils/formatters.ts';
import {
  DEFAULT_SCAM_PATTERNS,
  scanScamMessage,
} from '../src/utils/scamMessageDetection.ts';

test('maskSensitiveIdentifiers redacts OTPs and UPI IDs', () => {
  const masked = maskSensitiveIdentifiers('Send OTP 482910 to scammer@okaxis or call 9876543210');
  assert.ok(!masked.includes('482910'));
  assert.ok(!masked.includes('scammer@okaxis'));
  assert.ok(!masked.includes('9876543210'));
});

test('buildMessagePreview truncates long messages cleanly', () => {
  const preview = buildMessagePreview('word '.repeat(50), true, 80);
  assert.ok(preview.length <= 80);
  assert.ok(preview.endsWith('...'));
});

test('detectClientLanguageLabel detects Hindi, Hinglish, and English', () => {
  assert.equal(detectClientLanguageLabel(''), 'Language: Auto-detect');
  assert.equal(detectClientLanguageLabel('आपका बिजली बिल अपडेट नहीं हुआ है'), 'Detected: Hindi');
  assert.equal(detectClientLanguageLabel('Aapka khata turant band ho jayega'), 'Detected: Hinglish');
  assert.equal(detectClientLanguageLabel('Meeting moved to 4 PM'), 'Detected: English');
});

test('scanScamMessage applies case-insensitive risk thresholds and reports matched categories', () => {
  const highRisk = scanScamMessage(
    'OTP needed, ACCOUNT BLOCKED, and click here to verify',
    DEFAULT_SCAM_PATTERNS
  );
  assert.equal(highRisk.title, 'HIGH RISK SCAM ALERT');
  assert.deepEqual(highRisk.matchedKeywords, ['otp', 'account blocked', 'click here']);
  assert.deepEqual(highRisk.categories, ['Bank / OTP Fraud', 'Phishing Link']);

  const suspicious = scanScamMessage('Please share your PIN', DEFAULT_SCAM_PATTERNS);
  assert.equal(suspicious.title, 'SUSPICIOUS MESSAGE');

  const clear = scanScamMessage('Your appointment is confirmed', DEFAULT_SCAM_PATTERNS);
  assert.equal(clear.title, 'No known scam keywords detected');
});

test('validateAnalysisResponse accepts valid backend payload and rejects invalid payloads', () => {
  const valid = validateAnalysisResponse({
    risk_level: 'HIGH RISK',
    risk_score: 92,
    summary: 'Contains multiple fraud indicators.',
    detected_language: 'English',
    warning_signs: [{ indicator: 'Urgency', explanation: 'Artificial 2-hour deadline.' }],
    suspicious_phrases: ['Pay immediately'],
    recommended_actions: ['Do not pay.'],
    confidence: 0.91,
    disclaimer: 'AI-generated analysis',
  });
  assert.equal(valid.risk_level, 'HIGH RISK');
  assert.equal(valid.risk_score, 92);

  assert.throws(
    () => validateAnalysisResponse({ risk_level: 'INVALID', risk_score: 50, summary: 'x' }),
    ApiServiceError
  );
  assert.throws(
    () => validateAnalysisResponse({ risk_level: 'LOW RISK', risk_score: 150, summary: 'x' }),
    ApiServiceError
  );
});

test('analyzeMessageApi surfaces service unavailability error without inventing fake results', async () => {
  const originalFetch = globalThis.fetch;
  const originalWindow = globalThis.window;
  (globalThis as unknown as { window: typeof globalThis }).window = globalThis;
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ detail: 'AI service is not configured.' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    });

  try {
    await assert.rejects(
      () => analyzeMessageApi({ message: 'Test message', language: 'auto' }),
      (err: unknown) =>
        err instanceof ApiServiceError &&
        err.kind === 'server' &&
        err.statusCode === 503 &&
        err.message.includes('AI service is not configured')
    );
  } finally {
    globalThis.fetch = originalFetch;
    (globalThis as unknown as { window: typeof globalThis }).window = originalWindow;
  }
});

test('401 response triggers registered unauthorized handler for auto-logout', async () => {
  const originalFetch = globalThis.fetch;
  let logoutTriggered = false;
  registerUnauthorizedHandler(() => {
    logoutTriggered = true;
  });

  globalThis.fetch = async () =>
    new Response(JSON.stringify({ detail: 'Session expired' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });

  try {
    await assert.rejects(
      () => analyzeMessageApi({ message: 'Test message', language: 'auto' }),
      (err: unknown) =>
        err instanceof ApiServiceError && err.kind === 'unauthorized' && err.statusCode === 401
    );
    assert.equal(logoutTriggered, true);
  } finally {
    registerUnauthorizedHandler(null);
    globalThis.fetch = originalFetch;
  }
});

test('authRequestApi converts network failures into friendly ApiServiceError', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    throw new TypeError('Failed to fetch');
  };

  try {
    await assert.rejects(
      () => authRequestApi('login', { email: 'a@b.com', password: 'password123' }),
      (err: unknown) =>
        err instanceof ApiServiceError &&
        err.kind === 'network' &&
        err.message.includes('Unable to connect to the ScamShield AI backend server')
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
