-- Run this as its own query in the Supabase SQL editor.
create type discount_type as enum ('percent', 'fixed');

create table coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  description text,
  discount_type discount_type not null,
  discount_value numeric(10, 2) not null check (discount_value > 0),
  min_order_amount numeric(10, 2) not null default 0,
  max_uses integer check (max_uses is null or max_uses > 0),
  times_used integer not null default 0,
  active boolean not null default true,
  expires_at timestamptz,
  created_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index idx_coupons_code on coupons(code);

alter table coupons enable row level security;
-- No policies - only the service role (backend) can read/write, same as every other table.

-- Orders need to record what discount (if any) was actually applied, snapshotted
-- at checkout time so it survives the coupon being edited/deleted/deactivated later.
alter table orders add column discount numeric(10, 2) not null default 0;
alter table orders add column coupon_code text;
