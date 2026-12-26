import type { BlipGlyph } from "@/lib/places/blip-glyph"

/** The map pin every blip is drawn on, in an 84 × 80 box: head centred on (42, 34), tip at (42, 66). */
export const PIN = "M42 15c-11.6 0-20 8.4-20 19.4 0 13.6 20 31.6 20 31.6s20-18 20-31.6C62 23.4 53.6 15 42 15z"

/**
 * Vice theme symbols: one line weight (2.4 on a 24 grid), round ends, so they
 * stay readable at 16 px inside a blip. Drawn for this app.
 */
export const GLYPHS: Record<BlipGlyph, string> = {
  food: "M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 0-3 3-3 6s1 4 3 4v8",
  noodles: "M3 11h18a9 9 0 0 1-18 0zM12 8l8-6M9 8l9-7M6 14.5c1.5-1 3 1 4.5 0s3 1 4.5 0 2.5 1 3 0",
  soup: "M3 12h18a9 9 0 0 1-18 0zM14 12l4.6-8.4a1.6 1.6 0 0 1 2.8 1.6L17 12M7 9c0-1.4 1.4-1.6 1.4-3.2",
  pizza: "M12 21L3.5 6.5a17 17 0 0 1 17 0zM5.4 9.8a13 13 0 0 1 13.2 0M10 12.5h.01M14 12.5h.01M12 16.5h.01",
  pork: "M6.5 7.5L5 3l4.5 2.4M17.5 7.5L19 3l-4.5 2.4M12 20.5c-4.4 0-8-3.1-8-7.5S7.6 5.5 12 5.5s8 3.1 8 7.5-3.6 7.5-8 7.5zM9.5 14h5a1.5 1.5 0 0 1 0 3h-5a1.5 1.5 0 0 1 0-3zM11 15.5h.01M13 15.5h.01M9 10.5h.01M15 10.5h.01",
  grill: "M4 20L20 4M7 13l4 4M10 10l4 4M13 7l4 4",
  seafood: "M3 12c3-5 9-6 13-2l5-3v10l-5-3c-4 4-10 3-13-2zM8 11v.5",
  bakery: "M5 11a7 5 0 0 1 14 0v8H5zM9 9v3M12 8v3M15 9v3",
  coffee: "M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 11h1.5a2.5 2.5 0 0 1 0 5H16M8 3v3M12 3v3",
  drinks: "M6 4h12l-2 17H8zM7 9h10M14 4l2-3",
  dessert: "M7 10a5 5 0 0 1 10 0M6 10h12l-6 11z",
  museum: "M3 21h18M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 2.5l9 5.5H3z",
  cinema: "M4 9h16v11H4zM4 9l1-4 15-1.5V7.5L4 9M9 4.6l2 3.6M14.5 4l2 3.6M10.5 12.5v4l3.5-2z",
  park: "M12 22v-5M12 2l5 6h-3l4 5h-3l3 4H6l3-4H6l4-5H7z",
  workshop: "M8 3h8M9 3c0 4-4 5-4 10 0 4 3 8 7 8s7-4 7-8c0-5-4-6-4-10M5.5 11h13",
  karaoke: "M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v3",
  arcade: "M12 12V7M12 2.5a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4zM5 12h14v8H5zM8.5 16h.01M15.5 16h.01",
  sport: "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM5.6 5.6c3.6 3.6 3.6 9.2 0 12.8M18.4 5.6c-3.6 3.6-3.6 9.2 0 12.8",
  beach: "M3 11a9 8 0 0 1 18 0zM12 11v9M12 3v-1M4 21c1.6-1.4 3.2-1.4 4.8 0s3.2 1.4 4.8 0 3.2-1.4 4.8 0",
  shopping: "M5 8h14l1 13H4zM8.5 11V7a3.5 3.5 0 0 1 7 0v4",
  ticket: "M3 7h18v3.5a2 2 0 0 0 0 3V17H3v-3.5a2 2 0 0 0 0-3zM14 7v2M14 11v2M14 15v2",
}

/** A plump heart (24 grid), the one heart shape of the theme. */
export const HEART =
  "M12 21.5C6 17.6 2 13.9 2 9.2 2 5.9 4.6 3.5 7.6 3.5c1.9 0 3.4.9 4.4 2.4 1-1.5 2.5-2.4 4.4-2.4 3 0 5.6 2.4 5.6 5.7 0 4.7-4 8.4-10 12.3z"

/** One heart, filled pink or an empty outline. */
export function Heart({ filled = true, size = 16 }: { filled?: boolean; size?: number }) {
  return (
    <svg
      aria-hidden
      width={size}
      height={Math.round((size * 19) / 21)}
      viewBox="1.5 3 21 19"
      className="block shrink-0 overflow-visible"
    >
      <path
        d={HEART}
        className={filled ? "fill-primary stroke-none" : "fill-none stroke-heart-empty"}
        strokeWidth={filled ? 0 : 2}
      />
    </svg>
  )
}

/** A rating out of five as hearts: in the Vice theme, five stars are five hearts. */
export function Hearts({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <span role="img" aria-label={`${rating} of 5 hearts`} className="inline-flex items-center gap-[3px]">
      {[1, 2, 3, 4, 5].map((n) => (
        <Heart key={n} filled={n <= rating} size={size} />
      ))}
    </span>
  )
}
