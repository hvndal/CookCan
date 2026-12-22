-- Verified App Store purchases. Nobody but the server's secret key can read or write this table.
alter table public.usage drop column if exists pro;
alter table public.usage add column if not exists pro_lifetime boolean not null default false;
alter table public.usage add column if not exists pro_until timestamptz;
create table if not exists public.purchases (
  original_transaction_id text primary key,
  user_id uuid references auth.users (id) on delete set null,
  product_id text not null,
  environment text not null,
  expires_at timestamptz,
  verified_at timestamptz not null default now()
);
alter table public.purchases enable row level security;
revoke all on public.purchases from anon, authenticated;
-- my_usage(), consume() and grant_pro() were first defined here; the current versions are in 20261222_plans.sql.
