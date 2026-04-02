import { useState, useEffect } from 'react';

export function useVoices() {
  const [voices, setVoices] = useState(() => speechSynthesis.getVoices());

  useEffect(() => {
    function handleVoicesChanged() {
      setVoices(speechSynthesis.getVoices());
    }

    // Populate immediately in case voices are already loaded (Firefox, Safari)
    const initial = speechSynthesis.getVoices();
    if (initial.length > 0) {
      setVoices(initial);
    }

    speechSynthesis.addEventListener('voiceschanged', handleVoicesChanged);
    return () => {
      speechSynthesis.removeEventListener('voiceschanged', handleVoicesChanged);
    };
  }, []);

  return voices;
}
