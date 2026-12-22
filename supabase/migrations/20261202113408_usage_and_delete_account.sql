-- One row per person: scans used, plus a daily counter that stops one account from running up the AI bill.
-- People can read their own row; only the functions here can change it.
create table if not exists public.usage (
  user_id uuid primary key references auth.users (id) on delete cascade,
  scans_used integer not null default 0,
  pro boolean not null default false,
  day date not null default current_date,
  calls_today integer not null default 0
);
alter table public.usage enable row level security;
drop policy if exists "read own usage" on public.usage;
create policy "read own usage" on public.usage for select using (auth.uid() = user_id);

-- Lets a signed-in person erase their account and everything tied to it (App Store rule 5.1.1(v)).
create or replace function public.delete_account()
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in' using errcode = '28000'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;
-- consume() was first defined here; its current body is in 20261222_plans.sql.
