import { API_BASE_URL, API_ENDPOINTS, API_TIMEOUT_MS } from '../config/api';
import type {
  AnalysisResponse,
  AnalyzeRequest,
  BackendHealthStatus,
  BackendHistoryResponse,
  RiskLevel,
  WarningSign,
} from '../types/analysis';

export type ApiErrorKind =
  | 'network'
  | 'timeout'
  | 'validation'
  | 'unauthorized'
  | 'rate_limit'
  | 'server'
  | 'invalid_response';

export class ApiServiceError extends Error {
  public readonly kind: ApiErrorKind;
  public readonly statusCode?: number;

  constructor(message: string, kind: ApiErrorKind, statusCode?: number) {
    super(message);
    this.name = 'ApiServiceError';
    this.kind = kind;
    this.statusCode = statusCode;
  }
}

const VALID_RISK_LEVELS = new Set<RiskLevel>(['LOW RISK', 'SUSPICIOUS', 'HIGH RISK']);

let unauthorizedHandler: (() => void) | null = null;

export function registerUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

function getStoredAuthToken(): string | null {
  try {
    return typeof sessionStorage !== 'undefined'
      ? sessionStorage.getItem('scamshield_auth_token')
      : null;
  } catch {
    return null;
  }
}

function handleUnauthorizedResponse(response: Response): void {
  if (response.status !== 401) return;
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem('scamshield_auth_token');
      sessionStorage.removeItem('scamshield_account');
    }
  } catch {
    // Ignore storage cleanup errors
  }
  unauthorizedHandler?.();
  throw new ApiServiceError(
    'Your session has expired. Please sign in again.',
    'unauthorized',
    401
  );
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs: number = API_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = globalThis.setTimeout(() => controller.abort(), timeoutMs);

  const token = getStoredAuthToken();
  const mergedHeaders = new Headers(options.headers);
  if (token && !mergedHeaders.has('Authorization')) {
    mergedHeaders.set('Authorization', `Bearer ${token}`);
  }

  try {
    return await fetch(url, {
      ...options,
      headers: mergedHeaders,
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiServiceError(
        `Request timed out after ${Math.round(timeoutMs / 1000)} seconds. Please check if the backend server is responsive.`,
        'timeout'
      );
    }
    throw new ApiServiceError(
      'Unable to connect to the ScamShield AI backend server. Ensure FastAPI is running and VITE_API_BASE_URL is configured.',
      'network'
    );
  } finally {
    globalThis.clearTimeout(timeoutId);
  }
}

function isWarningSign(item: unknown): item is WarningSign {
  return (
    typeof item === 'object' &&
    item !== null &&
    typeof (item as WarningSign).indicator === 'string' &&
    typeof (item as WarningSign).explanation === 'string'
  );
}

export function validateAnalysisResponse(payload: unknown): AnalysisResponse {
  if (typeof payload !== 'object' || payload === null) {
    throw new ApiServiceError('Backend returned an invalid non-object response.', 'invalid_response');
  }

  const data = payload as Record<string, unknown>;

  if (typeof data.risk_level !== 'string' || !VALID_RISK_LEVELS.has(data.risk_level as RiskLevel)) {
    throw new ApiServiceError('Backend response had an invalid risk_level.', 'invalid_response');
  }

  if (
    typeof data.risk_score !== 'number' ||
    Number.isNaN(data.risk_score) ||
    data.risk_score < 0 ||
    data.risk_score > 100
  ) {
    throw new ApiServiceError('Backend response had an invalid risk_score.', 'invalid_response');
  }

  if (typeof data.summary !== 'string' || !data.summary.trim()) {
    throw new ApiServiceError('Backend response was missing a summary.', 'invalid_response');
  }

  const warningSigns = Array.isArray(data.warning_signs)
    ? data.warning_signs.filter(isWarningSign)
    : [];
  const suspiciousPhrases = Array.isArray(data.suspicious_phrases)
    ? data.suspicious_phrases.filter((item): item is string => typeof item === 'string')
    : [];
  const recommendedActions = Array.isArray(data.recommended_actions)
    ? data.recommended_actions.filter((item): item is string => typeof item === 'string')
    : [];

  return {
    risk_level: data.risk_level as RiskLevel,
    risk_score: Math.round(data.risk_score),
    summary: data.summary,
    detected_language:
      typeof data.detected_language === 'string' && data.detected_language.trim()
        ? data.detected_language
        : 'Unknown',
    warning_signs: warningSigns,
    suspicious_phrases: suspiciousPhrases,
    recommended_actions: recommendedActions,
    confidence:
      typeof data.confidence === 'number' && data.confidence >= 0 && data.confidence <= 1
        ? data.confidence
        : undefined,
    disclaimer:
      typeof data.disclaimer === 'string' && data.disclaimer.trim()
        ? data.disclaimer
        : 'This analysis is AI-generated and is not a guarantee of fraud.',
    analysis_mode:
      data.analysis_mode === 'demo_fallback' || data.analysis_mode === 'ai'
        ? data.analysis_mode
        : undefined,
    is_demo: typeof data.is_demo === 'boolean' ? data.is_demo : false,
    url_analysis:
      typeof data.url_analysis === 'object' && data.url_analysis !== null
        ? (data.url_analysis as AnalysisResponse['url_analysis'])
        : undefined,
  };
}

async function extractErrorDetail(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { detail?: unknown };
    if (typeof body?.detail === 'string') {
      return body.detail;
    }
    if (Array.isArray(body?.detail) && body.detail.length > 0) {
      const first = body.detail[0] as { msg?: string };
      if (typeof first?.msg === 'string') {
        return first.msg;
      }
    }
  } catch {
    // Ignore non-JSON error bodies
  }
  return `Server responded with status ${response.status}.`;
}

export async function authRequestApi(
  mode: 'login' | 'register',
  payload: { name?: string; email: string; password: string }
): Promise<{ token: string; account: { name: string; email: string } }> {
  const endpoint = mode === 'login' ? '/api/v1/auth/login' : '/api/v1/auth/register';
  const response = await fetchWithTimeout(
    `${API_BASE_URL}${endpoint}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    15000
  );

  if (!response.ok) {
    const detail = await extractErrorDetail(response);
    throw new ApiServiceError(
      detail,
      response.status === 422 ? 'validation' : 'server',
      response.status
    );
  }

  return (await response.json()) as { token: string; account: { name: string; email: string } };
}

export async function analyzeMessageApi(request: AnalyzeRequest): Promise<AnalysisResponse> {
  const response = await fetchWithTimeout(API_ENDPOINTS.analyze, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    handleUnauthorizedResponse(response);
    const detail = await extractErrorDetail(response);
    if (response.status === 422) {
      throw new ApiServiceError(detail, 'validation', 422);
    }
    if (response.status === 429) {
      throw new ApiServiceError(detail, 'rate_limit', 429);
    }
    throw new ApiServiceError(detail, 'server', response.status);
  }

  let json: unknown;
  try {
    json = await response.json();
  } catch {
    throw new ApiServiceError('Backend returned malformed JSON.', 'invalid_response', response.status);
  }

  return validateAnalysisResponse(json);
}

export async function fetchHealthApi(): Promise<BackendHealthStatus> {
  const response = await fetchWithTimeout(API_ENDPOINTS.health, { method: 'GET' }, 8000);
  if (!response.ok) {
    handleUnauthorizedResponse(response);
    throw new ApiServiceError('Backend health check failed.', 'server', response.status);
  }
  return (await response.json()) as BackendHealthStatus;
}

export async function fetchHistoryApi(limit = 50): Promise<BackendHistoryResponse> {
  const response = await fetchWithTimeout(`${API_ENDPOINTS.history}?limit=${limit}`, {
    method: 'GET',
  });
  if (!response.ok) {
    handleUnauthorizedResponse(response);
    throw new ApiServiceError('Could not load scan history from backend.', 'server', response.status);
  }
  return (await response.json()) as BackendHistoryResponse;
}

export async function clearHistoryApi(): Promise<{ cleared: boolean; deleted_count: number }> {
  const response = await fetchWithTimeout(API_ENDPOINTS.history, {
    method: 'DELETE',
  });
  if (!response.ok) {
    handleUnauthorizedResponse(response);
    throw new ApiServiceError('Could not clear backend scan history.', 'server', response.status);
  }
  return (await response.json()) as { cleared: boolean; deleted_count: number };
}
