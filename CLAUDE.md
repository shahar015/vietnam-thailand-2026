# Vietnam + Thailand, November–December 2026

A shared trip planner for a group of friends. Shahar (the owner) chats in English; everything the group sees is **Hebrew, right to left, phone-first**.

- Live app: https://vietnam-thailand-2026.vercel.app
- Repo: github.com/shahar015/vietnam-thailand-2026, branch `main`. Every push to `main` deploys to production.
- The old GitHub Pages site (`docs/index.html`) only redirects to the app. Don't run `build-site.sh`; it would overwrite the redirect with the retired single-file page (`trip-plan.html`).

## The trip

The live app is the source of truth for dates; this is the outline as of 18 Nov.

- People: שחר `shahar`, עדי `adi`, רוני `roni`, יהל `yahel`, אופיר `ofir` (a woman), לורן `lauren` (Ofir's friend), מיכל `michal` and יונתן `yonatan` (a couple). Shir was removed on 24 Nov (she didn't come to Thailand). People are listed in code (`PEOPLE` in `lib/seed.ts`, `PersonId` in `lib/types.ts`); adding someone needs a deploy.
- Vietnam, 8 of them from Sapa on (Hanoi 2–3 was before Michal and Yonatan): Hanoi 2–3 (Golden Lotus), Sapa 4–7, Ha Giang 7–8, the loop 8–10, Tam Coc 11–13 (Tam Coc Lighthouse), Phu Quoc 13–18 (a 5-bedroom villa at Sunset Sanato), Hoi An 18–21 (the group at Chillax Old Town; Shahar alone at Emerald Riverside 18–20). The Hanoi night on 13 Nov and Da Nang were dropped.
- Usual rooms: Michal + Yonatan, Lauren + Ofir + Adi, Shahar + Yahel + Roni. So research Vietnam stops for 1 double + 2 real triples (see the rules below).
- Thailand, Shahar + Adi (replanned 24 Nov after a Vietnam visa problem kept them in Hoi An until 28 Nov): Da Nang → Bangkok 28 Nov, Bangkok 28 Nov–1 Dec (Park Inn Sukhumvit 13), Chiang Mai 1–5 (Raming Lodge), Pai 5–9 (changed 2 Dec; Ai Pai Hotel booked), Koh Samui 11–16 (LOVE Beach Club), Koh Phangan 16–20 (Milky Bay Resort booked; Half Moon moved to Harmony Beach 18 Dec and Magic Forest 19 Dec, in Ban Tai), Koh Tao 20–26 (Shahar's dive course with Scuba Birds in Mae Haad). 8 Dec is Adi's birthday (in Pai): never a travel day. Adi flies to Bangkok on 24 Dec and home on 25 Dec at 02:55. Shahar flies home from Bangkok on 27 Dec (Etihad EY401 at 02:55, so he reaches Suvarnabhumi on the evening of 26 Dec; `TRIP_END` is 2026-12-27). The Bangkok New Year stop (`bkk-ny`) was cancelled and is hidden.
- The other six continue in Vietnam after 21 Nov; their plan isn't in the app yet.
- Domestic flights, buses and ferries are in the app as moves with prices and links.
- Hotel taste: a real hotel feel, not hostels; good location; mid-range, not Amari, Kalima or Marriott level. On Samui: near Ark Bar but quieter. They disliked vegan-only "Away Chiang Mai".

## How it works

Next.js 16 (App Router, `cacheComponents: true`), React 19, Tailwind v4, TypeScript, pnpm. The app lives in `web/`; the Vercel project (`vietnam-thailand-2026`, scope `shahar015s-projects`, root directory `web`, region `sin1`) is linked at the repo root.

- **State** is one JSON document, `trip/state.json`, in the private Vercel Blob store `trip-state`. `web/src/lib/seed.ts` is only the starting state: **editing it does not change the live app** once the Blob exists. Change live data through the API.
- **Writes** are ops: `POST /api/ops` → `lib/ops.ts` `applyOp` (pure) → `lib/store.ts` `commit`, which retries on an ETag conflict. `GET /api/state` reads. Clients refresh every 45 s and when the app is reopened.
- **Friends' edits** stamp `addedBy` (a person, or `null` for no name) and set `needsResearch: true`. Those items appear in the Changes tab under "לבדיקה של קלוד".
- **Research** uses the admin op `upsert` (replace or insert a whole stop, hotel or move), allowed only with the header `x-research-token` = env `RESEARCH_TOKEN`. The value is in Vercel and in the git-ignored repo-root `.env.local`. Never print it or put it in the repo.
- Without `BLOB_READ_WRITE_TOKEN` (local dev), state is kept in memory, and the page and the API routes hold separate copies, so a change made through the API doesn't show on a page reload. Only a local quirk. To preview real data locally, set `LOCAL_STATE` to a JSON file (a saved copy of `/api/state`, plus whatever you're adding) and the in-memory store starts from it.

Day plans (28 Nov, phase A): `TripState.plans` (`DayPlan`: a stop, a date, a theme `title`, ordered `items`, `rain`, status `draft` or `agreed`) and `TripState.ideas` (`Idea`: a place for a stop that isn't on a day, under a `group` heading). Both are optional in the type because older Blob states lack them. Claude writes them with `trip.mjs upsert plans|ideas <file>`; friends can't edit them yet (phase B). The day screen opens with the plan as a timeline (`components/DayPlan.tsx`), a place opens `?sheet=place&of=<item id>`, a stop's ideas `?sheet=ideas&of=<stop id>`. Every request and decision about this feature is in `plans/day-planner.md`; research notes are in `plans/*.md`. Hebrew text holding English names goes through `<Bidi>` (in `ui.tsx`), which isolates each Latin run so names and punctuation don't swap places.

Getting around (28 Nov): static advice in `lib/transport.ts` (`STOP_TRANSIT` per Thailand stop, `COUNTRY_TRANSIT` for vn, th and la), shown by `components/TransportSheet.tsx`: a "תחבורה" section on each stop (it falls back to `Stop.rides`) and a sheet `?sheet=transit&of=vn|th|la`. Code, like money: edit and deploy.

Money and ATMs (28 Nov): static advice in `lib/money.ts` (`STOP_MONEY` per Thailand stop id, `COUNTRY_MONEY` for Thailand and Laos), shown by `components/MoneySheet.tsx`: a "כסף ומזומן" section on each stop and a sheet `?sheet=money&of=th|la`. It is code, not Blob state: edit and deploy to change it. A new Thailand or Laos stop needs its own `STOP_MONEY` entry.

Key files: `lib/types.ts` (data model and ops), `lib/score.ts` (our score), `lib/trip.ts` (dates, rooms, prices, Booking links, map legs), `components/` (screens; `ui.tsx` holds the shared iOS building blocks), `lib/geo.json` (Natural Earth 1:50m coastlines for the map).

### Data rules worth knowing

- `Stop.people` = who comes; `Stop.rooms` and `Stop.roomOf` = who sleeps where. Booking links search `people.length` adults in `rooms` rooms.
- `Stop.adults` = the headcount the prices were researched for. Per-person price is `priceTotal / nights / adults`. After re-researching prices for a new group, set `adults = people.length`.
- `Hotel.priceTotal` is USD for the whole stay, for that stop's group and room count.
- `Stop.bookedId` = the hotel we actually booked (op `setBooked`, or `addHotel` with `booked: true`); it wins over `pickId` everywhere. A booked hotel a friend added still waits for Claude, who should fill in its details but never change the booking.
- Never delete; set `hidden: true`. Keep `addedBy` forever: the purple "הצעה של X" mark must stay after research.
- Our score counts distance (9 Dec): free up to 10 minutes' walk from the hotel's center (its area's `center`, else the stop's), then −0.05 per minute, capped −0.6. `scoreOf(h, stop)` and `normalize(b, walkOf(h, stop))`. It came after Pandora (Samui) was picked at 20 minutes from Ark Bar on a strong Booking location score.
- Pick rule: the highest normalized score wins, unless another hotel is within 0.25 of it and costs 60% or less. Then the cheaper one wins on value. `Stop.why` explains the pick in Hebrew. A friend can set a pick themselves; respect it unless asked.
- **Areas (Thailand, from 24 Nov):** `Stop.areas` lists 2–3 neighborhoods, each with `about`, `pros`, `cons` and its own `center` for distances. `Hotel.areaId` puts a hotel in one. The stop screen shows an area switch, the area card, then two lists split by `TIER_SPLIT` in `lib/trip.ts`: under $40 per person per night is "זולים יותר", from $40 is "יקרים יותר" (renamed 9 Dec). Cheap options that clearly beat the friends' picks belong in the lists; no fixed price target. Hotels with no area or no price fall to "מלונות נוספים".
- `Stop.tierSplit` (11 Dec) overrides `TIER_SPLIT` for one stop: Bangkok for New Year (`bkk-ny`, Shahar alone) splits at $100, his ₪300 budget. Its pick is the best score under that budget, not the global rule.
- **Friends' suggestions (9 Dec):** a hotel with `addedBy` shows under "ההצעות שלכם", not in the price lists, unless it is the pick, booked, or Claude sets `recommended: true` (then it stays in the lists with its purple mark). Set `recommended` only for a suggestion worth recommending on its own.
- `Hotel.agoda` = the Agoda hotel path (`/name/hotel/city-th.html`), `Hotel.agodaTotal` = Agoda's USD total for the stay with taxes. The shown price is the cheaper of Booking and Agoda, and both get a button.

## Research runbook (checking friends' suggestions)

1. `node web/scripts/trip.mjs queue` lists everything waiting, with the stop's dates, group and existing hotels.
2. For each **hotel**, get Booking facts from the hotel's Booking page:
   - rating and review count
   - stars, official or Booking's own "squares"
   - photo count
   - property type
   - the six subscores in page order: location, cleanliness, value, facilities, comfort, staff
   - coordinates
   - price for the stop's dates, headcount and room count

   Plain `curl` and server-side fetches of Booking are usually blocked. A real browser works: inside a booking.com tab, a same-origin `fetch` plus `DOMParser` can read the LD+JSON `aggregateRating`, `[data-testid="rating-stars"|"rating-squares"]` `aria-label`, `hotelPhotos` ids, `PropertyType`, `[data-testid="review-subscore"]` and `data-atlas-latlng`. If Booking can't be reached, use other sources, say so in `note`, and leave `needsResearch: true`.
3. Fill the hotel and upsert it:
   - `booking` (a `BookingFacts`), `slug` (`cc/name` from the Booking URL), `ll`, `priceTotal`
   - `room`, `facilities`, `pros` (2–3 short Hebrew points), `cons` (one Hebrew sentence: why it isn't the pick)
   - `shop`: nearest 7-Eleven or minimarket, Thailand only
   - set `needsResearch: false` and `researchedAt` (ISO date); keep `addedBy`

   Run `node web/scripts/trip.mjs upsert hotels hotel.json "קלוד בדק את X: ציון Y, $Z לאדם ללילה"`. The log shows it as Claude.
4. For a **stop** flagged after a change of dates, people or rooms: recheck prices and availability of its hotels for the new dates and group. Upsert each hotel, re-pick by the rule, and update `why`. Then upsert the stop with `adults = people.length` and `needsResearch: false`.
5. For a **move**: check times, prices and a booking link, fill `time`, `price`, `link`, `status`, set `needsResearch: false`, upsert.
6. Write log texts and every user-facing string in Hebrew. Refer to the researcher as קלוד ("קלוד בדק…"), never "אני".

## Hotel search rules (agreed with the owner, Nov 2026)

What the group wants:
- Real hotels and resorts with a reception. No homestays, guesthouses or hostels; no villas unless the owner asks for one.
- Good value, so all the friends agree on the price. They like a pool and a spa, and want to be near the center or old town.
- When friends send suggestions, check every one of them, then say whether something outside their list beats it.
- The owner's checklist (3 Dec), in order: a 24/7 reception, a real lobby, renovated bright rooms (old dark wood everywhere means unrenovated, unless it's a deliberate bungalow or nature place), daily cleaning, a 7-Eleven nearby and a close location, and a large bathroom with a glass shower enclosure (very important). The Booking score is only a floor of about 8.0, not the ranking. Raming Lodge (Booking about 8.2) beat every 9+ pick in Chiang Mai. Name the renovated room type when a hotel has old and new ones.

Rooms:
- A couple always gets its own room. Otherwise 2 per room is preferred and 3 is fine in a bigger room. Never 4, unless it's a suite with 2 bathrooms.
- A room counts for 3 only if it has real beds for 3: at least 3 sleeping places from single, twin, double, queen, king or bunk beds. A sofa bed, futon or "extra bed on request" doesn't count. Booking often lists a room as "Max persons: 3" when it has only a double bed or 2 singles plus a sofa bed. Read the bed line, not the occupancy number.
- Say whether 3 people get 3 separate beds or 2 of them share a double.
- When 3-person rooms are possible, compare the price of all-doubles with mixes that use triples (for 8 people, 4 doubles vs 1 double + 2 triples). In Hoi An on 18–21 Nov, triples were never cheaper; real triples are family rooms priced above doubles.

Prices and scores:
- Quote prices per person per night: total ÷ (people × nights). Say whether taxes and breakfast are included and whether the rate is refundable.
- Use only `lib/score.ts` for scores, and the pick rule above to choose. When several hotels hit the cap of 10, the cheapest of them wins on value.
- Map Booking subscores by their label text. In the page order (staff, facilities, cleanliness, comfort, value, location) it's easy to mistake staff for location.
- Measure distance to the center or old town from the hotel's `data-atlas-latlng`.

How to collect (save tokens):
- **Booking:** a same-origin `fetch` plus `DOMParser` inside a booking.com tab. No screenshots.
  - Search: `searchresults.en-gb.html?ss=<city>&checkin=…&checkout=…&group_adults=N&no_rooms=R&selected_currency=USD&nflt=…`. Filters: `ht_id=204` hotel, `ht_id=206` resort, `review_score=90`, `hotelfacility=433` pool, `class=4`/`5` stars. The server returns 15 cards per page, so page with `offset=0,15,30…`.
  - Hotel page room table `#hprt-table tbody tr`:
    - room name: `.hprt-roomtype-icon-link`
    - beds: `.hprt-roomtype-bed`
    - occupancy: `.hprt-occupancy-occupancy-info` ("Max persons: N")
    - price for the whole stay: `.prco-valign-middle-helper`
    - rooms left: `.only_x_left` / `.hprt-urgency-message`
- **Agoda:** often cheaper than Booking, by as much as 40% (Cozy An: $47 vs $77 a room per night). Use the `hotelrate` MCP, not the browser:
  - Pass `rooms`, `exact_dates: true`, `platforms: ["agoda"]` and `known_urls: {"agoda": "https://www.agoda.com/en-us<agoda path>"}`. Without `known_urls` it searches by name and returns no offers. If the MCP fails, run `D:\Tools\hotelrate-mcp\scripts\agoda_quote.py CHECKIN CHECKOUT id=/path …` with the tool's `.venv` Python and `MSYS_NO_PATHCONV=1`.
  - Offer prices are per room per night, including taxes.
  - Each offer's `rooms_left` says how many of that type are free, and Agoda may list a type with fewer than you asked for.

  To find a hotel's Agoda path, in an agoda.com tab: `GET /api/cronos/search/GetUnifiedSuggestResult/3/1/1/0/en-us/?searchText=<name>&origin=IL&cid=-1&pageTypeId=1` gives the property id (`ObjectId`). Then `fetch('/accom/property?propertyId=<id>')` and take the `defaultSearchURL` path from the HTML. It may carry the hotel's old name (Paradox is `four-points-by-sheraton-bangkok-sukhumvit-15-h9568160`); that's fine. The hotelrate quote needs that real path; `/accom/property` URLs fall back to a search. In Git Bash, pass paths without a leading slash, or set `MSYS_NO_PATHCONV=1`.

  Agoda facts without a browser: plain `curl` of `/api/cronos/property/BelowFoldParams/GetSecondaryData?checkIn=…&los=N&adults=2&rooms=1&hotel_id=<id>&all=false&price_view=0&pagetypeid=7` returns the following (the id comes from `selectedproperty=` in the suggest result):
  - `aboutHotel.featureGroups`: "Front desk [24-hour]", "Daily housekeeping", "Elevator"
  - `aboutHotel.usefulInfoGroups`: year opened, most recent renovation, number of rooms
  - `reviews`: score and count
  - `mosaicInitData.images`: photos titled by room type, "Lobby" and "Bathroom"

  Look at the lobby, room and bathroom photos (tile them with ffmpeg `hstack`). POST `/api/cronos/property/review/ReviewComments` with `{"hotelId":…,"page":1,"pageSize":40,"sorting":1,"providerIds":[332],"filters":{"language":[1]}}` gives recent reviews. Booking search filter `hotelfacility=8` = 24-hour front desk.

  Booking area searches: `ss=<landmark>` with `order=distance_from_search` returns at most 20 cards and ignores `offset`, so split with `nflt=price=USD-<lo>-<hi>-1` buckets. Check what the bucket means before trusting it: on 11 Dec it looked like the price of the whole stay, but on 12 Dec `USD-90-130-1` returned 4-night totals of $330–515, so it was per night. Booking may also ignore it, so make sure the results actually changed. A point search works with `dest_type=latlong&latitude=…&longitude=…` and `distance=1000` in `nflt`. Search card prices can differ a lot from the hotel page (Aspira One: $749 on the card, $350 on the page), so take prices from the hotel page only.
  Split stays (checked in Bangkok, New Year 2026): Booking's price for several nights is the sum of the nightly prices, so splitting a booking saves almost nothing.
  Google Hotels has no MCP and ignores dates in the URL. Each hotel sheet links to it so the owner compares Expedia and Trip.com himself.

  In the browser, Agoda prices load only on screen, so they cost screenshots. From Israel, Agoda's search cards show ₪. Friends' Agoda share links (`agoda.com/sh-app/…`) redirect to the hotel page with their dates; check that the checkout matches the stop.
- **Airbnb:** use `node web/scripts/airbnb.mjs` (the `airbnb-search` skill in `.claude/skills`). It searches a box around a point, reads review counts from listing pages (LD+JSON `AggregateRating`), and prints one line per listing. The `airbnb` MCP searches a whole city box and wastes tokens; use it only if the script breaks.
- Never book or pay. Give links, and remind the owner when a rate is non-refundable or only a few rooms are left.

## Design rules (the owner is strict about these)

The owner rejected the first design as "AI slop". The current one follows the apple-design, frontend-design and ui-ux-pro-max skills; use them for any UI change.

- Light appearance only (the group asked for it). iOS 26 idiom:
  - a floating glass tab bar (מסלול, ימים, שינויים)
  - round glass nav buttons and large titles that collapse into the bar
  - inset grouped lists with 22px radius
  - sheets with a grabber, a round ✕ (cancel) and a tinted ✓ (save)
  - Apple Maps style info strips on hotel cards
- Colors: Apple's increased-contrast system colors, one meaning each. Blue `#0066cc` acts, green `#248a3d` is booked, orange `#c93400` waits for Claude, purple `#8944ab` is a friend's suggestion. Glass only on the functional layer (bars, sheets, buttons), never on content.
- The one loud element is the route map. The moon appears only in the calendar and the day view.
- No pills or badges for status: an icon plus words. No middle-dot meta strings; separate pieces with spacing instead (comma-joined numbers also reorder in right-to-left text). English hotel names go in `<bdi className="block text-right">`.
- Right-to-left gotchas:
  - An absolutely positioned element with no explicit side anchors to the right; give it `left-0`/`top-0`.
  - Forward chevrons point left.
  - Switches show "on" with the knob on the left, as iOS does in Hebrew.
- First-launch welcome and one-time tips (`Tip` in `ui.tsx`, dismissed ids in localStorage `trip.tips`; "מי אני?" → "להציג שוב את ההסברים" resets them).

## Working on the code

```bash
pnpm --dir web install
pnpm --dir web build
pnpm --dir web start -p 3100
```

- Check `npx tsc --noEmit` and `npx eslint src` in `web/`. Verify UI at 390×844 in a browser before pushing.
- Anything with gestures (dragging people between rooms, sheet swipe-to-dismiss) must be tested with **touch** input, not a mouse: a Playwright context with `hasTouch: true, isMobile: true` and CDP `Input.dispatchTouchEvent`. A mouse test once passed while real phones scrolled and cancelled the drag. Custom CSS classes go in a layer (`@layer base`/`components`): unlayered rules beat every Tailwind utility. That broke the grips' `touch-none` and the last row's `border-b-0`.
- Saving: Blob `get()` returns a weak ETag (`W/"…"`); strip `W/` before `put(..., { ifMatch })` or every write after the first fails as a conflict.
- Next 16 with `cacheComponents`: no `export const dynamic`; read request data under `await connection()` inside `<Suspense>`.
- Per-phone settings use `useSyncExternalStore` over localStorage, not `setState` in an effect (lint forbids that).
- Every screen has its own URL (`components/useScreen.ts`): `/?stop=bkk`, `/?tab=days&day=2026-12-08`, `/?tab=changes`, and an open sheet adds `sheet=<kind>&of=<id or date>`. Moves use the native `history.pushState` (Next.js syncs it into `useSearchParams`, no server round trip); a calendar day pick or a sheet swap uses `replaceState`. So the phone's back button returns to the previous screen, and a reload or shared link opens the same one (the server renders it). Open sheets with `api.open`, swap with `api.swap`, close with `onClose` (back, or the parent screen when back would leave the site). Keep no screen state outside the URL. Old `#d24` links are converted. The Browser pane, when hidden, never hydrates the app (it doesn't paint); test navigation in headless Playwright.
- Commit messages end with the Co-Authored-By line. Push to `main` to deploy; check with `npx vercel list vietnam-thailand-2026`.
