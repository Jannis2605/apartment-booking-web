-- ============================================================================
-- Apartment Booking — Seed data (mock)
-- ----------------------------------------------------------------------------
-- Prerequisite: run 0001_init.sql first, and manually create the three test
-- auth users in the Supabase dashboard (Authentication → Users → Add user):
--
--   employee@test.de     password: TestPass123!
--   coordinator@test.de  password: TestPass123!
--   admin@test.de        password: TestPass123!
--
-- Supabase's on_auth_user_created trigger automatically creates matching
-- public.users rows with role='employee'.  This script then upgrades the
-- coordinator and admin and inserts the mock apartments & bookings.
-- Safe to rerun — all inserts are idempotent via ON CONFLICT.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Upgrade coordinator + admin roles
-- ---------------------------------------------------------------------------
update public.users set role = 'coordinator', display_name = 'Antje Koordination'
 where email = 'coordinator@test.de';

update public.users set role = 'admin', display_name = 'Jannis Admin'
 where email = 'admin@test.de';

update public.users set display_name = 'Max Mitarbeiter'
 where email = 'employee@test.de' and display_name is null;

-- ---------------------------------------------------------------------------
-- Apartments (3 mock apartments, Unsplash photos)
-- ---------------------------------------------------------------------------
insert into public.apartments (id, name, address_internal, description_de, description_en, amenities, photo_urls, max_occupancy, active)
values
  (
    '11111111-1111-1111-1111-111111111111',
    'Apartment Sinsheim Nord',
    'Musterweg 3a, 74889 Sinsheim',
    'Helle 2-Zimmer-Wohnung im Norden Sinsheims mit kleinem Balkon, Blick ins Grüne. Küche voll ausgestattet, Waschmaschine im Haus. Ideal für einen ruhigen Aufenthalt mit kurzem Weg zum Werk.',
    'Bright two-room apartment in the northern part of Sinsheim with a small balcony and a quiet view. Fully equipped kitchen, washing machine in the building. Ideal for a calm stay with a short commute to the plant.',
    '{"wifi": true, "kitchen": true, "washing_machine": true, "parking": false, "tv": true, "workspace": true, "nonsmoking": true}'::jsonb,
    array[
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1200&q=80',
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&q=80',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&q=80',
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=1200&q=80',
      'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=1200&q=80'
    ],
    2,
    true
  ),
  (
    '22222222-2222-2222-2222-222222222222',
    'Apartment Sinsheim Mitte',
    'Hauptstraße 17, 74889 Sinsheim',
    'Zentrale Altstadt-Wohnung mit einem Schlafzimmer, Küche und kleinem Wohnbereich. Alles fußläufig erreichbar, Busverbindung direkt vor der Tür.',
    'Central old-town apartment with one bedroom, kitchen, and a small living area. Everything within walking distance, bus stop right in front of the door.',
    '{"wifi": true, "kitchen": true, "washing_machine": false, "parking": true, "tv": true, "workspace": true, "nonsmoking": true}'::jsonb,
    array[
      'https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=1200&q=80',
      'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=1200&q=80',
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1200&q=80',
      'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1200&q=80',
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=1200&q=80'
    ],
    2,
    true
  ),
  (
    '33333333-3333-3333-3333-333333333333',
    'Apartment Sinsheim Süd',
    'Lindenweg 8, 74889 Sinsheim',
    'Große 3-Zimmer-Wohnung im Süden — gut geeignet für Teams oder längere Aufenthalte. Mit Tiefgaragenstellplatz, Waschmaschine und Arbeitsecke.',
    'Spacious three-room apartment in the south — well-suited for teams or longer stays. Includes parking, a washing machine, and a dedicated workspace.',
    '{"wifi": true, "kitchen": true, "washing_machine": true, "parking": true, "tv": true, "workspace": true, "nonsmoking": true, "accessible": true}'::jsonb,
    array[
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80',
      'https://images.unsplash.com/photo-1600121848594-d8644e57abab?w=1200&q=80',
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&q=80',
      'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?w=1200&q=80',
      'https://images.unsplash.com/photo-1600585152220-90363fe7e115?w=1200&q=80'
    ],
    3,
    true
  )
on conflict (id) do update
  set name             = excluded.name,
      address_internal = excluded.address_internal,
      description_de   = excluded.description_de,
      description_en   = excluded.description_en,
      amenities        = excluded.amenities,
      photo_urls       = excluded.photo_urls,
      max_occupancy    = excluded.max_occupancy,
      active           = excluded.active;

-- ---------------------------------------------------------------------------
-- Cleaning contact
-- ---------------------------------------------------------------------------
insert into public.cleaning_contacts (id, name, email, phone, apartment_ids, active)
values
  (
    '99999999-9999-9999-9999-999999999991',
    'Reinigungsdienst Mock',
    'reinigung-mock@example.local',
    '+49 7261 000000',
    array[
      '11111111-1111-1111-1111-111111111111'::uuid,
      '22222222-2222-2222-2222-222222222222'::uuid,
      '33333333-3333-3333-3333-333333333333'::uuid
    ],
    true
  )
on conflict (id) do update
  set name          = excluded.name,
      email         = excluded.email,
      phone         = excluded.phone,
      apartment_ids = excluded.apartment_ids,
      active        = excluded.active;

-- ---------------------------------------------------------------------------
-- Example bookings — only insert if there are none yet so the seed stays
-- idempotent without overwriting the user's test bookings.
-- ---------------------------------------------------------------------------
do $$
declare
  employee_id uuid;
begin
  select id into employee_id from public.users where email = 'employee@test.de';
  if employee_id is null then
    raise notice 'employee@test.de not found — skip example bookings';
    return;
  end if;

  if (select count(*) from public.bookings) > 0 then
    raise notice 'bookings already exist — skip example seed';
    return;
  end if;

  insert into public.bookings (apartment_id, user_id, check_in, check_out, status, notes, created_by)
  values
    -- completed (past)
    ('22222222-2222-2222-2222-222222222222', employee_id,
     current_date - interval '21 days', current_date - interval '14 days',
     'completed', 'Projekteinsatz Q1', employee_id),
    -- approved (upcoming)
    ('11111111-1111-1111-1111-111111111111', employee_id,
     current_date + interval '7 days', current_date + interval '12 days',
     'approved', 'Workshop in Sinsheim', employee_id),
    -- pending (far future)
    ('33333333-3333-3333-3333-333333333333', employee_id,
     current_date + interval '40 days', current_date + interval '47 days',
     'pending', 'Team-Offsite — noch nicht final', employee_id);
end $$;
