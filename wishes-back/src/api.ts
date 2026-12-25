import { DonorUser, OrphanDrawing, OrphanRecord, TransferRecord, TransferSource, Wish } from './types';

export interface PublicData {
  wishes: Wish[];
  drawings: OrphanDrawing[];
  transferSources: TransferSource[];
  stats: {
    totalFinancialDonations: number;
    donatedItemsCount: number;
    orphansCount: number;
  };
}

export interface AdminData {
  transferSources: TransferSource[];
  transfers: TransferRecord[];
  orphans: OrphanRecord[];
  donors: DonorUser[];
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export const errorMessage = (error: unknown) =>
  error instanceof ApiError ? error.message : 'تعذر الوصول إلى الخادم، يرجى المحاولة مجدداً.';

export async function api<T = { ok: true }>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(response.status, data.error || 'حدث خطأ غير متوقع.');
  return data as T;
}
