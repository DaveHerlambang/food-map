import assert from "node:assert/strict"
import { describe, test } from "node:test"
import { foldText, matchesQuery } from "./search.ts"

const tag = (name: string) => ({ id: 1, name, emoji: "", category: "type" as const, tintsPin: false })
const place = (name: string, tags: string[] = [], notes: (string | null)[] = []) => ({
  name,
  tags: tags.map(tag),
  reviews: notes.map((note) => ({ userId: "u", rating: null, note })),
})

describe("matchesQuery", () => {
  test("finds a place by part of its name, whatever the case", () => {
    assert.ok(matchesQuery(place("Bakmi Gang Sempit"), "bakmi"))
    assert.ok(matchesQuery(place("Bakmi Gang Sempit"), "BAK"))
    assert.ok(!matchesQuery(place("Bakmi Gang Sempit"), "soto"))
  })

  test("finds a place by its tags and by what a review's note says", () => {
    assert.ok(matchesQuery(place("Depot Ayu", ["pork", "chinese"]), "pork"))
    assert.ok(matchesQuery(place("Warung Bu Lastri", [], [null, "The sambal is the point."]), "sambal"))
  })

  test("every word has to be there, in any order and any field", () => {
    const p = place("Kopi Sudut", ["late night"], ["quiet after 11"])
    assert.ok(matchesQuery(p, "kopi quiet"))
    assert.ok(matchesQuery(p, "night  kopi"))
    assert.ok(!matchesQuery(p, "kopi pork"))
  })

  test("accents don't matter", () => {
    assert.ok(matchesQuery(place("Café Tunjungan"), "cafe"))
    assert.ok(matchesQuery(place("Cafe Tunjungan"), "café"))
    assert.equal(foldText("Crème Brûlée"), "creme brulee")
  })

  test("an empty query matches everything", () => {
    assert.ok(matchesQuery(place("Anything"), ""))
    assert.ok(matchesQuery(place("Anything"), "   "))
  })
})
