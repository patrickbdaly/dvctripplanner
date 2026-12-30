import { describe, expect, test, vi } from 'vitest';
import { pointsCharts } from '../app/lib/charts';
import { priceStay } from '../app/lib/points';

const resortsIn = (points: Record<string, number>) =>
  new Set(Object.keys(points).map((key) => key.split('-')[0]));

describe('priceStay', () => {
  test('charges the weekly points for a week in one travel period', () => {
    const chart = pointsCharts.find(({ resort, year }) => resort === 'vero' && year === 2027);
    const { points, sunThuNights, friSatNights } = priceStay('2027-10-03', '2027-10-10');
    expect({ sunThuNights, friSatNights }).toEqual({ sunThuNights: 5, friSatNights: 2 });
    expect(points['vero-ocean-deluxeinn']).toBe(chart?.periods[0]?.rooms.deluxeinn?.ocean?.weekly);
  });

  test('adds up nights across travel periods', () => {
    // Sunday January 31 costs 12 points and Monday February 1 costs 14
    expect(priceStay('2027-01-31', '2027-02-02').points['saratoga-standard-studio']).toBe(26);
  });

  test('adds up nights across years', () => {
    // Friday December 31, 2027 costs 25 points and Saturday January 1, 2028 costs 15
    expect(priceStay('2027-12-31', '2028-01-02').points['saratoga-standard-studio']).toBe(40);
  });

  test('leaves out resorts whose chart is missing for some nights', async () => {
    const charts = await vi.importActual<typeof import('../app/lib/charts')>('../app/lib/charts');
    vi.resetModules();
    vi.doMock('../app/lib/charts', () => ({
      ...charts,
      pointsCharts: charts.pointsCharts.filter((c) => c.resort !== 'vero' || c.year !== 2028),
    }));
    const withoutVero = await import('../app/lib/points');
    vi.doUnmock('../app/lib/charts');

    const all = resortsIn(priceStay('2027-12-31', '2028-01-02').points);
    const priced = resortsIn(withoutVero.priceStay('2027-12-31', '2028-01-02').points);
    expect(all).toContain('vero');
    expect(priced).toEqual(new Set([...all].filter((resort) => resort !== 'vero')));
  });

  test('prices nothing outside the published years', () => {
    expect(priceStay('2028-12-31', '2029-01-02').points).toEqual({});
    expect(priceStay('2026-12-31', '2027-01-02').points).toEqual({});
  });

  test('prices nothing when check-out is not after check-in', () => {
    const empty = { sunThuNights: 0, friSatNights: 0, points: {} };
    expect(priceStay('2027-05-02', '2027-05-02')).toEqual(empty);
    expect(priceStay('2027-05-02', '2027-05-01')).toEqual(empty);
  });

  test.each(['2027-02-30', '05/02/2027', ''])('rejects the date "%s"', (date) => {
    expect(() => priceStay(date, '2027-05-03')).toThrow(RangeError);
  });
});
