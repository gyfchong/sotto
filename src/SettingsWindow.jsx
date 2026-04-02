import React, { useState } from 'react';
import { useVoices } from './hooks/useVoices.js';
import { useSettings } from './hooks/useSettings.js';
import { useCorrection } from './hooks/useCorrection.js';
import { usePhrases } from './hooks/usePhrases.js';

export default function SettingsWindow() {
  const voices = useVoices();
  const { settings, updateSetting } = useSettings();
  const { ollamaAvailable } = useCorrection();
  const { phrases, addPhrase, removePhrase } = usePhrases();
  const [newPhrase, setNewPhrase] = useState('');

  const statusClass =
    ollamaAvailable === true ? 'online' : ollamaAvailable === false ? 'offline' : 'unknown';

  function handleClose() {
    window.sotto?.closeSettings();
  }

  return (
    <div className="settings-window">
      <div className="settings-header">
        <span className="settings-title">Settings</span>
        <button className="settings-close" onClick={handleClose} title="Close">
          ✕
        </button>
      </div>

      <label>
        <span>Voice</span>
        <select
          value={settings.selectedVoiceURI}
          onChange={(e) => updateSetting('selectedVoiceURI', e.target.value)}
        >
          <option value="">System default</option>
          {voices.map((v) => (
            <option key={v.voiceURI} value={v.voiceURI}>
              {v.name}
            </option>
          ))}
        </select>
      </label>

      <label>
        <span>Rate ({settings.rate.toFixed(1)}×)</span>
        <input
          type="range"
          min="0.5"
          max="2.0"
          step="0.1"
          value={settings.rate}
          onChange={(e) => updateSetting('rate', parseFloat(e.target.value))}
        />
      </label>

      <label>
        <span>Pitch ({settings.pitch.toFixed(1)})</span>
        <input
          type="range"
          min="0.5"
          max="2.0"
          step="0.1"
          value={settings.pitch}
          onChange={(e) => updateSetting('pitch', parseFloat(e.target.value))}
        />
      </label>

      <label>
        <span className="correction-label">
          <span className={`status-dot ${statusClass}`} />
          AI Correction
        </span>
        <input
          type="checkbox"
          className="settings-toggle"
          checked={settings.correctionEnabled}
          onChange={(e) => updateSetting('correctionEnabled', e.target.checked)}
        />
      </label>

      <div className="phrases-section">
        <span className="phrases-title">Quick Phrases</span>
        <div className="phrases-list">
          {phrases.map((phrase) => (
            <div key={phrase.id} className="phrase-item">
              <span className="phrase-item-text">{phrase.text}</span>
              <button
                className="phrase-item-remove"
                onClick={() => removePhrase(phrase.id)}
                title="Remove"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        <form
          className="phrase-add-form"
          onSubmit={(e) => {
            e.preventDefault();
            const trimmed = newPhrase.trim();
            if (!trimmed) return;
            const label = trimmed.length > 12 ? trimmed.slice(0, 12) + '…' : trimmed;
            addPhrase(label, trimmed);
            setNewPhrase('');
          }}
        >
          <input
            type="text"
            value={newPhrase}
            onChange={(e) => setNewPhrase(e.target.value)}
            placeholder="Add a phrase…"
            autoComplete="off"
          />
          <button type="submit" disabled={!newPhrase.trim()}>+</button>
        </form>
      </div>
    </div>
  );
}
