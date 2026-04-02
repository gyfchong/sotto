import { useState, useCallback } from 'react';

const STORAGE_KEY = 'sotto:phrases';

const DEFAULT_PHRASES = [
  { id: '1', label: 'Thanks', text: 'Thank you' },
  { id: '2', label: 'One sec', text: 'One moment please' },
  { id: '3', label: 'Repeat?', text: 'Can you repeat that?' },
  { id: '4', label: 'Agree', text: 'I agree' },
];

function loadPhrases() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return DEFAULT_PHRASES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_PHRASES;
  } catch {
    return DEFAULT_PHRASES;
  }
}

function savePhrases(phrases) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(phrases));
  } catch {
    // Ignore storage errors
  }
}

export function usePhrases() {
  const [phrases, setPhrases] = useState(loadPhrases);

  const addPhrase = useCallback((label, text) => {
    const newPhrase = { id: Date.now().toString(36), label, text };
    setPhrases((prev) => {
      const updated = [...prev, newPhrase];
      savePhrases(updated);
      return updated;
    });
  }, []);

  const removePhrase = useCallback((id) => {
    setPhrases((prev) => {
      const updated = prev.filter((p) => p.id !== id);
      savePhrases(updated);
      return updated;
    });
  }, []);

  const reload = useCallback(() => {
    setPhrases(loadPhrases());
  }, []);

  return { phrases, addPhrase, removePhrase, reload };
}
