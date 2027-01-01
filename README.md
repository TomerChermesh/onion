<p align="center">
  <a href="https://onion.tomerchermesh.com"><img src="docs/banner.png" alt="Onion: how many layers today?" width="100%"></a>
</p>

<p align="center">
  <a href="https://onion.tomerchermesh.com"><img src="https://img.shields.io/badge/live-onion.tomerchermesh.com-C8782F?style=flat-square&labelColor=2A1F17" alt="Live site"></a>
  <img src="https://img.shields.io/badge/React_18-TypeScript-E3A453?style=flat-square&labelColor=2A1F17" alt="React 18 and TypeScript">
  <img src="https://img.shields.io/badge/forecasts-up_to_4_sources-5E8C3A?style=flat-square&labelColor=2A1F17" alt="Up to 4 forecast sources">
  <img src="https://img.shields.io/badge/Cloudflare-Pages-9B3354?style=flat-square&labelColor=2A1F17" alt="Cloudflare Pages">
</p>

**Onion** tells you what to wear today. Add where you'll be and when, and it reads up to four weather forecasts for each place, hour by hour. Then it answers in plain terms: short or long sleeves, how many layers, shorts or pants, flip-flops or closed shoes, and whether to bring an umbrella. The outfit is laid out from above, like packing for the day, so you can see it at a glance. Works in Hebrew and English.

**[→ Open Onion](https://onion.tomerchermesh.com)**

## Screenshots

<p align="center">
  <img src="docs/screenshots/today-desktop.png" alt="Onion's answer for a day with three stops: 'A 3-layer day', with long sleeves, a sweatshirt, a jacket, long pants, boots, an umbrella and sunglasses laid out on a linen surface" width="100%">
  <br><sub><b>The answer.</b> The headline counts layers, the sentence says when you'll need them, and the coldest, warmest and wettest moments show where the advice comes from.</sub>
</p>

<p align="center">
  <img src="docs/screenshots/through-the-day.png" alt="Through the day: six slots from now to 22:00, each with the sky, temperature, chance of rain and the outer layer, with the hoodie now and a raincoat from 16:00 highlighted" width="100%">
  <br><sub><b>Through the day.</b> The rest of the day in six slots: weather, chance of rain and what you have on, with the changes highlighted.</sub>
</p>

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/your-day.png" alt="The Plan tab: Home, Office and Dinner with Noa, each with its times, feels-like range, rain chance and an hourly strip"></td>
    <td width="25%"><img src="docs/screenshots/mobile-he.png" alt="Onion on a phone in Hebrew, right to left"></td>
    <td width="25%"><img src="docs/screenshots/settings-he.png" alt="Settings in Hebrew: °C or °F, עב or EN, default place, location and Google Calendar"></td>
  </tr>
  <tr>
    <td><sub><b>Your plan.</b> Each stop gets its own forecast for the hours you're there. Search any place or address, use your location, or sync timed events from Google Calendar.</sub></td>
    <td><sub><b>Hebrew and English.</b> Right to left, phone first, with a tab bar in thumb reach.</sub></td>
    <td><sub><b>Settings.</b> °C or °F, עב or EN, a default place, location on open and the calendar connection.</sub></td>
  </tr>
</table>

<sub>Screenshots use generated sample forecasts from local development, not live data.</sub>

## Features

- **👕 An outfit, not a forecast:** sleeves, layers, bottoms, shoes and extras (umbrella, sunglasses, cap, sunscreen, scarf, beanie), laid out as a flat-lay under a headline that just says how many layers. For today it only counts the hours still ahead, so an evening has no sunglasses. Items drop into place when the answer changes.
- **🧅 Layers you can take off:** the warmest hour decides what goes underneath and the coldest hour decides what goes on top. When the gap is wide, Onion says so and tells you when each extreme hits.
- **👆 Tap an item:** it wiggles, the onion looks at it and says in a speech bubble why it's on the board ("Raincoat: rain up to 48% and gusts up to 46 km/h around 19:00"). The onion's eyes also follow your cursor or finger, and glance along as you scroll.
- **🧥 Clothing styles:** Casual, Sporty, Smart, Retro or Outdoor. The advice stays the same; the style changes what each item looks like and what it's called (a hoodie, a track jacket, a sweater, a knit sweater or a fleece). Pick one in Settings, or tap **Change** on the outfit board.
- **🌡️ Learns how you feel the cold:** the morning after, a thermometer at the top asks how yesterday's advice felt (too cold, just right, too warm). Each answer nudges your advice by half a degree, up to three, using your last ten answers. Settings shows what was learned, the answers behind it and a reset. The answers stay on your device.
- **🔎 Place search:** results as you type from the start of a name ("רמת ה" already finds רמת השרון), for towns, neighbourhoods, streets and addresses in Hebrew or English, ranked by match, kind of place, size and nearness. On a phone it opens a full-screen search with your location and recent places; the place in the forecast line opens it too, to change location. Free sources: Open-Meteo geocoding and Photon (OpenStreetMap), with Nominatim for addresses.
- **📤 Share:** one tap shares a picture of the forecast where you are and what to wear, with a link to the app. Where pictures can't be shared, the picture is saved and the link copied.
- **🕐 Through the day:** the rest of the day in up to six slots across the screen, each with the hour, sky, temperature, chance of rain and the outer layer you have on then. Where that piece changes it's highlighted.
- **📍 A plan with places and times:** up to six stops a day, on any day of the coming week. Each one is forecast at its own location, so a morning in Tel Aviv and an evening in Jerusalem are dressed for separately.
- **📅 Google Calendar:** connect once in Settings, then sync from the Plan tab. Timed events with a location become stops for the day you picked; events are read in the browser and never stored. Google asks to confirm once per visit, because Onion keeps no long-lived token.
- **🌦️ Several forecasts, one answer:** Open-Meteo and MET Norway are always on, the US National Weather Service joins by itself for US places, and WeatherAPI.com and Pirate Weather switch on when their keys are set. Each person can switch sources off in Settings. Onion takes the middle value per hour, and tells you when sources disagree by 3° or more or when one didn't answer.
- **⚙️ Settings:** °C or °F, Hebrew or English (עב / EN), a default place for new stops, an option to start from your current location every time, and the Google Calendar connection.
- **🌬️ Wind and rain, in the rules and on screen:** gusts and rain amounts change what you wear (a windbreaker, a raincoat instead of an umbrella, shoes that can get wet) and are shown with the time they hit.
- **🌍 Works anywhere:** thresholds adjust to the place's past week, so the same 12° reads differently in Boston and in Tel Aviv. °C or °F, km/h or mph, mm or inches.
- **🧳 Trips:** save trips (a place and a few days of the coming week) and get a packing list with quantities, from the same rules as the daily advice. Tick off what's packed or copy the list; the list stays with the trip.
- **⏰ Morning reminder:** pick the days and time (a later one at the weekend if you like) and get that day's advice as a notification. On iPhone it works from the app on the Home Screen.
- **🗓️ A weekly routine:** each weekday has its usual plan (office days, gym days), set once and copied to other days. Editing just one date makes a one-off for that date and leaves the routine alone.
- **📅 Calendar events:** events imported from Google Calendar belong to their date only. They take over their hours (an 08:00–18:00 office with a 12:00–14:00 dentist becomes office, dentist, office), never touch the routine, and can be deleted.
- **🛵 How you get around:** pick every way you use in Settings (on foot, bus or train, bike, motorbike, car). Together they shape the whole outfit: riding a bike or motorbike adds the ride's wind and means a raincoat instead of an umbrella, a motorbike also a windproof layer and gloves sooner, and getting around only by car keeps you out of most of the weather.
- **🥶 Runs cold or warm?** Turn the thermostat dial in Settings (drag, tap or arrow keys) to shift every threshold by 3°. Pick any day of the coming week from the date strip.
- **🎨 Changes with the weather:** the page tint warms up on a one-layer day and cools down on a coat day.
- **🧅 Starts from where you are:** on first open Onion asks for your location. Say no and it waits for you to search a place: no made-up default city, no forecast for somewhere you're not. The hooded onion peeks in from the corner while it waits, and again from under your outfit.
- **💬 Feedback:** rate the day's advice from 1 to 5 onions and leave a note, under the outfit or in How it works. Stored in Cloudflare D1 with just the rating, text, context and language; a salted daily hash of the IP limits each device to 10 a day, and a hidden field catches bots.
- **☕ Buy me a coffee:** a card in the footer, in Onion's own look, links to [buymeacoffee.com/tomerchermesh](https://buymeacoffee.com/tomerchermesh).
- **🔒 Private by default:** no account. Your plan stays in `localStorage`, and coordinates are rounded to about 1 km before they leave the server.

## How it decides

All thresholds use **feels-like** temperature, which already folds in wind and humidity. They're set for someone used to mild weather (a past week averaging about 18°) and then **adjust to the place**: Onion reads the past 7 days there from Open-Meteo and moves every threshold by a quarter of the gap, up to ±3°. After a week around 0° in Boston, 12° counts as mild; after a week around 15° in Tel Aviv, it counts as cold. Your thermostat dial adds another ±3°. The local adjustment can be turned off in Settings.

| Coldest hour feels like | Layers on top |
| :- | :- |
| 21° and up | none |
| 17° to 21° | a light layer |
| 12° to 17° | a sweatshirt |
| 7° to 12° | a sweatshirt and a jacket |
| under 7° | a sweatshirt and a coat |

- **Underneath:** tank top from 31°, T-shirt from 20°, long sleeves below that (warmest hour).
- **Bottoms:** shorts when the warmest hour reaches 25° and the coldest stays at 18° or more (or 29° and 16°).
- **Shoes:** closed shoes that can get wet when rain is 50% or more or adds up to 1 mm; flip-flops when the coldest hour stays at 22° or more and the warmest reaches 26°.
- **Wind:** gusts of 40 km/h or more (or a steady 28 km/h) put a windproof layer on the outside and add a scarf below 12°.
- **Rain:** 40% or 1 mm brings an umbrella. 50% or 1 mm switches to shoes that can get wet. Rain with strong wind, or heavy rain (5 mm over the plan or 2.5 mm in an hour), swaps the light outer layer for a hooded raincoat and drops the umbrella, which won't survive the wind. Heavy rain also rules out shorts.
- **Snow:** boots, beanie and gloves.
- **Extras:** sunglasses for sun with UV 3+, cap and sunscreen at UV 6+, scarf under 8°, beanie under 4°, gloves under 3°.

Feels-like is shown next to the air temperature everywhere, along with the rain chance and amount and the strongest gust, in the answer, in each hour of the plan and in the through-the-day timeline. The full explanation lives in the **How it works** tab.

The rules live in [`src/lib/recommend.ts`](src/lib/recommend.ts).

## How it works

```text
React app (Vite)                         /api/* (one router, two runtimes)
├─ Day plan in localStorage   ──fetch──▶ server/router.ts
├─ Merge sources per hour                ├─ POST /api/forecast → Open-Meteo, MET Norway,
├─ Outfit rules + onion SVG              │                       NWS (US), WeatherAPI*, Pirate Weather*
└─ Google Calendar (browser)             ├─ GET  /api/geocode  → OpenStreetMap Nominatim
                                         ├─ GET  /api/reverse  → OpenStreetMap Nominatim
                                         └─ GET  /api/config   → which sources are on
                                                                 * only when a key is set
```

- **The API lives in `server/`** and runs unchanged in **Cloudflare Pages Functions** in production (`functions/api/[[path]].ts`) and as **Vite middleware** during `npm run dev`.
- **Every source is normalized** to the same hourly shape (`shared/types.ts`): temperature, feels-like, rain chance and amount, wind, UV and a sky type. MET Norway has no feels-like value, so Onion computes it with the same apparent-temperature formula Open-Meteo uses.
- **Sources fail on their own.** If one times out or errors, the others still answer and the app says which one was left out.
- **Caching:** responses are cached at the edge for 30 minutes (an hour for Pirate Weather, whose free plan is 10,000 calls a month), keyed by a ~1 km grid. NWS grid lookups are cached for 30 days.
- **Spending guard:** requests from other sites' pages are refused by `Origin`, and every source runs on a free plan.
- **API keys never reach the browser.** A strict Content-Security-Policy is set in `public/_headers`.

## Tech stack

| Layer | Tools |
| :- | :- |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, hand-drawn SVG items, react-icons (Tabler) |
| Type | Rubik, self-hosted, Hebrew and Latin |
| Backend | Cloudflare Pages Functions, Cloudflare Cache API |
| Weather | Open-Meteo, MET Norway Locationforecast 2.0, US National Weather Service (api.weather.gov), WeatherAPI.com, Pirate Weather |
| Places | OpenStreetMap Nominatim |
| Calendar | Google Identity Services token client, Google Calendar API (read-only) |

## Run locally

**Prerequisites:** Node.js 20+

```bash
git clone https://github.com/TomerChermesh/onion.git
cd onion
npm install
cp .env.example .env.local   # all variables are optional
npm run dev
```

| Variable | Needed for | Notes |
| :- | :- | :- |
| `GOOGLE_CLIENT_ID` | Google Calendar import | An OAuth 2.0 web client ID. Add your site under *Authorized JavaScript origins* and enable the Google Calendar API |
| `WEATHERAPI_KEY` | WeatherAPI.com as a source | A free key from weatherapi.com. The free plan covers three days, hour by hour |
| `PIRATEWEATHER_KEY` | Pirate Weather as a source | A free key from pirateweather.net (10,000 calls a month), cached for an hour |
| `FEEDBACK_DB` | The feedback form | A D1 binding (not a variable). Create the table with `migrations/0001_feedback.sql`. Without it the form is hidden |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_JWK` | Morning reminders | A P-256 key pair for Web Push; the private key as a JWK JSON string (secret). Needs `FEEDBACK_DB` with `migrations/0002_reminders.sql` |
| `TICK_KEY` | Morning reminders | Shared secret; the cron Worker in `workers/reminder-tick` sends it every five minutes |
| `FEEDBACK_SALT` | Feedback rate limiting | A random secret mixed into the sender hash |
| `EMAIL_API_TOKEN`, `CF_ACCOUNT_ID`, `FEEDBACK_TO`, `FEEDBACK_FROM` | An email for each feedback | Cloudflare Email Sending: a token that can send email, the account ID, a verified destination address and a sender on a domain set up for sending. The feedback is saved in D1 either way |
| `ONION_MOCK` | Offline development | Set to `1` to serve generated sample forecasts. Never set it in production |

With nothing set, Onion runs on Open-Meteo and MET Norway and shows the calendar button as not set up.

> The calendar scope (`calendar.events.readonly`) is a sensitive scope. While the OAuth app is in *Testing*, only the test users you add can sign in. Going public needs Google's verification.

## Deploy

Onion is built for **Cloudflare Pages**:

- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Functions:** picked up automatically from `functions/`
- **Environment variables:** any of the keys above, as encrypted variables
- **D1:** bind a database as `FEEDBACK_DB` and run `migrations/0001_feedback.sql` once. Read feedback with `SELECT * FROM feedback ORDER BY created_at DESC` in the D1 console

## Project structure

```text
src/App.tsx             Tabs: Outfit, Plan, How it works, Settings
src/components/         Flat-lay, garments per style (Garments.tsx), style picker, day timeline, settings, controls (dial, switches), logo, stop row, place search, footer
src/lib/                Styles and item names, merging sources, outfit rules, copy (he/en), plan storage, calendar
server/                 The API: router, forecast, geocoding, cache
server/providers/       One adapter per weather source
shared/types.ts         Types used by both the app and the API
functions/api/          Cloudflare Pages Functions entry
docs/                   Banner, brand mark and screenshots
```

## Credits and disclaimers

Weather data by [Open-Meteo.com](https://open-meteo.com/) and [MET Norway](https://www.met.no/en), both under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), the [US National Weather Service](https://www.weather.gov/) for US places, plus [WeatherAPI.com](https://www.weatherapi.com/) and [Pirate Weather](https://pirateweather.net/) when connected · Places © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · Icons by [Tabler](https://tabler.io/icons) (MIT).

Forecasts come from third parties and can be wrong. Onion's suggestions are a rough guide, not advice. Onion is not affiliated with or endorsed by any of its forecast providers or by Google. Google and Google Calendar are trademarks of Google LLC.

---

<p align="center"><sub>Built by <a href="https://tomerchermesh.com">Tomer Chermesh</a> · <a href="https://buymeacoffee.com/tomerchermesh">Buy me a coffee</a></sub></p>

## License

Copyright © 2026 Tomer Chermesh. All rights reserved. The code is published so you can read it and see how the project is built. It may not be copied, reused or deployed without permission. See [LICENSE](LICENSE).
