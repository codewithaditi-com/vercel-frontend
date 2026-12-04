export type RiskLevel = 'LOW RISK' | 'SUSPICIOUS' | 'HIGH RISK';

export type LanguageOption = 'auto' | 'English' | 'Hindi' | 'Hinglish';

export interface AnalyzeRequest {
  message: string;
  language: LanguageOption;
}

export interface WarningSign {
  indicator: string;
  explanation: string;
}

export interface SuspiciousUrlItem {
  url: string;
  domain: string;
  reasons: string[];
}

export interface UrlAnalysisResult {
  urls_found: string[];
  suspicious_urls: SuspiciousUrlItem[];
  has_suspicious_urls: boolean;
  safety_note: string;
}

export interface AnalysisResponse {
  risk_level: RiskLevel;
  risk_score: number;
  summary: string;
  detected_language: string;
  warning_signs: WarningSign[];
  suspicious_phrases: string[];
  recommended_actions: string[];
  confidence?: number;
  disclaimer: string;
  analysis_mode?: 'ai' | 'demo_fallback';
  is_demo?: boolean;
  url_analysis?: UrlAnalysisResult;
}

export interface AnalysisReportRecord {
  id: string;
  reportCode: string;
  analyzedAt: string;
  messagePreview: string;
  analyzedTextForHighlight?: string;
  result: AnalysisResponse;
  source: 'backend_live' | 'backend_history' | 'local' | 'offline_demo';
}

export interface ScanHistoryItem {
  id: string;
  reportCode: string;
  messagePreview: string;
  risk_level: RiskLevel;
  risk_score: number;
  detected_language: string;
  summary: string;
  analyzedAt: string;
  isDemo: boolean;
  source: 'backend' | 'local';
  fullResult?: AnalysisResponse;
}

export interface BackendHistoryItem {
  id: number;
  message_preview: string;
  risk_level: RiskLevel;
  risk_score: number;
  detected_language: string;
  summary: string;
  analysis_mode: 'ai' | 'demo_fallback';
  is_demo: boolean;
  created_at: string;
}

export interface BackendHistoryResponse {
  history_enabled: boolean;
  count: number;
  items: BackendHistoryItem[];
}

export interface BackendHealthStatus {
  status: string;
  project: string;
  version: string;
  ai_provider: string;
  ai_configured: boolean;
  demo_fallback_enabled: boolean;
  database_enabled: boolean;
}

export interface UserSettings {
  detectionMode: LanguageOption;
  summaryLanguage: 'English' | 'Hindi';
  maskPersonalIdentifiers: boolean;
  saveLocalHistory: boolean;
}
