const rawBaseUrl = import.meta.env?.VITE_API_BASE_URL || 'http://localhost:8000';

export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

export const API_ENDPOINTS = {
  root: `${API_BASE_URL}/`,
  health: `${API_BASE_URL}/health`,
  analyze: `${API_BASE_URL}/api/v1/analyze`,
  history: `${API_BASE_URL}/api/v1/history`,
} as const;

export const API_TIMEOUT_MS = 25000;
export const MAX_MESSAGE_LENGTH = 5000;
