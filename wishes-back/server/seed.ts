import { closeDatabase, migrate, transaction } from './db.ts';
import {
  INITIAL_DONORS,
  INITIAL_DRAWINGS,
  INITIAL_ORPHANS,
  INITIAL_TRANSFERS,
  INITIAL_TRANSFER_SOURCES,
  INITIAL_WISHES,
} from './seedData.ts';

async function seed() {
  await migrate();
  await transaction(async (run) => {
    const [{ count }] = await run('SELECT COUNT(*) AS count FROM wishes');
    if (Number(count) > 0) {
      console.log('Database already has data; nothing was changed.');
      return;
    }
    const insert = (table: string, row: Record<string, unknown>) =>
      run(
        `INSERT INTO ${table} (${Object.keys(row).join(', ')}) VALUES (${Object.keys(row).map((_, i) => `$${i + 1}`).join(', ')})`,
        Object.values(row)
      );
    const now = Date.now();

    for (const d of INITIAL_DRAWINGS) {
      await insert('drawings', {
        id: d.id, title: d.title, orphan_name: d.orphanName, age: d.age, image_url: d.imageUrl, default_note: d.defaultNote,
      });
    }
    for (const [index, w] of INITIAL_WISHES.entries()) {
      const completed = INITIAL_TRANSFERS.filter((t) => t.wishId === w.id && t.status === 'completed')
        .reduce((sum, t) => sum + t.amount, 0);
      await insert('wishes', {
        id: w.id, orphan_name: w.orphanName, age: w.age, city: w.city, category: w.category, title: w.title,
        details: w.details, estimated_cost: w.estimatedCost, paid_amount: w.paidAmount,
        paid_offset: w.paidAmount - completed, expected_date: w.expectedDate, is_urgent: w.isUrgent, status: w.status,
        fulfilled_by_donor_name: w.fulfilledByDonorName ?? null, assigned_drawing_id: w.assignedDrawingId ?? null,
        thank_you_note: w.thankYouNote ?? null, created_at: now - index,
      });
    }
    for (const [index, s] of INITIAL_TRANSFER_SOURCES.entries()) {
      await insert('transfer_sources', {
        id: s.id, bank_name: s.bankName, account_holder: s.accountHolder, account_number: s.accountNumber,
        iban: s.iban, is_active: s.isActive, notes: s.notes ?? null, created_at: now + index,
      });
    }
    for (const d of INITIAL_DONORS) {
      await insert('donors', {
        id: d.id, name: d.name, email: d.email, backup_phone: d.backupPhone ?? null, joined_at: d.joinedAt,
      });
    }
    for (const t of INITIAL_TRANSFERS) {
      await insert('transfers', {
        id: t.id, wish_id: t.wishId, donor_name: t.donorName, donor_email: t.donorEmail, method: t.method,
        amount: t.amount, source_name: t.sourceName, date: t.date, status: t.status, notes: t.notes ?? null,
        created_at: Date.parse(t.date),
      });
    }
    for (const o of INITIAL_ORPHANS) {
      await insert('orphans', {
        id: o.id, name: o.name, age: o.age, city: o.city, branch_name: o.branchName, registered_at: o.registeredAt,
      });
    }
    console.log('Demo data inserted.');
  });
}

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(closeDatabase);
