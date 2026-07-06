-- Run this in the Supabase SQL editor against your existing project.
-- IMPORTANT: run the two blocks below as SEPARATE queries (click "Run" for
-- the first block, then open a new query for the second block). Postgres
-- will not let a newly added enum value be used in the same transaction
-- that added it.

-- ── Query 1 ──────────────────────────────────────────────────────────────
alter type user_role add value if not exists 'super_admin';
alter type user_role add value if not exists 'sales_admin';
alter type user_role add value if not exists 'finance_admin';

-- ── Query 2 (run after Query 1 has completed) ───────────────────────────
create table if not exists admin_invites (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  role user_role not null check (role in ('sales_admin', 'finance_admin')),
  invited_by uuid not null references users(id) on delete cascade,
  token_hash text not null unique,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'expired', 'revoked')),
  expires_at timestamptz not null,
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_admin_invites_email on admin_invites(email);

alter table admin_invites enable row level security;
-- No policies -> only the service role (backend) can read/write, same as other tables.
