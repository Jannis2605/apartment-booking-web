"use client";

import * as React from "react";
import { DayPicker, type DateRange } from "react-day-picker";
import { de, enGB } from "react-day-picker/locale";
import { ArrowRight, CalendarDays, Moon } from "lucide-react";
import { differenceInCalendarDays, parseISO } from "date-fns";
import { useLocale, useTranslations } from "next-intl";
import "react-day-picker/style.css";
import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { Label, Textarea } from "@/components/ui/input";
import type { DateRange as OccupiedRange } from "@/types/booking";

interface BookingWidgetProps {
  apartmentId: string;
  apartmentName: string;
  occupied: OccupiedRange[];
  /** When true, the form is disabled and shows the "occupied" message. */
  isCurrentlyOccupied?: boolean;
}

/**
 * BookingWidget — sticky right-rail card on the apartment detail page.
 * Range-picker calendar + notes textarea + reserve button.
 *
 * Reserve action wiring lands in step 5B; for now the button is disabled
 * with a small hint so the visual is complete.
 */
export function BookingWidget({
  apartmentId,
  apartmentName,
  occupied,
  isCurrentlyOccupied,
}: BookingWidgetProps) {
  const t = useTranslations("booking");
  const locale = useLocale();
  const dpLocale = locale === "en" ? enGB : de;
  const intlLocale = locale === "en" ? "en-GB" : "de-DE";

  const [range, setRange] = React.useState<DateRange | undefined>();

  const disabledMatchers = React.useMemo(
    () => [
      { before: new Date() }, // no past dates
      ...occupied.map((r) => ({
        from: parseISO(r.start),
        // half-open: check_out is exclusive in our model, but DayPicker
        // wants the last disabled day, so subtract one.
        to: addDays(parseISO(r.end), -1),
      })),
    ],
    [occupied]
  );

  const nights =
    range?.from && range?.to
      ? Math.max(differenceInCalendarDays(range.to, range.from), 0)
      : 0;

  return (
    <div className="rounded-3xl border border-cream-200 bg-white/80 backdrop-blur-sm shadow-cozy p-5 md:p-6 space-y-5">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
          {t("preTitle")}
        </p>
        <h2 className="font-display text-2xl font-semibold text-stone-900">
          {t("title")}
        </h2>
      </div>

      {isCurrentlyOccupied ? (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3 text-sm text-amber-900">
          {t("occupiedHint")}
        </div>
      ) : null}

      <form className="space-y-5">
        {/* Calendar */}
        <div className="rounded-2xl border border-cream-200 bg-white p-2 sm:p-3">
          <DayPicker
            mode="range"
            locale={dpLocale}
            weekStartsOn={1}
            numberOfMonths={1}
            selected={range}
            onSelect={setRange}
            disabled={disabledMatchers}
            classNames={DAYPICKER_CLASSES}
            modifiersClassNames={DAYPICKER_MODIFIER_CLASSES}
          />
        </div>

        {/* Range summary */}
        <div className="grid grid-cols-2 gap-3">
          <DateBox
            label={t("arrivalLabel")}
            value={range?.from ? formatDate(range.from, intlLocale) : "—"}
          />
          <DateBox
            label={t("departureLabel")}
            value={range?.to ? formatDate(range.to, intlLocale) : "—"}
          />
        </div>

        {nights > 0 ? (
          <p className="flex items-center gap-2 text-sm text-stone-700">
            <Icon as={Moon} className="h-4 w-4 text-stone-500" />
            <span>
              {t("nightsCount", { count: nights, apartment: apartmentName })}
            </span>
          </p>
        ) : (
          <p className="flex items-center gap-2 text-sm text-stone-500">
            <Icon as={CalendarDays} className="h-4 w-4" />
            {t("selectHint")}
          </p>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="notes">{t("notesLabel")}</Label>
          <Textarea
            id="notes"
            name="notes"
            placeholder={t("notesPlaceholder")}
            maxLength={500}
          />
        </div>

        {/* Reserve button — wiring follows in 5B */}
        <input type="hidden" name="apartment_id" value={apartmentId} />
        <Button
          type="button"
          size="lg"
          className="w-full"
          disabled
          title={t("submitDisabledTitle")}
        >
          {t("submit")}
          <Icon as={ArrowRight} className="h-4 w-4" />
        </Button>
        <p className="text-center text-xs text-stone-500">{t("footer")}</p>
      </form>
    </div>
  );
}

function DateBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-cream-50 px-3 py-2">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-stone-500">
        {label}
      </p>
      <p className="text-sm font-medium text-stone-900 mt-0.5">{value}</p>
    </div>
  );
}

function formatDate(date: Date, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

/* ---------------------------------------------------------------------------
 * DayPicker styling — overrides the default classes so the calendar matches
 * the cozy palette without us shipping extra CSS files.
 * ------------------------------------------------------------------------- */
const DAYPICKER_CLASSES = {
  root: "rdp text-sm",
  months: "flex flex-col gap-4",
  month: "space-y-2",
  caption: "flex items-center justify-between px-1",
  caption_label: "font-display text-base font-semibold text-stone-900",
  nav: "flex items-center gap-1",
  button_previous:
    "h-8 w-8 grid place-items-center rounded-full text-stone-600 hover:bg-cream-100",
  button_next:
    "h-8 w-8 grid place-items-center rounded-full text-stone-600 hover:bg-cream-100",
  month_grid: "w-full border-collapse",
  weekdays: "grid grid-cols-7 text-[10px] uppercase tracking-wide text-stone-500",
  weekday: "h-7 grid place-items-center font-semibold",
  week: "grid grid-cols-7",
  day: "h-9 w-9 grid place-items-center rounded-full text-stone-800 hover:bg-cream-100",
  day_button: "h-9 w-9 rounded-full",
  today: "font-semibold text-brand-red",
  outside: "text-stone-300",
  disabled: "text-stone-300 line-through cursor-not-allowed hover:bg-transparent",
};

const DAYPICKER_MODIFIER_CLASSES = {
  selected: "bg-brand-red text-white hover:bg-brand-red",
  range_start: "bg-brand-red text-white hover:bg-brand-red rounded-l-full",
  range_end: "bg-brand-red text-white hover:bg-brand-red rounded-r-full",
  range_middle: "bg-brand-red/15 text-stone-900 rounded-none",
};
