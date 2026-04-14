-- ============================================================================
-- Apartment Booking — Fix RLS recursion
-- ----------------------------------------------------------------------------
-- The original migration's admin policies referenced public.users from inside
-- a policy on public.users itself.  When Postgres evaluated those policies it
-- re-triggered RLS, which re-triggered the same policies, and so on:
--
--   ERROR: infinite recursion detected in policy for relation "users"
--
-- Fix: introduce a SECURITY DEFINER helper that returns the current user's
-- role.  Functions defined with SECURITY DEFINER run with the privileges of
-- the definer and bypass RLS on the tables they touch — so the helper can
-- safely SELECT from public.users without re-entering the policy machinery.
--
-- All admin policies are then rewritten to call this helper instead of
-- inlining a SELECT against public.users.
--
-- Idempotent: run as many times as needed.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Helper function
-- ---------------------------------------------------------------------------
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role
    from public.users
   where external_id = (select auth.uid())::text
     and deleted_at is null
   limit 1;
$$;

-- Anyone authenticated may call the helpers; they only ever return the
-- caller's own row/role, so this is safe.
grant execute on function public.current_user_role() to authenticated;
grant execute on function public.current_user_row() to authenticated;

-- ---------------------------------------------------------------------------
-- users — replace recursive admin policies
-- ---------------------------------------------------------------------------
drop policy if exists users_admin_read  on public.users;
drop policy if exists users_admin_write on public.users;

create policy users_admin_read on public.users
  for select using (
    public.current_user_role() in ('coordinator','admin')
  );

create policy users_admin_write on public.users
  for all
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- ---------------------------------------------------------------------------
-- apartments — replace recursive policies
-- ---------------------------------------------------------------------------
drop policy if exists apartments_read_all    on public.apartments;
drop policy if exists apartments_admin_write on public.apartments;

create policy apartments_read_all on public.apartments
  for select using (
    auth.role() = 'authenticated'
    and (
      active = true
      or public.current_user_role() in ('coordinator','admin')
    )
  );

create policy apartments_admin_write on public.apartments
  for all
  using (public.current_user_role() in ('coordinator','admin'))
  with check (public.current_user_role() in ('coordinator','admin'));

-- ---------------------------------------------------------------------------
-- bookings — replace recursive admin policies
-- ---------------------------------------------------------------------------
drop policy if exists bookings_admin_read  on public.bookings;
drop policy if exists bookings_admin_write on public.bookings;

create policy bookings_admin_read on public.bookings
  for select using (
    public.current_user_role() in ('coordinator','admin')
  );

create policy bookings_admin_write on public.bookings
  for all
  using (public.current_user_role() in ('coordinator','admin'))
  with check (public.current_user_role() in ('coordinator','admin'));

-- ---------------------------------------------------------------------------
-- booking_events — same pattern
-- ---------------------------------------------------------------------------
drop policy if exists booking_events_read on public.booking_events;

create policy booking_events_read on public.booking_events
  for select using (
    public.current_user_role() in ('coordinator','admin')
  );

-- ---------------------------------------------------------------------------
-- mail_queue
-- ---------------------------------------------------------------------------
drop policy if exists mail_queue_admin on public.mail_queue;

create policy mail_queue_admin on public.mail_queue
  for all
  using (public.current_user_role() in ('coordinator','admin'))
  with check (public.current_user_role() in ('coordinator','admin'));

-- ---------------------------------------------------------------------------
-- cleaning_contacts
-- ---------------------------------------------------------------------------
drop policy if exists cleaning_contacts_admin on public.cleaning_contacts;

create policy cleaning_contacts_admin on public.cleaning_contacts
  for all
  using (public.current_user_role() in ('coordinator','admin'))
  with check (public.current_user_role() in ('coordinator','admin'));
