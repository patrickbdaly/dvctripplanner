import { describe, expect, test } from 'vitest';
import type { PointsChart } from '../app/lib/charts';
import {
  comparePoints,
  findProblems,
  readChart,
  type ChartLayout,
  type TextItem,
} from '../scripts/read-chart';

const layouts: ChartLayout[] = [
  {
    title: "Disney's Test Resort",
    headings: ['DELUXE STUDIO', 'ONE-BEDROOM'],
    columns: [
      { resort: 'test', room: 'studio', view: 'standard', code: 'S' },
      { resort: 'test', room: 'studio', view: 'preferred', code: 'P' },
      { resort: 'tower', room: '1br', view: 'default' },
    ],
  },
];

const at = (x: number, y: number, text: string): TextItem => ({ text, x, y, width: 10 });
const row = (y: number, label: string, ...points: number[]) => [
  ...(label ? [at(100, y, label)] : []),
  ...points.map((n, i) => at(200 + i * 50, y, String(n))),
];
// Laid out like Disney's PDFs. The dates come last and out of order there too
const page = () => [
  at(10, 500, "Disney's Test Resort®"),
  at(10, 450, '2028'),
  at(100, 430, 'NIGHTS'),
  at(225, 430, 'DELUXE STUDIO'),
  at(300, 430, 'ONE-BEDROOM'),
  at(200, 420, 'S'),
  at(250, 420, 'P'),
  at(10, 410, 'TRAVEL PERIODS'),
  ...row(400, 'SUN—THU', 10, 12, 20),
  ...row(385, 'FRI—SAT', 13, 14, 25),
  ...row(370, 'WEEKLY', 76, 88, 150),
  ...row(320, 'SUN—THU', 11, 13, 21),
  ...row(305, 'FRI—SAT', 14, 15, 26),
  ...row(290, 'WEEKLY', 83, 95, 157),
  at(10, 250, 'All reservations are subject to availability.'),
  at(10, 291, 'Apr 17- Dec 31'),
  at(10, 306, 'Jan 1'),
  at(10, 371, 'Apr 9 - Apr16'),
  at(10, 386, 'Jan 2 - Apr 8'),
];
const read = (items: TextItem[]) => readChart(items, layouts);
const replace = (from: string, to: string) =>
  page().map((item) => (item.text === from ? { ...item, text: to } : item));
const without = (text: string) => page().filter((item) => item.text !== text);

describe('readChart', () => {
  test('puts the dates beside the right points', () => {
    const [chart, tower] = read(page());
    expect(chart).toEqual({
      resort: 'test',
      year: 2028,
      periods: [
        {
          dates: [
            { start: '2028-01-02', end: '2028-04-08' },
            { start: '2028-04-09', end: '2028-04-16' },
          ],
          rooms: {
            studio: {
              standard: { sunThu: 10, friSat: 13, weekly: 76 },
              preferred: { sunThu: 12, friSat: 14, weekly: 88 },
            },
          },
        },
        {
          dates: [
            { start: '2028-01-01', end: '2028-01-01' },
            { start: '2028-04-17', end: '2028-12-31' },
          ],
          rooms: {
            studio: {
              standard: { sunThu: 11, friSat: 14, weekly: 83 },
              preferred: { sunThu: 13, friSat: 15, weekly: 95 },
            },
          },
        },
      ],
    });
    // One PDF can hold two of our resorts
    expect(tower?.periods[1]?.rooms).toEqual({
      '1br': { default: { sunThu: 21, friSat: 26, weekly: 157 } },
    });
    expect(read(page()).flatMap(findProblems)).toEqual([]);
  });

  test('reads a chart that costs the same every night', () => {
    const items = page().filter(({ y }) => y > 400 || y < 280 || y === 291 || y === 306);
    const [chart] = read([
      ...items,
      ...row(400, 'SUN—SAT', 10, 12, 20),
      ...row(385, 'WEEKLY', 70, 84, 140),
      ...row(320, 'SUN—SAT', 11, 13, 21),
      ...row(305, 'WEEKLY', 77, 91, 147),
    ]);
    expect(chart?.periods[0]?.rooms.studio?.standard).toEqual({
      sunThu: 10,
      friSat: 10,
      weekly: 70,
    });
    expect(chart?.periods[1]?.dates).toHaveLength(2);
  });

  test('reads a total without the label Weekly', () => {
    expect(read(without('WEEKLY'))).toEqual(read(page()));
  });

  test.each([
    ['another resort', replace("Disney's Test Resort®", 'New Resort'), /No layout/],
    ['another heading', replace('ONE-BEDROOM', 'TWO-BEDROOM'), /headings changed/],
    ['swapped view codes', replace('S', 'P'), /is labeled P/],
    ['a missing number', without('88'), /Expected 3 numbers/],
    ['a missing row', page().filter(({ y }) => y !== 385), /Did not expect the row/],
    ['a missing total', page().filter(({ y }) => y !== 290), /no total/],
    ['another document', [at(10, 10, 'Hello')], /not a resort points chart/],
  ])('refuses %s', (_, items, message) => expect(() => read(items)).toThrow(message));
});

test('findProblems notices a missing day, a day too many and a wrong total', () => {
  const [chart] = read(replace('Jan 1', 'Jan 2')) as [PointsChart];
  chart.periods[0]!.rooms.studio!.standard!.weekly = 77;
  expect(findProblems(chart)).toEqual([
    '2028-01-01 is in 0 travel periods',
    '2028-01-02 is in 2 travel periods',
    'Period 1 studio standard adds up to 76, not 77',
  ]);
});

test('comparePoints lists changes and marks the large ones', () => {
  const [before] = read(page()) as [PointsChart];
  const after = structuredClone(before);
  after.periods[0]!.rooms.studio!.standard = { sunThu: 11, friSat: 15, weekly: 85 };
  expect(comparePoints(before, before)).toEqual([]);
  expect(comparePoints(before, after)).toEqual([
    'Period 1 studio standard sunThu: 10 to 11',
    '**Period 1 studio standard friSat: 13 to 15 (more than 10%)**',
  ]);
});
