import { useState, useEffect, useCallback, useRef } from 'react';

const OLLAMA_BASE = 'http://localhost:11434';
const MODEL = 'llama3.2:1b';
const HISTORY_KEY = 'sotto-correction-history';
const MAX_HISTORY = 20;

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveToHistory(original, corrected) {
  if (original === corrected) return;
  const history = loadHistory();
  // avoid duplicate entries
  if (history.some((h) => h.original === original)) return;
  history.push({ original, corrected });
  if (history.length > MAX_HISTORY) history.shift();
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

export function useCorrection() {
  const [ollamaAvailable, setOllamaAvailable] = useState(null);
  const [isCorrecting, setIsCorrecting] = useState(false);
  const historyRef = useRef(loadHistory());

  useEffect(() => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);

    fetch(`${OLLAMA_BASE}/api/tags`, { signal: controller.signal })
      .then((res) => {
        setOllamaAvailable(res.ok);
      })
      .catch(() => {
        setOllamaAvailable(false);
      })
      .finally(() => {
        clearTimeout(timeoutId);
      });

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  const correct = useCallback(async (text) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    setIsCorrecting(true);
    try {
      // Build few-shot examples from user's correction history
      const learned = historyRef.current.slice(-10).flatMap((h) => [
        { role: 'user', content: h.original },
        { role: 'assistant', content: h.corrected },
      ]);

      const res = await fetch(`${OLLAMA_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: MODEL,
          messages: [
            {
              role: 'system',
              content:
                'You correct typos and grammar. Replace misspelled words with the closest real word. Do not add or remove words. Never ask questions. Never explain. Output only the fixed sentence.',
            },
            { role: 'user', content: 'i cant beleive its raning' },
            { role: 'assistant', content: "I can't believe it's raining." },
            { role: 'user', content: 'she was walowing in self pitty' },
            { role: 'assistant', content: 'She was wallowing in self-pity.' },
            {
              role: 'user',
              content: 'your definately write about taht',
            },
            {
              role: 'assistant',
              content: "You're definitely right about that.",
            },
            { role: 'user', content: 'Can you repeat that?' },
            { role: 'assistant', content: 'Can you repeat that?' },
            { role: 'user', content: 'lets get started on the projct' },
            { role: 'assistant', content: "Let's get started on the project." },
            ...learned,
            { role: 'user', content: text },
          ],
          stream: false,
          options: { temperature: 0 },
        }),
        signal: controller.signal,
      });

      if (!res.ok) return text;

      const data = await res.json();
      const corrected = (data.message?.content ?? '').trim() || text;
      saveToHistory(text, corrected);
      historyRef.current = loadHistory();
      return corrected;
    } catch {
      return text;
    } finally {
      clearTimeout(timeoutId);
      setIsCorrecting(false);
    }
  }, []);

  return { correct, ollamaAvailable, isCorrecting };
}
