import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, MapPin, Users } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Icon } from "@/components/icon";
import { StatusBadge } from "@/components/ui/badge";
import { getApartmentById } from "@/lib/apartments/queries";
import {
  getActiveBookingForApartment,
  getOccupiedRangesForApartment,
} from "@/lib/bookings/queries";
import { PhotoGallery } from "@/components/apartments/photo-gallery";
import { AmenityGrid } from "@/components/apartments/amenity-list";
import { BookingWidget } from "@/components/apartments/booking-widget";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ApartmentDetailPage({ params }: PageProps) {
  const { id } = await params;

  const [apartment, activeBooking, occupied, t, locale] = await Promise.all([
    getApartmentById(id),
    getActiveBookingForApartment(id),
    getOccupiedRangesForApartment(id),
    getTranslations(),
    getLocale(),
  ]);

  if (!apartment) {
    notFound();
  }

  const isOccupied = Boolean(activeBooking);
  const rules = t.raw("apartment.rulesList") as string[];

  return (
    <main className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8 py-8 md:py-10 space-y-6 md:space-y-8">
      {/* Back link */}
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-stone-600 hover:text-stone-900 transition-colors"
      >
        <Icon as={ArrowLeft} className="h-4 w-4" />
        {t("common.back")}
      </Link>

      {/* Header */}
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={isOccupied ? "occupied" : "available"} />
          <span className="inline-flex items-center gap-1.5 text-xs text-stone-500">
            <Icon as={Users} className="h-3.5 w-3.5" />
            {t("apartment.maxOccupancy", { count: apartment.maxOccupancy })}
          </span>
        </div>
        <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-stone-900">
          {apartment.name}
        </h1>
        {apartment.addressInternal ? (
          <p className="flex items-center gap-1.5 text-sm text-stone-600">
            <Icon as={MapPin} className="h-4 w-4 text-stone-500" />
            {apartment.addressInternal}
          </p>
        ) : null}
      </header>

      {/* Photo gallery */}
      <PhotoGallery photos={apartment.photoUrls} alt={apartment.name} />

      {/* Two-column layout — info left, sticky widget right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        <div className="lg:col-span-7 space-y-8">
          {apartment.descriptionDe || apartment.descriptionEn ? (
            <Section title={t("apartment.aboutTitle")}>
              <p className="text-base text-stone-700 leading-relaxed whitespace-pre-line">
                {pickDescription(apartment, locale)}
              </p>
            </Section>
          ) : null}

          <Section title={t("apartment.amenitiesTitle")}>
            <AmenityGrid amenities={apartment.amenities} />
          </Section>

          <Section title={t("apartment.rulesTitle")}>
            <div className="rounded-2xl border border-cream-200 bg-cream-50 p-5 space-y-3 text-sm text-stone-700 leading-relaxed">
              <p>{t("apartment.rulesIntro")}</p>
              <ul className="list-disc ml-5 space-y-1">
                {rules.map((rule, i) => (
                  <li key={i}>{rule}</li>
                ))}
              </ul>
              <p className="text-xs text-stone-500 italic">
                {t("apartment.rulesPlaceholder")}
              </p>
            </div>
          </Section>
        </div>

        <aside className="lg:col-span-5">
          <div className="lg:sticky lg:top-6">
            <BookingWidget
              apartmentId={apartment.id}
              apartmentName={apartment.name}
              occupied={occupied}
              isCurrentlyOccupied={isOccupied}
            />
          </div>
        </aside>
      </div>
    </main>
  );
}

/**
 * Pick the description matching the current locale, falling back to the
 * other language when one is missing (better than showing nothing).
 */
function pickDescription(
  apartment: { descriptionDe: string | null; descriptionEn: string | null },
  locale: string
): string | null {
  if (locale === "en") {
    return apartment.descriptionEn ?? apartment.descriptionDe;
  }
  return apartment.descriptionDe ?? apartment.descriptionEn;
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <h2 className="font-display text-2xl font-semibold text-stone-900">
        {title}
      </h2>
      {children}
    </section>
  );
}
