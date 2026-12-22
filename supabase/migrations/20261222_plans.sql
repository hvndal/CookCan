-- Subscription plans: Cook (20 scans a month), Chef (100), Atelier (unlimited, behind the daily ceiling).
-- A plan is live while pro_until is in the future. Paid scans count per calendar month (UTC).
alter table public.usage drop column if exists pro_lifetime;
alter table public.usage add column if not exists tier text check (tier in ('cook', 'chef', 'atelier'));
alter table public.usage add column if not exists month date not null default date_trunc('month', current_date)::date;
alter table public.usage add column if not exists month_scans integer not null default 0;
create index if not exists purchases_user_id_idx on public.purchases (user_id);

-- What the app shows: the signed-in person's own plan and scans. Read-only.
create or replace function public.my_usage()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'pro', p.paid,
    'tier', case when p.paid then u.tier end,
    'scansUsed', case when not p.paid then coalesce(u.scans_used, 0)
                      when u.month = date_trunc('month', current_date)::date then u.month_scans else 0 end)
  from (select 1) x
  left join public.usage u on u.user_id = auth.uid()
  cross join lateral (select coalesce(u.pro_until > now(), false) as paid) p;
$$;

-- Called by the server before each AI request, with the person's own sign-in token.
-- kind = 'scan' spends a scan; kind = 'recipes' only counts toward the daily ceiling.
create or replace function public.consume(kind text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  u public.usage;
  paid boolean;
  quota integer;
  used integer;
  reason text;
  free_scans constant integer := 3;
  daily_ceiling constant integer := 80; -- about 40 cooks: one scan and one recipe request each
  this_month date := date_trunc('month', current_date)::date;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if kind not in ('scan', 'recipes') then raise exception 'unknown kind'; end if;
  insert into public.usage (user_id) values (uid) on conflict (user_id) do nothing;
  select * into u from public.usage where user_id = uid for update;
  paid := coalesce(u.pro_until > now(), false);
  if u.day <> current_date then u.day := current_date; u.calls_today := 0; end if;
  if u.month <> this_month then u.month := this_month; u.month_scans := 0; end if;
  quota := case when not paid then free_scans when u.tier = 'cook' then 20 when u.tier = 'chef' then 100 end; -- null = unlimited
  used := case when paid then u.month_scans else u.scans_used end;
  if u.calls_today >= daily_ceiling then reason := 'ceiling';
  elsif kind = 'scan' and quota is not null and used >= quota then reason := case when paid then 'quota' else 'free_used' end;
  end if;
  if reason is null then
    u.calls_today := u.calls_today + 1;
    if kind = 'scan' then
      used := used + 1;
      if paid then u.month_scans := used; else u.scans_used := used; end if;
    end if;
  end if;
  update public.usage set day = u.day, calls_today = u.calls_today, month = u.month, month_scans = u.month_scans, scans_used = u.scans_used where user_id = uid;
  return jsonb_strip_nulls(jsonb_build_object('allowed', reason is null, 'reason', reason, 'scansUsed', used, 'pro', paid))
    || jsonb_build_object('tier', case when paid then u.tier end);
end $$;

-- Gives a scan back when the AI failed after the scan was counted, so nobody pays for an error.
create or replace function public.refund_scan(p_user uuid)
returns void language sql security definer set search_path = public as $$
  update public.usage set
    scans_used = case when coalesce(pro_until > now(), false) then scans_used else greatest(scans_used - 1, 0) end,
    month_scans = case when coalesce(pro_until > now(), false) then greatest(month_scans - 1, 0) else month_scans end
  where user_id = p_user;
$$;

-- Records a subscription the server has just checked with Apple. One subscription belongs to one account:
-- a second account is refused while the first one still exists.
drop function if exists public.grant_pro(uuid, text, text, text, timestamptz, boolean);
create or replace function public.grant_plan(p_user uuid, p_bought_by uuid, p_original_transaction_id text, p_product_id text, p_environment text, p_expires_at timestamptz, p_tier text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare owner uuid;
begin
  if p_tier not in ('cook', 'chef', 'atelier') then raise exception 'unknown plan'; end if;
  select user_id into owner from public.purchases where original_transaction_id = p_original_transaction_id for update;
  owner := coalesce(owner, (select id from auth.users where id = p_bought_by));
  if owner is not null and owner <> p_user then return jsonb_build_object('granted', false, 'reason', 'claimed'); end if;
  insert into public.purchases (original_transaction_id, user_id, product_id, environment, expires_at)
    values (p_original_transaction_id, p_user, p_product_id, p_environment, p_expires_at)
    on conflict (original_transaction_id) do update set user_id = p_user, product_id = excluded.product_id, environment = excluded.environment, expires_at = excluded.expires_at, verified_at = now();
  insert into public.usage (user_id) values (p_user) on conflict (user_id) do nothing;
  update public.usage set tier = p_tier, pro_until = p_expires_at where user_id = p_user;
  return jsonb_build_object('granted', p_expires_at > now());
end $$;

revoke all on function public.my_usage() from public, anon;
revoke all on function public.consume(text) from public, anon;
revoke all on function public.refund_scan(uuid) from public, anon, authenticated;
revoke all on function public.grant_plan(uuid, uuid, text, text, text, timestamptz, text) from public, anon, authenticated;
grant execute on function public.my_usage() to authenticated;
grant execute on function public.consume(text) to authenticated;
grant execute on function public.refund_scan(uuid) to service_role;
grant execute on function public.grant_plan(uuid, uuid, text, text, text, timestamptz, text) to service_role;
