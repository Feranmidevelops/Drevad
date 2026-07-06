// One-off bootstrap script: creates the first super_admin account.
// There is deliberately no API endpoint for this - super_admin status must
// never be reachable through a network request. Run locally with:
//
//   node scripts/create-super-admin.js "Jane Doe" jane@example.com "a-strong-password"

import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { supabase } from '../src/config/supabase.js';

const [, , name, email, password] = process.argv;

if (!name || !email || !password) {
  console.error('Usage: node scripts/create-super-admin.js <name> <email> <password>');
  process.exit(1);
}

if (password.length < 8) {
  console.error('Password must be at least 8 characters.');
  process.exit(1);
}

const { data: existing, error: lookupError } = await supabase
  .from('users')
  .select('id')
  .eq('email', email.toLowerCase())
  .maybeSingle();

if (lookupError) {
  console.error('Lookup failed:', lookupError.message);
  process.exit(1);
}

if (existing) {
  console.error(`A user with email ${email} already exists.`);
  process.exit(1);
}

const passwordHash = await bcrypt.hash(password, 12);

const { data, error } = await supabase
  .from('users')
  .insert({ name, email: email.toLowerCase(), password_hash: passwordHash, role: 'super_admin' })
  .select('id, name, email, role')
  .single();

if (error) {
  console.error('Failed to create super admin:', error.message);
  process.exit(1);
}

console.log('Super admin created:', data);
