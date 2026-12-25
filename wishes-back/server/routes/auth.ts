import { randomInt, randomUUID } from 'node:crypto';
import { Router } from 'express';
import { endSession, hmac, isAdminPassword, readSession, safeEqual, startSession } from '../auth.ts';
import { query, transaction } from '../db.ts';
import { email, handle, HttpError, optionalText, rateLimit, text, today } from '../http.ts';
import { sendVerificationCode } from '../mailer.ts';
import { findDonor } from '../repository.ts';

const CODE_TTL_MS = 10 * 60 * 1000;
const RESEND_DELAY_MS = 60 * 1000;
const WINDOW_MS = 60 * 60 * 1000;
const MAX_CODES_PER_WINDOW = 5;
const MAX_ATTEMPTS = 5;

export const authRouter = Router();

authRouter.get(
  '/me',
  handle(async (req, res) => {
    const donorEmail = readSession(req, 'donor');
    res.json({
      donor: donorEmail ? await findDonor(donorEmail) : null,
      isAdmin: Boolean(readSession(req, 'admin')),
    });
  })
);

authRouter.post(
  '/code',
  rateLimit(10, 15 * 60 * 1000),
  handle(async (req, res) => {
    const address = email(req.body.email);
    const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
    const now = Date.now();

    await transaction(async (run) => {
      const [previous] = await run('SELECT * FROM email_codes WHERE email = $1 FOR UPDATE', [address]);
      const sameWindow = previous && now - Number(previous.window_start) < WINDOW_MS;
      if (previous && now - Number(previous.sent_at) < RESEND_DELAY_MS) {
        throw new HttpError(429, 'يرجى الانتظار دقيقة قبل طلب كود جديد.');
      }
      if (sameWindow && previous.sent_count >= MAX_CODES_PER_WINDOW) {
        throw new HttpError(429, 'تم تجاوز عدد الأكواد المسموح، حاول بعد ساعة.');
      }
      await run(
        `INSERT INTO email_codes (email, code_hash, expires_at, attempts, sent_at, window_start, sent_count)
         VALUES ($1, $2, $3, 0, $4, $5, $6)
         ON CONFLICT (email) DO UPDATE SET code_hash = excluded.code_hash, expires_at = excluded.expires_at,
           attempts = 0, sent_at = excluded.sent_at, window_start = excluded.window_start, sent_count = excluded.sent_count`,
        [
          address,
          hmac(`${address}:${code}`),
          now + CODE_TTL_MS,
          now,
          sameWindow ? Number(previous.window_start) : now,
          sameWindow ? previous.sent_count + 1 : 1,
        ]
      );
    });

    try {
      await sendVerificationCode(address, code);
    } catch (error) {
      console.error('Email delivery failed:', error);
      throw new HttpError(502, 'تعذر إرسال البريد حالياً، يرجى المحاولة لاحقاً.');
    }
    res.json({ ok: true });
  })
);

authRouter.post(
  '/verify',
  rateLimit(30, 15 * 60 * 1000),
  handle(async (req, res) => {
    const address = email(req.body.email);
    const code = text(req.body.code, 'كود التحقق', 6);
    const name = optionalText(req.body.name, 'الاسم', 100);
    const phone = optionalText(req.body.backupPhone, 'رقم الهاتف', 20);

    const [record] = await query(
      `UPDATE email_codes SET attempts = attempts + 1
       WHERE email = $1 AND expires_at > $2 AND attempts < $3 RETURNING code_hash`,
      [address, Date.now(), MAX_ATTEMPTS]
    );
    if (!record || !safeEqual(record.code_hash, hmac(`${address}:${code}`))) {
      throw new HttpError(400, 'كود التحقق غير صحيح أو انتهت صلاحيته.');
    }
    const [consumed] = await query(
      'UPDATE email_codes SET expires_at = 0 WHERE email = $1 AND code_hash = $2 AND expires_at > 0 RETURNING email',
      [address, record.code_hash]
    );
    if (!consumed) throw new HttpError(400, 'تم استخدام هذا الكود مسبقاً.');

    await query(
      `INSERT INTO donors (id, name, email, backup_phone, joined_at) VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO UPDATE SET name = COALESCE($6, donors.name),
         backup_phone = COALESCE(excluded.backup_phone, donors.backup_phone)`,
      [`don-${randomUUID()}`, name ?? 'متبرع كريم', address, phone, today(), name]
    );
    startSession(res, 'donor', address);
    res.json({ donor: await findDonor(address) });
  })
);

authRouter.post('/logout', (_req, res) => {
  endSession(res, 'donor');
  res.json({ ok: true });
});

authRouter.post('/admin/login', rateLimit(5, 15 * 60 * 1000), (req, res, next) => {
  if (typeof req.body.password !== 'string' || !isAdminPassword(req.body.password)) {
    next(new HttpError(401, 'كلمة المرور غير صحيحة.'));
    return;
  }
  startSession(res, 'admin', 'admin');
  res.json({ ok: true });
});

authRouter.post('/admin/logout', (_req, res) => {
  endSession(res, 'admin');
  res.json({ ok: true });
});
