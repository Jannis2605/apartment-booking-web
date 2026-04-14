import Image from "next/image";

interface PhotoGalleryProps {
  photos: string[];
  alt: string;
}

/**
 * PhotoGallery — Airbnb-style 5-photo grid: one large hero on the left,
 * a 2x2 of thumbnails on the right.  On mobile it stacks into a vertical
 * scroll of square images.
 *
 * If fewer than 5 photos are provided, the layout gracefully falls back:
 *   1 photo  → single hero
 *   2-4      → hero + as many thumbnails as available (rest empty)
 */
export function PhotoGallery({ photos, alt }: PhotoGalleryProps) {
  if (photos.length === 0) {
    return (
      <div className="aspect-[2/1] w-full rounded-3xl bg-cream-100 grid place-items-center text-stone-500 text-sm">
        Keine Bilder hinterlegt
      </div>
    );
  }

  const [hero, ...rest] = photos;
  const thumbs = rest.slice(0, 4);

  return (
    <div className="rounded-3xl overflow-hidden border border-cream-200">
      {/* Mobile: vertical scrollable photo strip */}
      <div className="md:hidden flex overflow-x-auto snap-x snap-mandatory">
        {photos.map((url, i) => (
          <div
            key={i}
            className="relative shrink-0 w-full aspect-[4/3] snap-center"
          >
            <Image
              src={url}
              alt={`${alt} — Foto ${i + 1}`}
              fill
              sizes="100vw"
              className="object-cover"
              priority={i === 0}
            />
          </div>
        ))}
      </div>

      {/* Desktop: hero + 2x2 grid */}
      <div className="hidden md:grid grid-cols-2 gap-2 aspect-[2/1]">
        <div className="relative">
          <Image
            src={hero}
            alt={`${alt} — Hero-Foto`}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
            priority
          />
        </div>
        <div className="grid grid-cols-2 grid-rows-2 gap-2">
          {Array.from({ length: 4 }).map((_, i) => {
            const url = thumbs[i];
            return (
              <div
                key={i}
                className="relative bg-cream-100"
              >
                {url ? (
                  <Image
                    src={url}
                    alt={`${alt} — Foto ${i + 2}`}
                    fill
                    sizes="(min-width: 1024px) 25vw, 50vw"
                    className="object-cover"
                  />
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
