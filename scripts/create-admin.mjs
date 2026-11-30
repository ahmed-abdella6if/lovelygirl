#!/usr/bin/env node
// Create (or promote) an admin account. There is no public sign-up — this is how the first owner is made.
//   npm run create-admin -- you@example.com "a-long-password" owner "Your Name"
// Reads SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY from .env.local / .env (or the environment).
import fs from 'node:fs';
import { createClient } from '@supabase/supabase-js';

for (const f of ['.env.local', '.env']) {
  if (!fs.existsSync(f)) continue;
  for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

const [email, password, role = 'owner', fullName = ''] = process.argv.slice(2);
const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!email || !password) { console.error('Usage: npm run create-admin -- <email> <password> [owner|admin|editor|support] [full name]'); process.exit(1); }
if (password.length < 10) { console.error('Password must be at least 10 characters.'); process.exit(1); }
if (!['owner', 'admin', 'editor', 'support'].includes(role)) { console.error('Invalid role.'); process.exit(1); }
if (!url || !key) { console.error('Missing SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY.'); process.exit(1); }

const db = createClient(url, key, { auth: { persistSession: false } });

let userId;
const { data: created, error } = await db.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: fullName } });
if (error) {
  // already exists → find it and reset the password
  const { data: list } = await db.auth.admin.listUsers({ page: 1, perPage: 1000 });
  const u = list?.users.find((x) => x.email?.toLowerCase() === email.toLowerCase());
  if (!u) { console.error(error.message); process.exit(1); }
  userId = u.id;
  await db.auth.admin.updateUserById(userId, { password });
  console.log('User existed — password updated.');
} else {
  userId = created.user.id;
}

const { error: e2 } = await db.from('admin_profiles').upsert({ user_id: userId, email: email.toLowerCase(), full_name: fullName, role, is_active: true });
if (e2) { console.error(e2.message); process.exit(1); }
console.log(`✔ ${email} is now an active "${role}". Sign in at /admin`);
