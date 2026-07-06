import crypto from 'crypto';

// The raw token is shown/sent to the invitee once and never stored.
// Only its sha256 hash is persisted, so a leaked DB row can't be replayed
// as a valid invite (same pattern as password-reset tokens).
export function generateInviteToken() {
  const raw = crypto.randomBytes(32).toString('hex');
  const hash = crypto.createHash('sha256').update(raw).digest('hex');
  return { raw, hash };
}

export function hashInviteToken(raw) {
  return crypto.createHash('sha256').update(raw).digest('hex');
}
