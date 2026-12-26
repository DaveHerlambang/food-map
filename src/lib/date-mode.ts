// Only imports types: unit-tested with `node --test`.
import type { Idea, Place, PlaceKind, Setting, ShowIn } from "./places/types"

/**
 * The map has two lists over the same map, starting point and clock: Food
 * (where to eat) and Date (what to do). A place is in one or both.
 */
export const MAP_MODES = ["food", "date"] as const
export type MapMode = (typeof MAP_MODES)[number]

export const isMapMode = (v: unknown): v is MapMode => v === "food" || v === "date"

type Placement = Pick<Place, "kind" | "forDates">

export function inMode(place: Placement, mode: MapMode): boolean {
  return mode === "food" ? place.kind === "food" : place.kind === "activity" || (place.kind === "food" && place.forDates)
}

/** The edit form's "Show in". */
export function showInOf(place: Placement): ShowIn {
  if (place.kind === "activity") return "date"
  return place.forDates ? "both" : "food"
}

export function placementFor(showIn: ShowIn): { kind: PlaceKind; forDates: boolean } {
  return showIn === "date" ? { kind: "activity", forDates: false } : { kind: "food", forDates: showIn === "both" }
}

/** Google's place types for somewhere to eat or drink ("sushi_restaurant", "coffee_shop", "bar"). */
const EATERY =
  /(^|_)(restaurant|cafe|cafeteria|coffee_shop|bar|bar_and_grill|pub|bakery|diner|deli|food_court|steak_house|tea_house|bagel_shop|donut_shop|dessert_shop|ice_cream_shop|juice_shop|acai_shop|sandwich_shop|chocolate_shop|candy_store|confectionery|meal_takeaway|meal_delivery)$/

export const isEatery = (googleType: string | null | undefined): boolean =>
  typeof googleType === "string" && googleType !== "internet_cafe" && EATERY.test(googleType)

/** Where a new Google place goes: added in Date, somewhere to eat is worth having in both. */
export function showInForNew(mode: MapMode, googleType: string | null | undefined): ShowIn {
  if (mode === "food") return "food"
  return isEatery(googleType) ? "both" : "date"
}

/** Adding a place you already have, from the other list: it joins this one too. null = already here. */
export const joinMode = (place: Placement, mode: MapMode): ShowIn | null =>
  inMode(place, mode) ? null : place.kind === "venue" && mode === "food" ? "food" : "both"

/** Minutes offered for "how long you need"; 180 stands for three hours or more. */
export const DURATIONS = [30, 60, 90, 120, 180] as const
export const SETTINGS = ["indoor", "outdoor", "either"] as const

/** "30M", "1H", "1H 30", "3H+". */
export function formatDuration(min: number): string {
  if (min === 180) return "3H+"
  const h = Math.floor(min / 60)
  const m = min % 60
  if (h === 0) return `${m}M`
  return m === 0 ? `${h}H` : `${h}H ${String(m).padStart(2, "0")}`
}

export const MAX_COST = 100_000_000

const dots = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".")

/** "RP 300.000", or "FREE" for 0. */
export const formatCost = (rupiah: number): string => (rupiah === 0 ? "FREE" : `RP ${dots(rupiah)}`)

/** What is in the cost field, read back as rupiah: only its digits count. Empty = not known. */
export function parseCost(text: string): number | null {
  const digits = text.replace(/\D/g, "")
  return digits === "" ? null : Math.min(MAX_COST, Number(digits))
}

/** The cost field while typing: "300000" shows as "300.000". */
export const costText = (rupiah: number | null): string => (rupiah === null ? "" : dots(rupiah))

export type DateDetails = {
  durationMin: number | null
  setting: Setting | null
  estCost: number | null
  bookAhead: boolean
}

export const NO_DETAILS: DateDetails = { durationMin: null, setting: null, estCost: null, bookAhead: false }

/** Details from the client, checked; null if anything is off. */
export function cleanDetails(input: unknown): DateDetails | null {
  if (input === null || typeof input !== "object") return null
  const { durationMin, setting, estCost, bookAhead } = input as Record<string, unknown>
  const whole = (v: unknown, min: number, max: number) => Number.isInteger(v) && (v as number) >= min && (v as number) <= max
  if (durationMin !== null && !whole(durationMin, 1, 1440)) return null
  if (setting !== null && !(SETTINGS as readonly unknown[]).includes(setting)) return null
  if (estCost !== null && !whole(estCost, 0, MAX_COST)) return null
  if (typeof bookAhead !== "boolean") return null
  return { durationMin, setting, estCost, bookAhead } as DateDetails
}

/** A place or idea that works either way passes both; one that doesn't say passes neither. */
export const settingMatches = (setting: Setting | null, wanted: "any" | "indoor" | "outdoor"): boolean =>
  wanted === "any" || setting === "either" || setting === wanted

/** Ideas have no tags, so a tag filter leaves them out; wishlist = to do, visited = done. */
export function ideaMatches(
  idea: Pick<Idea, "setting" | "doneAt">,
  filters: { setting: "any" | "indoor" | "outdoor"; status: "all" | "wishlist" | "visited"; tags: number[] },
): boolean {
  return (
    settingMatches(idea.setting, filters.setting) &&
    filters.tags.length === 0 &&
    (filters.status === "all" || (filters.status === "visited") === (idea.doneAt !== null))
  )
}

/** To do first, newest first; then what is done, latest first. */
export function sortIdeas<T extends Pick<Idea, "doneAt" | "createdAt">>(ideas: readonly T[]): T[] {
  return [...ideas].sort(
    (a, b) =>
      Number(a.doneAt !== null) - Number(b.doneAt !== null) ||
      (b.doneAt ?? b.createdAt).localeCompare(a.doneAt ?? a.createdAt),
  )
}

/**
 * The note an idea leaves behind once it has a place: its title (unless the
 * place is called the same) and its note, under whatever was already written.
 */
export function noteFromIdea(idea: Pick<Idea, "title" | "note">, placeName: string, existing: string | null): string {
  const same = idea.title.trim().toLowerCase() === placeName.trim().toLowerCase()
  return [existing, same ? null : idea.title, idea.note]
    .map((s) => s?.trim())
    .filter(Boolean)
    .join("\n")
    .slice(0, 2000)
}
