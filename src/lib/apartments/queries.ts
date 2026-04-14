import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Apartment, AmenitySet } from "@/types/apartment";

/**
 * Map a raw DB row to the camelCase Apartment domain type.
 */
function rowToApartment(row: {
  id: string;
  name: string;
  address_internal: string | null;
  description_de: string | null;
  description_en: string | null;
  amenities: unknown;
  photo_urls: string[] | null;
  house_rules_pdf_url: string | null;
  max_occupancy: number;
  active: boolean;
}): Apartment {
  return {
    id: row.id,
    name: row.name,
    addressInternal: row.address_internal,
    descriptionDe: row.description_de,
    descriptionEn: row.description_en,
    amenities: (row.amenities ?? {}) as AmenitySet,
    photoUrls: row.photo_urls ?? [],
    houseRulesPdfUrl: row.house_rules_pdf_url,
    maxOccupancy: row.max_occupancy,
    active: row.active,
  };
}

const APARTMENT_COLUMNS =
  "id, name, address_internal, description_de, description_en, amenities, photo_urls, house_rules_pdf_url, max_occupancy, active";

/**
 * List all apartments.  RLS filters inactive apartments for non-admin users
 * automatically — no need to add `.eq('active', true)` here.
 */
export async function listApartments(): Promise<Apartment[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("apartments")
    .select(APARTMENT_COLUMNS)
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Failed to list apartments: ${error.message}`);
  }
  return (data ?? []).map(rowToApartment);
}

/**
 * Fetch a single apartment by id.  Returns null when the row does not exist
 * or the current user is not allowed to see it.
 */
export async function getApartmentById(id: string): Promise<Apartment | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("apartments")
    .select(APARTMENT_COLUMNS)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load apartment ${id}: ${error.message}`);
  }
  if (!data) return null;
  return rowToApartment(data);
}
