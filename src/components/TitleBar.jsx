import React from 'react';

export default function TitleBar({ collapsed, onToggleCollapse, onShowSettings, isSpeaking }) {
  function handleClose() {
    if (window.sotto?.quit) {
      window.sotto.quit();
    }
  }

  return (
    <div className="titlebar">
      <div className="titlebar-left">
        <span className="titlebar-title">Sotto</span>
        {isSpeaking && <span className="speaking-indicator" />}
      </div>
      <div className="titlebar-right">
        <button
          title="Settings"
          onClick={onShowSettings}
        >
          ⚙
        </button>
        <button
          title={collapsed ? 'Expand' : 'Collapse'}
          onClick={onToggleCollapse}
        >
          {collapsed ? '▴' : '▾'}
        </button>
        <button title="Close" onClick={handleClose}>
          ✕
        </button>
      </div>
    </div>
  );
}
