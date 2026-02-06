import { ImapFlow } from 'imapflow';
import { simpleParser, ParsedMail } from 'mailparser';

export interface MailAccount {
  email: string;
  password: string;
  imapHost: string;
  imapPort: number;
}

export interface MailboxInfo {
  path: string;
  name: string;
  messages: number;
  unseen: number;
  delimiter: string;
  specialUse?: string;
}

export interface MessageEnvelope {
  uid: number;
  seq: number;
  subject: string;
  from: string;
  to: string;
  date: string;
  seen: boolean;
  flagged: boolean;
}

export interface MessageFull {
  uid: number;
  subject: string;
  from: { name: string; address: string }[];
  to: { name: string; address: string }[];
  cc: { name: string; address: string }[];
  date: string;
  html: string;
  text: string;
  attachments: { filename: string; size: number; contentType: string }[];
}

function createClient(account: MailAccount): ImapFlow {
  return new ImapFlow({
    host: account.imapHost,
    port: account.imapPort,
    secure: account.imapPort === 993,
    auth: {
      user: account.email,
      pass: account.password,
    },
    logger: false,
  });
}

export async function testConnection(account: MailAccount): Promise<boolean> {
  const client = createClient(account);
  try {
    await client.connect();
    await client.logout();
    return true;
  } catch {
    return false;
  }
}

export async function listMailboxes(account: MailAccount): Promise<MailboxInfo[]> {
  const client = createClient(account);
  try {
    await client.connect();
    const tree = await client.listTree();
    const result: MailboxInfo[] = [];

    function flatten(folders: typeof tree.folders = []) {
      for (const folder of folders ?? []) {
        result.push({
          path: folder.path || '',
          name: folder.name || '',
          messages: folder.status?.messages ?? 0,
          unseen: folder.status?.unseen ?? 0,
          delimiter: folder.delimiter || '/',
          specialUse: folder.specialUse,
        });
        if (folder.folders?.length) {
          flatten(folder.folders);
        }
      }
    }
    flatten(tree.folders);

    // Get status for each mailbox
    for (const mb of result) {
      try {
        const status = await client.status(mb.path, { messages: true, unseen: true });
        mb.messages = status.messages ?? 0;
        mb.unseen = status.unseen ?? 0;
      } catch {
        // Some mailboxes may not support STATUS
      }
    }

    await client.logout();
    return result;
  } catch (err) {
    try { await client.logout(); } catch { /* ignore */ }
    throw err;
  }
}

export async function listMessages(
  account: MailAccount,
  mailbox: string,
  page: number = 1,
  pageSize: number = 25
): Promise<{ messages: MessageEnvelope[]; total: number }> {
  const client = createClient(account);
  try {
    await client.connect();
    const lock = await client.getMailboxLock(mailbox);
    try {
      const mbStatus = client.mailbox;
      const total = mbStatus && typeof mbStatus === 'object' ? (mbStatus.exists ?? 0) : 0;

      if (total === 0) {
        return { messages: [], total: 0 };
      }

      const start = Math.max(1, total - (page * pageSize) + 1);
      const end = Math.max(1, total - ((page - 1) * pageSize));
      const range = `${start}:${end}`;

      const messages: MessageEnvelope[] = [];

      for await (const msg of client.fetch(range, {
        envelope: true,
        flags: true,
        uid: true,
      })) {
        messages.push({
          uid: msg.uid,
          seq: msg.seq,
          subject: msg.envelope?.subject || '(No Subject)',
          from: msg.envelope?.from?.[0]
            ? `${msg.envelope.from[0].name || ''} <${msg.envelope.from[0].address || ''}>`
            : 'Unknown',
          to: msg.envelope?.to?.[0]
            ? `${msg.envelope.to[0].name || ''} <${msg.envelope.to[0].address || ''}>`
            : '',
          date: msg.envelope?.date?.toISOString() || '',
          seen: msg.flags?.has('\\Seen') || false,
          flagged: msg.flags?.has('\\Flagged') || false,
        });
      }

      // Reverse so newest first
      messages.reverse();

      return { messages, total };
    } finally {
      lock.release();
    }
  } finally {
    try { await client.logout(); } catch { /* ignore */ }
  }
}

export async function getMessage(
  account: MailAccount,
  mailbox: string,
  uid: number
): Promise<MessageFull> {
  const client = createClient(account);
  try {
    await client.connect();
    const lock = await client.getMailboxLock(mailbox);
    try {
      const raw = await client.download(uid.toString(), undefined, { uid: true });

      const parsed: ParsedMail = await simpleParser(raw.content);

      // Mark as seen
      await client.messageFlagsAdd({ uid }, ['\\Seen'], { uid: true });

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const formatAddr = (addrs: any) => {
        if (!addrs) return [];
        if (Array.isArray(addrs)) {
          return addrs.flatMap((a: any) => a.value || []).map((a: any) => ({
            name: a.name || '',
            address: a.address || '',
          }));
        }
        const list = addrs.value || [];
        return list.map((a: any) => ({
          name: a.name || '',
          address: a.address || '',
        }));
      };

      return {
        uid,
        subject: parsed.subject || '(No Subject)',
        from: formatAddr(parsed.from),
        to: formatAddr(parsed.to),
        cc: formatAddr(parsed.cc),
        date: parsed.date?.toISOString() || '',
        html: parsed.html || '',
        text: parsed.text || '',
        attachments: (parsed.attachments || []).map((a) => ({
          filename: a.filename || 'attachment',
          size: a.size,
          contentType: a.contentType,
        })),
      };
    } finally {
      lock.release();
    }
  } finally {
    try { await client.logout(); } catch { /* ignore */ }
  }
}

export async function deleteMessage(
  account: MailAccount,
  mailbox: string,
  uid: number
): Promise<void> {
  const client = createClient(account);
  try {
    await client.connect();
    const lock = await client.getMailboxLock(mailbox);
    try {
      await client.messageFlagsAdd({ uid }, ['\\Deleted'], { uid: true });
      await client.messageDelete({ uid }, { uid: true });
    } finally {
      lock.release();
    }
  } finally {
    try { await client.logout(); } catch { /* ignore */ }
  }
}
