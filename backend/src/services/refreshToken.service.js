import { supabase } from '../config/supabase.js';

export async function createRefreshToken({ userId, tokenHash, expiresAt }) {
  const { data, error } = await supabase
    .from('refresh_tokens')
    .insert({ user_id: userId, token_hash: tokenHash, expires_at: expiresAt })
    .select('id, user_id, expires_at')
    .single();
  if (error) throw error;
  return data;
}

export async function findValidRefreshToken(tokenHash) {
  const { data, error } = await supabase
    .from('refresh_tokens')
    .select('*')
    .eq('token_hash', tokenHash)
    .gt('expires_at', new Date().toISOString())
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function deleteRefreshTokenById(id) {
  const { error } = await supabase.from('refresh_tokens').delete().eq('id', id);
  if (error) throw error;
}

// Called on password reset - kills every existing session for the account.
export async function deleteAllRefreshTokensForUser(userId) {
  const { error } = await supabase.from('refresh_tokens').delete().eq('user_id', userId);
  if (error) throw error;
}
