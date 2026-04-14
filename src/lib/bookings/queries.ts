import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Booking, DateRange } from "@/types/booking";

const BOOKING_COLUMNS =
  "id, apartment_id, user_id, check_in, check_out, status, notes, created_at";

function rowToBooking(row: {
  id: string;
  apartment_id: string;
  user_id: string;
  check_in: string;
  check_out: string;
  status: string;
  notes: string | null;
  created_at: string;
}): Booking {
  return {
    id: row.id,
    apartmentId: row.apartment_id,
    userId: row.user_id,
    checkIn: row.check_in,
    checkOut: row.check_out,
    status: row.status as Booking["status"],
    notes: row.notes,
    createdAt: row.created_at,
  };
}

/**
 * Date ranges that block the calendar for a given apartment.
 * Pulls all approved/pending bookings whose check_out is in the future and
 * returns them as half-open ranges [check_in, check_out).
 */
export async function getOccupiedRangesForApartment(
  apartmentId: string
): Promise<DateRange[]> {
  const supabase = await createClient();

  // We compare against today (no time component).  YYYY-MM-DD slices the
  // ISO timestamp at the date boundary which is what Postgres's `date` columns
  // expect.
  const today = new Date().toISOString().slice(0, 10);

  const { data, error } = await supabase
    .from("bookings")
    .select("check_in, check_out")
    .eq("apartment_id", apartmentId)
    .in("status", ["approved", "pending"])
    .gte("check_out", today);

  if (error) {
    throw new Error(`Failed to load occupancy: ${error.message}`);
  }

  return (data ?? []).map((row) => ({
    start: row.check_in,
    end: row.check_out,
  }));
}

/**
 * Single active booking covering today, if any.  Used to render the
 * "currently occupied" badge on apartment cards.
 */
export async function getActiveBookingForApartment(
  apartmentId: string
): Promise<Booking | null> {
  const supabase = await createClient();
  const today = new Date().toISOString().slice(0, 10);

  const { data, error } = await supabase
    .from("bookings")
    .select(BOOKING_COLUMNS)
    .eq("apartment_id", apartmentId)
    .in("status", ["approved", "pending"])
    .lte("check_in", today)
    .gt("check_out", today)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load active booking: ${error.message}`);
  }
  return data ? rowToBooking(data) : null;
}

/**
 * All active bookings for the listing grid.  Returns a Map<apartmentId, Booking>
 * so callers can render badges in O(1).
 */
export async function getActiveBookingsByApartment(): Promise<
  Map<string, Booking>
> {
  const supabase = await createClient();
  const today = new Date().toISOString().slice(0, 10);

  const { data, error } = await supabase
    .from("bookings")
    .select(BOOKING_COLUMNS)
    .in("status", ["approved", "pending"])
    .lte("check_in", today)
    .gt("check_out", today);

  if (error) {
    throw new Error(`Failed to load active bookings: ${error.message}`);
  }

  const map = new Map<string, Booking>();
  for (const row of data ?? []) {
    map.set(row.apartment_id, rowToBooking(row));
  }
  return map;
}
