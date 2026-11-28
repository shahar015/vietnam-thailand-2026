import { PLAN_KIND, dayRouteLink, findPlace, ideaCount, ideaGroups, placeMapLink, plansOf } from "@/lib/plans";
import { DOW, dates, dayMonth, isFullMoon, weekday } from "@/lib/trip";
import type { DayPlan, PlanItem, Stop } from "@/lib/types";
import type { AppApi } from "./TripApp";
import { Bidi, Button, Chevron, FriendMark, Icon, Moon, Row, RowIcon, Section, Sheet } from "./ui";

/* A day plan reads like a timeline: time, a category tile on a rail, then the place. The rail runs
   through the legs between places, so the day reads top to bottom as one route. Details (tips, hours,
   maps) wait one tap away in the place sheet, so the timeline stays scannable on a phone. */

/** "16:00–18:00" → ["16:00", "18:00"]. */
const splitTime = (t?: string) => (t ? t.split(/[–-]/).map((s) => s.trim()) : []);

function KindTile({ item }: { item: PlanItem }) {
  const k = PLAN_KIND[item.kind] ?? PLAN_KIND.sight;
  return <span aria-label={k.name} role="img"><RowIcon name={k.icon} color={k.color} /></span>;
}

/** A constraint that shapes the day: a clock and words, in the label color (orange means "waits for Claude"). */
function Warn({ text }: { text: string }) {
  return (
    <span className="mt-1 flex items-start gap-1 text-[13px] font-semibold leading-[18px] text-label">
      <Icon name="clock" size={15} weight={2.2} className="mt-px" />
      <span><Bidi text={text} /></span>
    </span>
  );
}

export function PlanTimeline({ api, plan }: { api: AppApi; plan: DayPlan }) {
  const route = dayRouteLink(plan);
  return (
    <section className="mb-8" aria-label={`התוכנית: ${plan.title}`}>
      <div className="px-4 pb-3">
        <div className="flex items-center gap-x-3 text-[15px] font-semibold text-label2">
          התוכנית
          {plan.status === "agreed" ? (
            <span className="inline-flex items-center gap-1 text-[13px] text-label"><Icon name="check" size={14} weight={2.6} />סגרנו</span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[13px]"><Icon name="edit" size={14} weight={2.2} />הצעה, עוד לא סגרנו</span>
          )}
          {plan.addedBy !== undefined && <FriendMark by={plan.addedBy} />}
        </div>
        <h2 className="mt-0.5 text-[22px] font-bold leading-[28px]"><Bidi text={plan.title} /></h2>
        {plan.summary && <p className="mt-1 text-[15px] leading-[20px] text-label2"><Bidi text={plan.summary} /></p>}
      </div>

      <div className="overflow-hidden rounded-[22px] bg-cell [&>*:last-child_.sep]:border-b-0">
        <ol>
          {plan.items.map((it, i) => (
            <li key={it.id}>
              {i > 0 && it.getThere && <Leg text={it.getThere} />}
              <ItemRow item={it} last={i === plan.items.length - 1} onOpen={() => api.open({ kind: "place", id: it.id })} />
            </li>
          ))}
        </ol>
        {(route || plan.rain) && <div className="ms-4 border-t-[0.5px] border-sep" />}
        {route && (
          <Row href={route} label="כל המסלול של היום בגוגל מפות" leading={<Icon name="route" className="text-tint" />}>
            <span className="text-tint">כל המסלול בגוגל מפות</span>
          </Row>
        )}
        {plan.rain && (
          <Row leading={<Icon name="umbrella" className="text-label2" />}>
            <span className="block text-[15px] font-semibold">אם יורד גשם</span>
            <span className="block text-[15px] leading-[20px] text-label2"><Bidi text={plan.rain} /></span>
          </Row>
        )}
      </div>
    </section>
  );
}

function ItemRow({ item, last, onOpen }: { item: PlanItem; last: boolean; onOpen: () => void }) {
  const [from, to] = splitTime(item.time);
  return (
    <button type="button" onClick={onOpen} className="press grid w-full grid-cols-[48px_30px_1fr] gap-x-3 ps-4 text-start">
      <span className="pt-[15px] text-[15px] font-semibold leading-[20px] tabular">
        {from ?? ""}
        {to && <span className="block text-[13px] font-normal text-label2">עד {to}</span>}
      </span>
      <span className="flex flex-col items-center pt-3">
        <KindTile item={item} />
        {!last && <span className="mt-1 w-[2px] flex-1 rounded-full bg-[#d1d1d6]" aria-hidden />}
      </span>
      <span className="flex min-w-0 items-start gap-2 pb-3.5 pe-4 pt-3">
        <span className="min-w-0 flex-1">
          {item.optional && <span className="block text-[13px] font-semibold text-label2">אם נשאר כוח</span>}
          <span className="block text-[17px] font-semibold leading-[22px]"><Bidi text={item.title} /></span>
          {item.name && <bdi className="block text-right text-[13px] leading-[18px] text-label2">{item.name}</bdi>}
          {item.why && <span className="mt-1 line-clamp-2 text-[15px] leading-[20px]"><Bidi text={item.why} /></span>}
          {item.warn && <Warn text={item.warn} />}
        </span>
        <span className="pt-1"><Chevron /></span>
      </span>
    </button>
  );
}

/** The way from one place to the next, on the rail between them. */
const legIcon = (text: string) =>
  /הליכה|ברגל|גשר להולכי/.test(text) && !/MRT|BTS/.test(text) ? "walk"
  : /^(Bolt|Grab)|מונית/.test(text) ? "car"
  : /סירה|Pier/.test(text) ? "boat" : "train";

function Leg({ text }: { text: string }) {
  return (
    <div className="grid grid-cols-[48px_30px_1fr] gap-x-3 ps-4">
      <span />
      <span className="flex justify-center"><span className="w-0 border-s-2 border-dotted border-[#c7c7cc]" aria-hidden /></span>
      <span className="flex items-center gap-1.5 py-1.5 pe-4 text-[13px] leading-[18px] text-label2">
        <Icon name={legIcon(text)} size={15} weight={2} className="shrink-0" />
        <span><Bidi text={text} /></span>
      </span>
    </div>
  );
}

/** A link to a place or a stop that was removed since it was shared. */
function Missing({ onClose }: { onClose: () => void }) {
  return (
    <Sheet onClose={onClose} height="fit">
      <p className="px-1 pb-6 pt-1 text-[17px] leading-[24px]">המקום הזה כבר לא בתוכנית. אולי הוא הוסר או הוחלף.</p>
    </Sheet>
  );
}

/** One place: why, constraints, how to get there, tips, and buttons to the map and the site. */
export function PlaceSheet({ api, id, onClose }: { api: AppApi; id: string; onClose: () => void }) {
  const found = findPlace(api.state, id);
  if (!found) return <Missing onClose={onClose} />;
  const { item, plan } = found;
  const k = PLAN_KIND[item.kind] ?? PLAN_KIND.sight;
  const map = placeMapLink(item);
  const [from, to] = splitTime(item.time);
  const facts = [
    item.warn && { icon: "clock", strong: true, text: item.warn },
    item.hours && { icon: "clock", strong: false, text: item.hours },
    item.getThere && { icon: "train", strong: false, text: item.getThere },
    item.price && { icon: "cash", strong: false, text: item.price },
  ].filter(Boolean) as { icon: string; strong: boolean; text: string }[];

  return (
    <Sheet onClose={onClose} title={k.name}>
      <div className="flex items-start gap-3 px-1 pb-5 pt-1">
        <KindTile item={item} />
        <div className="min-w-0">
          <h2 className="text-[24px] font-bold leading-[30px]"><Bidi text={item.title} /></h2>
          {item.name && <bdi className="block text-right text-[15px] text-label2">{item.name}</bdi>}
          {plan && (
            <p className="mt-1 text-[15px] text-label2 tabular">
              {dayMonth(plan.date)}{from ? `, ${to ? `${from} עד ${to}` : from}` : ""}
            </p>
          )}
          {item.addedBy !== undefined && <span className="mt-1 block"><FriendMark by={item.addedBy} /></span>}
        </div>
      </div>

      {item.why && <p className="px-1 pb-6 text-[17px] leading-[24px]"><Bidi text={item.why} /></p>}

      {(map || item.link) && (
        <div className="flex gap-3 pb-8">
          {map && <Button href={map} kind="prominent"><Icon name="pin" size={19} weight={2.2} />ניווט</Button>}
          {item.link && <Button href={item.link}><Icon name="external" size={18} weight={2.2} />אתר</Button>}
        </div>
      )}

      {facts.length > 0 && (
        <Section title="מה לדעת">
          {facts.map((f) => (
            <Row key={f.text} leading={<Icon name={f.icon} className={f.strong ? "text-label" : "text-label2"} />}>
              <span className={`text-[15px] leading-[20px] ${f.strong ? "font-semibold" : ""}`}><Bidi text={f.text} /></span>
            </Row>
          ))}
        </Section>
      )}

      {item.tips?.length ? (
        <Section title="טיפים">
          {item.tips.map((t) => (
            <Row key={t} leading={<Icon name="bulb" className="text-label2" />}>
              <span className="text-[15px] leading-[20px]"><Bidi text={t} /></span>
            </Row>
          ))}
        </Section>
      ) : null}
    </Sheet>
  );
}

/** Everything researched for a stop that isn't on a day yet, grouped, one tap from its details. */
export function IdeasSheet({ api, stopId, onClose }: { api: AppApi; stopId: string; onClose: () => void }) {
  const stop = api.state.stops.find((s) => s.id === stopId);
  if (!stop) return <Missing onClose={onClose} />;
  const groups = ideaGroups(api.state, stopId);
  return (
    <Sheet onClose={onClose} title={`רעיונות ל${stop.name}`}>
      <p className="px-1 pb-6 pt-1 text-[17px] leading-[24px]">
        מקומות שקלוד בדק ועוד לא נכנסו לאף יום. אפשר להחליף בהם משהו בתוכנית, או ללכת אם נשאר זמן.
      </p>
      {groups.map((g) => (
        <Section key={g.group} title={g.group}>
          {g.ideas.map((it) => (
            <Row key={it.id} onClick={() => api.open({ kind: "place", id: it.id })} leading={<KindTile item={it} />}>
              <span className="block text-[17px] leading-[22px]"><Bidi text={it.title} /></span>
              {it.why && <span className="mt-0.5 line-clamp-2 text-[15px] leading-[20px] text-label2"><Bidi text={it.why} /></span>}
              {it.warn && <Warn text={it.warn} />}
            </Row>
          ))}
        </Section>
      ))}
    </Sheet>
  );
}

/** A stop's nights, each with its plan's theme, and the way into the ideas. */
export function StopDays({ api, stop }: { api: AppApi; stop: Stop }) {
  const plans = plansOf(api.state, stop.id);
  const ideas = ideaCount(api.state, stop.id);
  return (
    <Section title={plans.length ? "הימים כאן" : "הלילות כאן"}>
      {/* The nights, plus checkout day when it has a plan (a morning before the flight). */}
      {dates(stop.from, stop.to).filter((d) => d < stop.to || plans.some((x) => x.date === d)).map((d) => {
        const p = plans.find((x) => x.date === d);
        return (
          <Row key={d} onClick={() => api.open({ kind: "day", date: d })} leading={<Moon date={d} size={22} glow={isFullMoon(d)} />}>
            <span className="block">יום {DOW[weekday(d)]}, {dayMonth(d)}</span>
            {p && <span className="block text-[15px] leading-[20px] text-label2"><Bidi text={p.title} /></span>}
          </Row>
        );
      })}
      {ideas > 0 && (
        <Row onClick={() => api.open({ kind: "ideas", stopId: stop.id })} leading={<Icon name="bulb" className="text-tint" />}>
          <span className="text-tint">עוד רעיונות ל{stop.name}</span>
          <span className="block text-[15px] text-label2">{ideas === 1 ? "מקום אחד" : `${ideas} מקומות`} שעוד לא בתוכנית</span>
        </Row>
      )}
    </Section>
  );
}
