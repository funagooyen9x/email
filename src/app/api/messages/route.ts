import { NextRequest, NextResponse } from 'next/server';
import { getIronSession } from 'iron-session';
import { cookies } from 'next/headers';
import { sessionOptions, SessionData } from '@/lib/session';
import { listMessages } from '@/lib/imap';

export async function GET(req: NextRequest) {
  const session = await getIronSession<SessionData>(await cookies(), sessionOptions);

  if (!session.isLoggedIn || !session.email || !session.password) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const mailbox = searchParams.get('mailbox') || 'INBOX';
  const page = parseInt(searchParams.get('page') || '1', 10);
  const pageSize = parseInt(searchParams.get('pageSize') || '25', 10);

  try {
    const result = await listMessages(
      {
        email: session.email,
        password: session.password,
        imapHost: session.imapHost!,
        imapPort: session.imapPort!,
      },
      mailbox,
      page,
      pageSize
    );
    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to list messages';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
