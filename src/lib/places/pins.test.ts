import assert from "node:assert/strict"
import { describe, test } from "node:test"
import { DEFAULT_FILTERS, filtersForSwitch } from "../filters.ts"
import { computePins } from "./pins.ts"
import { ideaMatchesQuery } from "./search.ts"
import type { Place } from "./types"

const DAY = 1440
// Saturday 26 Dec 2026, 16:20 in Surabaya
const AT = Date.parse("2026-12-26T09:20:00Z")

const place = (over: Partial<Place> = {}): Place => ({
  id: "p",
  googlePlaceId: null,
  name: "A place",
  address: null,
  lat: -7.26,
  lng: 112.75,
  category: null,
  kind: "food",
  forDates: false,
  durationMin: null,
  setting: null,
  bookAhead: false,
  estCost: null,
  timeZone: "Asia/Jakarta",
  status: "wishlist",
  hoursSource: "manual",
  // every day 10:00–17:30
  hours: Array.from({ length: 7 }, (_, d) => ({ open: d * DAY + 600, close: d * DAY + 1050 })),
  businessStatus: null,
  googleSyncedAt: null,
  priceLevel: null,
  priceGoogleLevel: null,
  priceManual: null,
  priceRange: null,
  tags: [],
  reviews: [],
  ...over,
})

const pins = (p: Place[], mode?: "food" | "date", over = {}) =>
  computePins(p, AT, null, { ...DEFAULT_FILTERS, ...over }, mode)

describe("computePins in the two lists", () => {
  test("Food never shows activities; Date shows them and food marked for both", () => {
    const all = [place({ id: "f" }), place({ id: "b", forDates: true }), place({ id: "a", kind: "activity" })]
    assert.deepEqual(pins(all).map((p) => p.place.id), ["f", "b"])
    assert.deepEqual(pins(all, "date").map((p) => p.place.id), ["b", "a"])
  })

  test("70 minutes left: enough for the default stay, not for a 90-minute visit", () => {
    const museum = place({ kind: "activity", durationMin: 90 })
    const [pin] = pins([museum], "date")
    assert.equal(pin.fits, false)
    assert.equal(pin.needs, 90)
    assert.equal(pin.state.status, "closing")
    assert.equal(pins([place({ kind: "activity" })], "date")[0].fits, true)
  })

  test("a short visit fits even when the filters' stay would not", () => {
    const [pin] = pins([place({ kind: "activity", durationMin: 30 })], "date", { stay: 90 })
    assert.equal(pin.fits, true)
  })

  test("in Food a place's own duration changes nothing", () => {
    const [pin] = pins([place({ forDates: true, durationMin: 180 })])
    assert.equal(pin.fits, true)
    assert.equal(pin.needs, null)
  })

  test("indoor and booking filters", () => {
    const list = [
      place({ id: "in", kind: "activity", setting: "indoor", bookAhead: true }),
      place({ id: "either", kind: "activity", setting: "either" }),
      place({ id: "out", kind: "activity", setting: "outdoor" }),
    ]
    const ids = (over: object) => pins(list, "date", over).filter((p) => p.matches).map((p) => p.place.id)
    assert.deepEqual(ids({ setting: "indoor" }), ["in", "either"])
    assert.deepEqual(ids({ noBooking: true }), ["either", "out"])
  })
})

test("switching lists keeps when and where, drops the rest", () => {
  const next = filtersForSwitch({ ...DEFAULT_FILTERS, from: 3, stay: 90, openOnly: true, tags: [1], price: [2], status: "visited" })
  assert.deepEqual(next, { ...DEFAULT_FILTERS, from: 3, stay: 90, openOnly: true })
})

test("ideas are searched by title and note", () => {
  const idea = { title: "Picnic at sunset", note: "Bring the mat" }
  assert.equal(ideaMatchesQuery(idea, "pic mat"), true)
  assert.equal(ideaMatchesQuery(idea, "museum"), false)
})
