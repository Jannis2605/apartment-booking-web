# Supabase setup

This folder contains the database migration and the seed script for the
Apartment Booking app.  Everything runs against a Supabase Cloud project
(EU region).

## One-time setup

Follow these steps in order.  All of them happen in the Supabase dashboard.

### 1. Run the schema migration

1. Open the Supabase dashboard for the project
2. Go to **SQL Editor** (the `</>`-icon in the left sidebar)
3. Click **New query**
4. Open `supabase/migrations/0001_init.sql` in your editor, copy the full
   contents, paste them into the SQL editor
5. Click **Run**
6. You should see `Success. No rows returned.` at the bottom

Verify in **Table Editor** that the following tables exist: `users`,
`apartments`, `bookings`, `booking_events`, `mail_queue`,
`cleaning_contacts`.

### 2. Create the three test users

Go to **Authentication → Users** and click **Add user → Create new user**
three times, with these credentials (email-confirm **enabled**):

| Email | Password | Role after seed |
|---|---|---|
| `employee@test.de` | `TestPass123!` | employee (default) |
| `coordinator@test.de` | `TestPass123!` | coordinator |
| `admin@test.de` | `TestPass123!` | admin |

The schema's `on_auth_user_created` trigger automatically mirrors each auth
user into `public.users` with role `employee`.  The seed script below then
upgrades the coordinator and admin.

### 3. Run the seed script

1. Open `supabase/seed/0001_seed.sql`
2. Copy the full contents into a **new SQL editor query**
3. Click **Run**

Expected result:
- 3 apartments inserted
- 1 cleaning contact inserted
- 3 example bookings for the employee user
- `coordinator@test.de` upgraded to role `coordinator`
- `admin@test.de` upgraded to role `admin`

### 4. Verify

In **Table Editor**:

- `users` → three rows with the right roles
- `apartments` → three rows with photo arrays
- `bookings` → three rows (completed / approved / pending)

## Rerunning the seed

The seed is idempotent.  Running it again will:
- overwrite apartment content with the canonical mock values
- keep existing bookings untouched (only inserts new ones when the table is
  empty)
- keep role upgrades

If you want to reset to a clean state, truncate the relevant tables first:

```sql
truncate public.bookings, public.booking_events, public.mail_queue cascade;
-- apartments and users keep their data; delete manually if needed
```

## File layout

```
supabase/
├── README.md                    ← this file
├── migrations/
│   └── 0001_init.sql            ← schema + RLS + triggers
└── seed/
    └── 0001_seed.sql            ← mock data
```
