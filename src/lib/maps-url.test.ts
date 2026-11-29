import assert from "node:assert/strict"
import { describe, test } from "node:test"
import { mapsPlaceUrl } from "./maps-url.ts"

describe("mapsPlaceUrl", () => {
  test("a Google place opens its place card", () => {
    const url = new URL(mapsPlaceUrl({ lat: -7.2575, lng: 112.7521, googlePlaceId: "ChIJabc123" }))
    assert.equal(url.origin + url.pathname, "https://www.google.com/maps/search/")
    assert.equal(url.searchParams.get("api"), "1")
    assert.equal(url.searchParams.get("query_place_id"), "ChIJabc123")
    // query is required by Google; the coordinates back it up
    assert.equal(url.searchParams.get("query"), "-7.2575,112.7521")
  })

  test("a place added by hand drops a pin at its coordinates", () => {
    const url = new URL(mapsPlaceUrl({ lat: -7.26, lng: 112.75, googlePlaceId: null }))
    assert.equal(url.searchParams.get("query"), "-7.26,112.75")
    assert.equal(url.searchParams.has("query_place_id"), false)
  })

  test("it never starts directions", () => {
    const url = mapsPlaceUrl({ lat: -7.26, lng: 112.75, googlePlaceId: "ChIJabc123" })
    assert.ok(!url.includes("/dir/"))
    assert.ok(!url.includes("destination"))
  })
})
