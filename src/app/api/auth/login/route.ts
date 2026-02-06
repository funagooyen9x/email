import { NextRequest, NextResponse } from 'next/server';
import { getIronSession } from 'iron-session';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { sessionOptions, SessionData } from '@/lib/session';
import { testConnection } from '@/lib/imap';
import { testSmtpConnection } from '@/lib/smtp';
import { detectProvider } from '@/lib/providers';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  imapHost: z.string().optional(),
  imapPort: z.number().optional(),
  smtpHost: z.string().optional(),
  smtpPort: z.number().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;

    // Auto-detect provider or use manual settings
    const provider = detectProvider(email);
    const imapHost = parsed.data.imapHost || provider?.imapHost;
    const imapPort = parsed.data.imapPort || provider?.imapPort || 993;
    const smtpHost = parsed.data.smtpHost || provider?.smtpHost;
    const smtpPort = parsed.data.smtpPort || provider?.smtpPort || 465;

    if (!imapHost || !smtpHost) {
      return NextResponse.json(
        { error: 'Could not detect email provider. Please provide IMAP and SMTP server settings manually.' },
        { status: 400 }
      );
    }

    // Test IMAP connection
    const imapOk = await testConnection({ email, password, imapHost, imapPort });
    if (!imapOk) {
      return NextResponse.json(
        { error: 'IMAP login failed. Please check your email, password, and server settings.' },
        { status: 401 }
      );
    }

    // Test SMTP connection (non-blocking, just warn)
    let smtpOk = false;
    try {
      smtpOk = await testSmtpConnection({ email, password, smtpHost, smtpPort });
    } catch {
      // SMTP test failure is non-fatal
    }

    // Save session
    const session = await getIronSession<SessionData>(await cookies(), sessionOptions);
    session.email = email;
    session.imapHost = imapHost;
    session.imapPort = imapPort;
    session.smtpHost = smtpHost;
    session.smtpPort = smtpPort;
    session.password = password;
    session.isLoggedIn = true;
    await session.save();

    return NextResponse.json({
      success: true,
      email,
      provider: provider?.name || 'Custom',
      smtpReady: smtpOk,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Login failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
