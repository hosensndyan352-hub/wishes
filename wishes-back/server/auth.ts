import { createHmac, scryptSync, timingSafeEqual } from 'node:crypto';
import type { Request, RequestHandler, Response } from 'express';
import { config } from './config.ts';
import { HttpError } from './http.ts';

type Role = 'donor' | 'admin';

const LIFETIME_MS: Record<Role, number> = {
  donor: 7 * 24 * 60 * 60 * 1000,
  admin: 8 * 60 * 60 * 1000,
};

const adminPasswordHash = scryptSync(config.adminPassword, config.sessionSecret, 64);

export const hmac = (value: string) => createHmac('sha256', config.sessionSecret).update(value).digest('base64url');

export function safeEqual(a: string | Buffer, b: string | Buffer): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export const isAdminPassword = (password: string) =>
  safeEqual(scryptSync(password, config.sessionSecret, 64), adminPasswordHash);

const signature = (role: Role, payload: string) =>
  hmac(`${role}.${payload}.${role === 'admin' ? adminPasswordHash.toString('base64') : ''}`);

const cookieOptions = { httpOnly: true, sameSite: 'strict' as const, secure: config.cookieSecure, path: '/' };

export function startSession(res: Response, role: Role, subject: string): void {
  const payload = Buffer.from(JSON.stringify({ sub: subject, exp: Date.now() + LIFETIME_MS[role] })).toString('base64url');
  res.cookie(`wishes_${role}`, `${payload}.${signature(role, payload)}`, { ...cookieOptions, maxAge: LIFETIME_MS[role] });
}

export function endSession(res: Response, role: Role): void {
  res.clearCookie(`wishes_${role}`, cookieOptions);
}

export function readSession(req: Request, role: Role): string | null {
  const prefix = `wishes_${role}=`;
  const cookie = req.headers.cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith(prefix));
  const [payload, sign] = cookie?.slice(prefix.length).split('.') ?? [];
  if (!payload || !sign || !safeEqual(sign, signature(role, payload))) return null;
  const { sub, exp } = JSON.parse(Buffer.from(payload, 'base64url').toString());
  return exp > Date.now() ? sub : null;
}

export const requireAdmin: RequestHandler = (req, _res, next) => {
  next(readSession(req, 'admin') ? undefined : new HttpError(401, 'يرجى تسجيل دخول الإدارة.'));
};
