import React from 'react';
import { X } from 'lucide-react';

export default function PhraseBar({ phrases, onSpeak, onRemove }) {
  return (
    <div className="phrase-bar">
      {phrases.map((phrase) => (
        <button
          key={phrase.id}
          className="phrase-tag"
          onClick={() => onSpeak(phrase.text)}
          title={phrase.text}
        >
          <span className="phrase-tag-label">{phrase.label}</span>
          <span
            className="phrase-tag-x"
            onClick={(e) => {
              e.stopPropagation();
              onRemove(phrase.id);
            }}
          >
            <X size={10} />
          </span>
        </button>
      ))}
    </div>
  );
}
