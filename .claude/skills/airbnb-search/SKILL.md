---
name: airbnb-search
description: Search Airbnb around a point (a mall, a station, a beach) for given dates and get one short line per listing with price per night, rating, review count, distance and link. Use for any Airbnb or apartment question in this trip planner instead of the airbnb MCP, which searches a whole city and returns long JSON.
---

# Airbnb search

Run the project script; it needs no browser and no key (plain `fetch` of airbnb.com works):

```bash
node web/scripts/airbnb.mjs --near <lat,lng> --km 1.2 --in YYYY-MM-DD --out YYYY-MM-DD \
  --entire --rating 4.6 --reviews 10 --pages 4 --details 40 --sort price
```

- `--near` is the point the owner cares about. Take it from the stop's area `center` (`node web/scripts/trip.mjs stop <id>`), e.g. BTS Siam `13.7456,100.5342`.
- `--km` is the walking radius; the map box is a square around the point, then rows farther than `--km` are dropped.
- `--entire` keeps whole apartments only (no shared rooms). Leave it out to see private rooms too.
- `--max` / `--min` are USD per night. Prices are Airbnb's total for the stay, in USD, with fees.
- `--rating` and `--reviews` filter on the listing page's rating and review count. Review counts only exist for the first `--details` listings (each one is a page fetch, 4 at a time).
- `--sort price|dist|rating`, `--json` for the full rows (id, url, ll, beds, kind, sleeps, superhost).

Each line: `$per-night/n ($total) | rating/reviews | meters | beds | type, sleeps, superhost | name | link`.

## Judging what comes back

- Bangkok condos rented for under 30 days usually break the Hotel Act. Buildings sometimes stop guests at the door and hosts cancel late. Say so when recommending one, above all for a fixed date like New Year.
- Listings with fewer than about 10 reviews, "No Window", or a far lower price than their neighbours need a look before recommending.
- Compare with the stop's hotels per night for the same headcount. On New Year 2026 near the Bangkok malls, good apartments were $230–360 a night, no cheaper than hotels.
- For a listing worth showing, read its page for photos, bed layout and the bathroom (the owner wants a glass shower), and give the link with dates.
