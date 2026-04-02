import { useState, useRef, useCallback } from 'react';

export function useSpeech({ voiceURI, rate, pitch, voices }) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingText, setSpeakingText] = useState('');
  const queueRef = useRef([]);
  const activeRef = useRef(false);

  const processNext = useCallback(() => {
    if (queueRef.current.length === 0) {
      activeRef.current = false;
      setIsSpeaking(false);
      setSpeakingText('');
      return;
    }

    const text = queueRef.current.shift();
    const utterance = new SpeechSynthesisUtterance(text);

    if (voiceURI && voices?.length > 0) {
      const voice = voices.find((v) => v.voiceURI === voiceURI);
      if (voice) utterance.voice = voice;
    }

    utterance.rate = rate ?? 1.1;
    utterance.pitch = pitch ?? 1.0;

    utterance.onstart = () => {
      setIsSpeaking(true);
      setSpeakingText(text);
    };

    utterance.onend = () => {
      processNext();
    };

    utterance.onerror = () => {
      processNext();
    };

    speechSynthesis.speak(utterance);
  }, [voiceURI, rate, pitch, voices]);

  const speak = useCallback(
    (text) => {
      if (!text) return;
      queueRef.current.push(text);
      if (!activeRef.current) {
        activeRef.current = true;
        processNext();
      }
    },
    [processNext],
  );

  const cancel = useCallback(() => {
    queueRef.current = [];
    activeRef.current = false;
    speechSynthesis.cancel();
    setIsSpeaking(false);
    setSpeakingText('');
  }, []);

  return { speak, cancel, isSpeaking, speakingText };
}
