# Standalone Email App

A standalone web-based email client with IMAP/SMTP login support. This application allows users to log in with any email account and manage their emails through a modern web interface.

Inspired by the Nextcloud Mail app but completely independent - no Nextcloud dependency required.

## Features

- **Email Login**: Sign in with any IMAP/SMTP email account
- **Auto-detection**: Automatically detects server settings for popular providers (Gmail, Outlook, Yahoo, iCloud, Zoho, ProtonMail Bridge, Yandex, GMX)
- **Manual Configuration**: Custom IMAP/SMTP server settings for any email provider
- **Read Emails**: Browse mailboxes and read email messages
- **Compose & Send**: Write and send new emails via SMTP
- **Delete Messages**: Remove unwanted emails
- **Session Management**: Secure encrypted sessions with iron-session
- **Responsive UI**: Works on desktop and mobile

## Tech Stack

- **Next.js 14** (App Router) - React framework
- **TypeScript** - Type safety
- **ImapFlow** - IMAP client for reading emails
- **Nodemailer** - SMTP client for sending emails
- **mailparser** - Email parsing
- **iron-session** - Encrypted cookie sessions
- **Zod** - Input validation

## Quick Start

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env
# Edit .env and set SESSION_SECRET to a random string

# Run in development mode
npm run dev

# Build for production
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000) and log in with your email credentials.

## Supported Email Providers

| Provider | Auto-detected |
|----------|:------------:|
| Gmail | Yes |
| Outlook / Hotmail | Yes |
| Yahoo Mail | Yes |
| iCloud Mail | Yes |
| Zoho Mail | Yes |
| ProtonMail (Bridge) | Yes |
| Yandex | Yes |
| GMX | Yes |
| Custom IMAP/SMTP | Manual config |

### Gmail Setup

For Gmail, you need to use an **App Password** instead of your regular password:
1. Enable 2-factor authentication on your Google account
2. Go to Google Account > Security > App Passwords
3. Generate a new app password for "Mail"
4. Use this generated password to log in

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/login` | POST | Login with email credentials |
| `/api/auth/logout` | POST | Destroy session |
| `/api/auth/session` | GET | Check current session |
| `/api/mailboxes` | GET | List all mailboxes |
| `/api/messages` | GET | List messages in a mailbox |
| `/api/messages/:uid` | GET | Read a specific message |
| `/api/messages/:uid` | DELETE | Delete a message |
| `/api/send` | POST | Send an email |
| `/api/providers` | GET | List supported providers |

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/route.ts    # IMAP/SMTP login
│   │   │   ├── logout/route.ts   # Session destroy
│   │   │   └── session/route.ts  # Session check
│   │   ├── mailboxes/route.ts    # List mailboxes
│   │   ├── messages/
│   │   │   ├── route.ts          # List messages
│   │   │   └── [uid]/route.ts    # Read/delete message
│   │   ├── send/route.ts         # Send email
│   │   └── providers/route.ts    # Provider list
│   ├── globals.css               # Styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Main page
├── components/
│   ├── LoginPage.tsx             # Email login form
│   ├── MailClient.tsx            # Main mail interface
│   ├── MessageList.tsx           # Message list view
│   ├── MessageView.tsx           # Single message view
│   └── ComposeModal.tsx          # Compose new email
└── lib/
    ├── imap.ts                   # IMAP operations
    ├── smtp.ts                   # SMTP operations
    ├── providers.ts              # Email provider configs
    └── session.ts                # Session configuration
```

## License

MIT
