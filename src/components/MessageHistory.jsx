import React, { useEffect, useRef } from 'react';
import { Bookmark } from 'lucide-react';

export default function MessageHistory({ messages, onRespeak, onAddPhrase }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="message-history">
      {messages.map((msg) => (
        <div key={msg.id} className="message-item">
          <div className="message-content" onClick={() => onRespeak(msg.corrected)} title="Click to speak again">
            <div>{msg.corrected}</div>
            {msg.original !== msg.corrected && (
              <div className="message-corrected">orig: {msg.original}</div>
            )}
          </div>
          <button
            className="message-add-phrase"
            onClick={() => {
              const text = msg.corrected;
              const label = text.length > 12 ? text.slice(0, 12) + '…' : text;
              onAddPhrase(label, text);
            }}
            title="Save as quick phrase"
          >
            <Bookmark size={12} />
          </button>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
