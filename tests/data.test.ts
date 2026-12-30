import { describe, expect, test } from 'vitest';
import { pointsCharts, resorts, type PointsChart } from '../app/lib/charts';
import { findProblems } from '../scripts/read-chart';

const files = Object.keys(import.meta.glob('../data/**/*.json'));

test('every file is named after what it holds', () => {
  const expected = [
    ...resorts.map(({ id }) => `../data/resorts/${id}.json`),
    ...pointsCharts.map(({ resort, year }) => `../data/points/${year}/${resort}.json`),
  ];
  expect(files.sort()).toEqual(expected.sort());
});

// Ids are part of saved trips and slugs are page addresses, so neither may change by accident
test('resort ids and page addresses stay the same', () => {
  expect(Object.fromEntries(resorts.map(({ id, slug }) => [id, slug]))).toMatchSnapshot();
});

describe.each(pointsCharts)('$resort $year points', (chart) => {
  const resort = resorts.find((r) => r.id === chart.resort);

  // Every day is in one travel period, and the points add up to the weekly total Disney prints
  test('have no mistakes that show', () => expect(findProblems(chart)).toEqual([]));

  test('link to the PDF at Disney', () => {
    expect(chart.source).toMatch(
      /^https:\/\/[a-z0-9.]+\.(disney|disneyvacationclub)\.com\/.+\.pdf$/,
    );
  });

  // Disney gives resorts in one region the same dates, so one that differs is probably misread
  test('have the same dates as the rest of the region', () => {
    const datesOf = (c?: PointsChart) => c?.periods.map(({ dates }) => dates);
    const first = pointsCharts.find(
      (c) =>
        c.year === chart.year && resorts.find((r) => r.id === c.resort)?.region === resort?.region,
    );
    expect(datesOf(chart)).toEqual(datesOf(first));
  });

  test('list every room and view in every period', () => {
    const expected = resort?.rooms.flatMap((r) => r.views.map((view) => `${r.id} ${view}`)).sort();
    chart.periods.forEach(({ rooms }) => {
      const actual = Object.entries(rooms).flatMap(([room, views]) =>
        Object.keys(views).map((view) => `${room} ${view}`),
      );
      expect(actual.sort()).toEqual(expected);
    });
  });
});

test('every view a room lists is described', () => {
  resorts.forEach(({ views, rooms }) => {
    expect(views.map(({ id }) => id)).toEqual(
      expect.arrayContaining(rooms.flatMap((r) => r.views)),
    );
  });
});

test('the occupancy a room describes matches its number', () => {
  resorts.forEach(({ id, rooms }) =>
    rooms.forEach(({ id: room, description, sleeps }) => {
      const highest = Math.max(...(description.match(/\d+/g) ?? []).map(Number));
      expect(`${id} ${room} ${highest}`).toBe(`${id} ${room} ${sleeps}`);
    }),
  );
});
