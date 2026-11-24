"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/* The screen the app shows (tab, stop, day, open sheet), kept in the browser history so the phone's
   back button closes a sheet, then leaves a stop, before it leaves the site. Each step is also in the
   URL hash, so a reload or a shared link opens the same screen. */

export type Tab = "route" | "days" | "changes";
export type Modal =
  | { kind: "day"; date: string }
  | { kind: "hotel"; id: string }
  | { kind: "addHotel"; stopId: string }
  | { kind: "editStop"; stopId: string }
  | { kind: "rooms"; stopId: string }
  | { kind: "addStop" }
  | { kind: "addMove"; date: string }
  | { kind: "addNote"; date: string }
  | { kind: "me" }
  | null;

export type View = { tab: Tab; stopId: string | null; day: string; modal: Modal };

/** One history entry of ours; `depth` counts our entries below it, 0 being the route list. */
type Entry = { trip: 1; view: View; depth: number; y?: number };

const TABS: readonly Tab[] = ["route", "days", "changes"];
const MODAL_ARG = { day: "date", hotel: "id", addHotel: "stopId", editStop: "stopId", rooms: "stopId", addStop: null, addMove: "date", addNote: "date", me: null } as const;
type ModalKind = keyof typeof MODAL_ARG;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

const samePage = (a: View, b: View) => a.tab === b.tab && a.stopId === b.stopId;

function urlOf(v: View): string {
  const p = new URLSearchParams();
  if (v.tab !== "route") p.set("t", v.tab);
  if (v.stopId) p.set("s", v.stopId);
  if (v.tab === "days") p.set("d", v.day);
  if (v.modal) {
    p.set("m", v.modal.kind);
    const arg = MODAL_ARG[v.modal.kind];
    if (arg) p.set("a", (v.modal as Record<string, string>)[arg]);
  }
  const hash = p.toString();
  return `${location.pathname}${location.search}${hash ? `#${hash}` : ""}`;
}

/** Reads a view from the hash; also the old `#d24` day links. Returns null when there is nothing to read. */
function parseHash(hash: string, base: View): View | null {
  const old = /^#d(\d{1,2})$/.exec(hash);
  if (old) return { ...base, tab: "days", stopId: null, day: `2026-11-${old[1].padStart(2, "0")}` };
  if (hash.length < 2) return null;
  const p = new URLSearchParams(hash.slice(1));
  const t = p.get("t") ?? "route";
  if (!TABS.includes(t as Tab)) return null;
  const tab = t as Tab;
  const d = p.get("d");
  const kind = p.get("m");
  const arg = p.get("a");
  let modal: Modal = null;
  if (kind && kind in MODAL_ARG) {
    const key = MODAL_ARG[kind as ModalKind];
    if (!key) modal = { kind } as Modal;
    else if (arg && (key !== "date" || DATE.test(arg))) modal = { kind, [key]: arg } as Modal;
  }
  return { tab, stopId: tab === "route" ? p.get("s") : null, day: d && DATE.test(d) ? d : base.day, modal };
}

const readEntry = (): Entry | null => {
  const s = history.state as Partial<Entry> | null;
  return s && s.trip === 1 && s.view ? (s as Entry) : null;
};


/**
 * @param server  the view the server rendered (the route list)
 * @param home    the start view on this phone (today's date during the trip), read after hydration
 * @param clean   drops a stop, hotel or other id that no longer exists
 */
export function useHistoryView(server: View, home: () => View, clean: (v: View) => View) {
  const [view, setView] = useState(server);
  const current = useRef(server);
  const after = useRef<View | null>(null); // where to go once a jump back to the route list lands
  const cleanRef = useRef(clean);
  useEffect(() => { cleanRef.current = clean; }, [clean]);

  const commit = useCallback((v: View) => { current.current = v; setView(v); }, []);

  // Scrolls once the new screen has rendered; a newer screen cancels a restore that hasn't happened yet.
  const scrollJob = useRef(0);
  const scrollTo = useCallback((y: number, later: boolean) => {
    cancelAnimationFrame(scrollJob.current);
    if (!later) { window.scrollTo({ top: y }); return; }
    scrollJob.current = requestAnimationFrame(() => { scrollJob.current = requestAnimationFrame(() => window.scrollTo({ top: y })); });
  }, []);

  const write = useCallback((v: View, depth: number, mode: "push" | "replace") => {
    const entry: Entry = { trip: 1, view: v, depth };
    if (mode === "push") history.pushState(entry, "", urlOf(v));
    else history.replaceState(entry, "", urlOf(v));
  }, []);

  /** A new step that the back button undoes. */
  const push = useCallback((change: Partial<View>) => {
    const v = { ...current.current, ...change };
    const now = readEntry();
    if (now) history.replaceState({ ...history.state, y: window.scrollY }, ""); // so back returns to the same spot
    write(v, (now?.depth ?? 0) + 1, "push");
    const turned = !samePage(v, current.current);
    commit(v);
    if (turned) scrollTo(0, false);
  }, [commit, write, scrollTo]);

  /** Changes the current step in place, for a day picked in the calendar or one sheet swapped for another. */
  const replace = useCallback((change: Partial<View>) => {
    const v = { ...current.current, ...change };
    write(v, readEntry()?.depth ?? 0, "replace");
    commit(v);
  }, [commit, write]);

  /** The back button's job, for a ✕ or a back arrow on screen. */
  const back = useCallback((fallback: Partial<View>) => {
    if ((readEntry()?.depth ?? 0) > 0) history.back();
    else replace(fallback);
  }, [replace]);

  /** Back to the route list in one jump, then optionally one step forward (a tab from the tab bar). */
  const home_ = useCallback((change: Partial<View> | null) => {
    const depth = readEntry()?.depth ?? 0;
    const then = change && { ...current.current, ...change };
    if (depth > 0) { after.current = then; history.go(-depth); return; }
    replace({ tab: "route", stopId: null, modal: null });
    if (then) push(then);
    else scrollTo(0, false);
  }, [push, replace, scrollTo]);

  useEffect(() => {
    history.scrollRestoration = "manual";
    const onPop = () => {
      const entry = readEntry();
      const base = home();
      const v = cleanRef.current(entry?.view ?? parseHash(location.hash, base) ?? base);
      const turned = !samePage(v, current.current);
      commit(v);
      const next = after.current;
      after.current = null;
      if (next) { write(next, (entry?.depth ?? 0) + 1, "push"); commit(next); scrollTo(0, true); return; }
      if (turned) scrollTo(entry?.y ?? 0, true);
    };
    window.addEventListener("popstate", onPop);
    // Deferred so the first paint matches the server.
    queueMicrotask(() => {
      const entry = readEntry();
      if (entry) { commit(cleanRef.current(entry.view)); return; } // a reload keeps its place
      const base = home();
      const linked = parseHash(location.hash, base);
      write(base, 0, "replace");
      if (linked) {
        const v = cleanRef.current(linked);
        if (v.tab !== "route" || v.stopId || v.modal) { write(v, 1, "push"); commit(v); return; }
      }
      commit(base);
    });
    return () => window.removeEventListener("popstate", onPop);
    // Runs once; home() and the writers are stable for the app's life.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { view, push, replace, back, home: home_ };
}
