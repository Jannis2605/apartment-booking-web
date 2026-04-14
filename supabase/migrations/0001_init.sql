-- ============================================================================
-- Apartment Booking — Initial schema
-- ----------------------------------------------------------------------------
-- Run this once in the Supabase SQL editor (or via `supabase db push` if you
-- adopt the CLI later).  Everything below is idempotent — you can rerun the
-- file and existing objects will simply stay in place.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------------
create extension if not exists "pgcrypto";   -- gen_random_uuid()
create extension if not exists "btree_gist"; -- exclusion constraints on dates

-- ---------------------------------------------------------------------------
-- users
-- Mirrors the authenticated identity.  `external_id` holds the Supabase
-- auth.uid() today and will be repointed to the Entra OID later.
-- ---------------------------------------------------------------------------
create table if not exists public.users (
  id           uuid primary key default gen_random_uuid(),
  external_id  text unique not null,
  email        text unique not null,
  display_name text not null,
  role         text not null
               check (role in ('employee','coordinator','admin'))
               default 'employee',
  locale       text not null default 'de' check (locale in ('de','en')),
  created_at   timestamptz not null default now(),
  deleted_at   timestamptz
);

create index if not exists users_external_id_idx on public.users (external_id);

-- ---------------------------------------------------------------------------
-- apartments
-- ---------------------------------------------------------------------------
create table if not exists public.apartments (
  id                  uuid primary key default gen_random_uuid(),
  name                text not null,
  address_internal    text,
  description_de      text,
  description_en      text,
  amenities           jsonb not null default '{}'::jsonb,
  photo_urls          text[] not null default '{}',
  house_rules_pdf_url text,
  max_occupancy       int not null default 2 check (max_occupancy between 1 and 10),
  active              boolean not null default true,
  created_at          timestamptz not null default now(),
  created_by          uuid references public.users(id) on delete set null
);

-- ---------------------------------------------------------------------------
-- bookings
-- The EXCLUDE constraint prevents overlapping approved/pending bookings for
-- the same apartment — stronger than any application-level check.
-- ---------------------------------------------------------------------------
create table if not exists public.bookings (
  id           uuid primary key default gen_random_uuid(),
  apartment_id uuid not null references public.apartments(id) on delete restrict,
  user_id      uuid not null references public.users(id) on delete restrict,
  check_in     date not null,
  check_out    date not null,
  status       text not null
               check (status in ('pending','approved','rejected','cancelled','completed'))
               default 'approved',
  notes        text check (length(notes) <= 500),
  created_by   uuid references public.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  check (check_out > check_in),
  exclude using gist (
    apartment_id with =,
    daterange(check_in, check_out, '[)') with &&
  ) where (status in ('pending','approved'))
);

create index if not exists bookings_user_idx      on public.bookings (user_id);
create index if not exists bookings_apartment_idx on public.bookings (apartment_id);
create index if not exists bookings_range_idx     on public.bookings using gist (daterange(check_in, check_out, '[)'));

-- ---------------------------------------------------------------------------
-- booking_events — audit log
-- ---------------------------------------------------------------------------
create table if not exists public.booking_events (
  id         uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  actor_id   uuid references public.users(id) on delete set null,
  event_type text not null,
  payload    jsonb,
  created_at timestamptz not null default now()
);

create index if not exists booking_events_booking_idx on public.booking_events (booking_id);

-- ---------------------------------------------------------------------------
-- mail_queue — outbox pattern for reliable mail delivery
-- ---------------------------------------------------------------------------
create table if not exists public.mail_queue (
  id          uuid primary key default gen_random_uuid(),
  to_address  text not null,
  template    text not null,
  payload     jsonb not null,
  status      text not null
              check (status in ('pending','sent','failed','mock_sent'))
              default 'pending',
  attempts    int not null default 0,
  last_error  text,
  send_after  timestamptz not null default now(),
  sent_at     timestamptz,
  created_at  timestamptz not null default now()
);

create index if not exists mail_queue_status_idx on public.mail_queue (status, send_after);

-- ---------------------------------------------------------------------------
-- cleaning_contacts
-- ---------------------------------------------------------------------------
create table if not exists public.cleaning_contacts (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  email         text,
  phone         text,
  apartment_ids uuid[] not null default '{}',
  active        boolean not null default true,
  created_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- updated_at trigger for bookings
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists bookings_set_updated_at on public.bookings;
create trigger bookings_set_updated_at
  before update on public.bookings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Helper: current_user_row()
-- Returns the public.users row for the authenticated identity, or NULL.
-- Used by RLS policies below.  SECURITY DEFINER so policies can read it
-- without recursing back into RLS.
-- ---------------------------------------------------------------------------
create or replace function public.current_user_row()
returns public.users
language sql
stable
security definer
set search_path = public
as $$
  select *
    from public.users
   where external_id = (select auth.uid())::text
     and deleted_at is null
   limit 1;
$$;

-- ---------------------------------------------------------------------------
-- Row-Level-Security
-- ---------------------------------------------------------------------------
alter table public.users              enable row level security;
alter table public.apartments         enable row level security;
alter table public.bookings           enable row level security;
alter table public.booking_events     enable row level security;
alter table public.mail_queue         enable row level security;
alter table public.cleaning_contacts  enable row level security;

-- users ---------------------------------------------------------------------
drop policy if exists users_self_read       on public.users;
drop policy if exists users_admin_read      on public.users;
drop policy if exists users_admin_write     on public.users;

create policy users_self_read on public.users
  for select using (external_id = (select auth.uid())::text);

create policy users_admin_read on public.users
  for select using (
    exists (
      select 1 from public.users u
       where u.external_id = (select auth.uid())::text
         and u.role in ('coordinator','admin')
    )
  );

create policy users_admin_write on public.users
  for all using (
    exists (
      select 1 from public.users u
       where u.external_id = (select auth.uid())::text
         and u.role = 'admin'
    )
  ) with check (
    exists (
      select 1 from public.users u
       where u.external_id = (select auth.uid())::text
         and u.role = 'admin'
    )
  );

-- apartments ----------------------------------------------------------------
drop policy if exists apartments_read_all   on public.apartments;
drop policy if exists apartments_admin_write on public.apartments;

create policy apartments_read_all on public.apartments
  for select using (
    -- Only authenticated users see apartments.  Inactive ones are only visible
    -- to coordinators/admins (they still need to manage them).
    (auth.role() = 'authenticated')
    and (
      active = true
      or exists (
        select 1 from public.users u
         where u.external_id = (select auth.uid())::text
           and u.role in ('coordinator','admin')
      )
    )
  );

create policy apartments_admin_write on public.apartments
  for all using (
    exists (
      select 1 from public.users u
       where u.external_id = (select auth.uid())::text
         and u.role in ('coordinator','admin')
    )
  ) with check (
    exists (
      select 1 from public.users u
       where u.external_id = (select auth.uid())::text
         and u.role in ('coordinator','admin')
    )
  );

-- bookings ------------------------------------------------------------------
drop policy if exists bookings_own_read     on public.bookings;
drop policy if exists bookings_admin_read   on public.bookings;
drop policy if exists bookings_own_insert   on public.bookings;
drop policy if exists bookings_own_update   on public.bookings;
drop policy if exists bookings_admin_write  on public.bookings;

-- Employees see their own
create policy bookings_own_read on public.bookings
  for select using (
    user_id = (select id from public.current_user_row())
  );

-- Coordinators/Admins see all
create policy bookings_admin_read on public.bookings
  for select using (
    exists (
      select 1 from public.users u
       where u.external_id = (select auth.uid())::text
         and u.role in ('coordinator','admin')
    )
  );

-- Employees create bookings only for themselves
create policy bookings_own_insert on public.bookings
  for insert with check (
    user_id = (select id from public.current_user_row())
    and created_by = (select id from public.current_user_row())
  );

-- Employees update only their own bookings and only while still upcoming
create policy bookings_own_update on public.bookings
  for update using (
    user_id = (select id from public.current_user_row())
    and check_in > current_date
    and status in ('pending','approved')
  ) with check (
    user_id = (select id from public.current_user_row())
  );

-- Coordinators/admins can do everything
create policy bookings_admin_write on public.bookings
  for all using (
    exists (
      select 1 from public.users u
       where u.external_id = (select auth.uid())::text
         and u.role in ('coordinator','admin')
    )
  ) with check (
    exists (
      select 1 from public.users u
       where u.external_id = (select auth.uid())::text
         and u.role in ('coordinator','admin')
    )
  );

-- booking_events — read-only from the client; writes happen via triggers /
-- server-side code using the service role key.
drop policy if exists booking_events_read   on public.booking_events;
create policy booking_events_read on public.booking_events
  for select using (
    exists (
      select 1 from public.users u
       where u.external_id = (select auth.uid())::text
         and u.role in ('coordinator','admin')
    )
  );

-- mail_queue — only coordinators/admins read
drop policy if exists mail_queue_admin      on public.mail_queue;
create policy mail_queue_admin on public.mail_queue
  for all using (
    exists (
      select 1 from public.users u
       where u.external_id = (select auth.uid())::text
         and u.role in ('coordinator','admin')
    )
  ) with check (
    exists (
      select 1 from public.users u
       where u.external_id = (select auth.uid())::text
         and u.role in ('coordinator','admin')
    )
  );

-- cleaning_contacts — coordinator/admin only
drop policy if exists cleaning_contacts_admin on public.cleaning_contacts;
create policy cleaning_contacts_admin on public.cleaning_contacts
  for all using (
    exists (
      select 1 from public.users u
       where u.external_id = (select auth.uid())::text
         and u.role in ('coordinator','admin')
    )
  ) with check (
    exists (
      select 1 from public.users u
       where u.external_id = (select auth.uid())::text
         and u.role in ('coordinator','admin')
    )
  );

-- ---------------------------------------------------------------------------
-- Sync trigger — keep public.users in sync with auth.users
-- Every time someone signs up, we create a matching public.users row.
-- Default role is 'employee'; admins promote people later.
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (external_id, email, display_name)
  values (
    new.id::text,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  )
  on conflict (external_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();
