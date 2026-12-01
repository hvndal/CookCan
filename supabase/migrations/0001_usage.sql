-- One row per person: how many free scans they have used, whether they have paid, and a daily counter
-- that stops one account from running up the AI bill. People can read their own row; only the functions
-- below (and the server's purchase check, later) can change it.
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

-- Called by the server before each AI request, with the person's own sign-in token.
-- kind = 'scan' spends a free scan (3 for people who have not paid); kind = 'recipes' only counts toward the daily ceiling.
create or replace function public.consume(kind text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  u public.usage;
  free_scans constant integer := 3;
  daily_ceiling constant integer := 80; -- about 40 cooks: one scan and one recipe request each
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  insert into public.usage (user_id) values (uid) on conflict (user_id) do nothing;
  select * into u from public.usage where user_id = uid for update;
  if u.day <> current_date then u.day := current_date; u.calls_today := 0; end if;
  if u.calls_today >= daily_ceiling then
    return jsonb_build_object('allowed', false, 'reason', 'ceiling', 'scansUsed', u.scans_used, 'pro', u.pro);
  end if;
  if kind = 'scan' and not u.pro and u.scans_used >= free_scans then
    return jsonb_build_object('allowed', false, 'reason', 'free_used', 'scansUsed', u.scans_used, 'pro', u.pro);
  end if;
  update public.usage set day = u.day, calls_today = u.calls_today + 1,
    scans_used = u.scans_used + case when kind = 'scan' and not u.pro then 1 else 0 end
    where user_id = uid returning * into u;
  return jsonb_build_object('allowed', true, 'scansUsed', u.scans_used, 'pro', u.pro);
end $$;

-- Lets a signed-in person erase their account and everything tied to it (App Store rule 5.1.1(v)).
create or replace function public.delete_account()
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in' using errcode = '28000'; end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke all on function public.consume(text) from public, anon;
revoke all on function public.delete_account() from public, anon;
grant execute on function public.consume(text) to authenticated;
grant execute on function public.delete_account() to authenticated;
