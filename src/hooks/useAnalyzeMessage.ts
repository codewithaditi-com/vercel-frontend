import { useCallback, useState } from 'react';
import { MAX_MESSAGE_LENGTH } from '../config/api';
import { ApiServiceError, analyzeMessageApi } from '../services/scamShieldApi';
import type { AnalysisReportRecord, LanguageOption } from '../types/analysis';
import { maskSensitiveIdentifiers } from '../utils/formatters';

interface UseAnalyzeOptions {
  maskPersonalIdentifiers: boolean;
  saveLocalHistory: boolean;
  onSuccessRecord: (
    rawMessage: string,
    result: Awaited<ReturnType<typeof analyzeMessageApi>>,
    opts: { saveLocal: boolean; maskIdentifiers: boolean }
  ) => AnalysisReportRecord;
}

export function useAnalyzeMessage({
  maskPersonalIdentifiers,
  saveLocalHistory,
  onSuccessRecord,
}: UseAnalyzeOptions) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

  const analyzeWithBackend = useCallback(
    async (message: string, language: LanguageOption): Promise<AnalysisReportRecord | null> => {
      const trimmed = message.trim();
      if (!trimmed) {
        setError('Please paste or type a message before analyzing.');
        return null;
      }
      if (trimmed.length > MAX_MESSAGE_LENGTH) {
        setError(`Message exceeds the ${MAX_MESSAGE_LENGTH.toLocaleString()} character limit.`);
        return null;
      }

      setIsAnalyzing(true);
      setError(null);

      const outboundText = maskPersonalIdentifiers ? maskSensitiveIdentifiers(trimmed) : trimmed;

      try {
        const result = await analyzeMessageApi({
          message: outboundText,
          language,
        });
        return onSuccessRecord(trimmed, result, {
          saveLocal: saveLocalHistory,
          maskIdentifiers: maskPersonalIdentifiers,
        });
      } catch (err) {
        if (err instanceof ApiServiceError) {
          setError(err.message);
        } else {
          setError('Unable to reach the ScamShield AI backend service. Please try again.');
        }
        return null;
      } finally {
        setIsAnalyzing(false);
      }
    },
    [maskPersonalIdentifiers, onSuccessRecord, saveLocalHistory]
  );

  return {
    isAnalyzing,
    error,
    clearError,
    analyzeWithBackend,
  };
}
