-- Saved dishes follow the person to a new phone. Everyone can touch only their own rows; deleting the account deletes them.
create table if not exists public.saved_recipes (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null check (length(id) <= 120),
  recipe jsonb not null check (length(recipe::text) <= 20000),
  saved_at timestamptz not null default now(),
  primary key (user_id, id)
);
alter table public.saved_recipes enable row level security;
create policy "own saved recipes" on public.saved_recipes for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke all on public.saved_recipes from anon;
grant select, insert, update, delete on public.saved_recipes to authenticated;
