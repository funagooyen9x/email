import { NextRequest, NextResponse } from 'next/server';
import { getIronSession } from 'iron-session';
import { cookies } from 'next/headers';
import { sessionOptions, SessionData } from '@/lib/session';
import { getMessage, deleteMessage } from '@/lib/imap';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ uid: string }> }
) {
  const session = await getIronSession<SessionData>(await cookies(), sessionOptions);

  if (!session.isLoggedIn || !session.email || !session.password) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const { uid } = await params;
  const { searchParams } = new URL(req.url);
  const mailbox = searchParams.get('mailbox') || 'INBOX';

  try {
    const message = await getMessage(
      {
        email: session.email,
        password: session.password,
        imapHost: session.imapHost!,
        imapPort: session.imapPort!,
      },
      mailbox,
      parseInt(uid, 10)
    );
    return NextResponse.json(message);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to get message';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ uid: string }> }
) {
  const session = await getIronSession<SessionData>(await cookies(), sessionOptions);

  if (!session.isLoggedIn || !session.email || !session.password) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const { uid } = await params;
  const { searchParams } = new URL(req.url);
  const mailbox = searchParams.get('mailbox') || 'INBOX';

  try {
    await deleteMessage(
      {
        email: session.email,
        password: session.password,
        imapHost: session.imapHost!,
        imapPort: session.imapPort!,
      },
      mailbox,
      parseInt(uid, 10)
    );
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to delete message';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
