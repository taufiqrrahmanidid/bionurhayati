import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import type { CmsRepository } from './repository.ts';

const EPHEMERAL_SESSION_SECRET = randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000;

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  return configured && configured.length >= 16 ? configured : EPHEMERAL_SESSION_SECRET;
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const actual = scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (actual.length !== expected.length) return false;
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

function safeStringCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function createSessionToken(): string {
  const payload = {
    role: 'admin',
    exp: Date.now() + TOKEN_TTL_MS,
    jti: randomBytes(12).toString('hex'),
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const signature = createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(token: string | null | undefined): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return false;

  const expectedSig = createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');
  if (!safeStringCompare(signature, expectedSig)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf-8')
    ) as { role?: string; exp?: number };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export async function getAuthStatus(repo: CmsRepository, token: string | null | undefined) {
  const envPassword = process.env.CMS_ADMIN_PASSWORD?.trim();
  const storedHash = envPassword ? null : await repo.getAdminPasswordHash();
  const needsSetup = !envPassword && !storedHash;
  const authenticated = !needsSetup && verifySessionToken(token);
  return {
    needsSetup,
    authenticated,
  };
}

export async function verifyAdminLogin(repo: CmsRepository, password: string): Promise<boolean> {
  const envPassword = process.env.CMS_ADMIN_PASSWORD?.trim();
  if (envPassword) {
    return safeStringCompare(password, envPassword);
  }
  const storedHash = await repo.getAdminPasswordHash();
  if (!storedHash) return false;
  return verifyPasswordHash(password, storedHash);
}
