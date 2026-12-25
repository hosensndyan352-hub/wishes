import nodemailer from 'nodemailer';
import { config } from './config.ts';

const transport = config.smtp.host
  ? nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.port === 465,
      auth: config.smtp.user ? { user: config.smtp.user, pass: config.smtp.pass } : undefined,
    })
  : null;

export async function sendVerificationCode(to: string, code: string): Promise<void> {
  const subject = 'كود التحقق — wishes';
  const text = `كود التحقق الخاص بك: ${code}\nصالح لمدة 10 دقائق.`;
  const url = process.env.MAIL_WEBHOOK_URL?.trim();

  if (url) {
    const response = await fetch(url, {
      method: 'POST',
      body: JSON.stringify({ secret: process.env.MAIL_SECRET, to, subject, text }),
      signal: AbortSignal.timeout(20_000),
    });
    if ((await response.text()).trim() !== 'ok') throw new Error('Mail script rejected the request');
    return;
  }
  if (transport) {
    await transport.sendMail({ from: config.smtp.from, to, subject, text });
    return;
  }
  console.log(`[DEV] Verification code for ${to}: ${code}`);
}
