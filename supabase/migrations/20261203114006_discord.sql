create table public.discord (
  profile_id uuid primary key references public.profiles (id) on delete restrict,
  discord_user_id text not null unique check (discord_user_id ~ '^[0-9]{1,20}$'),
  discord_username text not null,
  linked_at timestamptz not null default statement_timestamp()
);

alter table public.discord enable row level security;

revoke all on table public.discord from public, anon, authenticated;
grant select on table public.discord to authenticated;
grant select, insert, update, delete on table public.discord to service_role;

create policy discord_select_own on public.discord
for select to authenticated
using ((select auth.uid()) = profile_id);
