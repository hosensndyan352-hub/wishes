import type { NextFunction, Request, RequestHandler, Response } from 'express';

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export const handle =
  (handler: (req: Request, res: Response) => Promise<unknown>): RequestHandler =>
  (req, res, next: NextFunction) => {
    handler(req, res).catch(next);
  };

export function text(value: unknown, label: string, max = 200): string {
  const result = typeof value === 'string' ? value.trim() : '';
  if (!result) throw new HttpError(400, `الحقل «${label}» مطلوب.`);
  if (result.length > max) throw new HttpError(400, `الحقل «${label}» أطول من المسموح.`);
  return result;
}

export function optionalText(value: unknown, label: string, max = 500): string | null {
  return typeof value === 'string' && value.trim() ? text(value, label, max) : null;
}

export function email(value: unknown): string {
  const result = text(value, 'البريد الإلكتروني', 254).toLowerCase();
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(result)) {
    throw new HttpError(400, 'يرجى إدخال بريد إلكتروني صحيح.');
  }
  return result;
}

export function positiveNumber(value: unknown, label: string): number {
  const result = Math.round(Number(value) * 100) / 100;
  if (!Number.isFinite(result) || result <= 0 || result > 10_000_000) {
    throw new HttpError(400, `قيمة «${label}» غير صحيحة.`);
  }
  return result;
}

export function isoDate(value: unknown, label: string): string {
  const result = text(value, label, 10);
  const parsed = new Date(`${result}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== result) {
    throw new HttpError(400, `تاريخ «${label}» غير صحيح.`);
  }
  return result;
}

export function oneOf<T extends string>(value: unknown, allowed: readonly T[], label: string): T {
  if (!allowed.includes(value as T)) throw new HttpError(400, `قيمة «${label}» غير صحيحة.`);
  return value as T;
}

export const today = () => new Date().toISOString().slice(0, 10);

export function rateLimit(limit: number, windowMs: number): RequestHandler {
  const hits = new Map<string, { count: number; resetAt: number }>();
  setInterval(() => {
    const now = Date.now();
    hits.forEach((entry, key) => entry.resetAt <= now && hits.delete(key));
  }, windowMs).unref();

  return (req, res, next) => {
    const key = req.ip ?? 'unknown';
    const now = Date.now();
    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;
    if (entry.count > limit) {
      res.status(429).json({ error: 'محاولات كثيرة، يرجى الانتظار قليلاً ثم المحاولة مجدداً.' });
      return;
    }
    next();
  };
}
