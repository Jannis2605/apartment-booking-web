/**
 * Apartment — domain shape used across the app.
 * Mirrors the public.apartments table but uses camelCase and never exposes
 * the raw DB row to UI code.
 */
export interface Apartment {
  id: string;
  name: string;
  /** Internal address, only shown to authenticated users. */
  addressInternal: string | null;
  descriptionDe: string | null;
  descriptionEn: string | null;
  amenities: AmenitySet;
  photoUrls: string[];
  houseRulesPdfUrl: string | null;
  maxOccupancy: number;
  active: boolean;
}

/**
 * Known amenity keys.  Keep this in sync with the seed/admin wizard so the
 * UI knows which icon + label to show.  Unknown keys are ignored gracefully.
 */
export type AmenityKey =
  | "wifi"
  | "kitchen"
  | "washing_machine"
  | "parking"
  | "tv"
  | "workspace"
  | "nonsmoking"
  | "accessible";

export type AmenitySet = Partial<Record<AmenityKey, boolean>>;
