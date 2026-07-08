// One-off: creates or updates a user directly in Supabase with a known
// password and role, bypassing the invite-email flow entirely. Useful for
// spinning up a test admin account on staging without depending on Gmail
// SMTP working.
//
//   node scripts/create-admin.js <email> <name> <password> <role>
//   role: user | sales_admin | finance_admin | super_admin (default: super_admin)

import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { supabase } from '../src/config/supabase.js';

const [, , email, name = 'Staging Admin', password = 'ChangeMe123!', role = 'super_admin'] = process.argv;

if (!email) {
  console.error('Usage: node scripts/create-admin.js <email> [name] [password] [role]');
  process.exit(1);
}

const passwordHash = await bcrypt.hash(password, 12);

const { data: existing, error: lookupError } = await supabase.from('users').select('id').eq('email', email).maybeSingle();
if (lookupError) {
  console.error('Lookup failed:', lookupError.message);
  process.exit(1);
}

if (existing) {
  const { error } = await supabase.from('users').update({ password_hash: passwordHash, role, name }).eq('id', existing.id);
  if (error) {
    console.error('Failed to update user:', error.message);
    process.exit(1);
  }
  console.log(`Updated existing user ${email} -> role=${role}`);
} else {
  const { error } = await supabase.from('users').insert({ name, email, password_hash: passwordHash, role });
  if (error) {
    console.error('Failed to create user:', error.message);
    process.exit(1);
  }
  console.log(`Created user ${email} -> role=${role}`);
}

console.log(`Email: ${email}`);
console.log(`Password: ${password}`);
