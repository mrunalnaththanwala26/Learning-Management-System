import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

/** ip -> { failures: number, blockedUntil: number | null } */
const store = new Map();

export function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  const ip = req.ip || req.socket?.remoteAddress;
  return ip && ip !== '::1' ? ip : '127.0.0.1';
}

/**
 * Throws 429 if this IP is in lockout after too many failed logins.
 */
export function assertLoginAllowed(ip) {
  const s = store.get(ip);
  if (!s) return;

  const now = Date.now();

  if (s.blockedUntil && now < s.blockedUntil) {
    const retryAfterSec = Math.ceil((s.blockedUntil - now) / 1000);
    const err = new ApiError(
      429,
      `Too many failed login attempts. Try again in ${retryAfterSec} seconds.`
    );
    err.retryAfterSec = retryAfterSec;
    throw err;
  }

  if (s.blockedUntil && now >= s.blockedUntil) {
    store.delete(ip);
  }
}

/** Call after each failed credential check (wrong user/password, etc.). */
export function recordLoginFailure(ip) {
  const now = Date.now();
  let s = store.get(ip);

  if (s?.blockedUntil && now >= s.blockedUntil) {
    store.delete(ip);
    s = undefined;
  }

  if (!s) {
    s = { failures: 0, blockedUntil: null };
  }

  s.failures += 1;

  if (s.failures >= env.loginFailureThreshold) {
    s.blockedUntil = now + env.loginLockoutMs;
  }

  store.set(ip, s);
}

/** Call after successful login. */
export function clearLoginFailures(ip) {
  store.delete(ip);
}
