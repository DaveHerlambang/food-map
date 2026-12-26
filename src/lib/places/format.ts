import { formatKm } from "@/lib/geo"
import { formatDuration } from "@/lib/date-mode"
import { DAY, formatClock, type OpenState } from "@/lib/hours"
import type { Pin } from "./pins"

const DAY_NAMES = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"]

/** Visual treatment of a status on the receipt. */
export type Tone = "open" | "soon" | "closed" | "unknown"

/** "SAT " when the next opening isn't today, else "". */
function opensDay(state: Extract<OpenState, { status: "closed" }>, t: number): string {
  if (state.opensAt === null || state.opensIn === null) return ""
  const minutesLeftToday = DAY - (t % DAY)
  return state.opensIn < minutesLeftToday ? "" : `${DAY_NAMES[Math.floor(state.opensAt / DAY)]} `
}

/**
 * Receipt status line, e.g. "OPEN TIL 02:00", "CLOSES 22:45 · TOO SHORT",
 * "VOID · OPENS 06:00". `fits` = open for the whole stay after arrival; when a
 * place's own duration decided that, the line says it: "CLOSES 17:00 · NEEDS 1H 30".
 */
export function receiptStatus(state: OpenState, t: number, fits: boolean, needs: number | null = null): { tone: Tone; text: string } {
  const short = needs === null ? "TOO SHORT" : `NEEDS ${formatDuration(needs)}`
  switch (state.status) {
    case "unknown":
      return { tone: "unknown", text: "HOURS UNKNOWN" }
    case "closed":
      return state.opensAt === null
        ? { tone: "closed", text: "VOID · CLOSED ALL WEEK" }
        : { tone: "closed", text: `VOID · OPENS ${opensDay(state, t)}${formatClock(state.opensAt)}` }
    case "open":
      if (state.closesAt === null) return { tone: "open", text: "OPEN 24 HOURS" }
      return fits
        ? { tone: "open", text: `OPEN TIL ${formatClock(state.closesAt)}` }
        : { tone: "soon", text: `CLOSES ${formatClock(state.closesAt)} · ${short}` }
    case "closing":
      return {
        tone: "soon",
        text: `CLOSES ${formatClock(state.closesAt ?? 0)}${fits ? "" : ` · ${short}`}`,
      }
  }
}

/**
 * Status line for a pin. Google's "closed for good / for now" wins over the
 * opening hours, which may still be on file.
 */
export function pinStatus(pin: Pick<Pin, "state" | "t" | "fits" | "needs" | "closure">): {
  tone: Tone
  text: string
} {
  if (pin.closure === "permanent") return { tone: "closed", text: "VOID · CLOSED FOR GOOD" }
  if (pin.closure === "temporary") return { tone: "closed", text: "VOID · TEMPORARILY CLOSED" }
  return receiptStatus(pin.state, pin.t, pin.fits, pin.needs)
}

/** Time part of a map pin: until when you can go. */
export function pinLabel(state: OpenState): string {
  switch (state.status) {
    case "open":
      return state.closesAt === null ? "24H" : formatClock(state.closesAt)
    case "closing":
      return formatClock(state.closesAt ?? 0)
    case "closed":
      return "CLOSED"
    case "unknown":
      return "--:--"
  }
}

/** The header line of a pin, as [left, right]: "TIL 02:00", "OPEN 24H", "CLOSED", "HOURS ?". */
export function pinHeader(state: OpenState): [string, string | null] {
  switch (state.status) {
    case "open":
      return state.closesAt === null ? ["OPEN", "24H"] : ["TIL", formatClock(state.closesAt)]
    case "closing":
      return ["TIL", formatClock(state.closesAt ?? 0)]
    case "closed":
      return ["CLOSED", null]
    case "unknown":
      return ["HOURS", "?"]
  }
}

/** "1.2KM", "350M" */
export const receiptKm = (km: number) => formatKm(km).replace(" ", "").toUpperCase()

/** "TUE 24 NOV · 22:00" in the device's time zone. */
export function receiptDate(d: Date): string {
  const date = d
    .toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })
    .replace(",", "")
    .toUpperCase()
  return `${date} · ${clock(d)}`
}

/** "22:04" for a Date in the device's time zone. */
export const clock = (d: Date) =>
  `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`
