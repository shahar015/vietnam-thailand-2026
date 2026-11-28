import type { DayPlan, Idea, PlanItem, PlanKind, TripState } from "./types";

/** Icon, tile color and name for each kind of place. Tile colors are categories, like Settings icons;
    they never carry status (blue acts, green is booked, orange waits for Claude, purple is a friend). */
export const PLAN_KIND: Record<PlanKind, { icon: string; color: string; name: string }> = {
  market: { icon: "basket", color: "#e8435a", name: "שוק" },
  mall: { icon: "bag", color: "#5e5ce6", name: "קניון" },
  sight: { icon: "temple", color: "#a2845e", name: "אתר" },
  food: { icon: "fork", color: "#e07c00", name: "אוכל" },
  night: { icon: "moonstar", color: "#30336b", name: "ערב" },
  relax: { icon: "leaf", color: "#2a8a6e", name: "מנוחה" },
};

/** The plans for one date, in stop order. Usually one; two groups in two places would make two. */
export const plansOn = (t: TripState, date: string): DayPlan[] =>
  (t.plans ?? []).filter((p) => !p.hidden && p.date === date);

/** A stop's planned days, by date. */
export const plansOf = (t: TripState, stopId: string): DayPlan[] =>
  (t.plans ?? []).filter((p) => !p.hidden && p.stopId === stopId).sort((a, b) => a.date.localeCompare(b.date));

/** A stop's unscheduled ideas, grouped by heading in first-seen order. */
export function ideaGroups(t: TripState, stopId: string): { group: string; ideas: Idea[] }[] {
  const out: { group: string; ideas: Idea[] }[] = [];
  const list = (t.ideas ?? []).filter((i) => !i.hidden && i.stopId === stopId);
  // A stable sort keeps insertion order among ideas of the same rank.
  for (const idea of [...list].sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99))) {
    const g = out.find((x) => x.group === idea.group);
    if (g) g.ideas.push(idea);
    else out.push({ group: idea.group, ideas: [idea] });
  }
  return out;
}

export const ideaCount = (t: TripState, stopId: string) => (t.ideas ?? []).filter((i) => !i.hidden && i.stopId === stopId).length;

/** A place by id, from a day plan or from the ideas, with where it came from. */
export function findPlace(t: TripState, id: string): { item: PlanItem; plan?: DayPlan; stopId: string } | null {
  for (const plan of t.plans ?? []) {
    if (plan.hidden) continue;
    const item = plan.items.find((i) => i.id === id);
    if (item) return { item, plan, stopId: plan.stopId };
  }
  const idea = (t.ideas ?? []).find((i) => !i.hidden && i.id === id);
  return idea ? { item: idea, stopId: idea.stopId } : null;
}

/** Google Maps for one place: its name finds the place page with hours and photos; coordinates are the fallback. */
export function placeMapLink(item: PlanItem): string | null {
  if (item.name) return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.name)}`;
  if (item.ll) return `https://www.google.com/maps/search/?api=1&query=${item.ll[0]},${item.ll[1]}`;
  return null;
}

/** The whole day as one Google Maps route through every place that has coordinates, in order. */
export function dayRouteLink(plan: DayPlan): string | null {
  const stops = plan.items.filter((i) => i.ll).map((i) => `${i.ll![0]},${i.ll![1]}`);
  return stops.length >= 2 ? `https://www.google.com/maps/dir/${stops.join("/")}` : null;
}
