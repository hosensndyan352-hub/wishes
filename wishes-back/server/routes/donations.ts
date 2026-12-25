import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { readSession } from '../auth.ts';
import { transaction } from '../db.ts';
import { handle, HttpError, isoDate, oneOf, optionalText, positiveNumber, rateLimit, text, today } from '../http.ts';

export const donationsRouter = Router();

donationsRouter.post(
  '/',
  rateLimit(20, 60 * 60 * 1000),
  handle(async (req, res) => {
    const donorEmail = readSession(req, 'donor');
    if (!donorEmail) throw new HttpError(401, 'انتهت الجلسة، يرجى التحقق من بريدك الإلكتروني مجدداً.');

    const body = req.body;
    const method = oneOf(body.method, ['financial', 'in-kind'] as const, 'طريقة المساهمة');
    const wishId = text(body.wishId, 'الأمنية', 100);
    const name = optionalText(body.donorName, 'الاسم', 100);
    const phone = optionalText(body.backupPhone, 'رقم الهاتف', 20);
    const notes = optionalText(body.notes, 'الملاحظات');

    await transaction(async (run) => {
      const [wish] = await run('SELECT * FROM wishes WHERE id = $1 FOR UPDATE', [wishId]);
      if (!wish) throw new HttpError(404, 'الأمنية غير موجودة.');
      const remaining = Math.round((Number(wish.estimated_cost) - Number(wish.paid_amount)) * 100) / 100;
      if (wish.status === 'fulfilled' || remaining <= 0) {
        throw new HttpError(409, 'هذه الأمنية تم تحقيقها بالكامل بالفعل.');
      }

      await run('UPDATE donors SET name = COALESCE($1, name), backup_phone = COALESCE($2, backup_phone) WHERE email = $3', [
        name,
        phone,
        donorEmail,
      ]);
      const [donor] = await run('SELECT name FROM donors WHERE email = $1', [donorEmail]);
      if (!donor) throw new HttpError(401, 'يرجى تسجيل الدخول مجدداً.');

      let amount = remaining;
      let sourceName: string;
      let date = today();
      let details = notes;

      if (method === 'financial') {
        amount = positiveNumber(body.amount, 'المبلغ');
        if (amount > remaining) throw new HttpError(400, `المبلغ يتجاوز المتبقي (${remaining} ر.س).`);
        const [source] = await run('SELECT bank_name FROM transfer_sources WHERE id = $1 AND is_active', [
          text(body.sourceId, 'حساب التحويل', 100),
        ]);
        if (!source) throw new HttpError(400, 'حساب التحويل غير متاح.');
        sourceName = source.bank_name;
      } else {
        date = isoDate(body.preferredDate, 'موعد التوصيل');
        if (date < today()) throw new HttpError(400, 'موعد التوصيل يجب أن يكون اليوم أو بعده.');
        sourceName = `تسليم للجمعية — ${text(body.branchName, 'الفرع')}`;
        const time = text(body.preferredTime, 'وقت التوصيل', 100);
        details = notes ? `${time} · ${notes}` : time;
      }

      await run(
        `INSERT INTO transfers (id, wish_id, donor_name, donor_email, method, amount, source_name, date, status, notes, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          `TR-${randomUUID().slice(0, 8).toUpperCase()}`,
          wishId,
          donor.name,
          donorEmail,
          method,
          amount,
          sourceName,
          date,
          method === 'financial' ? 'pending_review' : 'scheduled',
          details,
          Date.now(),
        ]
      );
    });

    res.status(201).json({ ok: true });
  })
);
