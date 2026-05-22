import { useState } from 'react';
import api from '../services/api';
import { saveTranslation } from '../services/storage';

export interface TranslationParams {
  audioBase64?: string | null;
  text?: string | null;
  language: string;
  mode: string;
  tone: string;
}

export interface TranslationResult {
  success: boolean;
  transcript: string;
  subject?: string;
  body: string;
  mode: string;
  tone: string;
  language: string;
}

export interface UseTranslatorResult {
  isLoading: boolean;
  error: string | null;
  result: TranslationResult | null;
  translate: (params: TranslationParams) => Promise<TranslationResult | null>;
  reset: () => void;
}

export function useTranslator(): UseTranslatorResult {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TranslationResult | null>(null);

  const translate = async (params: TranslationParams): Promise<TranslationResult | null> => {
    try {
      setIsLoading(true);
      setError(null);

      // Validate inputs: either text or audioBase64 must be present
      if (!params.text && !params.audioBase64) {
        throw new Error('Please type a message or record your voice.');
      }

      const payload = {
        audioBase64: params.audioBase64 || undefined,
        text: params.text || undefined,
        language: params.language,
        mode: params.mode,
        tone: params.tone,
      };

      console.log('[useTranslator] Sending request payload to backend...');
      const response = await api.post<TranslationResult>('/translate', payload);

      if (response.data && response.data.success) {
        const transResult = response.data;
        setResult(transResult);

        // Auto-save to local AsyncStorage history
        await saveTranslation({
          originalText: params.text || undefined,
          originalTranscript: transResult.transcript,
          subject: transResult.subject,
          body: transResult.body,
          mode: transResult.mode,
          tone: transResult.tone,
          language: transResult.language,
        });

        return transResult;
      } else {
        throw new Error('Server returned an unsuccessful response.');
      }
    } catch (err: any) {
      console.error('[useTranslator] Error occurred during translation API call:', err);
      let errorMsg = 'Failed to connect to translation backend.';
      
      if (err.response) {
        // Server replied with an error code (500, 400, etc.)
        errorMsg = err.response.data?.message || `Server error (${err.response.status}). Please try again.`;
      } else if (err.message) {
        errorMsg = err.message;
      }
      
      setError(errorMsg);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    setIsLoading(false);
    setError(null);
    setResult(null);
  };

  return {
    isLoading,
    error,
    result,
    translate,
    reset,
  };
}
