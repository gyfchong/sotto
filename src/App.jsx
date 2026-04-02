import React, { useState, useCallback, useEffect } from 'react';
import { useVoices } from './hooks/useVoices.js';
import { useSettings } from './hooks/useSettings.js';
import { useSpeech } from './hooks/useSpeech.js';
import { useCorrection } from './hooks/useCorrection.js';
import { usePhrases } from './hooks/usePhrases.js';
import TitleBar from './components/TitleBar.jsx';
import MessageHistory from './components/MessageHistory.jsx';
import PhraseBar from './components/PhraseBar.jsx';
import TextInput from './components/TextInput.jsx';

export default function App() {
  const voices = useVoices();
  const { settings, reload: reloadSettings } = useSettings();
  const speech = useSpeech({
    voiceURI: settings.selectedVoiceURI,
    rate: settings.rate,
    pitch: settings.pitch,
    voices,
  });
  const { correct, ollamaAvailable, isCorrecting } = useCorrection();
  const { phrases, addPhrase, removePhrase, reload: reloadPhrases } = usePhrases();

  const [messages, setMessages] = useState([]);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (!window.sotto?.onSettingsChanged) return;
    return window.sotto.onSettingsChanged(() => {
      reloadSettings();
      reloadPhrases();
    });
  }, [reloadSettings, reloadPhrases]);

  const handleSpeak = useCallback(
    async (text, skipCorrection = false) => {
      let corrected = text;

      if (!skipCorrection && settings.correctionEnabled && ollamaAvailable) {
        corrected = await correct(text);
      }

      speech.speak(corrected);

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          original: text,
          corrected,
          timestamp: Date.now(),
        },
      ]);
    },
    [settings.correctionEnabled, ollamaAvailable, correct, speech.speak],
  );

  const handleToggleCollapse = useCallback(() => {
    const nextCollapsed = !collapsed;
    setCollapsed(nextCollapsed);
    if (window.sotto?.resize) {
      window.sotto.resize(420, nextCollapsed ? 52 : 220);
    }
  }, [collapsed]);

  const handleOpenSettings = useCallback(() => {
    window.sotto?.openSettings();
  }, []);

  return (
    <div className={`app${collapsed ? ' app-collapsed' : ''}`}>
      {!collapsed && (
        <TitleBar
          collapsed={collapsed}
          onToggleCollapse={handleToggleCollapse}
          onShowSettings={handleOpenSettings}
          isSpeaking={speech.isSpeaking}
        />
      )}

      {!collapsed && (
        <>
          <MessageHistory
            messages={messages}
            onRespeak={(text) => handleSpeak(text, true)}
            onAddPhrase={addPhrase}
          />
          <PhraseBar
            phrases={phrases}
            onSpeak={(text) => handleSpeak(text, true)}
            onRemove={removePhrase}
          />
        </>
      )}
      <TextInput
        onSubmit={handleSpeak}
        onSavePhrase={addPhrase}
        isCorrecting={isCorrecting}
        collapsed={collapsed}
        onToggleCollapse={handleToggleCollapse}
      />
    </div>
  );
}
