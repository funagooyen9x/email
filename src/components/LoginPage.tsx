'use client';

import { useState, FormEvent } from 'react';
import { detectProvider } from '@/lib/providers';

interface Props {
  onLogin: (email: string) => void;
}

export default function LoginPage({ onLogin }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [imapHost, setImapHost] = useState('');
  const [imapPort, setImapPort] = useState('993');
  const [smtpHost, setSmtpHost] = useState('');
  const [smtpPort, setSmtpPort] = useState('465');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const detectedProvider = email.includes('@') ? detectProvider(email) : null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const body: Record<string, unknown> = { email, password };

      if (showAdvanced && imapHost) {
        body.imapHost = imapHost;
        body.imapPort = parseInt(imapPort, 10);
        body.smtpHost = smtpHost;
        body.smtpPort = parseInt(smtpPort, 10);
      }

      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Login failed');
        return;
      }

      onLogin(data.email);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>Email Login</h1>
        <p className="subtitle">
          Sign in with your email account (IMAP/SMTP)
        </p>

        {error && <div className="error-msg">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">
              Email Address
              {detectedProvider && (
                <span className="provider-badge">{detectedProvider.name}</span>
              )}
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password / App Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          <div
            className="advanced-toggle"
            onClick={() => setShowAdvanced(!showAdvanced)}
          >
            {showAdvanced ? '- Hide' : '+ Show'} server settings
          </div>

          {showAdvanced && (
            <div className="advanced-fields">
              <div className="form-group">
                <label>IMAP Server</label>
                <div className="form-row">
                  <input
                    type="text"
                    value={imapHost}
                    onChange={(e) => setImapHost(e.target.value)}
                    placeholder={detectedProvider?.imapHost || 'imap.example.com'}
                  />
                  <input
                    type="number"
                    value={imapPort}
                    onChange={(e) => setImapPort(e.target.value)}
                    placeholder="993"
                  />
                </div>
              </div>
              <div className="form-group">
                <label>SMTP Server</label>
                <div className="form-row">
                  <input
                    type="text"
                    value={smtpHost}
                    onChange={(e) => setSmtpHost(e.target.value)}
                    placeholder={detectedProvider?.smtpHost || 'smtp.example.com'}
                  />
                  <input
                    type="number"
                    value={smtpPort}
                    onChange={(e) => setSmtpPort(e.target.value)}
                    placeholder="465"
                  />
                </div>
              </div>
            </div>
          )}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Connecting...' : 'Sign In'}
          </button>
        </form>

        <p style={{ marginTop: '1.5rem', fontSize: '0.8rem', color: '#94a3b8', textAlign: 'center' }}>
          For Gmail, use an App Password. For Outlook, enable IMAP access first.
        </p>
      </div>
    </div>
  );
}
