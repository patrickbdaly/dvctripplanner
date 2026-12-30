import { createHash } from 'node:crypto';
import { describe, expect, test } from 'vitest';
import { addDays } from '../app/lib/dates';
import { priceStay } from '../app/lib/points';
import previousSitePrices from './fixtures/previous-site-prices.json';

const digest = (rows: unknown[]) => {
  const hash = createHash('sha256');
  rows.forEach((row) => hash.update(JSON.stringify(row)));
  return hash.digest('hex');
};
const datesFrom = (start: string, before: string) => {
  const dates = [];
  for (let date = start; date < before; date = addDays(date, 1)) dates.push(date);
  return dates;
};
// The previous site had no 2028 charts for these resorts, so it showed no price for stays with a night
// in 2028. Disney published them later. They are left out here so that the recorded digests still hold
const WITHOUT_2028 = ['aulani', 'hiltonhead', 'vero'];
const pointsToCompare = (start: string, nights: number, points: Record<string, number>) =>
  Object.entries(points)
    .filter(
      ([key]) =>
        addDays(start, nights - 1) < '2028-01-01' ||
        !WITHOUT_2028.some((resort) => key.startsWith(`${resort}-`)),
    )
    .sort();

// Recorded by running the calculator of the site that this one replaces. If a chart is corrected on
// purpose, check the change against Disney's PDF, then update the digests of the affected months
export function comparePrices(year: number) {
  const months = Object.entries(previousSitePrices).filter(([month]) =>
    month.startsWith(`${year}`),
  );

  describe(`matches the previous site in ${year}`, () => {
    test('has recorded prices for every month', () => expect(months).toHaveLength(12));

    test.each(months)(
      'every stay of 1 to 30 nights starting in %s',
      (month, expected) => {
        const rows = datesFrom(`${month}-01`, addDays(`${month}-28`, 4).slice(0, 7)).flatMap(
          (start) =>
            Array.from({ length: 30 }, (_, i) => {
              const stay = priceStay(start, addDays(start, i + 1));
              return [
                start,
                i + 1,
                stay.sunThuNights,
                stay.friSatNights,
                pointsToCompare(start, i + 1, stay.points),
              ];
            }),
        );
        expect(digest(rows)).toBe(expected);
      },
      30_000,
    );
  });
}

export function compareFingerprint() {
  test("the previous site's own fingerprint of 2027 stays", () => {
    const rows = datesFrom('2027-01-01', '2028-01-01').flatMap((start) =>
      [1, 5, 7].map((nights) => [
        start,
        nights,
        pointsToCompare(start, nights, priceStay(start, addDays(start, nights)).points),
      ]),
    );
    expect(digest(rows)).toBe('64817e259698a1b85c2817dfdf8295fab9c2d9588cd984a19ab4d51e3cfb9292');
  });
}
