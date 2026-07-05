import React, { useState } from 'react';
import { askAgent } from '../api.js';

const SUGGESTIONS = [
  'Which products are low on stock?',
  'What is the ESG score of the leather office bag?',
  'Which products have a high carbon footprint?',
  'Give me a summary of the store'
];

export default function ChatPanel() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const send = async (question) => {
    const q = question ?? input;
    if (!q.trim()) return;

    setMessages((m) => [...m, { role: 'user', text: q }]);
    setInput('');
    setLoading(true);

    try {
      const { answer } = await askAgent(q);
      setMessages((m) => [...m, { role: 'agent', text: answer }]);
    } catch (err) {
      const detail = err.response?.data?.message || 'The AI service is unavailable right now.';
      setMessages((m) => [...m, { role: 'agent', text: detail }]);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    send();
  };

  return (
    <div className="chat-panel">
      <h2>Ask ShelfVue AI</h2>
      <p className="muted">Ask about stock, ESG scores, or a store-wide summary.</p>

      <div className="chat-log">
        {messages.length === 0 && (
          <div className="muted">
            Try:
            <ul>
              {SUGGESTIONS.map((s) => (
                <li key={s}>
                  <button className="btn link" onClick={() => send(s)}>
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`chat-bubble ${m.role}`}>
            {m.text}
          </div>
        ))}
        {loading && <div className="chat-bubble agent">Thinking...</div>}
      </div>

      <form className="chat-input-row" onSubmit={onSubmit}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question about your inventory..."
        />
        <button className="btn" type="submit" disabled={loading}>
          Send
        </button>
      </form>
    </div>
  );
}
