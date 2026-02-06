import { NextResponse } from 'next/server';
import { getIronSession } from 'iron-session';
import { cookies } from 'next/headers';
import { sessionOptions, SessionData } from '@/lib/session';
import { listMailboxes } from '@/lib/imap';

export async function GET() {
  const session = await getIronSession<SessionData>(await cookies(), sessionOptions);

  if (!session.isLoggedIn || !session.email || !session.password) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  try {
    const mailboxes = await listMailboxes({
      email: session.email,
      password: session.password,
      imapHost: session.imapHost!,
      imapPort: session.imapPort!,
    });
    return NextResponse.json({ mailboxes });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to list mailboxes';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
