import { query, type Query, type Row } from './db.ts';
import type { DonorUser, OrphanDrawing, OrphanRecord, TransferRecord, TransferSource, Wish } from '../src/types.ts';

const toWish = (r: Row): Wish => ({
  id: r.id,
  orphanName: r.orphan_name,
  age: r.age,
  city: r.city,
  category: r.category,
  title: r.title,
  details: r.details,
  estimatedCost: Number(r.estimated_cost),
  paidAmount: Number(r.paid_amount),
  expectedDate: r.expected_date,
  isUrgent: Boolean(r.is_urgent),
  status: r.status,
  fulfilledByDonorName: r.fulfilled_by_donor_name ?? undefined,
  assignedDrawingId: r.assigned_drawing_id ?? undefined,
  thankYouNote: r.thank_you_note ?? undefined,
});

const toDrawing = (r: Row): OrphanDrawing => ({
  id: r.id,
  title: r.title,
  orphanName: r.orphan_name,
  age: r.age,
  imageUrl: r.image_url,
  defaultNote: r.default_note,
});

const toSource = (r: Row): TransferSource => ({
  id: r.id,
  bankName: r.bank_name,
  accountHolder: r.account_holder,
  accountNumber: r.account_number,
  iban: r.iban,
  isActive: Boolean(r.is_active),
  notes: r.notes ?? undefined,
});

const toTransfer = (r: Row): TransferRecord => ({
  id: r.id,
  wishId: r.wish_id,
  wishTitle: r.wish_title,
  orphanName: r.orphan_name,
  donorName: r.donor_name,
  donorEmail: r.donor_email,
  method: r.method,
  amount: Number(r.amount),
  sourceName: r.source_name,
  date: r.date,
  status: r.status,
  notes: r.notes ?? undefined,
});

const toOrphan = (r: Row): OrphanRecord => ({
  id: r.id,
  name: r.name,
  age: r.age,
  city: r.city,
  branchName: r.branch_name,
  registeredAt: r.registered_at,
});

const DONOR_SELECT = `
  SELECT d.*,
    COALESCE((SELECT SUM(t.amount) FROM transfers t WHERE t.donor_email = d.email AND t.status = 'completed'), 0) AS total_contributed,
    (SELECT COUNT(DISTINCT w.id) FROM wishes w JOIN transfers t ON t.wish_id = w.id
      WHERE t.donor_email = d.email AND t.status = 'completed' AND w.status = 'fulfilled') AS fulfilled_count
  FROM donors d`;

const toDonor = (r: Row): DonorUser => ({
  id: r.id,
  name: r.name,
  email: r.email,
  backupPhone: r.backup_phone ?? undefined,
  verified: true,
  joinedAt: r.joined_at,
  totalContributed: Number(r.total_contributed),
  fulfilledCount: Number(r.fulfilled_count),
});

export async function findDonor(email: string): Promise<DonorUser | null> {
  const [row] = await query(`${DONOR_SELECT} WHERE d.email = $1`, [email]);
  return row ? toDonor(row) : null;
}

export async function publicData() {
  const [wishes, drawings, sources, [stats]] = await Promise.all([
    query('SELECT * FROM wishes ORDER BY created_at DESC, id'),
    query('SELECT * FROM drawings ORDER BY id'),
    query('SELECT * FROM transfer_sources WHERE is_active ORDER BY created_at, id'),
    query(`SELECT
      (SELECT COALESCE(SUM(amount), 0) FROM transfers WHERE method = 'financial' AND status = 'completed') AS donations,
      (SELECT COUNT(*) FROM transfers WHERE method = 'in-kind' AND status = 'completed') AS items,
      (SELECT COUNT(*) FROM orphans) AS orphans`),
  ]);
  return {
    wishes: wishes.map(toWish),
    drawings: drawings.map(toDrawing),
    transferSources: sources.map(toSource),
    stats: {
      totalFinancialDonations: Number(stats.donations),
      donatedItemsCount: Number(stats.items),
      orphansCount: Number(stats.orphans),
    },
  };
}

export async function adminData() {
  const [sources, transfers, orphans, donors] = await Promise.all([
    query('SELECT * FROM transfer_sources ORDER BY created_at, id'),
    query(`SELECT t.*, w.title AS wish_title, w.orphan_name FROM transfers t
      JOIN wishes w ON w.id = t.wish_id ORDER BY t.created_at DESC, t.id DESC`),
    query('SELECT * FROM orphans ORDER BY registered_at DESC, id'),
    query(`${DONOR_SELECT} ORDER BY d.joined_at DESC, d.id`),
  ]);
  return {
    transferSources: sources.map(toSource),
    transfers: transfers.map(toTransfer),
    orphans: orphans.map(toOrphan),
    donors: donors.map(toDonor),
  };
}

export async function recalculateWish(run: Query, wishId: string): Promise<void> {
  const [wish] = await run('SELECT * FROM wishes WHERE id = $1 FOR UPDATE', [wishId]);
  const completed = await run(
    `SELECT donor_name, amount FROM transfers WHERE wish_id = $1 AND status = 'completed' ORDER BY created_at DESC`,
    [wishId]
  );
  const total = completed.reduce((sum, t) => sum + Number(t.amount), Number(wish.paid_offset));
  const paid = Math.max(0, Math.min(Number(wish.estimated_cost), Math.round(total * 100) / 100));
  const status = paid >= Number(wish.estimated_cost) ? 'fulfilled' : paid > 0 ? 'partial' : 'open';
  const donorName = status === 'fulfilled' ? wish.fulfilled_by_donor_name ?? completed[0]?.donor_name ?? null : null;
  await run('UPDATE wishes SET paid_amount = $1, status = $2, fulfilled_by_donor_name = $3 WHERE id = $4', [
    paid,
    status,
    donorName,
    wishId,
  ]);
}
