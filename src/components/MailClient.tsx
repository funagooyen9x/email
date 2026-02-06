'use client';

import { useState, useEffect, useCallback } from 'react';
import MessageList from './MessageList';
import MessageView from './MessageView';
import ComposeModal from './ComposeModal';

interface Mailbox {
  path: string;
  name: string;
  messages: number;
  unseen: number;
  specialUse?: string;
}

interface Props {
  email: string;
  onLogout: () => void;
}

const MAILBOX_ICONS: Record<string, string> = {
  '\\Inbox': 'IN',
  '\\Sent': 'SE',
  '\\Drafts': 'DR',
  '\\Trash': 'TR',
  '\\Junk': 'JK',
  '\\Archive': 'AR',
};

function getMailboxIcon(mb: Mailbox): string {
  if (mb.specialUse && MAILBOX_ICONS[mb.specialUse]) {
    return MAILBOX_ICONS[mb.specialUse];
  }
  if (mb.path === 'INBOX') return 'IN';
  return mb.name.substring(0, 2).toUpperCase();
}

export default function MailClient({ email, onLogout }: Props) {
  const [mailboxes, setMailboxes] = useState<Mailbox[]>([]);
  const [selectedMailbox, setSelectedMailbox] = useState('INBOX');
  const [selectedUid, setSelectedUid] = useState<number | null>(null);
  const [showCompose, setShowCompose] = useState(false);
  const [loadingMailboxes, setLoadingMailboxes] = useState(true);

  const fetchMailboxes = useCallback(async () => {
    try {
      const res = await fetch('/api/mailboxes');
      const data = await res.json();
      if (data.mailboxes) {
        setMailboxes(data.mailboxes);
      }
    } catch {
      // silently fail
    } finally {
      setLoadingMailboxes(false);
    }
  }, []);

  useEffect(() => {
    fetchMailboxes();
  }, [fetchMailboxes]);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    onLogout();
  }

  return (
    <div className="mail-app">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>Mail</h2>
        </div>
        <div className="sidebar-user" title={email}>{email}</div>

        <button className="btn-compose" onClick={() => setShowCompose(true)}>
          Compose
        </button>

        {loadingMailboxes ? (
          <div className="loading" style={{ padding: '1rem' }}>
            <div className="spinner" />
          </div>
        ) : (
          <ul className="mailbox-list">
            {mailboxes.map((mb) => (
              <li
                key={mb.path}
                className={`mailbox-item ${selectedMailbox === mb.path ? 'active' : ''}`}
                onClick={() => {
                  setSelectedMailbox(mb.path);
                  setSelectedUid(null);
                }}
              >
                <span className="name">
                  {getMailboxIcon(mb)} {mb.name}
                </span>
                {mb.unseen > 0 && (
                  <span className="badge">{mb.unseen}</span>
                )}
              </li>
            ))}
          </ul>
        )}

        <button className="btn-logout" onClick={handleLogout}>
          Sign Out
        </button>
      </div>

      {/* Main content */}
      <div className="main-content">
        {selectedUid ? (
          <MessageView
            mailbox={selectedMailbox}
            uid={selectedUid}
            onBack={() => setSelectedUid(null)}
            onReply={(to, subject) => {
              setShowCompose(true);
            }}
            onDelete={() => setSelectedUid(null)}
          />
        ) : (
          <MessageList
            mailbox={selectedMailbox}
            onSelectMessage={(uid) => setSelectedUid(uid)}
          />
        )}
      </div>

      {/* Compose Modal */}
      {showCompose && (
        <ComposeModal
          onClose={() => setShowCompose(false)}
          onSent={() => setShowCompose(false)}
        />
      )}
    </div>
  );
}
