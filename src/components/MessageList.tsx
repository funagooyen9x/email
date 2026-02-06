'use client';

import { useState, useEffect, useCallback } from 'react';

interface Message {
  uid: number;
  subject: string;
  from: string;
  date: string;
  seen: boolean;
  flagged: boolean;
}

interface Props {
  mailbox: string;
  onSelectMessage: (uid: number) => void;
}

export default function MessageList({ mailbox, onSelectMessage }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const pageSize = 25;

  const fetchMessages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/messages?mailbox=${encodeURIComponent(mailbox)}&page=${page}&pageSize=${pageSize}`
      );
      const data = await res.json();
      if (data.messages) {
        setMessages(data.messages);
        setTotal(data.total);
      }
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, [mailbox, page]);

  useEffect(() => {
    setPage(1);
  }, [mailbox]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  function formatDate(iso: string): string {
    if (!iso) return '';
    const d = new Date(iso);
    const now = new Date();
    if (d.toDateString() === now.toDateString()) {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  }

  function formatFrom(from: string): string {
    const match = from.match(/^(.+?)\s*<.*>$/);
    return match ? match[1].trim() : from;
  }

  const totalPages = Math.ceil(total / pageSize);

  return (
    <>
      <div className="message-list-header">
        <h3>{mailbox}</h3>
        <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
          {total} messages
        </span>
      </div>

      {loading ? (
        <div className="loading">
          <div className="spinner" />
          Loading messages...
        </div>
      ) : messages.length === 0 ? (
        <div className="empty-state">
          <div className="icon">&#9993;</div>
          <p>No messages in this folder</p>
        </div>
      ) : (
        <div className="message-list">
          {messages.map((msg) => (
            <div
              key={msg.uid}
              className={`message-item ${!msg.seen ? 'unread' : ''}`}
              onClick={() => onSelectMessage(msg.uid)}
            >
              <div className="msg-header">
                <span className="msg-from">{formatFrom(msg.from)}</span>
                <span className="msg-date">{formatDate(msg.date)}</span>
              </div>
              <div className="msg-subject">{msg.subject}</div>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="pagination">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </button>
          <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
            Page {page} of {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      )}
    </>
  );
}
