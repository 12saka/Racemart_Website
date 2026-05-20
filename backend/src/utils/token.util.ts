import { createHmac, timingSafeEqual } from 'crypto';
import { RequestUser } from '../common/interfaces/request-user.interface';

export interface TokenPayload extends RequestUser {
  exp: number;
}

function base64Url(value: string) {
  return Buffer.from(value).toString('base64url');
}

function sign(value: string, secret: string) {
  return createHmac('sha256', secret).update(value).digest('base64url');
}

export function createAccessToken(user: RequestUser, secret: string, ttlDays = 7) {
  const payload: TokenPayload = {
    ...user,
    exp: Date.now() + ttlDays * 24 * 60 * 60 * 1000,
  };
  const body = base64Url(JSON.stringify(payload));
  const signature = sign(body, secret);
  return `${body}.${signature}`;
}

export function verifyAccessToken(token: string, secret: string): TokenPayload | null {
  const [body, signature] = token.split('.');
  if (!body || !signature) return null;

  const expected = sign(body, secret);
  if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;

  const payload = JSON.parse(Buffer.from(body, 'base64url').toString()) as TokenPayload;
  if (payload.exp < Date.now()) return null;
  return payload;
}
