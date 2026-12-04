import { useCallback, useEffect, useState } from 'react';
import type { UserSettings } from '../types/analysis';

const SETTINGS_STORAGE_KEY = 'scamshield_user_settings_v1';

const DEFAULT_SETTINGS: UserSettings = {
  detectionMode: 'auto',
  summaryLanguage: 'English',
  maskPersonalIdentifiers: true,
  saveLocalHistory: true,
};

function loadInitialSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    return {
      detectionMode: parsed.detectionMode ?? DEFAULT_SETTINGS.detectionMode,
      summaryLanguage: parsed.summaryLanguage ?? DEFAULT_SETTINGS.summaryLanguage,
      maskPersonalIdentifiers:
        typeof parsed.maskPersonalIdentifiers === 'boolean'
          ? parsed.maskPersonalIdentifiers
          : DEFAULT_SETTINGS.maskPersonalIdentifiers,
      saveLocalHistory:
        typeof parsed.saveLocalHistory === 'boolean'
          ? parsed.saveLocalHistory
          : DEFAULT_SETTINGS.saveLocalHistory,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<UserSettings>(loadInitialSettings);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  return { settings, updateSettings };
}
