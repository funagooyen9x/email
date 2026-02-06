'use client';

import { useEffect, useState } from 'react';
import LoginPage from '@/components/LoginPage';
import MailClient from '@/components/MailClient';

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');

  useEffect(() => {
    fetch('/api/auth/session')
      .then((r) => r.json())
      .then((data) => {
        if (data.isLoggedIn) {
          setIsLoggedIn(true);
          setEmail(data.email);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="login-container">
        <div className="loading">
          <div className="spinner" />
          Loading...
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <LoginPage
        onLogin={(email) => {
          setEmail(email);
          setIsLoggedIn(true);
        }}
      />
    );
  }

  return (
    <MailClient
      email={email}
      onLogout={() => {
        setIsLoggedIn(false);
        setEmail('');
      }}
    />
  );
}
