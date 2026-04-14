import { getTranslations } from "next-intl/server";
import { listApartments } from "@/lib/apartments/queries";
import { getActiveBookingsByApartment } from "@/lib/bookings/queries";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { ApartmentCard } from "@/components/apartments/apartment-card";
import { WelcomeWidget } from "@/components/widgets/welcome-widget";
import { FunFact } from "@/components/widgets/fun-fact";

/**
 * Home page — the landing shell after login.
 * Cozy welcome on top, all available apartments below as an Airbnb-style grid.
 */
export default async function Home() {
  const [user, apartments, occupancyMap, t] = await Promise.all([
    getCurrentUser(),
    listApartments(),
    getActiveBookingsByApartment(),
    getTranslations("home"),
  ]);

  return (
    <main className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-8 md:space-y-12">
      {/* Cozy header row */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <WelcomeWidget name={user?.displayName} />
        </div>
        <FunFact />
      </section>

      {/* Apartments grid */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              {t("preheading")}
            </p>
            <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-stone-900">
              {t("title")}
            </h1>
            <p className="text-sm text-stone-600 max-w-xl">{t("description")}</p>
          </div>
        </div>

        {apartments.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {apartments.map((apartment) => (
              <ApartmentCard
                key={apartment.id}
                apartment={apartment}
                activeBooking={occupancyMap.get(apartment.id) ?? null}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

async function EmptyState() {
  const t = await getTranslations("home");
  return (
    <div className="rounded-3xl border border-cream-200 bg-white/70 backdrop-blur-sm shadow-cozy p-10 text-center">
      <p className="font-display text-2xl font-semibold text-stone-900">
        {t("emptyTitle")}
      </p>
      <p className="mt-2 text-sm text-stone-600 max-w-md mx-auto">
        {t("emptyDescription")}
      </p>
    </div>
  );
}
