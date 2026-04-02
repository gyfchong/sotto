import React, { useState, useEffect, useRef } from 'react';

export default function TextInput({ onSubmit, onSavePhrase, isCorrecting, collapsed, onToggleCollapse }) {
  const [text, setText] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!isCorrecting) {
      inputRef.current?.focus();
    }
  }, [isCorrecting]);

  function handleKeyDown(e) {
    if (e.key === 'Escape' && collapsed) {
      e.preventDefault();
      onToggleCollapse();
    }
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      const trimmed = text.trim();
      if (!trimmed) return;
      const label = trimmed.length > 12 ? trimmed.slice(0, 12) + '…' : trimmed;
      onSavePhrase(label, trimmed);
      setText('');
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
    setText('');
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  return (
    <form className="input-area" onSubmit={handleSubmit}>
      <input
        ref={inputRef}
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={isCorrecting ? 'Correcting…' : 'Type to speak…'}
        disabled={isCorrecting}
        autoComplete="off"
        spellCheck={false}
      />
      {isCorrecting && <span className="correcting-badge">✦ correcting</span>}
      {collapsed && (
        <button type="button" className="expand-btn" onClick={onToggleCollapse} title="Expand">
          ▴
        </button>
      )}
    </form>
  );
}
