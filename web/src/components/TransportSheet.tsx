import { COUNTRY_TRANSIT, STOP_TRANSIT, TRANSIT_CHECKED, isTransitCountry, type TransitItem } from "@/lib/transport";
import type { Stop } from "@/lib/types";
import type { AppApi } from "./TripApp";
import { Bidi, Icon, Row, Section, Sheet } from "./ui";

/** The other countries' sheets, so the guide for the next country is one tap away. */
const ORDER = ["vn", "th", "la"] as const;

function TransitRow({ it }: { it: TransitItem }) {
  return (
    <Row leading={<Icon name={it.icon} className="text-label2" />}
      trailing={it.value ? <span className="font-semibold text-label tabular">{it.value}</span> : undefined}>
      <span className="block text-[17px] leading-[22px]"><Bidi text={it.title} /></span>
      {it.en && <bdi className="mt-0.5 block whitespace-pre-wrap text-right text-[15px] font-semibold leading-[20px]">{it.en}</bdi>}
      {it.text && <span className="mt-0.5 block text-[15px] leading-[20px] text-label2"><Bidi text={it.text} /></span>}
    </Row>
  );
}

/** Getting around one country: which apps for rides and food, taxis, ferries, scooters. */
export function TransportSheet({ api, country, onClose }: { api: AppApi; country: string; onClose: () => void }) {
  if (!isTransitCountry(country)) return null;
  const c = COUNTRY_TRANSIT[country];
  return (
    <Sheet onClose={onClose} title={c.title}>
      <p className="px-1 pb-6 pt-1 text-[17px] leading-[24px]"><Bidi text={c.intro} /></p>
      {c.blocks.map((b) => (
        <Section key={b.title} title={b.title} footer={b.footer}>
          {b.items.map((it) => <TransitRow key={it.title} it={it} />)}
        </Section>
      ))}
      <Section title="מדינות אחרות">
        {ORDER.filter((x) => x !== country).map((x) => (
          <Row key={x} onClick={() => api.swap({ kind: "transit", country: x })} leading={<Icon name="car" className="text-tint" />}>
            {COUNTRY_TRANSIT[x].title}
          </Row>
        ))}
      </Section>
      <p className="px-4 text-[13px] leading-[18px] text-label2">קלוד בדק ב־{TRANSIT_CHECKED}. מחירים משתנים, והאפליקציה מראה את המחיר לפני שמאשרים.</p>
    </Sheet>
  );
}

/** Getting around on a stop: the local note, the stations near our hotel, and the country's rules. */
export function StopTransport({ api, stop }: { api: AppApi; stop: Stop }) {
  const local = STOP_TRANSIT[stop.id];
  const hasCountry = isTransitCountry(stop.country);
  const note = local?.note ?? stop.rides;
  if (!note && !hasCountry) return null;
  return (
    <Section title="תחבורה">
      {note && (
        <Row leading={<Icon name="car" className="text-label2" />}>
          <span className="text-[15px] leading-[20px]"><Bidi text={note} /></span>
        </Row>
      )}
      {local?.items?.map((it) => <TransitRow key={it.title} it={it} />)}
      {hasCountry && (
        <Row onClick={() => api.open({ kind: "transit", country: stop.country })} leading={<Icon name="info" className="text-tint" />}>
          אפליקציות, מוניות ומעבורות ב{COUNTRY_TRANSIT[stop.country].name}
        </Row>
      )}
    </Section>
  );
}
