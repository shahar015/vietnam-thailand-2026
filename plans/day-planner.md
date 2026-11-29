# Day planner: requests and decisions

The owner's own words, kept so nothing is lost across context compactions. Update this file whenever something new is asked or decided.

## Requests (28 Nov 2026, from Bangkok)

### Dates fix
- Bangkok ends on **1 Dec**, not 2 Dec. "Extend Pai for now" with the freed day.
- Applied as: Bangkok 28 Nov–1 Dec, Chiang Mai 1–4 Dec (still 3 nights), Pai 4–9 Dec (5 nights, so 8 Dec, Adi's birthday, stays in Pai). Flight BKK→CNX moves to 1 Dec, CM→Pai to 4 Dec. Chiang Mai and Pai hotels need prices rechecked for the new dates.

### The feature: planning a day together
- A real feature on the site for planning days together. For now: the owner plans with Claude, and Claude designs how a day plan is shown **properly**, not as an afterthought bolted onto the existing UI.
- Claude may change any existing design or usability choice if it makes the result better.
- Phase B (later, not now): planning directly from the site without going through Claude, if Claude thinks it works well.
- Use the skill-search skill to find trustworthy, good skills that help with day planning and its design, and use them.
- **Push back** when the owner's plan isn't good.

### First use: Bangkok, Shahar + Adi, 28 Nov–1 Dec
- They want shopping: either the whole day, today and tomorrow, or every evening.
- Shahar knows Bangkok from 2016/2019: MBK, Siam Paragon, CentralWorld and the like. Black Friday season now.
- He heard many relatively new markets and malls opened since then: MBK-style ones, and very expensive ones that he won't buy in but are an experience to visit. Chinatown: cool things to buy in the morning, a food market at night.
- Besides shopping, there are many other worthwhile things to do in Bangkok; plan those too.
- Possible shapes: one or two pure shopping days (malls and markets), or just today as a mall day, and in any case every day mixes doing things with a market or mall.
- He heard of a really great market that runs only on weekends (almost certainly Chatuchak): plan around that. (28 Nov 2026 is a Saturday; 29 Nov is Sunday, the last weekend day they have.)
- Document everything said and decided here.

## Decisions
- 28 Nov: dates applied in the live app. Bangkok 28.11–1.12, Chiang Mai 1–4.12, Pai 4–9.12. Chiang Mai and Pai are flagged for a price recheck.
- 28 Nov, skills:
  - Searched skills.sh. The itinerary and travel skills are low-install templates; the top one, onewave-ai itinerary-optimizer, is an empty shell. Rejected.
  - Picked vercel-labs web-design-guidelines (35K stars), but installing it was blocked by the permission classifier. Its rules are saved in the scratchpad as web-guidelines.md and used as a reference.
  - Using the installed ui-ux-pro-max and frontend-design. The app's approved iOS look stays, not the database's suggested "Aurora UI".
- Research: see `plans/bangkok-research.md`.

### Feature design (phase A, Claude writes plans through the admin upsert)
- **Data:**
  - `TripState.plans: DayPlan[]`: one per stop and date. Fields: title (the day's theme), summary, ordered `items`, `rain` (plan B), and status draft or agreed.
  - `TripState.ideas: Idea[]`: places per stop that aren't on a day yet, each with a `group` heading.
  - A `PlanItem` has kind (market, mall, sight, food, night, relax), Hebrew title, name for maps, time, why, tips, hours, `warn` (a constraint such as weekend-only or closed Monday), price, ll, link, `getThere` (the leg from the previous item) and `optional`.
- **Day screen:**
  - The plan comes first, right under the date header, as a timeline: time column, kind tile, title, one-line why, and constraints shown with a clock icon and words (no orange, which means "waits for Claude").
  - Transit legs sit between the items.
  - Tapping an item opens a place sheet with tips, hours and Maps.
  - A footer opens the whole day in Google Maps, plus the rain plan.
  - "Who's on the trip" moves to the bottom.
- **Stop screen:** "the days here" shows each day's theme, plus a row that opens the stop's ideas sheet.
- **Phase B (later):** friends add or reorder items from the site.

### Sat 28 Nov, updated at 15:20 (they reached the hotel)
- Shahar asked why not Chatuchak today. He's right: the market is open Saturday until 18:00, and an arrival at 15:20 leaves time for it.
- New Saturday plan:
  - Chatuchak about 16:00–18:00 (MRT Sukhumvit to Kamphaeng Phet, ~20 min).
  - MRT Blue Line to Wat Mangkon for Yaowarat street food.
  - Walk to Memorial Bridge for the 20:45 fireworks. The fireworks are confirmed by TAT's Vijit Chao Phraya listing for 28–29 Nov.
- Sunday is now free: a second Chatuchak morning only if they want more.
- Shahar asked whether the skills were used and whether all this is on the site. Honest answer:
  - Not on the site yet; only the date change is live.
  - The skills were partly used: find-skills for the search, and ui-ux-pro-max loaded but of little use.
  - Vercel's guidelines will be applied in the review of the new UI.

### Request 28 Nov, ~15:30: a transport guide on every stop
- Wanted now: how to use the trains near the hotel and how long the walk is.
- **Feature:** a transport and apps section on every stop, like the money and ATM section (static code like `lib/money.ts`, shown on each stop, plus a country sheet). It covers:
  - which app for taxis and which for food
  - trains and boats
  - how to pay
  - walking time to the nearest stations
- Known facts:
  - Vietnam: Grab for taxis and food.
  - Thailand: Grab for food, Bolt for taxis (usually cheaper). Bangkok has BTS and MRT.
  - Laos: unknown, to be researched.
- Bangkok facts (28 Nov):
  - Park Inn is ~400 m in a straight line from BTS Nana (~7 min walk) and ~630 m from MRT Sukhumvit / BTS Asok (~10 min).
  - The MRT takes a contactless Visa or Mastercard **credit** card from any issuer at the gate (seen on the station sign on 28 Nov). Debit cards work only from Thai banks, so an Israeli debit card, Revolut or Wise needs a token. One card per person; tap the same card out. Fares ฿17–45.
  - The BTS doesn't take bank cards. Use a single ticket from the machine (coins or notes) or a Rabbit card (~฿120 to issue). Fares ฿17–65.
  - The ฿20 flat fare is for Thai ID holders only.

### Shipped 28 Nov (commits c7378db, afbac04)
- Day plans, ideas and the transport guide are live.
- Bangkok has 4 plans: Sat 28 agreed; Sun 29, Mon 30 and Tue 1 are drafts. It also has 14 ideas, in groups ranked shopping, then luxury, then non-shopping. The builder is the scratchpad's `bkk/build.cjs`; the content is also in this folder's research files.
- A code review found nothing critical. Fixed: upsert validation, a sheet for a removed place, separate calendar labels.
- Not done: phase B (friends edit plans), and the Laos stop notes (only the country sheet exists).
- Still open with Shahar:
  - Has Adi seen the temples?
  - Muay Thai on Sun or Mon?
  - Is Park Inn booked?
  - The flight time on 1 Dec. The flight isn't booked.

### Push-back given on the plan (28 Nov)
- Don't make two pure mall days. Bangkok heat means outdoors in the morning, air-conditioned malls in the afternoon and night markets in the evening, so every day is mixed.
- Chatuchak can only be Sunday 29. Yaowarat food has to be Sat or Sun, not Monday.
- Black Friday is real only at the Central malls (27–30 Nov). It isn't a reason to plan around Paragon or the EM District.
- Several places he remembers are gone or changed: Pantip, The Market and Jodd Fairs Rama 9.
- The flight to Chiang Mai on 1 Dec isn't booked yet, and its time decides Tuesday morning.

### Sat 28 Nov, evening (what actually happened)
- Chatuchak, then the Red Building vintage mall (Tuek Daeng / Bang Sue Junction, opposite the market, open to 22:00 Fri–Sun). They skipped Mixt Chatuchak.
- They dropped tonight's fireworks and went straight to Yaowarat for food. The fireworks repeat on Sun 29 Nov at 20:45; offer them for Sunday's plan.
- A power bank is still needed. Buy one with a clear mAh/Wh label (the 1 Dec flight); MBK if not tonight at a 7-Eleven.

### Answers, Sat 28 Nov night
- Adi has never seen the temples. Sunday 29 is now **agreed**: Grand Palace 08:30, Wat Pho, Wat Arun, lunch in Talat Noi, optional hotel rest, Golden Mount fair (last day), fireworks 20:45 (last night). The temples idea is hidden since it's on the day now.
- No Muay Thai fight to watch: Adi wants a **Muay Thai lesson** some time, not to watch one. The Buakaw-night idea is hidden. To plan: a beginner class, most likely in Chiang Mai or Pai (many gyms, relaxed days), not Bangkok.
- Still open: Monday as a Siam loop on foot (Platinum, CentralWorld for Black Friday, Paragon, MBK), plus the VAT refund tip; whether Park Inn is booked; the 1 Dec flight time.

### Reset, Sun 29 Nov morning
- Shahar: the temples may not interest them that much, and they're afraid they won't fit all the shopping in. So today is malls, then out in time for the fireworks (last night), plus the other thing from yesterday's plan (the Golden Mount fair, also its last day). Whatever malls don't get done today continue tomorrow.
- Sunday 29 is now **agreed** as: BTS Nana → Chit Lom, then all on foot on the Ratchaprasong skywalk: Platinum (first, before it fills up), centralwOrld (Central's Black Friday, ends 30 Nov), Siam Paragon/Center/Discovery, MBK (optional). ~17:30 Bolt to the Golden Mount (also a temple, so Adi sees one), ~20:00 walk to Memorial Bridge for the 20:45 fireworks, MRT home from Sanam Chai.
- Monday 30 (draft): leftovers (MBK, or centralwOrld before the sale ends), Terminal 21, EmQuartier/Emporium/EmSphere, rest, Central Park rooftop sunset, Jodd Fairs Ratchada.
- Ideas: MBK, Siam, Terminal 21 and EmQuartier are hidden (now on days). The temples idea is visible again, in case a morning frees up (for example 1 Dec, if the flight is late).
