import nodemailer from 'nodemailer';

export interface SmtpAccount {
  email: string;
  password: string;
  smtpHost: string;
  smtpPort: number;
}

export interface SendMailOptions {
  to: string;
  cc?: string;
  bcc?: string;
  subject: string;
  text?: string;
  html?: string;
}

function createTransport(account: SmtpAccount) {
  return nodemailer.createTransport({
    host: account.smtpHost,
    port: account.smtpPort,
    secure: account.smtpPort === 465,
    auth: {
      user: account.email,
      pass: account.password,
    },
  });
}

export async function testSmtpConnection(account: SmtpAccount): Promise<boolean> {
  const transport = createTransport(account);
  try {
    await transport.verify();
    return true;
  } catch {
    return false;
  }
}

export async function sendMail(
  account: SmtpAccount,
  options: SendMailOptions
): Promise<{ messageId: string }> {
  const transport = createTransport(account);
  const result = await transport.sendMail({
    from: account.email,
    to: options.to,
    cc: options.cc,
    bcc: options.bcc,
    subject: options.subject,
    text: options.text,
    html: options.html || options.text,
  });
  return { messageId: result.messageId };
}
