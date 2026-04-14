import {
  Bookmark,
  Calendar,
  Home,
  Key,
  LogOut,
  Mail,
  MapPin,
  Shield,
  Sparkles,
  User,
  Wifi,
} from "lucide-react";
import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardBody,
  CardHeader,
  CardSubtitle,
  CardTitle,
} from "@/components/ui/card";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { InfoChip } from "@/components/ui/info-chip";
import { Input, Label, SearchInput, Textarea } from "@/components/ui/input";
import { TopBar } from "@/components/layout/top-bar";
import { WelcomeWidget } from "@/components/widgets/welcome-widget";
import { FunFact } from "@/components/widgets/fun-fact";

/**
 * /dev/styles — internal showcase page to review every design-system primitive.
 * Not linked from production navigation. Remove once the design is locked in.
 */
export default function StyleGallery() {
  return (
    <>
      <TopBar user={{ displayName: "Jannis Schlick" }} />

      <main className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8 py-10 md:py-14 space-y-10 md:space-y-12">
        <header className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            Internal preview
          </p>
          <h2 className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-stone-900">
            Apartment Booking — Design System
          </h2>
          <p className="text-sm md:text-base text-stone-700 max-w-2xl leading-relaxed">
            Warm, einladend, mit kleinen Spielereien. Alle Bausteine in einer
            Ansicht, bevor Features gebaut werden.
          </p>
        </header>

        {/* Widgets */}
        <Section title="Widgets" subtitle="Kleine Freundlichkeiten für den Alltag">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <WelcomeWidget name="Jannis Schlick" />
            </div>
            <FunFact />
          </div>
        </Section>

        {/* Typography */}
        <Section title="Typografie" subtitle="Inter fürs Lesen, Fraunces für Momente">
          <div className="space-y-5">
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight text-stone-900">
              Willkommen zu Hause auf Zeit.
            </h1>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-stone-900">
              Verfügbare Wohnungen
            </h2>
            <h3 className="text-xl font-semibold text-stone-900">
              Apartment Sinsheim Nord
            </h3>
            <p className="text-sm md:text-base text-stone-700 leading-relaxed max-w-2xl">
              Body — Zwei Zimmer, möbliert, zentrale Lage. Geeignet für einen
              Aufenthalt von sieben bis dreißig Nächten. Bettwäsche und Handtücher
              sind da, den Rest bringst du mit.
            </p>
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              Label / Caption
            </p>
            <p className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-stone-900">
              42
            </p>
          </div>
        </Section>

        {/* Colors */}
        <Section title="Farben" subtitle="Warme Neutrale, sparsame Akzente">
          <div className="space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500 mb-3">
                Marke
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <Swatch name="brand-red" className="bg-brand-red text-white" />
                <Swatch
                  name="brand-red-hover"
                  className="bg-brand-red-hover text-white"
                />
                <Swatch
                  name="brand-dark"
                  className="bg-brand-dark text-white"
                />
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500 mb-3">
                Neutrale (Papier &amp; Holz)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <Swatch
                  name="cream-50"
                  className="bg-cream-50 text-stone-900 border border-cream-200"
                />
                <Swatch name="cream-100" className="bg-cream-100 text-stone-900" />
                <Swatch name="cream-200" className="bg-cream-200 text-stone-900" />
                <Swatch name="cream-300" className="bg-cream-300 text-stone-900" />
                <Swatch name="stone-100" className="bg-stone-100 text-stone-900" />
                <Swatch name="stone-300" className="bg-stone-300 text-stone-900" />
                <Swatch name="stone-600" className="bg-stone-600 text-white" />
                <Swatch name="stone-900" className="bg-stone-900 text-white" />
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500 mb-3">
                Akzente (sparsam)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <Swatch name="terracotta" className="bg-terracotta text-white" />
                <Swatch name="sage" className="bg-sage text-white" />
                <Swatch name="honey" className="bg-honey text-white" />
                <Swatch
                  name="emerald-600"
                  className="bg-emerald-600 text-white"
                />
              </div>
            </div>
          </div>
        </Section>

        {/* Buttons */}
        <Section
          title="Buttons"
          subtitle="Rot ist Aktion, alles andere hält sich zurück"
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" size="lg">
                Reservieren
              </Button>
              <Button variant="outline" size="md">
                Abbrechen
              </Button>
              <Button variant="secondary" size="md">
                <Icon as={LogOut} className="h-4 w-4" />
                Abmelden
              </Button>
              <Button variant="ghost" size="md">
                Mehr
              </Button>
              <Button variant="destructive" size="md">
                Löschen
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="sm">Klein</Button>
              <Button size="md">Mittel</Button>
              <Button size="lg">Groß</Button>
              <Button size="icon" aria-label="Home">
                <Icon as={Home} />
              </Button>
              <Button disabled>Disabled</Button>
            </div>
          </div>
        </Section>

        {/* Badges & Chips */}
        <Section title="Badges & Chips" subtitle="Status und Metadaten">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status="available" />
              <StatusBadge status="occupied" />
              <StatusBadge status="pending" />
              <StatusBadge status="approved" />
              <StatusBadge status="rejected" />
              <StatusBadge status="cancelled" />
              <StatusBadge status="completed" />
              <StatusBadge status="maintenance" />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="neutral">Neutral</Badge>
              <Badge tone="success">Success</Badge>
              <Badge tone="warning">Warning</Badge>
              <Badge tone="danger">Danger</Badge>
              <Badge tone="info">Info</Badge>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <InfoChip>
                <Icon as={Wifi} className="h-3.5 w-3.5" /> WLAN
              </InfoChip>
              <InfoChip>
                <Icon as={Home} className="h-3.5 w-3.5" /> Küche
              </InfoChip>
              <InfoChip>
                <Icon as={MapPin} className="h-3.5 w-3.5" /> Sinsheim
              </InfoChip>
              <InfoChip>2 Personen</InfoChip>
            </div>
          </div>
        </Section>

        {/* Inputs */}
        <Section title="Formulare" subtitle="Tippfreundlich, ruhig, klar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl">
            <div className="space-y-1.5">
              <Label htmlFor="demo-input">Name</Label>
              <Input id="demo-input" placeholder="Max Mustermann" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="demo-email">E-Mail</Label>
              <Input id="demo-email" type="email" placeholder="name@firma.de" />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="demo-search">Suche</Label>
              <SearchInput
                id="demo-search"
                placeholder="Wohnung, Zeitraum oder Ausstattung suchen"
              />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="demo-notes">Notizen</Label>
              <Textarea
                id="demo-notes"
                placeholder="Optionale Anmerkungen zur Buchung"
              />
            </div>
          </div>
        </Section>

        {/* Cards */}
        <Section
          title="Cards"
          subtitle="Hover die Karten an — sie heben sich leicht an"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="card-hover">
              <CardHeader>
                <CardSubtitle>Verfügbar</CardSubtitle>
                <CardTitle className="font-display">
                  Apartment Sinsheim Nord
                </CardTitle>
              </CardHeader>
              <CardBody className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <InfoChip>
                    <Icon as={Wifi} className="h-3.5 w-3.5" /> WLAN
                  </InfoChip>
                  <InfoChip>Küche</InfoChip>
                  <InfoChip>2 Personen</InfoChip>
                </div>
                <StatusBadge status="available" />
              </CardBody>
            </Card>

            <Card className="card-hover p-5 md:p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                Gesamtbuchungen
              </p>
              <div className="mt-2 flex items-end justify-between">
                <p className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-stone-900">
                  128
                </p>
                <Badge tone="success">+12 %</Badge>
              </div>
              <p className="mt-2 text-xs text-stone-500">Letzte 30 Tage</p>
            </Card>

            <Card className="card-hover">
              <CardBody className="space-y-3 text-center">
                <div className="mx-auto h-10 w-10 rounded-full bg-cream-100 grid place-items-center">
                  <Icon as={Sparkles} className="text-stone-500" />
                </div>
                <CardTitle className="font-display">Noch nichts hier</CardTitle>
                <CardSubtitle>
                  Du hast noch keine Buchungen. Such dir eine Wohnung und
                  reservier einen Zeitraum.
                </CardSubtitle>
                <div className="pt-2">
                  <Button>Jetzt buchen</Button>
                </div>
              </CardBody>
            </Card>
          </div>
        </Section>

        {/* Icons */}
        <Section title="Icon-Set" subtitle="Dünn, rund, freundlich">
          <div className="flex flex-wrap items-center gap-6 text-stone-700">
            {[
              { as: Home, label: "home" },
              { as: Key, label: "key" },
              { as: Sparkles, label: "sparkle" },
              { as: Mail, label: "mail" },
              { as: MapPin, label: "map-pin" },
              { as: Calendar, label: "calendar" },
              { as: Bookmark, label: "bookmark" },
              { as: Shield, label: "shield" },
              { as: User, label: "user" },
              { as: LogOut, label: "logout" },
              { as: Wifi, label: "wifi" },
            ].map(({ as, label }) => (
              <div
                key={label}
                className="flex flex-col items-center gap-1.5 min-w-16"
              >
                <Icon as={as} className="h-6 w-6" />
                <span className="text-xs text-stone-500">{label}</span>
              </div>
            ))}
          </div>
        </Section>
      </main>
    </>
  );
}

function Section({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="font-display text-3xl md:text-4xl font-semibold text-stone-900">
          {title}
        </h2>
        {subtitle ? (
          <p className="text-sm text-stone-500 mt-1">{subtitle}</p>
        ) : null}
      </div>
      <div className="rounded-3xl border border-cream-200 bg-white/70 backdrop-blur-sm shadow-cozy p-6 md:p-8">
        {children}
      </div>
    </section>
  );
}

function Swatch({ name, className }: { name: string; className: string }) {
  return (
    <div className="space-y-1.5">
      <div
        className={`h-16 rounded-2xl grid place-items-center text-xs font-semibold ${className}`}
      >
        Aa
      </div>
      <p className="text-xs font-mono text-stone-600">{name}</p>
    </div>
  );
}
