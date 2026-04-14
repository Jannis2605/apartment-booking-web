export type BookingStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled"
  | "completed";

export interface Booking {
  id: string;
  apartmentId: string;
  userId: string;
  /** ISO date string (YYYY-MM-DD) — no time component */
  checkIn: string;
  /** ISO date string (YYYY-MM-DD) — exclusive (Airbnb convention) */
  checkOut: string;
  status: BookingStatus;
  notes: string | null;
  createdAt: string;
}

/** Closed-open date range used for occupancy maths */
export interface DateRange {
  /** YYYY-MM-DD inclusive */
  start: string;
  /** YYYY-MM-DD exclusive */
  end: string;
}
