import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

/** @type {Map<string, { failures: number; lockedUntil: number }>} */
const store = new Map();

export function clientKey(req) {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  return String(ip);
}

/**
 * Abort request with 429 if this client is in a login lockout window.
 */
export function assertNotLoginLocked(req) {
  const key = clientKey(req);
  const entry = store.get(key);
  if (!entry?.lockedUntil) return;

  const now = Date.now();
  if (now >= entry.lockedUntil) {
    store.delete(key);
    return;
  }

  const retryAfterSeconds = Math.ceil((entry.lockedUntil - now) / 1000);
  const minutes = Math.max(1, Math.ceil(retryAfterSeconds / 60));

  throw new ApiError(
    429,
    `Too many failed login attempts. Try again in about ${minutes} minute(s).`,
    null,
    { retryAfterSeconds }
  );
}

/** Call after a failed credential check (wrong password / unknown user). */
export function recordLoginFailure(req) {
  const key = clientKey(req);
  let entry = store.get(key) || { failures: 0, lockedUntil: 0 };

  const now = Date.now();
  if (entry.lockedUntil && now < entry.lockedUntil) {
    return;
  }

  if (entry.lockedUntil && now >= entry.lockedUntil) {
    entry = { failures: 0, lockedUntil: 0 };
  }

  entry.failures += 1;

  if (entry.failures >= env.loginFailureLimit) {
    entry.lockedUntil = now + env.loginLockoutMs;
    entry.failures = 0;
  }

  store.set(key, entry);
}

/** Call after successful login */
export function clearLoginFailures(req) {
  store.delete(clientKey(req));
}
