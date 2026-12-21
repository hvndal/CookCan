-- Subscription tiers: Cook (20 scans a month), Chef (100), Atelier (unlimited, behind the daily ceiling).
-- A paid person with no tier set (an older row) is treated as unlimited. Paid scans count per calendar month.
alter table public.usage add column if not exists tier text check (tier in ('cook', 'chef', 'atelier'));
alter table public.usage add column if not exists month date not null default date_trunc('month', current_date)::date;
alter table public.usage add column if not exists month_scans integer not null default 0;

create or replace function public.consume(kind text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  u public.usage;
  free_scans constant integer := 3;
  daily_ceiling constant integer := 80; -- about 40 cooks: one scan and one recipe request each
  this_month date := date_trunc('month', current_date)::date;
  quota integer;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  insert into public.usage (user_id) values (uid) on conflict (user_id) do nothing;
  select * into u from public.usage where user_id = uid for update;
  if u.day <> current_date then u.day := current_date; u.calls_today := 0; end if;
  if u.month <> this_month then u.month := this_month; u.month_scans := 0; end if;
  quota := case u.tier when 'cook' then 20 when 'chef' then 100 else null end;
  if u.calls_today >= daily_ceiling then
    return jsonb_build_object('allowed', false, 'reason', 'ceiling', 'scansUsed', case when u.pro then u.month_scans else u.scans_used end, 'pro', u.pro, 'tier', u.tier);
  end if;
  if kind = 'scan' and not u.pro and u.scans_used >= free_scans then
    return jsonb_build_object('allowed', false, 'reason', 'free_used', 'scansUsed', u.scans_used, 'pro', false, 'tier', null);
  end if;
  if kind = 'scan' and u.pro and quota is not null and u.month_scans >= quota then
    return jsonb_build_object('allowed', false, 'reason', 'quota', 'scansUsed', u.month_scans, 'pro', true, 'tier', u.tier);
  end if;
  update public.usage set day = u.day, calls_today = u.calls_today + 1, month = u.month,
    scans_used = u.scans_used + case when kind = 'scan' and not u.pro then 1 else 0 end,
    month_scans = u.month_scans + case when kind = 'scan' and u.pro then 1 else 0 end
    where user_id = uid returning * into u;
  return jsonb_build_object('allowed', true, 'scansUsed', case when u.pro then u.month_scans else u.scans_used end, 'pro', u.pro, 'tier', u.tier);
end $$;
