# Food Map — Spec

## What it is

A private, mobile-first web app for two people to answer one question late at night:
**which of the places we curated are open (now, or at a chosen time) and closest to us?**
The map shows only our own pins, centered on Surabaya. Not a native app: it runs in the browser on iPhone and Android, and can be added to the home screen to open full screen like an app (no offline mode: opening hours must be fresh). It opens on a splash screen, the sign-in receipt without the form, which stays while the map loads (its barcode scans); the iPhone shows a still picture of it while the app starts.

## Stack

- Next.js 16 (App Router, Cache Components), TypeScript, Tailwind v4, shadcn/ui on Base UI
- Supabase: Postgres + Auth (email + password, sign-ups off), row-level security so only members can read or write
- Google Maps JavaScript API and Places API (New), kept inside the free tiers
- Hosting: Vercel (Hobby)

## Product rules

- Open state is evaluated at **arrival time** (chosen time + estimated travel time), and a place counts as open only if it stays open for the **whole stay** (default 45 min).
- Opening hours are stored as minute-of-week intervals `[open, close)`; `close` may exceed 10080 for hours that wrap past Saturday night.
- Ratings and notes are per person: each of the two has their own stars and their own note on a place, can read the other's, and can only change their own. A note can be written before rating (e.g. for a wishlist place). Wishlist/visited status is shared.
- Data from Google stays fresh without spending the free quota: a daily cron (`/api/cron/daily`, scheduled in `vercel.json`) refreshes places not synced for 25 days (Google allows keeping coordinates for 30), oldest first, at most 10 per run. The same run touches the database so the free Supabase project never pauses for inactivity. A place can also be refreshed by hand from its detail. Hours typed in by hand are never overwritten; places Google reports as closed (permanently or temporarily) show as closed whatever their hours.
- Tags are grouped by category (activity, type, cuisine, ambient, other) in the pickers; Food leaves out activity, Date leaves out type and cuisine. A place with a drink or dessert tag gets a pink pin body; closed or unknown ones stay muted. Tag names ignore case, spaces and hyphens, so "Street Food" and `street-food` are the same tag.
- Prices follow Google: `$` to `$$$$` (Google's four paid levels) plus Google's price range in rupiah. A level can be set by hand per place and Google's refreshes never overwrite it; the list can be filtered by level.
- A place that isn't on Google (or is in the wrong spot there) can be added by hand: a name and a pin placed on the map, then its hours. Google never refreshes it.
- Hours can be set by hand for any place with the "usual hours" editor: one set of hours, the days it opens, and the days that differ; a closing time at or before the opening time closes the next day. Hours set by hand are never overwritten by Google; a Google place can be handed back to Google's hours.
- A saved starting point has an icon (home, work, campus, gym, family, café, favorite, other), picked when saving it (guessed from the name) and changeable later. On the map, the starting point is a round paper stamp with that icon and its name; your live GPS is a lime stamp with a crosshair.
- Everything on the map can be exported from the menu as one JSON file (places with their hours, prices, activity details, tags and both people's ratings and notes; ideas; tags; saved starting points), as a backup kept outside the database.
- A place is one Google place: adding one that is already on the list saves nothing, shows the existing one and says "Already on your list". Another branch of the same restaurant is a different Google place, so it is a different place.
- The list has a search over your own places: every typed word must appear in a place's name, its tags or a review's note (any case, accents ignored, part of a word is enough). While it has text, the filters and "open only" step aside so a place you know is never hidden (the list says "Filters paused while searching"), the map shows only the results, and the chosen sort still applies. Enter opens the only result, or shows several on the map. Nothing found offers to add a place by that name. The search is not remembered.
- The map has two lists, **Food** (where to eat) and **Date** (a second list, for activities and days out), switched with tabs on the receipt's top edge. They share the map, the starting point, the time and the open-at-arrival rule. The list last used is remembered per device, and a link names its list (`?mode=`). Switching keeps the time, starting point, stay and "open only"; it clears the other filters and the search, and closes the open place. A place shows in Food, in Date, or in both ("Show in", in its edit form); a place added in Date shows only there, unless Google says it is somewhere to eat, then in both. Adding a place that is already in the other list makes it show in both. Food never shows activities.
- In Date, places and ideas can say how long they take, whether they are indoor or outdoor, and an estimated cost (one amount in rupiah, in total; 0 = free); a place can also say it has to be booked. All optional. A place's own duration replaces the filters' stay in Date (never in Food), so a museum that closes in 40 minutes is not open for a 90-minute visit ("CLOSES 17:00 · NEEDS 1H 30"). Filters there are indoor/outdoor and "no booking needed" instead of price.
- An **idea** is something to do that has no place yet: a card under the places in Date, with no pin. Only its title is required; either member can change it, mark it done or delete it. "Give it a place" adds a place (from Google or by hand), which takes over what it doesn't already say itself; the idea's title and note go into the note of whoever does it, and the idea is removed last, so a failure never loses it.
- On the map an activity is a **ticket** (notched sides, straight bottom) next to the food receipts; in Vice it is a blip with a yellow symbol, from its tags or else Google's type.
- UI language is English. Design is **Struk v2**: a cashier's receipt on a map (IBM Plex Mono, paper and ink, lime highlighter for open, Barbados red for closing soon). Controls on the map are borderless paper tiles (starting point, locate, and a menu holding light/dark, export and sign out). Map pins are tiny receipts: a header with the closing time, the name on paper, a footer line saying visited or wishlist, a torn bottom edge. On phones they are smaller (two lines, visited/wishlist as an icon before the name), the selected one stays full size, and pins that would overlap (measured by each pin's own size, so short names can sit closer) are piled into a little stack of receipts showing how many places it holds and how many are open; tapping it zooms in until they come apart.
- A second look, the **Vice theme**, can be switched on in the menu (remembered per device): a game map instead of a receipt. Places are blips (a navy pin with a symbol picked from the place's tags; a ring that is the clock: full when open, a shrinking orange arc when closing soon, none when closed, dashed when the hours are unknown; a teal check for visited, a pink heart for wishlist), piles are round blips with a count (on the web too, since blips are bigger than pins), your live location is a white arrow that turns with the phone's compass (a dot when there is no compass; on iPhone the compass is asked for on the first tap of the locate button), a saved starting point is a teal "safehouse" blip, and the selected place opens as a quest card (the initial of whose review leads, their hearts and note; on phones the quest floats over the map and a tap on it pulls the sheet up). Ratings show as hearts instead of stars. Marking a place visited shows a big gold "VISITED" banner for a moment, and adding a place shows a small "PLACE ADDED" toast. Panels are navy with a hot-pink rule, type is Barlow Condensed for titles and labels and Inter for text. It has its own Map ID, whose light and dark styles are Vice Day and Vice Night, picked by the same light/dark switch. Inspired by a game's map look; no game logos, artwork or fonts are used, and it is called "Vice" in the code and the app.

## Roadmap

| Version | Contents |
|---|---|
| 0.8.0 | Home screen app (PWA), data export, error and not-found pages, clusters tightened on phones |
| 0.9.0 | The Vice theme: a game-map look for the whole app, switched on in the menu |
| 0.10.0 | Search the list: by name, tag or note, with the map following the results |
| 1.0.0 | First stable release: the app as it stands after real use on Vercel, with what that use turned up fixed |
| 1.1.0 | A second list, Date: activities with their own duration, and ideas without a place |
| 1.2.0 | Date plan: 2–4 stops in order, the trips between them, each checked for being open when you get there |
| 1.3.0 | "Want to go" per person, Surprise me, and a log of the days that happened |

`1.0.0` was reached on 2026-12-26, when all of these were met: both members use it on their own phones for 1–2 weeks; every curated place is on the map with hours (from Google or set by hand); the daily cron has run on Vercel without errors; and no known bug loses or hides data.

## Documentation

- `README.md` is the public overview of the app: what it does, demo clips, a tour of every screen with a screenshot and what it is for, how it is built, how to run the checks. It stays general: no places or locations of the owners, no mention of who the app is for, and no names except the copyright holder in the License line.
- `LICENSE` is MIT, in the owner's name (the one place the owner's name appears).
- `docs/demos/` holds the README's demo clips: six features (open at arrival, the place receipt, ratings and notes, filters, starting point, the hours editor), each as a wide-layout clip (1280×720 window) and a phone clip (390×844 window of the same web app). They are recorded from the real interface with sample data (made-up places and people) and a fixed clock, never from a real account, and show no e-mail address or other personal data. Each is under 1 MB (about 9 MB in all), so the README stays quick to open; re-record them when a flow or the look changes. The clips that would change something (saving hours, or a rating and note) are cut before the save.
- `docs/screenshots/` (`mobile/` and `web/`) holds the README's screenshots. They show the real interface (the real map, pins, receipt, sheet and drawer components) filled with made-up places and people, never real data. Retake them when the look changes. The sign-in and splash screens are left out on purpose: their text hints at who the app is for.

## Configuration

Environment variables (names only; the values live in `.env.local` and in Vercel, never in the repo):

| Name | Used for |
|---|---|
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`, `NEXT_PUBLIC_GOOGLE_MAP_ID` | the map in the browser |
| `NEXT_PUBLIC_GOOGLE_MAP_ID_VICE` | the Vice theme's map (Vice Day and Vice Night styles); falls back to the receipt's Map ID when unset |
| `GOOGLE_PLACES_SERVER_KEY` | Places API calls from the server |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | database and login |
| `SUPABASE_SECRET_KEY` | the daily cron only (bypasses row-level security) |
| `CRON_SECRET` | authenticates the cron request that Vercel sends |

## Versioning

The app follows [Semantic Versioning](https://semver.org): `MAJOR.MINOR.PATCH`.

| Part | Format | Bump when | Examples |
|---|---|---|---|
| **Major** | `x.0.0` | Breaking change: a database change that needs a manual migration or can lose data, or a rework of the core flow | new schema that existing data cannot be migrated to; replacing the time/arrival model |
| **Minor** | `0.x.0` | New feature, backwards compatible | manual hours editor, daily Google refresh, data export |
| **Patch** | `0.0.x` | Bug fix or small tweak, no new behavior | wrong status line, spacing, copy, a color |

Rules:

- Bumping a part resets the parts to its right to zero (`0.2.3` → minor → `0.3.0`).
- `0.x.y` means initial development, where anything may still change. `1.0.0` is the first version deployed to Vercel and used for real with the core features in place.
- **`package.json` → `version` is the only place to edit the version.** `next.config.ts` exposes it to the UI as `NEXT_PUBLIC_APP_VERSION`.
- The version is printed at the **bottom-left of the receipt** (`V0.1.0`): pinned to the bottom of the side panel on web, and at the end of the receipt on mobile.

## Releases

- Each version that gets pushed lives on its own branch named `release/x.y.z`, matching `package.json`.
- Create the branch first, then set the version, then push.
- `master` is the main branch. A release branch is merged into it once the version is verified (fast-forward when possible), and `master` is what gets deployed to production.

| Version | Date | Contents |
|---|---|---|
| 0.1.0 | 2026-11-23 | First pushed version: login, curated map, add places from Google, edit (status, per-person rating, tags, notes), time and filter controls, GPS distance and saved starting points, Struk v2 design for web and mobile, light/dark map |
| 0.1.1 | 2026-11-23 | Mobile sheet fixes: swipe down to collapse it to a small stub, more of the map visible, and the place actions (Open in Google Maps, Edit) always reachable above the iPhone browser bar |
| 0.1.2 | 2026-11-23 | Pins are rectangles with the closing time and the place name (time part lime when open, Barbados when closing soon, muted when closed; closed pins hide when they overlap); one sheet model for list and place: the header is always the drag handle, a selected place gets its own header with × and its actions, and selecting no longer resizes the sheet |
| 0.2.0 | 2026-11-23 | Daily cron: keeps the free Supabase project awake and refreshes stale Google data (25 days, max 10 per run); "Refresh" button per place; places Google reports as closed show as closed |
| 0.3.0 | 2026-11-23 | Tag categories (type, cuisine, ambient, other) with a larger starter set and Coffee merged into cafe; drink and dessert tags tint the pin pink; prices from Google (`$`–`$$$$` and the rupiah range) with a manual override and a price filter |
| 0.4.0 | 2026-11-25 | A note per person next to their own rating (stars optional, so a wishlist place can have a note); the old shared notes move to the owner; map pins restyled as mini receipts (time header, name, visited/wishlist footer, torn bottom); a visited/wishlist badge in the place header; "Already on your list" when adding a place that is already there |
| 0.4.1 | 2026-11-25 | Map controls restyled as quiet paper tiles: the starting point shows a lime dot while your location is live, and light/dark and sign out move into a menu, leaving only the starting point, locate and the menu on the map |
| 0.5.0 | 2026-11-25 | Add a place by hand (not on Google, or in the wrong spot): name it, place the pin, set its hours or skip; an hours editor for every place (usual hours, open days, days that differ, past midnight, 24 hours, a second shift) whose hours Google never overwrites, with a way back to Google's hours |
| 0.6.0 | 2026-11-25 | "Add it yourself" sits right under the search box, so the phone keyboard or a long result list can no longer hide it; long result lists scroll inside the drawer; starting points are round stamps on the map, and saved starting points get an icon (home, work, …); smaller pins on phones, where overlapping pins step aside until you zoom in |
| 0.6.1 | 2026-11-25 | "Save a location" in two steps (where it is, then its name and icon), so search results are no longer squeezed under the Save button on phones; the name starts from the chosen search result; a saved starting point pulses (paper) like the GPS one (lime), so it stands out among the pins |
| 0.7.0 | 2026-11-25 | On phones, pins that would overlap are grouped into a receipt stack (how many open, how many places; muted when none is open) instead of hiding; tap it to zoom in until they come apart; the selected place is never grouped |
| 0.8.0 | 2026-11-25 | Add to the home screen as an app (full screen, receipt-pin icon); Export data in the menu saves everything as one JSON file; receipt-style error and not-found pages; phone clusters measure each pin by its own size, so pins pile up only when they really overlap and the rest always show; mall tenants dropped from the plan and the code |
| 0.8.1 | 2026-11-25 | Splash screen: the sign-in receipt (name, barcode, SELAMAT MAKAN) on asphalt, as the iPhone's start-up picture at every screen size and as the loading screen while the map loads, with the barcode scanning |
| 0.8.2 | 2026-11-25 | README rewritten as a public overview with screenshots (web and phone, taken from the real interface with made-up places and people); a pile of pins on phones now counts at its drawn size, so it never covers a neighbouring pin |
| 0.8.3 | 2026-11-29 | "Open in Google Maps" shows the place (its card, or a pin for a place added by hand) instead of starting directions, so you choose the starting point and travel mode in Google Maps |
| 0.8.4 | 2026-11-29 | README rewritten with a tour of every screen (what each one is for, with 19 screenshots of the real interface and made-up data); MIT license in the owner's name |
| 0.8.5 | 2026-11-29 | The agent instructions file (`AGENTS.md`) is no longer part of the repository: it stays on the owner's machine and is git-ignored; README and SPEC no longer link to it |
| 0.8.6 | 2026-12-06 | README: badges, a hero demo, a "Why it exists" section (the problems and what the app does about them), a "What this project shows" section for reviewers, and a demo clip for each of six features (open at arrival, the place receipt, ratings and notes, filters, starting point, the hours editor), each in a wide-layout and a phone version, recorded from the real interface with sample data |
| 0.9.0 | 2026-12-09 | The Vice theme, switched on in the menu: its own map (Vice Day and Vice Night), blips with a clock ring and a visited or wishlist badge, round piles, safehouse blips for saved starting points, the selected place as a quest card, hearts for ratings, a VISITED banner and a PLACE ADDED toast after a save, navy panels with a hot-pink rule, condensed caps, and a themed sign-in page. The receipt look stays the default |
| 0.9.1 | 2026-12-09 | Vice sign-in page: a made-up city map behind the card (periwinkle blocks, a teal bay, pink highways and blips; day and night colors) instead of a flat grey |
| 0.9.2 | 2026-12-16 | Vice: piles on the web too, a compass arrow for your location, the quest card floating over the map on phones. Both looks: text fields no longer turn grey when the phone is in dark mode (the app ignores the system's dark mode). Accessibility pass: field and toggle edges in Vice reach 3:1, small pink text uses the lighter pink, Vice's button hover stays readable, no text under 11 px (receipt pins and piles grow a little to fit), 44 px close buttons, a page title for screen readers, the side panel no longer slides when reduced motion is on, and the browser bar takes the map's color in each theme |
| 0.10.0 | 2026-12-17 | Search over your own places at the top of the list (name, tags, notes); filters pause while searching, the map shows only the results, Enter opens the only result or fits several on the map, and nothing found offers "Add" with that name typed in |
| 0.10.1 | 2026-12-26 | Vice: placing a pin by hand shows a blip with a plus instead of a receipt, and rows of content (places, search results, the quest card) use Inter for their details, with only names and labels in condensed caps |
| 1.0.0 | 2026-12-26 | First stable release. The conditions for it (see Roadmap) are met; no features or behavior change from 0.10.1 |
| 1.1.0 | 2026-12-26 | Date, a second list for activities and days out, on tabs above the receipt: "Show in" Food, Date or both; duration, indoor or outdoor, estimated cost and booking per place; a place's own duration decides whether it is open long enough; ideas without a place, which can be given one later; activity tags and filters; ticket pins, yellow symbols in Vice; the export includes all of it. Needs migration 0007 (additive), run before deploying |
