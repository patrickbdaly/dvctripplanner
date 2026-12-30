import { pointsCharts, resorts, type PointsChart } from './charts';
import { addDays, isFriSat, nightsBetween, type IsoDate } from './dates';

export interface StayPrice {
  sunThuNights: number;
  friSatNights: number;
  /** Total points by `<resort>-<view>-<room>`. Resorts without a chart for every night are left out */
  points: Record<string, number>;
}

const chartsByResortYear = new Map(pointsCharts.map((c) => [`${c.resort} ${c.year}`, c]));

/** What a night costs by room and view, or undefined if Disney has not published that chart */
function findRooms(resort: string, night: IsoDate) {
  return chartsByResortYear
    .get(`${resort} ${night.slice(0, 4)}`)
    ?.periods.find(({ dates }) => dates.some(({ start, end }) => night >= start && night <= end))
    ?.rooms;
}

/** Prices a stay at every resort. The check-out day is not a night, so it costs nothing */
export function priceStay(checkIn: IsoDate, checkOut: IsoDate): StayPrice {
  const totalNights = nightsBetween(checkIn, checkOut);
  const nights = Array.from({ length: Math.max(0, totalNights) }, (_, i) => {
    const date = addDays(checkIn, i);
    return { date, rate: isFriSat(date) ? ('friSat' as const) : ('sunThu' as const) };
  });
  const friSatNights = nights.filter(({ rate }) => rate === 'friSat').length;
  const points: Record<string, number> = {};

  for (const resort of resorts) {
    const priced: { rooms: PointsChart['periods'][number]['rooms']; rate: 'sunThu' | 'friSat' }[] =
      [];
    for (const { date, rate } of nights) {
      const rooms = findRooms(resort.id, date);
      if (rooms) priced.push({ rooms, rate });
    }
    // A total that is missing nights would look like a bargain, so show nothing instead
    if (priced.length !== nights.length) continue;

    for (const { rooms, rate } of priced) {
      for (const [room, views] of Object.entries(rooms)) {
        for (const [view, nightly] of Object.entries(views)) {
          const key = `${resort.id}-${view}-${room}`;
          points[key] = (points[key] ?? 0) + nightly[rate];
        }
      }
    }
  }

  return { sunThuNights: nights.length - friSatNights, friSatNights, points };
}
