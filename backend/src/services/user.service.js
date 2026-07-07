import { supabase } from '../config/supabase.js';

const PUBLIC_COLUMNS = 'id, name, email, role, created_at';

export async function findUserByEmail(email) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('email', email)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function findUserById(id) {
  const { data, error } = await supabase
    .from('users')
    .select(PUBLIC_COLUMNS)
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function findUserByIdWithHash(id) {
  const { data, error } = await supabase.from('users').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data;
}

export async function createUser({ name, email, passwordHash, role = 'user' }) {
  const { data, error } = await supabase
    .from('users')
    .insert({ name, email, password_hash: passwordHash, role })
    .select(PUBLIC_COLUMNS)
    .single();
  if (error) throw error;
  return data;
}

export async function updateUserName(id, name) {
  const { data, error } = await supabase
    .from('users')
    .update({ name })
    .eq('id', id)
    .select(PUBLIC_COLUMNS)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function updateUserPassword(id, passwordHash) {
  const { error } = await supabase.from('users').update({ password_hash: passwordHash }).eq('id', id);
  if (error) throw error;
}

export async function findUsersByRole(roles) {
  const { data, error } = await supabase.from('users').select(PUBLIC_COLUMNS).in('role', roles);
  if (error) throw error;
  return data;
}
