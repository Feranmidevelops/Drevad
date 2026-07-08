import crypto from 'crypto';

// Generic raw/hash pair for any server-issued opaque token (refresh tokens,
// password resets). The raw value is shown/sent to the client once and never
// stored - only its sha256 hash is persisted, so a leaked DB row can't be
// replayed as a valid token (same pattern as utils/inviteToken.js).
export function generateSecureToken() {
  const raw = crypto.randomBytes(32).toString('hex');
  const hash = crypto.createHash('sha256').update(raw).digest('hex');
  return { raw, hash };
}

export function hashSecureToken(raw) {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

// Unhashed, unstored - used for the CSRF double-submit cookie, which is
// verified by direct comparison rather than a database lookup.
export function randomToken() {
  return crypto.randomBytes(32).toString('hex');
}
