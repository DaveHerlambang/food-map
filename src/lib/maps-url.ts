// No imports: unit-tested with `node --test`.

/**
 * Google Maps link that SHOWS a place (its card, with the pin), without
 * starting directions: whoever opens it picks "Directions" themselves, from
 * whichever starting point and travel mode they want. It opens the Maps app
 * where it is installed. No API, so no cost.
 *
 * With a Google place id the place card opens (hours, photos, reviews).
 * `query` is required either way; the coordinates are the fallback, so a place
 * that has no id (added by hand), or whose id Google no longer knows, still
 * lands on a pin at the right spot.
 * https://developers.google.com/maps/documentation/urls/get-started#search-action
 */
export function mapsPlaceUrl(place: { lat: number; lng: number; googlePlaceId: string | null }): string {
  const params = new URLSearchParams({ api: "1", query: `${place.lat},${place.lng}` })
  if (place.googlePlaceId) params.set("query_place_id", place.googlePlaceId)
  return `https://www.google.com/maps/search/?${params}`
}
