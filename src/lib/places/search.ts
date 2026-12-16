import type { Place } from "./types"

/** Lowercase, accents dropped: "Café" and "cafe" are the same word. */
export function foldText(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()
}

/**
 * Whether a place matches what was typed in the list's search: every word must
 * appear somewhere in its name, its tags or a review's note, as part of a word
 * ("bak" finds "Bakmi"). Case and accents don't matter. An empty query matches
 * everything.
 */
export function matchesQuery(place: Pick<Place, "name" | "tags" | "reviews">, query: string): boolean {
  const words = foldText(query).split(/\s+/).filter(Boolean)
  if (words.length === 0) return true
  const haystack = foldText(
    [place.name, ...place.tags.map((t) => t.name), ...place.reviews.map((r) => r.note ?? "")].join(" "),
  )
  return words.every((word) => haystack.includes(word))
}
