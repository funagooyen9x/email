'use client';

import { useState, FormEvent } from 'react';

interface Props {
  onClose: () => void;
  onSent: () => void;
  initialTo?: string;
  initialSubject?: string;
}

export default function ComposeModal({
  onClose,
  onSent,
  initialTo = '',
  initialSubject = '',
}: Props) {
  const [to, setTo] = useState(initialTo);
  const [cc, setCc] = useState('');
  const [subject, setSubject] = useState(initialSubject);
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSending(true);

    try {
      const res = await fetch('/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to,
          cc: cc || undefined,
          subject,
          text: body,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to send');
        return;
      }

      onSent();
    } catch {
      setError('Network error');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="compose-overlay" onClick={onClose}>
      <div className="compose-modal" onClick={(e) => e.stopPropagation()}>
        <div className="compose-header">
          <h3>New Message</h3>
          <button className="compose-close" onClick={onClose}>
            &times;
          </button>
        </div>

        <form onSubmit={handleSend}>
          <div className="compose-body">
            {error && <div className="error-msg">{error}</div>}

            <input
              type="text"
              placeholder="To"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              required
              autoFocus
            />
            <input
              type="text"
              placeholder="Cc"
              value={cc}
              onChange={(e) => setCc(e.target.value)}
            />
            <input
              type="text"
              placeholder="Subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
            <textarea
              placeholder="Write your message..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>

          <div className="compose-footer">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Discard
            </button>
            <button type="submit" className="btn-send" disabled={sending}>
              {sending ? 'Sending...' : 'Send'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
