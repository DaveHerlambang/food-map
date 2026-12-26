import type { Idea, Place } from "./types"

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
  return hasEveryWord(
    [place.name, ...place.tags.map((t) => t.name), ...place.reviews.map((r) => r.note ?? "")],
    query,
  )
}

/** The same search over an idea's title and note. */
export const ideaMatchesQuery = (idea: Pick<Idea, "title" | "note">, query: string): boolean =>
  hasEveryWord([idea.title, idea.note ?? ""], query)

function hasEveryWord(texts: string[], query: string): boolean {
  const haystack = foldText(texts.join(" "))
  return foldText(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word))
}
