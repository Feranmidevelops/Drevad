-- STEP 2 of 2. Only run this AFTER 002a has been run and completed
-- successfully in its own query tab.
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
