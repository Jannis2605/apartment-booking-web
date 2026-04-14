import {
  Accessibility,
  Briefcase,
  Car,
  CigaretteOff,
  Tv,
  Utensils,
  WashingMachine,
  Wifi,
  type LucideIcon,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Icon } from "@/components/icon";
import { InfoChip } from "@/components/ui/info-chip";
import type { AmenityKey, AmenitySet } from "@/types/apartment";

/** Visual metadata for each amenity — labels live in messages/<locale>.json */
const AMENITY_ICONS: Record<AmenityKey, LucideIcon> = {
  wifi: Wifi,
  kitchen: Utensils,
  washing_machine: WashingMachine,
  parking: Car,
  tv: Tv,
  workspace: Briefcase,
  nonsmoking: CigaretteOff,
  accessible: Accessibility,
};

/** Amenity keys in display order. */
const AMENITY_ORDER: AmenityKey[] = [
  "wifi",
  "kitchen",
  "washing_machine",
  "parking",
  "tv",
  "workspace",
  "nonsmoking",
  "accessible",
];

function activeKeys(amenities: AmenitySet): AmenityKey[] {
  return AMENITY_ORDER.filter((key) => amenities[key]);
}

/**
 * AmenityChips — compact pill row for cards.  Limit controls how many appear
 * before showing a "+N" overflow chip.
 */
export async function AmenityChips({
  amenities,
  limit = 3,
}: {
  amenities: AmenitySet;
  limit?: number;
}) {
  const t = await getTranslations("amenity");
  const keys = activeKeys(amenities);
  const visible = keys.slice(0, limit);
  const overflow = keys.length - visible.length;

  return (
    <div className="flex flex-wrap gap-2">
      {visible.map((key) => (
        <InfoChip key={key}>
          <Icon as={AMENITY_ICONS[key]} className="h-3.5 w-3.5" />
          {t(key)}
        </InfoChip>
      ))}
      {overflow > 0 ? <InfoChip>+{overflow}</InfoChip> : null}
    </div>
  );
}

/**
 * AmenityGrid — full grid for the apartment detail page.
 * Two columns on desktop, one on mobile.
 */
export async function AmenityGrid({ amenities }: { amenities: AmenitySet }) {
  const t = await getTranslations("amenity");
  const keys = activeKeys(amenities);

  if (keys.length === 0) {
    return <p className="text-sm text-stone-500">{t("empty")}</p>;
  }

  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {keys.map((key) => (
        <li
          key={key}
          className="flex items-center gap-3 rounded-2xl border border-cream-200 bg-white/60 px-4 py-3"
        >
          <span className="h-9 w-9 rounded-xl bg-cream-100 grid place-items-center text-stone-700 shrink-0">
            <Icon as={AMENITY_ICONS[key]} className="h-4 w-4" />
          </span>
          <span className="text-sm font-medium text-stone-800">{t(key)}</span>
        </li>
      ))}
    </ul>
  );
}
