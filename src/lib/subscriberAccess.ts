import crypto from 'crypto';
import type { Request, Response } from 'express';

export const SUBSCRIBER_COOKIE_NAME = 'cr_sub';
const MAX_AGE_SECONDS = 60 * 60 * 24 * 180; // 180 days

// Read signing secret from server environment, falling back to an ephemeral runtime key
const SIGNING_SECRET =
  process.env['SUBSCRIBER_TOKEN_SECRET'] && process.env['SUBSCRIBER_TOKEN_SECRET'].length >= 16
    ? process.env['SUBSCRIBER_TOKEN_SECRET']
    : crypto.randomBytes(32).toString('hex');

export function signSubscriberToken(subscriberId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ sid: subscriberId, iat: Math.floor(Date.now() / 1000) }),
    'utf8',
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SIGNING_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySubscriberToken(token: string | undefined | null): string | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const expected = crypto.createHmac('sha256', SIGNING_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sid?: unknown;
    };
    if (
      typeof parsed.sid === 'string' &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(parsed.sid)
    ) {
      return parsed.sid;
    }
    return null;
  } catch {
    return null;
  }
}

export function readCookie(req: Request, name: string): string | null {
  const raw = req.headers.cookie;
  if (!raw) return null;
  const pairs = raw.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    if (key === name) {
      return decodeURIComponent(pair.slice(idx + 1).trim());
    }
  }
  return null;
}

export function setSubscriberCookie(res: Response, subscriberId: string): void {
  const token = signSubscriberToken(subscriberId);
  res.setHeader(
    'Set-Cookie',
    `${SUBSCRIBER_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${MAX_AGE_SECONDS}; HttpOnly; Secure; SameSite=None; Partitioned`,
  );
}

export function clearSubscriberCookie(res: Response): void {
  res.setHeader(
    'Set-Cookie',
    `${SUBSCRIBER_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`,
  );
}

/**
 * Verifies same-origin intent for cookie-authenticated mutations inside iframe/proxy setups.
 */
export function hasValidMutationOrigin(req: Request): boolean {
  if (req.headers['x-requested-with']) return true;
  const origin = req.headers.origin;
  if (!origin) return true; // Non-browser / direct same-origin client without Origin header
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const expectedHost = String(req.headers['x-forwarded-host'] || req.headers.host || '')
      .split(',')[0]
      .trim()
      .toLowerCase();
    return Boolean(expectedHost && originHost === expectedHost);
  } catch {
    return false;
  }
}
