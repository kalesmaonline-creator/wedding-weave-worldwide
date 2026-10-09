create table if not exists public.wedding_guests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  token text not null unique,
  name text not null,
  party_size int not null default 1 check (party_size between 1 and 10),
  attending boolean,
  meal text,
  diet text,
  created_at timestamptz not null default now(),
  responded_at timestamptz
);
create index if not exists wedding_guests_user_idx on public.wedding_guests(user_id);

create table if not exists public.wedding_registry (
  user_id uuid primary key,
  iban text,
  iris text,
  note text,
  updated_at timestamptz not null default now()
);

grant select, insert, update, delete on public.wedding_guests to authenticated;
grant all on public.wedding_guests to service_role;
grant select, insert, update on public.wedding_registry to authenticated;
grant all on public.wedding_registry to service_role;

alter table public.wedding_guests enable row level security;
alter table public.wedding_registry enable row level security;

drop policy if exists "Couples manage own guests" on public.wedding_guests;
create policy "Couples manage own guests" on public.wedding_guests
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "Couples manage own registry" on public.wedding_registry;
create policy "Couples manage own registry" on public.wedding_registry
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());