import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Email App - Standalone Mail Client',
  description: 'A standalone email client with IMAP/SMTP login support',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
