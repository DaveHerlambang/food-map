# Food Map

[![Next.js](https://img.shields.io/badge/Next.js-000?logo=nextdotjs&logoColor=fff)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=fff)](https://www.typescriptlang.org)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?logo=supabase&logoColor=fff)](https://supabase.com)
[![Google Maps Platform](https://img.shields.io/badge/Google%20Maps%20Platform-4285F4?logo=googlemaps&logoColor=fff)](https://developers.google.com/maps)
[![Platforms](https://img.shields.io/badge/platforms-web%20%C2%B7%20iOS%20%C2%B7%20Android%20%28installable%29-555)](#signing-in-and-installing)
[![License: MIT](https://img.shields.io/badge/license-MIT-97ca00)](LICENSE)

A mobile-first web app that answers one question late at night: **which of the places I've curated are open right now (or at a time I choose), and how far are they?**

It shows only a hand-picked list of food places on a map, and checks each one's opening hours against *when you would arrive*, not just the current time. It is built to feel like a cashier's receipt: every place is a tiny receipt on the map, and every screen is paper and ink. It is private by design: sign-ups are off, the people who may sign in are added by hand in the database dashboard, and row-level security keeps everyone else out. No ads, no analytics.

## Demo

<p align="center">
  <img src="docs/demos/time-web.gif" width="62%" alt="Wide layout: the time buttons NOW, 18:00, 22:00 and 00:00 are pressed in turn; each time the pins on the map change colour or step back, the count of open places changes from 11 to 6 and back, and the list is re-ordered">
  &nbsp;
  <img src="docs/demos/time-phone.gif" width="28%" alt="Phone layout: the same time buttons pressed in turn, with stacks of receipts on the map changing their open counts, then a tap on a stack zooms in on the places inside it">
</p>
<p align="center"><sub><b>Open at arrival.</b> Pick a time and every place is checked against when you would <i>arrive</i>: the pins, the stacks, the count and the list all follow.</sub></p>

<sub>The clips are recorded from the app's real screens with sample data (made-up places and people) and a fixed clock (Wednesday 21:30), so they look the same every time. The phone clips are the same web app in a phone-size window. Map data © Google.</sub>

## Why it exists

Choosing where to eat after dark sounds trivial, but a plain list of places and a map each solve only half of it. These are the problems that kept coming up, and what the app does about each.

| The problem | What the app does |
|---|---|
| A shortlist of places lives in a notes app or a saved list, with no hours next to it. Every choice starts with checking each place by hand. | Every place is on one map with its closing time printed on its pin, and the list is ordered by distance with the open or closed state on every row. |
| "Open now" is not the real question. What matters is whether the place will be open when you *get there*, and for long enough to actually eat. | Open state is judged at **arrival** (the chosen time plus an estimated trip), and a place counts as open only if it stays open for your whole stay (45 minutes by default). Any time can be picked, not only now. |
| Hours are fiddly: they differ by weekday, a place may close at 01:00 and not at 23:00, and a closing time after midnight belongs to the day before. | Hours are stored as minute-of-week intervals, which makes "open at this moment, for this long?" a plain comparison, past midnight and across the week's end. Google's data is refreshed automatically, and an editor lets you correct a place whose hours you know better. |
| Not everything is on Google: street stalls, a pin in the wrong spot, a place with no hours listed at all. | A place can be added by hand with its own pin and hours. When hours are unknown the pin says so (**HOURS ?**) instead of guessing, and hours you set yourself are never overwritten by a refresh. |
| How far a place is depends on where you are starting from, which is not always where you are standing. | Distances come from your GPS position or from saved starting points (home, work, …), each with its own icon, with a rough trip time. |
| A list that more than one person keeps gets muddled: whose opinion is this, and what happened to my note? | Each member has their own stars and note on a place, can read the others', and can change only their own. Being visited or still on the wishlist is shared. |
| A small personal tool should not cost money or keep your data hostage. | It is designed to stay inside the free tiers of its services, and everything you saved can be exported as one JSON file. |

## What this project shows

- **Spec first.** Product rules, the roadmap, the versioning policy and every release live in [`SPEC.md`](SPEC.md), and each release is a `release/x.y.z` branch.
- **A real data model, not a demo.** Opening hours are stored as minute-of-week intervals, so "is it open at this moment, for this long?" is a plain comparison that works past midnight and across the week's end. Open state is judged at *arrival*, from the chosen time plus an estimated trip.
- **Security and cost by design.** Only members can read or write (row-level security in Postgres); every route and server action checks membership before doing anything that costs money; Google keys used on the server never reach the browser; the daily job is authenticated with a constant-time secret check and refreshes at most a few places per run, so the free tiers hold.
- **Tested logic.** The pure parts (opening hours, the hours editor, filters, distance, prices, pin clustering, tags, export, links, cron authentication, refresh rules) are separate modules with their own `node:test` suites, run with `npm test`.
- **One codebase, phone and desktop.** A bottom sheet on phones and a receipt panel beside the map on wide screens, an installable home screen app with start-up screens for iPhone, and a map that groups overlapping pins by what is actually drawn.
- **Interaction craft.** Controls have accessible names, choices are radio groups, status and error messages are live regions, drawers and menus are keyboard-operable, and animation respects reduced motion.

## More demos

### The place receipt

<p align="center">
  <img src="docs/demos/place-web.gif" width="62%" alt="Wide layout: a click on a pin opens its receipt in the side panel, which scrolls through the status, price, hours, and both members' ratings and notes">
  &nbsp;
  <img src="docs/demos/place-phone.gif" width="28%" alt="Phone layout: a tap on a pin shows the place in the sheet, a swipe pulls the sheet up, and it scrolls through the status, price, hours, and both members' ratings and notes">
</p>
<p align="center"><sub>One place on one receipt: whether it is open when you arrive, the distance, the price and Google's range, the hours that day, and each member's own stars and note.</sub></p>

### Ratings and notes

<p align="center">
  <img src="docs/demos/rating-web.gif" width="62%" alt="Wide layout: the edit form opens for a place that is still on the wishlist, the status is switched to visited, which reveals the rating; four stars are chosen and a note is typed, and closing the form leaves the place unchanged">
  &nbsp;
  <img src="docs/demos/rating-phone.gif" width="28%" alt="Phone layout: the edit form opens for a place on the wishlist, the status is switched to visited, four stars are chosen and a note is typed; closing the form leaves the place unchanged">
</p>
<p align="center"><sub>Each member rates and writes a note of their own; the stars appear once a place is marked visited, and a note can be written before that. In these clips nothing is saved: the form is closed instead.</sub></p>

### Filters

<p align="center">
  <img src="docs/demos/filters-web.gif" width="62%" alt="Wide layout: the filters open, Open only and the lowest price level are chosen, and after Done the map and the list show only the places that match">
  &nbsp;
  <img src="docs/demos/filters-phone.gif" width="28%" alt="Phone layout: the filters sheet opens, Open only and the lowest price level are chosen, and after Done only the matching pins stay on the map">
</p>
<p align="center"><sub>Open only, how long you want to stay, visited or wishlist, price and tags. The count of matches updates and the choice lives in the address, so a link keeps it.</sub></p>

### Starting point

<p align="center">
  <img src="docs/demos/from-web.gif" width="62%" alt="Wide layout: the starting point is switched from Office to Home; the stamp on the map moves and every distance in the list changes">
  &nbsp;
  <img src="docs/demos/from-phone.gif" width="28%" alt="Phone layout: the starting point is switched from Office to Home; the stamp on the map moves and the nearest place changes">
</p>
<p align="center"><sub>Distances are measured from your GPS position or a saved location with its own icon. The chosen one is printed on the map as a stamp.</sub></p>

### Opening hours you set yourself

<p align="center">
  <img src="docs/demos/hours-web.gif" width="62%" alt="Wide layout: the hours editor opens from a place, Sunday is switched off, and the editor scrolls down to the summary that reads back the week; closing the editor leaves the place unchanged">
  &nbsp;
  <img src="docs/demos/hours-phone.gif" width="28%" alt="Phone layout: the sheet is pulled up and the hours editor opens, Sunday is switched off, and the editor scrolls down to the summary that reads back the week; closing it leaves the place unchanged">
</p>
<p align="center"><sub>Usual hours, the days a place opens, and days that differ, with a plain-language summary of the week. In these clips nothing is saved: the editor is closed instead.</sub></p>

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
| **Search** | Find a place on your list by name, tag or note; the map shows only what matches, open or not. |
| **A second list** | A Date tab for activities and days out, on the same map: how long each one takes (and whether it stays open that long), indoor or outdoor, what it costs, and ideas that don't have a place yet. |
| **Two layouts** | A bottom sheet on phones; a receipt panel beside the map on wide screens. |
| **Light and dark map** | Both in the same receipt palette. |
| **A game-map theme** | Switch on "Vice" in the menu: blips with a clock ring, quest cards, hearts for ratings, a day and a night map. |
| **Installable** | Add it to the home screen to open full screen with a splash screen. |
| **Export** | Everything you have saved, in one JSON file. |

## A tour

> The screenshots below show the real interface with **made-up places and people**. They were taken from the real app's components fed with sample data, so nothing in them is real. Map data © Google.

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
| `NEXT_PUBLIC_GOOGLE_MAP_ID_VICE` | the Vice theme's map (optional) |
| `GOOGLE_PLACES_SERVER_KEY` | Places API calls from the server |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | database and login |
| `SUPABASE_SECRET_KEY` | the daily cron only (bypasses row-level security) |
| `CRON_SECRET` | authenticates the cron request that Vercel sends |

Releases follow [Semantic Versioning](https://semver.org), one `release/x.y.z` branch per version (see [SPEC.md](SPEC.md)).

## License

[MIT](LICENSE) © 2026 David Putra Herlambang. You may use, change and share the code as long as the copyright notice stays with it. The libraries it uses keep their own licenses.
