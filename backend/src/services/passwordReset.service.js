import { supabase } from '../config/supabase.js';

export async function invalidatePendingResetTokens(userId) {
  const { error } = await supabase
    .from('password_reset_tokens')
    .update({ status: 'expired' })
    .eq('user_id', userId)
    .eq('status', 'pending');
  if (error) throw error;
}

export async function createResetToken({ userId, tokenHash, expiresAt }) {
  const { data, error } = await supabase
    .from('password_reset_tokens')
    .insert({ user_id: userId, token_hash: tokenHash, expires_at: expiresAt })
    .select('id, user_id, expires_at')
    .single();
  if (error) throw error;
  return data;
}

export async function findPendingResetByTokenHash(tokenHash) {
  const { data, error } = await supabase
    .from('password_reset_tokens')
    .select('*')
    .eq('token_hash', tokenHash)
    .eq('status', 'pending')
    .gt('expires_at', new Date().toISOString())
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function markResetTokenUsed(id) {
  const { error } = await supabase
    .from('password_reset_tokens')
    .update({ status: 'used', used_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
}
