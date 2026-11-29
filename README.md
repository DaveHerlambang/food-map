# Food Map

A mobile-first web app that answers one question late at night: **which of the places I've curated are open right now (or at a time I choose), and how far are they?**

It shows only a hand-picked list of food places on a map, and checks each one's opening hours against *when you would arrive*, not just the current time. It is built to feel like a cashier's receipt: every place is a tiny receipt on the map, and every screen is paper and ink.

<p align="center">
  <img src="docs/screenshots/web/map.webp" alt="Food Map in a wide browser window: the receipt panel with the list of places on the left, the map with a mini receipt for every place on the right" width="68%">
  &nbsp;
  <img src="docs/screenshots/mobile/map.webp" alt="Food Map on a phone: the map with stacks of receipts where pins would overlap, and the sheet with the time buttons below" width="24%">
</p>

**Private by design.** Sign-ups are off: the people who may sign in are added by hand in the database dashboard, and row-level security keeps everything else out. No ads, no analytics.

- Product rules and the version history: [`SPEC.md`](SPEC.md)
- Rules for contributors and AI agents: [`AGENTS.md`](AGENTS.md)

> The screenshots below show the real interface with **made-up places and people**. They were taken from the real app's components fed with sample data, so nothing in them is real. Map data © Google.

## Features at a glance

| | |
|---|---|
| **Open at arrival** | A place counts as open only if it is open when you get there *and* stays open for your whole stay (45 minutes by default). Pick "now", a quick time, or any date and time. |
| **Distance** | From your GPS position or a saved starting point (home, work, …), with a rough trip time. |
| **Pins are receipts** | Closing time in the header (lime when open, red when closing soon, muted when closed), the name, and a visited or wishlist mark. Drink and dessert places are tinted pink. |
| **No clutter** | On phones, pins that would overlap pile up into one stack of receipts; tap it to zoom in. |
| **Your own list** | Add places from a Google search, or by hand when a place isn't on Google. Tags in groups (type, cuisine, ambient), a price level, a status. |
| **Hours you can trust** | Hours come from Google and refresh on their own, or are set by hand with an editor. Hours set by hand are never overwritten. |
| **Per-member ratings** | Each member has their own stars and note on a place, can read the others', and can change only their own. |
| **Filters** | Open only, how long you want to stay, visited or wishlist, price, tags. |
| **Two layouts** | A bottom sheet on phones; a receipt panel beside the map on wide screens. |
| **Light and dark map** | Both in the same receipt palette. |
| **Installable** | Add it to the home screen to open full screen with a splash screen. |
| **Export** | Everything you have saved, in one JSON file. |

## A tour

### The map

<table>
  <tr>
    <td width="33%"><img src="docs/screenshots/mobile/map.webp" alt="The map on a phone"></td>
    <td width="33%"><img src="docs/screenshots/mobile/list.webp" alt="The sheet pulled up to show the list"></td>
    <td width="33%"><img src="docs/screenshots/mobile/place.webp" alt="One place's receipt"></td>
  </tr>
  <tr>
    <td valign="top"><b>What's open, where.</b> Every place is a mini receipt. The black band says when it closes: <b>TIL 03:00</b> on lime-green text means open until then, red means <b>closing soon</b>, a muted <b>CLOSED</b> or <b>HOURS ?</b> (hours unknown) steps back. The footer says visited (check) or wishlist (bookmark). A stack of receipts such as <b>3 OPEN · 3 PLACES</b> stands for pins that would overlap; tap it to zoom in. The sheet below keeps the time buttons, the count of open places, the nearest one, the filters and the add button within thumb reach.</td>
    <td valign="top"><b>The list.</b> Pull the sheet up for every place, nearest first (or open latest, or A–Z). Each row says how far it is, whether it is open at your arrival and until when, the trip in minutes, the price level and your status. It is the same data as the map, in the order you'd decide in.</td>
    <td valign="top"><b>One place.</b> Whether it is open at your arrival, when it closes and when you'd get there, the distance from your starting point, the price (with Google's range), the hours for that weekday, then each member's stars and note. <b>Open in Google Maps</b> shows the place there; you choose the directions yourself. The bar at the bottom says when Google's data was last refreshed, with a Refresh button.</td>
  </tr>
</table>

### When, how long, how far

<table>
  <tr>
    <td width="33%"><img src="docs/screenshots/mobile/time.webp" alt="A chosen time on the time buttons"></td>
    <td width="33%"><img src="docs/screenshots/mobile/filters.webp" alt="The filters"></td>
    <td width="33%"><img src="docs/screenshots/mobile/from.webp" alt="Choosing where distances are measured from"></td>
  </tr>
  <tr>
    <td valign="top"><b>Any time, not just now.</b> NOW, three quick times and a clock for any date and time. The chosen time is printed on the receipt (<b>WED 2 DEC · 22:00 · STAY 45 MIN</b>) and every place is checked against it: when you would <i>arrive</i>, not when you leave the house.</td>
    <td valign="top"><b>Filters.</b> Show all places or <b>open only</b>; <b>time to eat</b>, how long a place has to stay open after you arrive (any, 30, 45, 60 or 90 minutes); visited or wishlist; price level; and tags in groups. Reset clears them, Done closes the sheet. The filters live in the address, so a link keeps them.</td>
    <td valign="top"><b>Distances from.</b> Your phone's GPS (<b>Here</b>) or a saved location, each with its own icon (home, work, campus, gym, family, café, favorite). Save a location from a search or from where you are, change its icon with the pencil, delete it with the bin. The chosen one shows on the map as a stamp with its name.</td>
  </tr>
</table>

### Adding and editing places

<table>
  <tr>
    <td width="33%"><img src="docs/screenshots/mobile/add.webp" alt="Adding a place"></td>
    <td width="33%"><img src="docs/screenshots/mobile/pinpicker.webp" alt="Placing a pin for a place that isn't on Google"></td>
    <td width="33%"><img src="docs/screenshots/mobile/edit.webp" alt="Editing a place"></td>
  </tr>
  <tr>
    <td valign="top"><b>Add a place.</b> Search Google, tap a result, and it is printed on your map with its hours, price and address. A place that is already on your list is not added twice; you are shown the existing one instead. Another branch of the same restaurant counts as a different place. The dashed button is for places Google doesn't know.</td>
    <td valign="top"><b>Not on Google? Add it yourself.</b> Move the map under the centre pin, name the place, then give it opening hours (or skip them: it is shown as hours unknown). Such a place is never refreshed from Google.</td>
    <td valign="top"><b>Edit.</b> Status (wishlist or visited), <b>your</b> rating and note, a price level (<b>Auto</b> follows Google's, or set it by hand), and tags grouped by type, cuisine and ambient, with a new tag in two taps. Deleting a place needs a second tap.</td>
  </tr>
</table>

### Opening hours

<table>
  <tr>
    <td width="33%"><img src="docs/screenshots/mobile/hours.webp" alt="The opening hours editor"></td>
    <td valign="top"><b>Hours you can set yourself.</b> For any place, whether it came from Google or you added it by hand. One set of <b>usual hours</b> (or <b>24 hours</b>, or a <b>second shift</b>), the days it is <b>open on</b>, and a card for each group of days that <b>differ</b> (here Friday and Saturday close at 01:00). A closing time at or before the opening time runs into the next day and is marked <b>NEXT DAY</b>. Hours set by hand are never overwritten by Google; <b>Use Google's hours again</b> hands a Google place back.</td>
  </tr>
</table>

### Menu, light map and the rest

<table>
  <tr>
    <td width="33%"><img src="docs/screenshots/mobile/menu.webp" alt="The menu on the map"></td>
    <td width="33%"><img src="docs/screenshots/mobile/light.webp" alt="The light map"></td>
    <td width="33%"><img src="docs/screenshots/mobile/error.webp" alt="The error screen"></td>
  </tr>
  <tr>
    <td valign="top"><b>The menu.</b> The three dots on the map keep what you rarely need: <b>Light map</b> or <b>Dark map</b>, <b>Export data</b> (everything you saved as one JSON file; on an iPhone it opens the share sheet so you can save it to Files), and <b>Sign out</b>.</td>
    <td valign="top"><b>The light map.</b> The same screen on the light map style, for daylight. The choice is remembered on that device.</td>
    <td valign="top"><b>When something breaks.</b> A voided receipt with a retry instead of a bare error screen. A page that doesn't exist gets a receipt of its own (below).<br><br><img src="docs/screenshots/mobile/notfound.webp" alt="The not-found screen" width="60%"></td>
  </tr>
</table>

### On a wide screen

From 1024 px wide the bottom sheet becomes a **receipt panel** beside the map, and the same drawers open centred. The panel can be hidden to see the whole map.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/web/map.webp" alt="Wide layout: the list and the map"></td>
    <td width="50%"><img src="docs/screenshots/web/place.webp" alt="Wide layout: a place's receipt in the panel"></td>
  </tr>
  <tr>
    <td valign="top"><b>List and map side by side.</b> Nothing is clustered here: every pin is a full receipt, with its name, closing time and visited or wishlist line. Choosing a place on the map or in the list is the same thing.</td>
    <td valign="top"><b>A place in the panel.</b> The same details as on the phone, in a taller column: status, arrival, distance, price, hours for the weekday, both members' stars and notes, and when Google's data was last refreshed.</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/web/filters.webp" alt="Wide layout: the filters"></td>
    <td width="50%"><img src="docs/screenshots/web/hours.webp" alt="Wide layout: the hours editor"></td>
  </tr>
  <tr>
    <td valign="top"><b>Filters</b> in a receipt in the middle of the screen, the same options as on the phone.</td>
    <td valign="top"><b>The hours editor</b>, with all groups of days visible at once.</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/web/light.webp" alt="Wide layout on the light map"></td>
    <td valign="top"><b>Light map</b> on the wide layout, to match a bright room or a bright laptop.</td>
  </tr>
</table>

### Signing in and installing

There is no sign-up: whoever runs the database adds the people who may sign in. On a phone, open the address in Safari (iPhone) or Chrome (Android) and use **Add to Home Screen**. The app then opens full screen, with a splash screen, and stays signed in until you sign out. On an iPhone, make sure **Open as Web App** is switched on in the Add to Home Screen sheet.

## How it's built

| Layer | What |
|---|---|
| App | [Next.js](https://nextjs.org) 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS v4 |
| UI | [shadcn/ui](https://ui.shadcn.com) on [Base UI](https://base-ui.com), IBM Plex Mono as the only typeface, a receipt palette (paper, ink, a lime highlighter for "open", Barbados red for "closing soon") |
| Map | Google Maps JavaScript API with a cloud map style per theme, `@vis.gl/react-google-maps`, advanced markers |
| Places | Google Places API (New): search, details and daily refresh, kept inside the free tiers |
| Data | [Supabase](https://supabase.com): Postgres and Auth (email and password, sign-ups off) with row-level security, so only members can read or write |
| Hosting | Made for [Vercel](https://vercel.com) (Hobby plan), with one daily cron |
| Quality | `node:test` suites for the pure logic (hours, filters, clusters, prices, export, links), ESLint, TypeScript |

Some decisions worth noting:

- **Opening hours are minute-of-week intervals** `[open, close)`, where `close` may run past the end of Saturday. "Is it open at this moment, for this long?" becomes a plain comparison, past midnight included.
- **Open state is judged at arrival**, from the chosen time plus an estimated trip, and a place must stay open for the whole stay.
- **The daily job** refreshes places Google data has gone stale for (25 days, a few per run) and touches the database so the free project never pauses. Hours set by hand, a hand-set price and everyone's notes are never touched.
- **Pins on phones are grouped by what is drawn**: each pin is measured by its own name, a pile counts as big as the stack it is drawn as, and the selected place is never grouped.
- **Strict semver**, one `release/x.y.z` branch per version, with the history in [SPEC.md](SPEC.md).

## Development

This is a private, members-only app, not packaged for self-hosting: the database schema and seed data are not part of the repository. The code runs against a Supabase project and Google API keys of your own.

```bash
npm install
npm run dev      # http://localhost:5555
npm test         # unit tests for the pure logic (hours, filters, clusters, …)
npm run lint
npm run build
```

Environment variables (names only; values live in `.env.local` and in Vercel):

| Name | Used for |
|---|---|
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`, `NEXT_PUBLIC_GOOGLE_MAP_ID` | the map in the browser |
| `GOOGLE_PLACES_SERVER_KEY` | Places API calls from the server |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | database and login |
| `SUPABASE_SECRET_KEY` | the daily cron only (bypasses row-level security) |
| `CRON_SECRET` | authenticates the cron request that Vercel sends |

Releases follow [Semantic Versioning](https://semver.org), one `release/x.y.z` branch per version (see [SPEC.md](SPEC.md)).

## License

[MIT](LICENSE) © 2026 David Putra Herlambang. You may use, change and share the code as long as the copyright notice stays with it. The libraries it uses keep their own licenses.
