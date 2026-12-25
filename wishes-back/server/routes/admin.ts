import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { requireAdmin } from '../auth.ts';
import { query, transaction } from '../db.ts';
import { handle, HttpError, isoDate, oneOf, optionalText, positiveNumber, text, today } from '../http.ts';
import { adminData, recalculateWish } from '../repository.ts';

const CATEGORIES = ['تعليم', 'صحة', 'كسوة', 'ترفيه', 'تقنية'] as const;

const found = (rows: unknown[]) => {
  if (!rows.length) throw new HttpError(404, 'العنصر غير موجود.');
};

export const adminRouter = Router();
adminRouter.use(requireAdmin);

adminRouter.get(
  '/data',
  handle(async (_req, res) => res.json(await adminData()))
);

adminRouter.post(
  '/wishes',
  handle(async (req, res) => {
    const body = req.body;
    const orphanName = text(body.orphanName, 'اسم اليتيم', 100);
    const age = Number(body.age);
    if (!Number.isInteger(age) || age < 1 || age > 18) throw new HttpError(400, 'العمر يجب أن يكون بين 1 و 18.');
    const city = text(body.city, 'المدينة', 100);

    await transaction(async (run) => {
      await run(
        `INSERT INTO wishes (id, orphan_name, age, city, category, title, details, estimated_cost, expected_date, is_urgent, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          `wish-${randomUUID()}`,
          orphanName,
          age,
          city,
          oneOf(body.category, CATEGORIES, 'التصنيف'),
          text(body.title, 'عنوان الأمنية'),
          text(body.details, 'التفاصيل', 2000),
          positiveNumber(body.estimatedCost, 'التكلفة'),
          isoDate(body.expectedDate, 'الموعد المتوقع'),
          Boolean(body.isUrgent),
          Date.now(),
        ]
      );
      await run(
        `INSERT INTO orphans (id, name, age, city, branch_name, registered_at) VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (name) DO NOTHING`,
        [`orp-${randomUUID()}`, orphanName, age, city, `فرع ${city}`, today()]
      );
    });
    res.status(201).json({ ok: true });
  })
);

adminRouter.patch(
  '/wishes/:id/status',
  handle(async (req, res) => {
    const status = oneOf(req.body.status, ['open', 'partial', 'fulfilled'] as const, 'الحالة');
    const id = req.params.id;
    if (status === 'fulfilled') {
      found(
        await query(
          `UPDATE wishes SET status = 'fulfilled', paid_amount = estimated_cost,
             paid_offset = estimated_cost - COALESCE((SELECT SUM(amount) FROM transfers WHERE wish_id = $1 AND status = 'completed'), 0),
             fulfilled_by_donor_name = COALESCE(fulfilled_by_donor_name, 'متبرع كريم')
           WHERE id = $1 RETURNING id`,
          [id]
        )
      );
    } else {
      found(await query('UPDATE wishes SET status = $1 WHERE id = $2 RETURNING id', [status, id]));
    }
    res.json({ ok: true });
  })
);

adminRouter.patch(
  '/wishes/:id/urgent',
  handle(async (req, res) => {
    found(await query('UPDATE wishes SET is_urgent = NOT is_urgent WHERE id = $1 RETURNING id', [req.params.id]));
    res.json({ ok: true });
  })
);

adminRouter.patch(
  '/wishes/:id/drawing',
  handle(async (req, res) => {
    const drawingId = text(req.body.drawingId, 'الرسمة', 100);
    found(await query('SELECT id FROM drawings WHERE id = $1', [drawingId]));
    found(
      await query(
        'UPDATE wishes SET assigned_drawing_id = $1, thank_you_note = COALESCE($2, thank_you_note) WHERE id = $3 RETURNING id',
        [drawingId, optionalText(req.body.thankYouNote, 'رسالة الشكر', 1000), req.params.id]
      )
    );
    res.json({ ok: true });
  })
);

adminRouter.post(
  '/sources',
  handle(async (req, res) => {
    const body = req.body;
    await query(
      `INSERT INTO transfer_sources (id, bank_name, account_holder, account_number, iban, is_active, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        `src-${randomUUID()}`,
        text(body.bankName, 'اسم البنك', 100),
        text(body.accountHolder, 'صاحب الحساب', 150),
        text(body.accountNumber, 'رقم الحساب', 50),
        text(body.iban, 'الآيبان', 50).toUpperCase(),
        true,
        Date.now(),
      ]
    );
    res.status(201).json({ ok: true });
  })
);

adminRouter.patch(
  '/sources/:id',
  handle(async (req, res) => {
    found(await query('UPDATE transfer_sources SET is_active = NOT is_active WHERE id = $1 RETURNING id', [req.params.id]));
    res.json({ ok: true });
  })
);

adminRouter.delete(
  '/sources/:id',
  handle(async (req, res) => {
    found(await query('DELETE FROM transfer_sources WHERE id = $1 RETURNING id', [req.params.id]));
    res.json({ ok: true });
  })
);

adminRouter.patch(
  '/transfers/:id',
  handle(async (req, res) => {
    const status = oneOf(req.body.status, ['completed', 'scheduled', 'pending_review'] as const, 'الحالة');
    await transaction(async (run) => {
      const rows = await run('UPDATE transfers SET status = $1 WHERE id = $2 RETURNING wish_id', [status, req.params.id]);
      found(rows);
      await recalculateWish(run, rows[0].wish_id);
    });
    res.json({ ok: true });
  })
);
