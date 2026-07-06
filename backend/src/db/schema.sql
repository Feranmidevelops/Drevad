-- Run this in the Supabase SQL editor (or via `psql`) once per project.
-- We use our own users/auth tables + JWT rather than Supabase Auth,
-- so the backend talks to Postgres purely as a data store via the
-- service role key.

create extension if not exists "pgcrypto";

-- 'super_admin' can invite 'sales_admin' / 'finance_admin' accounts.
-- Core permission differences between sales_admin and finance_admin are
-- deliberately not modeled yet - both currently pass requireAdmin the same
-- way as super_admin. Category-specific restrictions come later.
create type user_role as enum ('user', 'super_admin', 'sales_admin', 'finance_admin');
create type order_status as enum ('pending', 'processing', 'shipped', 'delivered', 'cancelled');

create table users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  password_hash text not null,
  role user_role not null default 'user',
  created_at timestamptz not null default now()
);

create table products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price numeric(10, 2) not null check (price >= 0),
  quantity integer not null default 0 check (quantity >= 0),
  image_url text,
  category text,
  rating numeric(2, 1) default 0,
  reviews_count integer default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  quantity integer not null default 1 check (quantity > 0),
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  status order_status not null default 'pending',
  subtotal numeric(10, 2) not null,
  tax numeric(10, 2) not null default 0,
  shipping numeric(10, 2) not null default 0,
  total numeric(10, 2) not null,
  delivery_name text,
  delivery_phone text,
  delivery_address text,
  delivery_email text,
  payment_method text,
  created_at timestamptz not null default now()
);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  product_name text not null,
  price numeric(10, 2) not null,
  quantity integer not null check (quantity > 0)
);

create table admin_invites (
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

create index idx_cart_items_user_id on cart_items(user_id);
create index idx_orders_user_id on orders(user_id);
create index idx_order_items_order_id on order_items(order_id);
create index idx_admin_invites_email on admin_invites(email);

-- Row Level Security stays OFF for these tables from the client's perspective
-- because only the backend (using the service role key) talks to Postgres.
-- Do NOT expose the service role key or these tables via the Supabase
-- anon/public API.
alter table users enable row level security;
alter table products enable row level security;
alter table cart_items enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table admin_invites enable row level security;
-- No policies are created, so only the service role (which bypasses RLS)
-- can read/write. The Express backend is the sole gatekeeper.
