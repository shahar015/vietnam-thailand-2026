import { agodaUrl, bookingUrl, perNightOn } from "@/lib/trip";
import type { Hotel, Stop } from "@/lib/types";
import { Button, Icon } from "./ui";

/** Booking and Agoda side by side, each with its price per person per night. The cheaper one is the prominent button. */
export function BookButtons({ hotel, stop }: { hotel: Hotel; stop: Stop }) {
  const { booking, agoda } = perNightOn(hotel, stop);
  const agodaFirst = agoda != null && (booking == null || agoda < booking);
  const label = (site: string, pp?: number) => <bdi className="whitespace-nowrap">{site}{pp != null && <span className="tabular"> ${Math.round(pp)}</span>}</bdi>;
  const b = (
    <Button key="b" kind={agodaFirst ? "gray" : "prominent"} href={bookingUrl(hotel, stop)}>
      {label("Booking", booking)} <Icon name="external" size={17} />
    </Button>
  );
  const a = (
    <Button key="a" kind={agodaFirst ? "prominent" : "gray"} href={agodaUrl(hotel, stop)}>
      {label("Agoda", agoda)} <Icon name="external" size={17} />
    </Button>
  );
  return <div className="flex gap-2.5">{agodaFirst ? [a, b] : [b, a]}</div>;
}
