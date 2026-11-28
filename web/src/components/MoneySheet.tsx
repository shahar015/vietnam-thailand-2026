import { pickOf } from "@/lib/trip";
import { COUNTRY_MONEY, MONEY_CHECKED, STOP_MONEY, mapsSearch, type MoneyCountry } from "@/lib/money";
import type { Stop } from "@/lib/types";
import type { AppApi } from "./TripApp";
import { Icon, Row, Section, Sheet } from "./ui";

const isMoneyCountry = (c: string): c is MoneyCountry => c in COUNTRY_MONEY;

/** Cash in one country: what an ATM costs, what to press at the machine, where to change dollars. */
export function MoneySheet({ api, country, onClose }: { api: AppApi; country: string; onClose: () => void }) {
  if (!isMoneyCountry(country)) return null;
  const m = COUNTRY_MONEY[country];
  return (
    <Sheet onClose={onClose} title={m.title}>
      <p className="px-1 pb-6 pt-1 text-[17px] leading-[24px]">{m.intro}</p>
      {m.blocks.map((b) => (
        <Section key={b.title} title={b.title} footer={b.footer}>
          {b.items.map((it) => (
            <Row key={it.title} trailing={it.value ? <span className="font-semibold text-label tabular">{it.value}</span> : undefined}>
              <span className="block text-[17px] leading-[22px]">{it.title}</span>
              {it.text && <span className="mt-0.5 block text-[15px] leading-[20px] text-label2">{it.text}</span>}
              {it.en && <bdi className="mt-1 block whitespace-pre-wrap text-right text-[15px] font-semibold leading-[20px]">{it.en}</bdi>}
            </Row>
          ))}
        </Section>
      ))}
      {country === "th" && (
        <Section footer="לאוס עוד לא במסלול. המידע כאן מחכה לה.">
          <Row onClick={() => api.swap({ kind: "money", country: "la" })} leading={<Icon name="cash" className="text-tint" />}>
            ממשיכים ללאוס?
          </Row>
        </Section>
      )}
      {country === "la" && (
        <Section>
          <Row onClick={() => api.swap({ kind: "money", country: "th" })} leading={<Icon name="cash" className="text-tint" />}>
            כסף בתאילנד
          </Row>
        </Section>
      )}
      <p className="px-4 text-[13px] leading-[18px] text-label2">קלוד בדק ב־{MONEY_CHECKED}. עמלות משתנות: הסכום המדויק מופיע על מסך הכספומט לפני שמאשרים.</p>
    </Sheet>
  );
}

/** The money section on a stop: where to get cash here, a map search, and the country's rules. */
export function StopMoney({ api, stop }: { api: AppApi; stop: Stop }) {
  const local = STOP_MONEY[stop.id];
  if (!local || stop.country !== "th") return null;
  const pick = pickOf(api.state, stop);
  const ll = stop.areas?.find((a) => a.id === pick?.areaId)?.center.ll ?? stop.areas?.[0]?.center.ll ?? stop.center?.ll;
  return (
    <Section title="כסף ומזומן">
      <Row leading={<Icon name="cash" className="text-label2" />}>
        <span className="text-[15px] leading-[20px]">{local.note}</span>
      </Row>
      {ll && local.search.map((s) => (
        <Row key={s.query} href={mapsSearch(s.query, ll)} label={`${s.label} במפה`} leading={<Icon name="pin" size={20} className="text-tint" />}>
          {s.label}
        </Row>
      ))}
      <Row onClick={() => api.open({ kind: "money", country: "th" })} leading={<Icon name="info" className="text-tint" />}>
        עמלות, כספומטים ודולרים בתאילנד
      </Row>
    </Section>
  );
}
