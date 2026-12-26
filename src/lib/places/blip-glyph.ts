// No imports: unit-tested with `node --test`.

/** The symbol inside a place's blip on the Vice map. */
export type BlipGlyph =
  | "food"
  | "noodles"
  | "soup"
  | "pizza"
  | "pork"
  | "grill"
  | "seafood"
  | "bakery"
  | "coffee"
  | "drinks"
  | "dessert"
  | ActivityGlyph

/** What a place in Date mode is for. "ticket" is any activity. */
export type ActivityGlyph =
  | "museum"
  | "cinema"
  | "park"
  | "workshop"
  | "karaoke"
  | "arcade"
  | "sport"
  | "beach"
  | "shopping"
  | "ticket"

/** Matches any of `words` as a whole word (an optional plural "s" allowed), any case. */
const words = (...list: string[]) => new RegExp(`(?<![a-z])(?:${list.join("|")})s?(?![a-z])`)

/**
 * Words in a tag name that pick a glyph. The first rule any tag matches wins.
 *
 * Sweets and bakes come first: a place tagged dessert, ice cream or bakery
 * shows that, whatever else it serves. Then the dish (pork before noodles
 * before soup…), then coffee and drinks, and last the looser sweet words
 * ("es" alone is an iced drink, so it only counts once drinks are ruled out).
 */
const RULES: [BlipGlyph, RegExp][] = [
  ["dessert", words("dessert", "ice[ _-]?cream", "es krim", "gelato", "cake", "kue", "sweets?")],
  ["bakery", words("bakery", "roti", "bread", "pastry", "donut")],
  ["pork", words("pork", "babi", "b2", "bakkut", "bak kut teh", "char siu", "samcan")],
  ["pizza", words("pizza")],
  ["noodles", words("noodle", "mie", "mi", "bakmi", "ramen", "kwetiau", "pho", "udon", "soba", "laksa")],
  ["soup", words("soup", "sup", "sop", "soto", "rawon", "bakso", "tongseng")],
  ["seafood", words("seafood", "ikan", "fish", "udang", "kepiting", "crab", "cumi", "kerang")],
  ["grill", words("grill", "grilled", "sate", "satay", "bbq", "barbecue", "bakar", "panggang", "steak")],
  ["coffee", words("kopi", "coffee", "cafe", "café", "espresso")],
  ["drinks", words("drink", "bar", "juice", "jus", "tea", "teh", "boba", "wedang")],
  ["dessert", words("es", "martabak", "ronde", "ice")],
]

/**
 * The glyph for a place from its tag names. A place tinted as drink or
 * dessert that matches nothing gets "dessert", so it stays lilac like its pink
 * pin in the receipt theme; anything else is plain food.
 */
export function blipGlyph(tagNames: readonly string[], tinted = false): BlipGlyph {
  const names = tagNames.map((n) => n.toLowerCase())
  for (const [glyph, re] of RULES) {
    if (names.some((n) => re.test(n))) return glyph
  }
  return tinted ? "dessert" : "food"
}

/** Drinks and desserts are drawn lilac, everything else pink. */
export const isSweetOrDrink = (g: BlipGlyph) => g === "coffee" || g === "drinks" || g === "dessert"

const ACTIVITY_RULES: [ActivityGlyph, RegExp][] = [
  ["karaoke", words("karaoke")],
  ["cinema", words("cinema", "movie", "film", "bioskop", "theater", "theatre")],
  ["museum", words("museum", "gallery", "galeri", "exhibition", "pameran", "monument", "historical")],
  ["workshop", words("workshop", "craft", "pottery", "painting", "studio", "class", "kelas")],
  ["arcade", words("arcade", "amusement", "games?", "bowling", "timezone", "billiard", "playground")],
  ["beach", words("beach", "pantai", "sea", "swimming", "pool", "waterpark", "water park")],
  ["sport", words("sport", "badminton", "tennis", "futsal", "padel", "gym", "skating", "stadium", "climbing")],
  ["park", words("park", "taman", "garden", "picnic", "piknik", "zoo", "hiking", "forest")],
  ["shopping", words("shopping", "mall", "market", "pasar", "store", "bookstore", "thrift")],
]

/**
 * The glyph for an activity: from its tags first (what you called it), then
 * from Google's type for the place ("movie_theater"), else a ticket.
 */
export function activityGlyph(tagNames: readonly string[], googleType: string | null = null): ActivityGlyph {
  const names = tagNames.map((n) => n.toLowerCase())
  const type = googleType?.toLowerCase().replace(/_/g, " ")
  for (const texts of [names, type ? [type] : []]) {
    for (const [glyph, re] of ACTIVITY_RULES) {
      if (texts.some((t) => re.test(t))) return glyph
    }
  }
  return "ticket"
}
