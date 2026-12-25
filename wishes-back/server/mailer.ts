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
  if (!transport) {
    console.log(`[DEV] Verification code for ${to}: ${code}`);
    return;
  }
  await transport.sendMail({
    from: config.smtp.from,
    to,
    subject: 'كود التحقق — wishes',
    text: `كود التحقق الخاص بك: ${code}\nصالح لمدة 10 دقائق. إذا لم تطلبه فتجاهل هذه الرسالة.`,
  });
}
