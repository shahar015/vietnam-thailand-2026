#!/usr/bin/env node
// Airbnb search around a point, one compact line per listing (cheap on tokens).
// The airbnb MCP searches a whole city box and prints long JSON, so use this instead.
//
//   node web/scripts/airbnb.mjs --near 13.7455,100.5370 --km 1.2 --in 2026-12-30 --out 2027-01-03
//     [--adults 1] [--entire] [--max 250] [--min 40] [--rating 4.7] [--reviews 20]
//     [--pages 3] [--details 15] [--sort price|dist|rating] [--json]
//
// --max/--min are USD per night. --rating/--reviews drop listings below them
// (listings with no rating yet are dropped when either is set).
// Review counts, property type and capacity come from the listing pages of the
// first --details listings (4 at a time); the rest show no review count.
// Prices are Airbnb's "total" for the stay, in USD, before any coupon.

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

const args = (() => {
  const a = process.argv.slice(2);
  const o = {};
  for (let i = 0; i < a.length; i++) {
    if (!a[i].startsWith("--")) continue;
    const k = a[i].slice(2);
    const v = a[i + 1] && !a[i + 1].startsWith("--") ? a[++i] : true;
    o[k] = v;
  }
  return o;
})();

const fail = (msg) => {
  console.error(msg);
  process.exit(1);
};

if (!args.near || !args.in || !args.out) fail("usage: --near lat,lng --in YYYY-MM-DD --out YYYY-MM-DD [--km 1] ...");
const [lat, lng] = String(args.near).split(",").map(Number);
if (!Number.isFinite(lat) || !Number.isFinite(lng)) fail("--near must be lat,lng");
const km = Number(args.km ?? 1);
const nights = Math.round((Date.parse(args.out) - Date.parse(args.in)) / 864e5);
if (!(nights > 0)) fail("--out must be after --in");
const pages = Number(args.pages ?? 3);
const minRating = args.rating ? Number(args.rating) : null;
const minReviews = args.reviews ? Number(args.reviews) : null;

const dLat = km / 111.32;
const dLng = km / (111.32 * Math.cos((lat * Math.PI) / 180));

const metersTo = (la, ln) => {
  const r = Math.PI / 180;
  const x = Math.sin(((la - lat) * r) / 2) ** 2 + Math.cos(lat * r) * Math.cos(la * r) * Math.sin(((ln - lng) * r) / 2) ** 2;
  return Math.round(2 * 6371e3 * Math.asin(Math.sqrt(x)));
};

const searchUrl = (cursor) => {
  const q = new URLSearchParams({
    ne_lat: (lat + dLat).toFixed(5), ne_lng: (lng + dLng).toFixed(5),
    sw_lat: (lat - dLat).toFixed(5), sw_lng: (lng - dLng).toFixed(5),
    zoom: "15", search_by_map: "true", search_type: "user_map_move",
    checkin: args.in, checkout: args.out, adults: String(args.adults ?? 1),
    currency: "USD", locale: "en",
  });
  if (args.entire) q.append("room_types[]", "Entire home/apt");
  if (args.max) q.set("price_max", String(args.max));
  if (args.min) q.set("price_min", String(args.min));
  if (cursor) q.set("cursor", cursor);
  return `https://www.airbnb.com/s/homes?${q}`;
};

const fetchPage = async (cursor) => {
  const res = await fetch(searchUrl(cursor), { headers: { "user-agent": UA, "accept-language": "en-US,en;q=0.9" } });
  if (!res.ok) fail(`Airbnb answered ${res.status}`);
  const html = await res.text();
  const m = html.match(/<script id="data-deferred-state-0"[^>]*>(.*?)<\/script>/s);
  if (!m) fail("No search data in the page: Airbnb may have changed its markup or blocked the request.");
  const results = JSON.parse(m[1]).niobeClientData?.[0]?.[1]?.data?.presentation?.staysSearch?.results;
  if (!results) fail("Search data had an unexpected shape.");
  return results;
};

const money = (s) => Number(String(s ?? "").replace(/[^\d.]/g, "")) || null;

const toRow = (r) => {
  const l = r.demandStayListing ?? {};
  const id = Buffer.from(l.id ?? "", "base64").toString().split(":")[1];
  const c = l.location?.coordinate;
  const total = money(r.structuredDisplayPrice?.primaryLine?.price ?? r.structuredDisplayPrice?.primaryLine?.discountedPrice);
  const label = r.avgRatingA11yLabel ?? "";
  const rating = Number(r.avgRatingLocalized) || null;
  const reviews = Number((label.match(/([\d,]+) reviews?/) || [])[1]?.replace(/,/g, "")) || null;
  const lines = [...(r.structuredContent?.primaryLine ?? []), ...(r.structuredContent?.secondaryLine ?? [])];
  return {
    id, url: id ? `https://www.airbnb.com/rooms/${id}?check_in=${args.in}&check_out=${args.out}&adults=${args.adults ?? 1}` : null,
    name: l.description?.name?.localizedStringWithTranslationPreference ?? r.title ?? "",
    kind: r.title ?? null,
    rating, isNew: /new/i.test(label), reviews,
    total, perNight: total ? Math.round(total / nights) : null,
    meters: c ? metersTo(c.latitude, c.longitude) : null,
    ll: c ? [Number(c.latitude.toFixed(5)), Number(c.longitude.toFixed(5))] : null,
    beds: lines.map((x) => x.body).filter(Boolean).join(", "),
    badges: (r.badges ?? []).map((b) => b.text).filter(Boolean).join(", "),
  };
};

const seen = new Map();
let cursor = null;
for (let p = 0; p < pages; p++) {
  const res = await fetchPage(cursor);
  for (const r of res.searchResults ?? []) {
    if (r.__typename !== "StaySearchResult") continue;
    const row = toRow(r);
    if (row.id && !seen.has(row.id)) seen.set(row.id, row);
  }
  cursor = res.paginationInfo?.pageCursors?.[p + 1];
  if (!cursor) break;
}

// Search results don't carry review counts, so read them from each listing page.
const DETAILS = Number(args.details ?? 15);
const detailsOf = async (x) => {
  try {
    const res = await fetch(`${x.url}&currency=USD&locale=en`, { headers: { "user-agent": UA, "accept-language": "en-US,en;q=0.9" } });
    const html = await res.text();
    const agg = html.match(/"@type":"AggregateRating","ratingValue":([\d.]+),"ratingCount":"?(\d+)/);
    return {
      ...x,
      rating: agg ? Number(agg[1]) : x.rating,
      reviews: agg ? Number(agg[2]) : 0,
      kind: (html.match(/"propertyType":"([^"]+)"/) || [])[1] ?? x.kind,
      sleeps: Number((html.match(/"personCapacity":(\d+)/) || [])[1]) || null,
      superhost: /"isSuperhost":true/.test(html),
    };
  } catch (e) {
    console.error(`details failed for ${x.id}: ${e.message}`);
    return x;
  }
};

const near = [...seen.values()].filter((x) =>
  (minRating == null || (x.rating ?? 0) >= minRating) &&
  (x.meters == null || x.meters <= km * 1000 * 1.05));

const withDetails = [];
for (let i = 0; i < near.length; i += 4) {
  const chunk = near.slice(i, i + 4);
  withDetails.push(...(i < DETAILS ? await Promise.all(chunk.map(detailsOf)) : chunk));
}
const keep = withDetails.filter((x) => minReviews == null || (x.reviews ?? 0) >= minReviews);

const by = {
  price: (a, b) => (a.perNight ?? 1e9) - (b.perNight ?? 1e9),
  dist: (a, b) => (a.meters ?? 1e9) - (b.meters ?? 1e9),
  rating: (a, b) => (b.rating ?? 0) - (a.rating ?? 0) || (b.reviews ?? 0) - (a.reviews ?? 0),
}[args.sort ?? "price"] ?? (() => 0);
keep.sort(by);

if (args.json) {
  console.log(JSON.stringify(keep, null, 1));
} else {
  console.log(`${keep.length} of ${seen.size} listings, ${nights} nights, within ${km} km of ${lat},${lng}`);
  for (const x of keep) {
    const rate = x.rating ? `${x.rating}${x.reviews ? `/${x.reviews}` : ""}` : x.isNew ? "new" : "-";
    const kind = [x.kind, x.sleeps && `sleeps ${x.sleeps}`, x.superhost && "superhost"].filter(Boolean).join(", ");
    console.log(`$${x.perNight}/n ($${x.total}) | ${rate} | ${x.meters}m | ${x.beds}${kind ? ` | ${kind}` : ""} | ${x.name.slice(0, 70)} | ${x.url}`);
  }
}
