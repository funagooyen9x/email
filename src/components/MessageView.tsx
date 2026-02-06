'use client';

import { useState, useEffect } from 'react';

interface Address {
  name: string;
  address: string;
}

interface Message {
  uid: number;
  subject: string;
  from: Address[];
  to: Address[];
  cc: Address[];
  date: string;
  html: string;
  text: string;
  attachments: { filename: string; size: number; contentType: string }[];
}

interface Props {
  mailbox: string;
  uid: number;
  onBack: () => void;
  onReply: (to: string, subject: string) => void;
  onDelete: () => void;
}

export default function MessageView({ mailbox, uid, onBack, onReply, onDelete }: Props) {
  const [message, setMessage] = useState<Message | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/messages/${uid}?mailbox=${encodeURIComponent(mailbox)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.uid) {
          setMessage(data);
        }
      })
      .finally(() => setLoading(false));
  }, [uid, mailbox]);

  async function handleDelete() {
    if (!confirm('Delete this message?')) return;
    setDeleting(true);
    try {
      await fetch(`/api/messages/${uid}?mailbox=${encodeURIComponent(mailbox)}`, {
        method: 'DELETE',
      });
      onDelete();
    } finally {
      setDeleting(false);
    }
  }

  function formatAddress(addrs: Address[]): string {
    return addrs
      .map((a) => (a.name ? `${a.name} <${a.address}>` : a.address))
      .join(', ');
  }

  function formatDate(iso: string): string {
    if (!iso) return '';
    return new Date(iso).toLocaleString();
  }

  function formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  if (loading) {
    return (
      <div className="loading" style={{ flex: 1 }}>
        <div className="spinner" />
        Loading message...
      </div>
    );
  }

  if (!message) {
    return (
      <div className="empty-state" style={{ flex: 1 }}>
        <p>Failed to load message</p>
        <button className="btn-action" onClick={onBack} style={{ marginTop: '1rem' }}>
          Back to list
        </button>
      </div>
    );
  }

  return (
    <div className="message-view">
      <div style={{ marginBottom: '1rem' }}>
        <button className="btn-action" onClick={onBack}>
          &larr; Back
        </button>
      </div>

      <div className="message-view-header">
        <h2>{message.subject}</h2>
        <div className="message-meta">
          <div>
            <strong>From:</strong> {formatAddress(message.from)}
          </div>
          <div>
            <strong>To:</strong> {formatAddress(message.to)}
          </div>
          {message.cc.length > 0 && (
            <div>
              <strong>Cc:</strong> {formatAddress(message.cc)}
            </div>
          )}
          <div>
            <strong>Date:</strong> {formatDate(message.date)}
          </div>
        </div>
      </div>

      {message.attachments.length > 0 && (
        <div style={{ marginBottom: '1rem' }}>
          <strong style={{ fontSize: '0.85rem' }}>Attachments:</strong>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
            {message.attachments.map((att, i) => (
              <span
                key={i}
                style={{
                  padding: '0.3rem 0.75rem',
                  background: '#f1f5f9',
                  borderRadius: '4px',
                  fontSize: '0.8rem',
                  color: '#475569',
                }}
              >
                {att.filename} ({formatSize(att.size)})
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="message-body">
        {message.html ? (
          <iframe
            srcDoc={message.html}
            sandbox="allow-same-origin"
            title="Email content"
          />
        ) : (
          <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>
            {message.text}
          </pre>
        )}
      </div>

      <div className="message-actions">
        <button
          className="btn-action"
          onClick={() =>
            onReply(
              message.from[0]?.address || '',
              `Re: ${message.subject}`
            )
          }
        >
          Reply
        </button>
        <button
          className="btn-action danger"
          onClick={handleDelete}
          disabled={deleting}
        >
          {deleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </div>
  );
}
