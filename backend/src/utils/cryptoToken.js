import crypto from 'crypto';

/** URL-safe random token (store only SHA-256 hash in the database). */
export function generateRawToken() {
  return crypto.randomBytes(32).toString('hex');
}

export function hashToken(raw) {
  return crypto.createHash('sha256').update(raw).digest('hex');
}
