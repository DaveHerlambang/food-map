import assert from "node:assert/strict"
import { describe, test } from "node:test"
import { activityGlyph, blipGlyph, isSweetOrDrink } from "./blip-glyph.ts"

describe("blipGlyph", () => {
  test("picks from the tag names, any case", () => {
    assert.equal(blipGlyph(["Bakmi"]), "noodles")
    assert.equal(blipGlyph(["soto", "warung"]), "soup")
    assert.equal(blipGlyph(["pizza"]), "pizza")
    assert.equal(blipGlyph(["babi panggang"]), "pork")
    assert.equal(blipGlyph(["sate"]), "grill")
    assert.equal(blipGlyph(["seafood"]), "seafood")
    assert.equal(blipGlyph(["cafe", "late night"]), "coffee")
    assert.equal(blipGlyph(["dessert"]), "dessert")
  })

  test("dessert, ice cream and bakery come first, whatever else the place serves", () => {
    assert.equal(blipGlyph(["pork", "dessert"]), "dessert")
    assert.equal(blipGlyph(["dessert", "pork"]), "dessert")
    assert.equal(blipGlyph(["bakmi", "ice cream"]), "dessert")
    assert.equal(blipGlyph(["pork", "bakery"]), "bakery")
    assert.equal(blipGlyph(["soto", "roti"]), "bakery")
    assert.equal(blipGlyph(["roti bakar"]), "bakery") // bread first, not "bakar" (grill)
    assert.equal(blipGlyph(["kopi", "cake"]), "dessert")
  })

  test("ice cream in any spelling", () => {
    assert.equal(blipGlyph(["ice cream"]), "dessert")
    assert.equal(blipGlyph(["icecream"]), "dessert")
    assert.equal(blipGlyph(["Ice-Cream"]), "dessert")
    assert.equal(blipGlyph(["es krim"]), "dessert")
    assert.equal(blipGlyph(["gelato"]), "dessert")
  })

  test("otherwise the dish wins over drinks", () => {
    assert.equal(blipGlyph(["kopi", "bakmi"]), "noodles")
    assert.equal(blipGlyph(["grill", "kopi"]), "grill")
    assert.equal(blipGlyph(["warung", "pork"]), "pork")
  })

  test('"es" alone is an iced drink, "es campur" still a dessert', () => {
    assert.equal(blipGlyph(["es teh"]), "drinks")
    assert.equal(blipGlyph(["es teh", "pork"]), "pork")
    assert.equal(blipGlyph(["es campur"]), "dessert")
    assert.equal(blipGlyph(["es"]), "dessert")
  })

  test("words only match whole: rice is not ice, noodles is not es", () => {
    assert.equal(blipGlyph(["rice"]), "food")
    assert.equal(blipGlyph(["fried rice", "pork"]), "pork")
    assert.equal(blipGlyph(["rice"], false), "food")
    assert.equal(blipGlyph(["noodles"]), "noodles")
    assert.equal(blipGlyph(["javanese"]), "food")
    assert.equal(blipGlyph(["semi"]), "food") // "mi" inside a word
    assert.equal(blipGlyph(["es campur"]), "dessert")
    assert.equal(blipGlyph(["ice cream"]), "dessert")
  })

  test("plurals count", () => {
    assert.equal(blipGlyph(["desserts"]), "dessert")
    assert.equal(blipGlyph(["drinks"]), "drinks")
  })

  test("no match: plain food, or dessert when the place is tinted", () => {
    assert.equal(blipGlyph(["warung", "javanese"]), "food")
    assert.equal(blipGlyph([]), "food")
    assert.equal(blipGlyph(["street food"], true), "dessert")
  })

  test("drinks and desserts are the lilac ones", () => {
    assert.equal(isSweetOrDrink("coffee"), true)
    assert.equal(isSweetOrDrink("dessert"), true)
    assert.equal(isSweetOrDrink("noodles"), false)
  })
})

describe("activityGlyph", () => {
  test("tags first, then Google's type, else a ticket", () => {
    assert.equal(activityGlyph(["museum"]), "museum")
    assert.equal(activityGlyph(["picnic"]), "park")
    assert.equal(activityGlyph([], "movie_theater"), "cinema")
    assert.equal(activityGlyph(["workshop"], "art_gallery"), "workshop")
    assert.equal(activityGlyph(["cozy"], "shopping_mall"), "shopping")
    assert.equal(activityGlyph(["cozy"], null), "ticket")
  })

  test("words only match whole: a parking lot is not a park", () => {
    assert.equal(activityGlyph([], "parking"), "ticket")
    assert.equal(activityGlyph([], "amusement_park"), "arcade")
  })
})
