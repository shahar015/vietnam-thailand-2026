"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";

/* Every screen has its own URL: the tab, the stop, the day and the open sheet are search params
   (/?stop=bkk&sheet=hotel&of=sotetsu). Moving to a new screen adds a history entry with the native
   History API, which Next.js syncs into useSearchParams, so the phone's back button returns to the
   previous screen and a reload or a shared link opens the same one. Nothing about the screen is kept
   outside the URL, and no screen change waits for the server. */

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
  | { kind: "money"; country: string }
  | { kind: "transit"; country: string }
  | { kind: "place"; id: string }
  | { kind: "ideas"; stopId: string }
  | null;

export type Screen = { tab: Tab; stopId: string | null; day: string | null; modal: Modal };

/** Which field of each sheet goes in the `of` param. */
const SHEET_ARG = { day: "date", hotel: "id", addHotel: "stopId", editStop: "stopId", rooms: "stopId", addStop: null, addMove: "date", addNote: "date", me: null, money: "country", transit: "country", place: "id", ideas: "stopId" } as const;
type SheetKind = keyof typeof SHEET_ARG;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function readSheet(kind: string | null, of: string | null): Modal {
  if (!kind || !(kind in SHEET_ARG)) return null;
  const key = SHEET_ARG[kind as SheetKind];
  if (!key) return { kind } as Modal;
  if (!of || (key === "date" && !DATE.test(of))) return null;
  return { kind, [key]: of } as Modal;
}

export function readScreen(p: URLSearchParams): Screen {
  const t = p.get("tab");
  const tab: Tab = t === "days" || t === "changes" ? t : "route";
  const day = p.get("day");
  return {
    tab,
    stopId: tab === "route" ? p.get("stop") : null,
    day: tab === "days" && day && DATE.test(day) ? day : null,
    modal: readSheet(p.get("sheet"), p.get("of")),
  };
}

export function hrefOf(s: Screen): string {
  const p = new URLSearchParams();
  if (s.tab !== "route") p.set("tab", s.tab);
  if (s.tab === "route" && s.stopId) p.set("stop", s.stopId);
  if (s.tab === "days" && s.day) p.set("day", s.day);
  if (s.modal) {
    p.set("sheet", s.modal.kind);
    const key = SHEET_ARG[s.modal.kind];
    if (key) p.set("of", (s.modal as Record<string, string>)[key]);
  }
  const q = p.toString();
  return q ? `/?${q}` : "/";
}

/** Links from before screens had URLs: `#d24` (a day) and `#t=…&s=…&d=…&m=…&a=…`. */
function fromOldHash(hash: string): Screen | null {
  const day = /^#d(\d{1,2})$/.exec(hash);
  if (day) return { tab: "days", stopId: null, day: `2026-11-${day[1].padStart(2, "0")}`, modal: null };
  if (!/^#(t|s|m)=/.test(hash)) return null;
  const p = new URLSearchParams(hash.slice(1));
  return readScreen(new URLSearchParams({
    ...(p.get("t") ? { tab: p.get("t")! } : {}),
    ...(p.get("s") ? { stop: p.get("s")! } : {}),
    ...(p.get("d") ? { day: p.get("d")! } : {}),
    ...(p.get("m") ? { sheet: p.get("m")! } : {}),
    ...(p.get("a") ? { of: p.get("a")! } : {}),
  }));
}

/** True when the previous history entry is this site, so going back won't leave it (Navigation API). */
const canGoBack = () => (window as Window & { navigation?: { canGoBack?: boolean } }).navigation?.canGoBack === true;

export function useScreen() {
  const params = useSearchParams();
  const screen = useMemo(() => readScreen(params), [params]);

  /** Shows a new screen; back returns to this one. */
  const go = useCallback((change: Partial<Screen>) => {
    const next = { ...screen, ...change };
    window.history.pushState(null, "", hrefOf(next));
    if (next.tab !== screen.tab || next.stopId !== screen.stopId) window.scrollTo({ top: 0 });
  }, [screen]);

  /** Changes the current screen in place: a day picked in the calendar, or one sheet swapped for another. */
  const set = useCallback((change: Partial<Screen>) => {
    window.history.replaceState(null, "", hrefOf({ ...screen, ...change }));
  }, [screen]);

  /** What a ✕ or an on-screen back arrow does: the same as the phone's back button, unless that would
      leave the site (a shared link opened straight on this screen); then it shows `parent` instead. */
  const back = useCallback((parent: Partial<Screen>) => {
    if (canGoBack()) window.history.back();
    else set(parent);
  }, [set]);

  useEffect(() => {
    const old = fromOldHash(window.location.hash);
    if (old) window.history.replaceState(null, "", hrefOf(old));
  }, []);

  return { screen, go, set, back };
}
