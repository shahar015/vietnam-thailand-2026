import { normalize, type Walk } from "./score";
import type { Hotel, Move, PersonId, Stop, TripState } from "./types";

export const TRIP_START = "2026-11-02";
/** The calendar's last day. The route itself ends where the last stop does. */
export const TRIP_END = "2026-12-27";

const MONTHS = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"];
/** "נובמבר" for a "YYYY-MM…" date. */
export const monthName = (iso: string) => MONTHS[Number(iso.slice(5, 7)) - 1];
/** "24 בנובמבר". */
export const dayMonth = (iso: string) => `${Number(iso.slice(8))} ב${monthName(iso)}`;
/** "21 עד 24 בנובמבר", or "28 בנובמבר עד 2 בדצמבר" across months. */
export const spanText = (from: string, to: string) =>
  from.slice(0, 7) === to.slice(0, 7) ? `${Number(from.slice(8))} עד ${dayMonth(to)}` : `${dayMonth(from)} עד ${dayMonth(to)}`;
/** Full moons on our dates. The party night on Phangan glows. */
const FULL_MOONS = new Set(["2026-11-24", "2026-12-24"]);
export const isFullMoon = (iso: string) => FULL_MOONS.has(iso);

export const DOW = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];
export const DOW_SHORT = ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש׳"];

export function dates(from = TRIP_START, to = TRIP_END): string[] {
  const out: string[] = [];
  for (let d = new Date(from + "T12:00:00Z"); d <= new Date(to + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + 1)) {
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}
export const dayNum = (iso: string) => Number(iso.slice(8));
export const weekday = (iso: string) => new Date(iso + "T12:00:00Z").getUTCDay();
/** "2–3.11", isolated as left-to-right so it doesn't flip inside Hebrew text. */
export const fmtRange = (from: string, to: string) =>
  from.slice(0, 7) === to.slice(0, 7)
    ? `⁦${dayNum(from)}–${dayNum(to)}.${Number(to.slice(5, 7))}⁩`
    : `⁦${dayNum(from)}.${Number(from.slice(5, 7))}–${dayNum(to)}.${Number(to.slice(5, 7))}⁩`;
export const nights = (s: Pick<Stop, "from" | "to">) => Math.round((Date.parse(s.to) - Date.parse(s.from)) / 864e5);

export const visibleStops = (t: TripState) => t.stops.filter((s) => !s.hidden).sort((a, b) => a.from.localeCompare(b.from));
/** "2 בנובמבר עד 9 בדצמבר": from the first stop to the last. */
export const tripSpan = (t: TripState) => {
  const st = visibleStops(t);
  return st.length ? spanText(st[0].from, st[st.length - 1].to) : "";
};

/** The stop where we sleep on the night of this date. */
export const stopForNight = (t: TripState, date: string) => visibleStops(t).find((s) => s.from <= date && date < s.to);

export const movesOn = (t: TripState, date: string): Move[] => t.moves.filter((m) => !m.hidden && m.date === date);

export function hotelsOf(t: TripState, stopId: string): Hotel[] {
  const st = t.stops.find((s) => s.id === stopId);
  const list = t.hotels.filter((h) => h.stopId === stopId && !h.hidden);
  return list.sort((a, b) => {
    if (a.id === st?.pickId) return -1;
    if (b.id === st?.pickId) return 1;
    return (scoreOf(b, st) ?? -1) - (scoreOf(a, st) ?? -1);
  });
}
/** Our score, with the distance from the hotel's center counted in. */
export const scoreOf = (h: Hotel, st: Stop | undefined) => (h.booking ? normalize(h.booking, st && walkOf(h, st)).score : undefined);
export const pickOf = (t: TripState, st: Stop) => t.hotels.find((h) => h.id === (st.bookedId ?? st.pickId) && !h.hidden);

/** A friend's hotel that isn't picked, booked or recommended: listed apart so it doesn't crowd Claude's lists. */
export const isSuggestion = (h: Hotel, st: Stop) =>
  h.addedBy !== undefined && !h.recommended && h.id !== st.pickId && h.id !== st.bookedId;

export const headcount =(st: Stop) => st.people.length || st.adults;

/** Rooms in order, each with the people assigned to it, plus whoever isn't assigned yet. */
export function roomsOf(st: Stop): { rooms: PersonId[][]; unassigned: PersonId[] } {
  const rooms: PersonId[][] = Array.from({ length: Math.max(1, st.rooms) }, () => []);
  const unassigned: PersonId[] = [];
  for (const p of st.people) {
    const r = st.roomOf?.[p];
    if (r && r <= rooms.length) rooms[r - 1].push(p);
    else unassigned.push(p);
  }
  return { rooms, unassigned };
}

/** Per person, split by the headcount the price was researched for (`adults`), not today's list. */
const perPerson = (total: number | undefined, st: Stop) =>
  total ? total / Math.max(1, nights(st)) / Math.max(1, st.adults) : undefined;
export const perNightOn = (h: Hotel, st: Stop) => ({ booking: perPerson(h.priceTotal, st), agoda: perPerson(h.agodaTotal, st) });
/** The cheaper of Booking and Agoda, per person per night. */
export const perNight = (h: Hotel, st: Stop) => {
  const { booking, agoda } = perNightOn(h, st);
  return booking != null && agoda != null ? Math.min(booking, agoda) : booking ?? agoda;
};

/** Per person per night: under this is the cheaper list ("around $30"), from it the pricier one ("around $50"). */
export const TIER_SPLIT = 40;
export type Tier = "low" | "high";
/** A stop can set its own split, e.g. a solo budget in a pricey week. */
export const tierSplitOf = (st: Stop) => st.tierSplit ?? TIER_SPLIT;
export const tierOf = (h: Hotel, st: Stop): Tier | undefined => {
  const pp = perNight(h, st);
  return pp == null ? undefined : pp < tierSplitOf(st) ? "low" : "high";
};

export const areaOf = (h: Hotel, st: Stop) => st.areas?.find((a) => a.id === h.areaId);
/** Where distances for this hotel are measured from: its neighborhood's center, or the stop's. */
export const centerOf = (h: Hotel, st: Stop) => areaOf(h, st)?.center ?? st.center;

export function bookingUrl(h: Hotel, st: Stop) {
  if (h.url) return h.url;
  if (!h.slug) return `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(h.name)}`;
  const q = new URLSearchParams({
    checkin: st.from, checkout: st.to, group_adults: String(headcount(st)), no_rooms: String(st.rooms),
    group_children: "0", selected_currency: "USD",
  });
  return `https://www.booking.com/hotel/${h.slug}.html?${q}`;
}

/** The hotel's Booking page opened on its photo gallery. */
export const photosUrl = (h: Hotel, st: Stop) => (h.slug ? `${bookingUrl(h, st)}&activeTab=photosGallery` : undefined);

/** Google Hotels compares Booking, Agoda, Expedia, Trip.com and the hotel's own site; the dates are set there. */
export const googleHotelsUrl = (h: Hotel, st: Stop) =>
  `https://www.google.com/travel/search?q=${encodeURIComponent(`${h.name} ${st.country === "th" ? "Thailand" : "Vietnam"}`)}`;

export function agodaUrl(h: Hotel, st: Stop) {
  const q = new URLSearchParams({
    checkIn: st.from, los: String(nights(st)), adults: String(headcount(st)), rooms: String(st.rooms),
    children: "0", currencyCode: "USD",
  });
  if (h.agoda) return `https://www.agoda.com${h.agoda}?${q}`;
  q.set("textToSearch", h.name);
  return `https://www.agoda.com/search?${q}`;
}

export function distanceM(a: [number, number], b: [number, number]) {
  const R = 6371000, r = Math.PI / 180;
  const dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r;
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Street distance to the hotel's center: streets are ~1.3× the straight line. */
const streetM = (h: Hotel, st: Stop) => {
  const c = centerOf(h, st);
  return h.ll && c ? distanceM(h.ll, c.ll) * 1.3 : null;
};

/** Walking minutes (80 m/min) to the hotel's center, for the score. */
export function walkOf(h: Hotel, st: Stop): Walk | null {
  const m = streetM(h, st);
  const c = centerOf(h, st);
  return m == null || !c ? null : { min: Math.max(1, Math.round(m / 80)), to: c.name };
}

/** Rough door-to-door estimate, walking 80 m/min. */
export function getThere(h: Hotel, st: Stop): { walk?: string; ride?: string } | null {
  const m = streetM(h, st);
  if (m == null) return null;
  const walkMin = Math.max(1, Math.round(m / 80));
  const rideMin = Math.max(3, Math.round(m / 400) + 3);
  const dist = m < 1000 ? `${Math.round(m / 10) * 10} מ׳` : `${(m / 1000).toFixed(1)} ק״מ`;
  if (walkMin > 35) return { ride: `~${rideMin} דק׳ במונית (${dist})` };
  return { walk: `~${walkMin} דק׳ ברגל (${dist})`, ride: walkMin > 12 ? `~${rideMin} דק׳ במונית` : undefined };
}

/** Fraction of the moon lit on a date (0 new → 1 full), and whether it is waxing. */
export function moon(iso: string) {
  const synodic = 29.530588853;
  const ref = Date.UTC(2000, 0, 6, 18, 14); // a known new moon
  const days = (Date.parse(iso + "T12:00:00Z") - ref) / 864e5;
  const age = ((days % synodic) + synodic) % synodic;
  const lit = (1 - Math.cos((2 * Math.PI * age) / synodic)) / 2;
  return { lit, waxing: age < synodic / 2, age };
}

export const peopleOn = (t: TripState, date: string) => {
  const st = stopForNight(t, date);
  if (st) return st.people;
  const prev = visibleStops(t).filter((s) => s.to <= date).at(-1);
  return prev?.people ?? [];
};

/** The device's date, as an ISO day. Client-only. */
export const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** How we get from each stop to the next: a flight or a boat on the changeover day wins over the road. */
export function legs(t: TripState): { from: Stop; to: Stop; mode: "flight" | "boat" | "road" }[] {
  const st = visibleStops(t).filter((s) => s.center);
  return st.slice(1).map((to, i) => {
    const kinds = movesOn(t, to.from).map((m) => m.kind);
    return { from: st[i], to, mode: kinds.includes("flight") ? "flight" : kinds.includes("boat") ? "boat" : "road" };
  });
}

export const researchQueue = (t: TripState) => ({
  stops: t.stops.filter((s) => s.needsResearch && !s.hidden),
  hotels: t.hotels.filter((h) => h.needsResearch && !h.hidden),
  moves: t.moves.filter((m) => m.needsResearch && !m.hidden),
});

/** "עד שער טה פה" for the info strips; long center names fall back to "עד המרכז" so the strip stays one line. */
export const toCenterLabel = (c?: { name: string }) => (c && c.name.length <= 14 ? `עד ${c.name}` : "עד המרכז");
