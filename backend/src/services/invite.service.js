import { supabase } from '../config/supabase.js';

export async function createInviteRecord({ email, role, invitedBy, tokenHash, expiresAt }) {
  const { data, error } = await supabase
    .from('admin_invites')
    .insert({ email, role, invited_by: invitedBy, token_hash: tokenHash, expires_at: expiresAt })
    .select('id, email, role, status, expires_at, created_at')
    .single();
  if (error) throw error;
  return data;
}

export async function findPendingInviteByTokenHash(tokenHash) {
  const { data, error } = await supabase
    .from('admin_invites')
    .select('*')
    .eq('token_hash', tokenHash)
    .eq('status', 'pending')
    .gt('expires_at', new Date().toISOString())
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function markInviteAccepted(id) {
  const { error } = await supabase
    .from('admin_invites')
    .update({ status: 'accepted', accepted_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
}

export async function listInvites() {
  const { data, error } = await supabase
    .from('admin_invites')
    .select('id, email, role, status, invited_by, expires_at, accepted_at, created_at')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}
