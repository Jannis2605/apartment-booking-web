import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin, Users } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Icon } from "@/components/icon";
import { StatusBadge } from "@/components/ui/badge";
import { AmenityChips } from "@/components/apartments/amenity-list";
import type { Apartment } from "@/types/apartment";
import type { Booking } from "@/types/booking";

interface ApartmentCardProps {
  apartment: Apartment;
  /** Active booking for today, if any.  Drives the status badge. */
  activeBooking?: Booking | null;
}

/**
 * ApartmentCard — Airbnb-flavored listing tile in the GEBHARDT cozy style.
 * One hero photo (or placeholder), name, status, top amenities, and a
 * link to the detail page.
 */
export async function ApartmentCard({
  apartment,
  activeBooking,
}: ApartmentCardProps) {
  const t = await getTranslations();
  const heroUrl = apartment.photoUrls[0];
  const isOccupied = Boolean(activeBooking);
  const status = isOccupied ? "occupied" : "available";
  const cityHint = extractCityHint(apartment.addressInternal);

  return (
    <Link
      href={`/apartments/${apartment.id}`}
      className="card-hover group block rounded-3xl border border-cream-200 bg-white/70 backdrop-blur-sm shadow-cozy overflow-hidden focus:outline-none focus:ring-2 focus:ring-red-200"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream-100">
        {heroUrl ? (
          <Image
            src={heroUrl}
            alt={apartment.name}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            priority={false}
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-stone-400 text-sm">
            {t("apartment.noPhoto")}
          </div>
        )}
        <div className="absolute top-3 left-3">
          <StatusBadge status={status} />
        </div>
      </div>

      <div className="p-5 md:p-6 space-y-3">
        <div className="space-y-1">
          <h3 className="font-display text-xl md:text-2xl font-semibold text-stone-900 leading-tight">
            {apartment.name}
          </h3>
          {cityHint ? (
            <p className="flex items-center gap-1.5 text-xs text-stone-500">
              <Icon as={MapPin} className="h-3.5 w-3.5" />
              {cityHint}
            </p>
          ) : null}
        </div>

        <AmenityChips amenities={apartment.amenities} limit={3} />

        <div className="flex items-center justify-between pt-1">
          <p className="flex items-center gap-1.5 text-xs text-stone-500">
            <Icon as={Users} className="h-3.5 w-3.5" />
            {t("apartment.maxOccupancy", { count: apartment.maxOccupancy })}
          </p>
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand-red">
            {t("common.view")}
            <Icon as={ArrowRight} className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

/**
 * Pull a "Sinsheim" / city hint out of the internal address without leaking
 * the street and house number on the listing card.  Returns null when no
 * comma-separated city segment is present.
 */
function extractCityHint(address: string | null): string | null {
  if (!address) return null;
  const parts = address.split(",");
  const tail = parts[parts.length - 1]?.trim();
  if (!tail) return null;
  const withoutPostal = tail.replace(/^\d{4,5}\s+/, "").trim();
  return withoutPostal || null;
}
