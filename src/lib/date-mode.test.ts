import assert from "node:assert/strict"
import { describe, test } from "node:test"
import {
  cleanDetails,
  costText,
  formatCost,
  formatDuration,
  ideaMatches,
  inMode,
  isEatery,
  joinMode,
  noteFromIdea,
  parseCost,
  placementFor,
  settingMatches,
  showInForNew,
  showInOf,
  sortIdeas,
} from "./date-mode.ts"

const food = { kind: "food", forDates: false } as const
const both = { kind: "food", forDates: true } as const
const activity = { kind: "activity", forDates: false } as const
const venue = { kind: "venue", forDates: false } as const

describe("the two lists", () => {
  test("a place is in Food, in Date, or in both", () => {
    assert.deepEqual([food, both, activity, venue].map((p) => inMode(p, "food")), [true, true, false, false])
    assert.deepEqual([food, both, activity, venue].map((p) => inMode(p, "date")), [false, true, true, false])
  })

  test("Show in round-trips", () => {
    for (const s of ["food", "date", "both"] as const) assert.equal(showInOf(placementFor(s)), s)
  })

  test("new places: somewhere to eat added in Date goes in both", () => {
    assert.equal(showInForNew("food", "museum"), "food")
    assert.equal(showInForNew("date", "museum"), "date")
    assert.equal(showInForNew("date", "coffee_shop"), "both")
    assert.equal(showInForNew("date", null), "date")
  })

  test("a place you already have joins the list you add it from", () => {
    assert.equal(joinMode(food, "date"), "both")
    assert.equal(joinMode(activity, "food"), "both")
    assert.equal(joinMode(venue, "food"), "food")
    assert.equal(joinMode(both, "date"), null)
    assert.equal(joinMode(food, "food"), null)
  })
})

describe("isEatery", () => {
  test("Google's food and drink types", () => {
    for (const t of ["restaurant", "sushi_restaurant", "cafe", "cat_cafe", "wine_bar", "bar_and_grill", "bakery"])
      assert.equal(isEatery(t), true, t)
    for (const t of ["museum", "park", "internet_cafe", "barber_shop", "movie_theater", "", null, undefined])
      assert.equal(isEatery(t), false, String(t))
  })
})

describe("durations and costs", () => {
  test("durations", () => {
    assert.deepEqual([30, 60, 90, 120, 180, 65].map(formatDuration), ["30M", "1H", "1H 30", "2H", "3H+", "1H 05"])
  })

  test("costs", () => {
    assert.equal(formatCost(300000), "RP 300.000")
    assert.equal(formatCost(0), "FREE")
    assert.equal(parseCost("Rp 300.000"), 300000)
    assert.equal(parseCost("0"), 0)
    assert.equal(parseCost("  "), null)
    assert.equal(parseCost("999999999999"), 100_000_000)
    assert.equal(costText(1250000), "1.250.000")
    assert.equal(costText(null), "")
  })
})

describe("cleanDetails", () => {
  const ok = { durationMin: 90, setting: "indoor", estCost: 0, bookAhead: true }
  test("keeps only what it knows", () => {
    assert.deepEqual(cleanDetails({ ...ok, extra: 1 }), ok)
    const none = { durationMin: null, setting: null, estCost: null, bookAhead: false }
    assert.deepEqual(cleanDetails(none), none)
  })
  test("refuses anything off", () => {
    for (const bad of [
      { ...ok, durationMin: 0 },
      { ...ok, durationMin: 1.5 },
      { ...ok, durationMin: "90" },
      { ...ok, setting: "roof" },
      { ...ok, estCost: -1 },
      { ...ok, estCost: 1e12 },
      { ...ok, bookAhead: "yes" },
      {},
      null,
    ])
      assert.equal(cleanDetails(bad), null)
  })
})

describe("ideas", () => {
  const idea = (over = {}) => ({ setting: null, doneAt: null, ...over })
  const filters = { setting: "any", status: "all", tags: [] as number[] } as const

  test("setting: either passes both, unknown passes neither", () => {
    assert.equal(settingMatches("either", "indoor"), true)
    assert.equal(settingMatches("outdoor", "indoor"), false)
    assert.equal(settingMatches(null, "indoor"), false)
    assert.equal(settingMatches(null, "any"), true)
  })

  test("filters", () => {
    assert.equal(ideaMatches(idea(), filters), true)
    assert.equal(ideaMatches(idea(), { ...filters, tags: [1] }), false)
    assert.equal(ideaMatches(idea(), { ...filters, status: "visited" }), false)
    assert.equal(ideaMatches(idea({ doneAt: "2026-12-01" }), { ...filters, status: "visited" }), true)
    assert.equal(ideaMatches(idea({ doneAt: "2026-12-01" }), { ...filters, status: "wishlist" }), false)
  })

  test("to do first, newest first; done last", () => {
    const list = [
      { id: "old", doneAt: null, createdAt: "2026-12-01" },
      { id: "done", doneAt: "2026-12-20", createdAt: "2026-12-10" },
      { id: "new", doneAt: null, createdAt: "2026-12-15" },
    ]
    assert.deepEqual(sortIdeas(list).map((i) => i.id), ["new", "old", "done"])
  })

  test("what an idea leaves on its place", () => {
    const picnic = { title: "Picnic", note: "Bring the mat" }
    assert.equal(noteFromIdea(picnic, "City Park", null), "Picnic\nBring the mat")
    assert.equal(noteFromIdea(picnic, "City Park", "Nice trees"), "Nice trees\nPicnic\nBring the mat")
    assert.equal(noteFromIdea({ title: "city park", note: null }, "City Park", null), "")
  })
})
