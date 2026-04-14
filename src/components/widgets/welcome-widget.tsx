"use client";

import * as React from "react";
import { Cloud, CloudSun, Moon, Sun, Sunrise, Sunset } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Icon } from "@/components/icon";

/**
 * WelcomeWidget
 *
 * A small personal hello. Shows a time-based greeting and a mock weather
 * read-out for Sinsheim. Runs on the client because it reads Date.now().
 *
 * Mock weather data — to be wired to a real API later (open-meteo.com is
 * free and doesn't need keys).
 */

const WEATHER_MOCK = {
  temperatureC: 14,
  conditionKey: "cloudy-sun" as const,
  location: "Sinsheim",
};

export function WelcomeWidget({ name }: { name?: string }) {
  const t = useTranslations("welcome");
  const locale = useLocale();
  const [now, setNow] = React.useState(() => new Date());

  React.useEffect(() => {
    // Update once a minute so the greeting stays accurate across a session.
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const { greeting, GreetingIcon } = getGreeting(now.getHours(), t);
  const WeatherIcon = getWeatherIcon(WEATHER_MOCK.conditionKey);

  return (
    <div className="rounded-3xl border border-cream-200 bg-white/70 backdrop-blur-sm shadow-cozy p-5 md:p-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="h-12 w-12 rounded-2xl bg-cream-100 text-stone-700 grid place-items-center shrink-0">
          <Icon as={GreetingIcon} className="h-6 w-6" />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            {formatDate(now, locale)}
          </p>
          <p className="text-lg md:text-xl font-semibold text-stone-900">
            {greeting}
            {name ? `, ${name.split(" ")[0]}` : ""}.
          </p>
        </div>
      </div>

      <div className="hidden sm:flex items-center gap-3 rounded-2xl bg-cream-50 border border-cream-200 px-4 py-2">
        <Icon as={WeatherIcon} className="h-6 w-6 text-honey" />
        <div className="text-right">
          <p className="text-sm font-semibold text-stone-900">
            {WEATHER_MOCK.temperatureC}°C
          </p>
          <p className="text-xs text-stone-500">{WEATHER_MOCK.location}</p>
        </div>
      </div>
    </div>
  );
}

function getGreeting(hour: number, t: (key: string) => string) {
  if (hour >= 5 && hour < 11) {
    return { greeting: t("morning"), GreetingIcon: Sunrise };
  }
  if (hour >= 11 && hour < 17) {
    return { greeting: t("midday"), GreetingIcon: Sun };
  }
  if (hour >= 17 && hour < 22) {
    return { greeting: t("evening"), GreetingIcon: Sunset };
  }
  return { greeting: t("night"), GreetingIcon: Moon };
}

function getWeatherIcon(key: "sunny" | "cloudy" | "cloudy-sun") {
  if (key === "sunny") return Sun;
  if (key === "cloudy") return Cloud;
  return CloudSun;
}

function formatDate(date: Date, locale: string) {
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "de-DE", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
}
