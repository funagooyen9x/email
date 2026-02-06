import { NextResponse } from 'next/server';
import { EMAIL_PROVIDERS } from '@/lib/providers';

export async function GET() {
  return NextResponse.json({
    providers: EMAIL_PROVIDERS.map((p) => ({
      name: p.name,
      domains: p.domains,
      imapHost: p.imapHost,
      imapPort: p.imapPort,
      smtpHost: p.smtpHost,
      smtpPort: p.smtpPort,
    })),
  });
}
