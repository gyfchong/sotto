import { useState, useCallback } from 'react';

const DEFAULTS = {
  selectedVoiceURI: '',
  rate: 1.1,
  pitch: 1.0,
  correctionEnabled: true,
};

function readFromStorage(key, defaultValue) {
  try {
    const raw = localStorage.getItem(`sotto:${key}`);
    if (raw === null) return defaultValue;
    return JSON.parse(raw);
  } catch {
    return defaultValue;
  }
}

function writeToStorage(key, value) {
  try {
    localStorage.setItem(`sotto:${key}`, JSON.stringify(value));
  } catch {
    // Ignore storage errors (e.g. private browsing quota exceeded)
  }
}

function loadSettings() {
  return {
    selectedVoiceURI: readFromStorage('selectedVoiceURI', DEFAULTS.selectedVoiceURI),
    rate: readFromStorage('rate', DEFAULTS.rate),
    pitch: readFromStorage('pitch', DEFAULTS.pitch),
    correctionEnabled: readFromStorage('correctionEnabled', DEFAULTS.correctionEnabled),
  };
}

export function useSettings() {
  const [settings, setSettings] = useState(loadSettings);

  const updateSetting = useCallback((key, value) => {
    writeToStorage(key, value);
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, []);

  const reload = useCallback(() => {
    setSettings(loadSettings());
  }, []);

  return { settings, updateSetting, reload };
}
