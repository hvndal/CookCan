-- Hard paywall: nothing runs without a live plan, neither scans nor typed recipes. There are no free scans.
-- Plans are unchanged: Cook 20 scans a month, Chef 100, Atelier unlimited, all behind the daily ceiling.
create or replace function public.consume(kind text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  u public.usage;
  paid boolean;
  quota integer;
  reason text;
  daily_ceiling constant integer := 80; -- about 40 cooks: one scan and one recipe request each
  this_month date := date_trunc('month', current_date)::date;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if kind is null or kind not in ('scan', 'recipes') then raise exception 'unknown kind'; end if;
  insert into public.usage (user_id) values (uid) on conflict (user_id) do nothing;
  select * into u from public.usage where user_id = uid for update;
  paid := coalesce(u.pro_until > now(), false);
  if u.day <> current_date then u.day := current_date; u.calls_today := 0; end if;
  if u.month <> this_month then u.month := this_month; u.month_scans := 0; end if;
  quota := case u.tier when 'cook' then 20 when 'chef' then 100 end; -- null = unlimited
  if not paid then reason := 'no_plan';
  elsif u.calls_today >= daily_ceiling then reason := 'ceiling';
  elsif kind = 'scan' and quota is not null and u.month_scans >= quota then reason := 'quota';
  else
    u.calls_today := u.calls_today + 1;
    if kind = 'scan' then u.month_scans := u.month_scans + 1; end if;
  end if;
  update public.usage set day = u.day, calls_today = u.calls_today, month = u.month, month_scans = u.month_scans where user_id = uid;
  return jsonb_strip_nulls(jsonb_build_object('allowed', reason is null, 'reason', reason, 'scansUsed', case when paid then u.month_scans else 0 end, 'pro', paid))
    || jsonb_build_object('tier', case when paid then u.tier end);
end $$;
