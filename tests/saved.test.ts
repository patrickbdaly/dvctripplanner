import { describe, expect, test } from 'vitest';
import { resorts } from '../app/lib/charts';
import { addMonths } from '../app/lib/dates';
import { roomColumns } from '../app/lib/rooms';
import { emptySaved, readPreviousSite, toSaved } from '../app/lib/saved';
import cookies from './fixtures/previous-site-cookies.json';

const studio = {
  resortId: 'saratoga',
  roomView: 'Standard',
  roomType: 'Studio',
  checkIn: '2027-05-02',
  checkOut: '2027-05-09',
  points: 86,
};
const beach = {
  resortId: 'beachclub',
  roomView: '',
  roomType: '1-Bedroom',
  checkIn: '2027-12-30',
  checkOut: '2028-01-02',
  points: 120,
};

describe("the previous site's cookies", () => {
  // The fixture was written by the previous site's own code
  test('keep every trip, plan, date and hidden resort', () => {
    expect(readPreviousSite(['other=1', ...cookies].join('; '))).toEqual({
      trips: [studio, beach],
      plans: [
        { id: '20261230120000', name: 'Mom & Dad; 50% "off" é', trips: [studio] },
        { id: '20261230120100', name: 'Plan 2', trips: [beach, studio] },
      ],
      dates: { checkIn: '2027-05-02', checkOut: '2027-05-09' },
      hiddenRows: ['aulani-ocean', 'vero-standard'],
    });
  });

  test.each(['', 'dvct-itinerary=%7Bbroken', 'dvct-itinerary=5; dvct-itinerary_plans=null'])(
    'that are missing or damaged give nothing: "%s"',
    (value) => expect(readPreviousSite(value)).toEqual(emptySaved),
  );
});

test('one damaged trip does not lose the others', () => {
  const damaged = { ...studio, checkIn: 'soon' };
  expect(toSaved({ trips: [damaged, null, beach] }).trips).toEqual([beach]);
});

test('every room has a column in the points table', () => {
  const columns = roomColumns.map(({ id }) => id);
  expect(columns).toEqual(expect.arrayContaining(resorts.flatMap((r) => r.rooms.map((m) => m.id))));
});

test('months are clamped to the last day', () => {
  expect(addMonths('2028-01-31', -11)).toBe('2027-02-28');
  expect(addMonths('2027-07-31', 7)).toBe('2028-02-29');
});
