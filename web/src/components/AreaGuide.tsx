import { useState } from "react";
import { hotelsOf, isSuggestion, pickOf, tierOf, tierSplitOf, type Tier } from "@/lib/trip";
import type { Area, Stop } from "@/lib/types";
import { HotelLine } from "./StopView";
import type { AppApi } from "./TripApp";
import { Icon, Row, Section, Segmented } from "./ui";

const tiers = (split: number): { tier: Tier; title: string; footer: string; empty: string }[] => [
  { tier: "low", title: "זולים יותר", footer: `פחות מ־$${split} לאדם ללילה.`, empty: `אין כאן מלון בסטנדרט שלנו מתחת ל־$${split} לאדם.` },
  { tier: "high", title: "יקרים יותר", footer: `$${split} לאדם ללילה ומעלה.`, empty: "עוד לא נמצא כאן מלון יקר יותר ששווה את ההפרש." },
];

const mapsUrl = (a: Area) => `https://www.google.com/maps/search/?api=1&query=${a.center.ll.join(",")}`;

/** Neighborhoods side by side: what each is like, then its cheaper and pricier hotels. */
export function AreaGuide({ api, stop }: { api: AppApi; stop: Stop }) {
  const areas = stop.areas ?? [];
  const pick = pickOf(api.state, stop);
  const [chosen, setChosen] = useState(() => areas.find((a) => a.id === pick?.areaId)?.id ?? areas[0]?.id);
  const area = areas.find((a) => a.id === chosen) ?? areas[0];
  if (!area) return null;
  const inArea = hotelsOf(api.state, stop.id).filter((h) => h.areaId === area.id && !isSuggestion(h, stop));

  return (
    <>
      <div className="mb-3">
        <h2 className="px-4 pb-1.5 text-[15px] font-semibold text-label2">איפה לישון</h2>
        {areas.length > 1 && (
          <Segmented label="אזור בעיר" value={area.id} options={areas.map((a) => [a.id, a.name])} onChange={setChosen} />
        )}
      </div>

      <Section footer={pick?.areaId === area.id ? "המלון שאנחנו ממליצים עליו נמצא באזור הזה." : undefined}>
        <div className="px-4 pb-3 pt-3.5">
          {areas.length === 1 && <div className="text-[20px] font-bold leading-[25px]">{area.name}</div>}
          <p className="text-[17px] leading-[24px]">{area.about}</p>
        </div>
        {area.pros.map((p) => (
          <Row key={p} leading={<Icon name="plus" size={18} weight={2.4} className="text-label2" />}>
            <span className="text-[15px] leading-[20px]">{p}</span>
          </Row>
        ))}
        <Row leading={<Icon name="minus" size={18} weight={2.4} className="text-label2" />}>
          <span className="text-[15px] leading-[20px]">{area.cons}</span>
        </Row>
        <Row href={mapsUrl(area)} label={`${area.center.name} במפה`} leading={<Icon name="pin" size={20} className="text-tint" />}>
          <span className="block text-[13px] text-label2">המרחקים נמדדים מ</span>
          <span className="block text-[17px] leading-[22px]">{area.center.name}</span>
        </Row>
      </Section>

      {tiers(tierSplitOf(stop)).map(({ tier, title, footer, empty }) => {
        const list = inArea.filter((h) => tierOf(h, stop) === tier);
        return (
          <Section key={tier} title={title} footer={list.length ? footer : undefined}>
            {list.length ? list.map((h) => <HotelLine key={h.id} api={api} stop={stop} hotel={h} />) : (
              <Row><span className="text-[15px] leading-[20px] text-label2">{empty}</span></Row>
            )}
          </Section>
        );
      })}
    </>
  );
}
