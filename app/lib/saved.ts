import type { IsoDate } from './dates';

export interface Trip {
  resortId: string;
  /** The names shown when the trip was added. Empty if the resort has only one view */
  roomView: string;
  roomType: string;
  checkIn: IsoDate;
  checkOut: IsoDate;
  points: number;
}

export interface Plan {
  id: string;
  name: string;
  trips: Trip[];
}

/** Everything the site remembers. It stays in the visitor's browser */
export interface Saved {
  trips: Trip[];
  plans: Plan[];
  dates: { checkIn?: IsoDate; checkOut?: IsoDate };
  /** Table rows the visitor hid, as `<resort>-<view>` */
  hiddenRows: string[];
}

export const MAX_TRIPS = 10;
export const MAX_PLANS = 5;
export const MAX_PLAN_NAME = 24;

export const emptySaved: Saved = { trips: [], plans: [], dates: {}, hiddenRows: [] };

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const text = (value: unknown): string => (typeof value === 'string' ? value : '');
const isoDate = (value: unknown): IsoDate | undefined =>
  /^\d{4}-\d{2}-\d{2}$/.test(text(value)) && !Number.isNaN(Date.parse(text(value)))
    ? text(value)
    : undefined;

function toTrip(value: unknown): Trip | undefined {
  if (!isObject(value)) return undefined;
  const checkIn = isoDate(value.checkIn);
  const checkOut = isoDate(value.checkOut);
  const points = Number(value.points);
  if (!checkIn || !checkOut || !text(value.resortId) || !Number.isFinite(points)) return undefined;
  return {
    resortId: text(value.resortId),
    roomView: text(value.roomView),
    roomType: text(value.roomType),
    checkIn,
    checkOut,
    points,
  };
}

const toTrips = (value: unknown) => list(value).flatMap((item) => toTrip(item) ?? []);

/** Turns anything found in storage into valid data. One damaged trip does not lose the others */
export function toSaved(value: unknown): Saved {
  if (!isObject(value)) return emptySaved;
  const dates = isObject(value.dates) ? value.dates : {};
  const checkIn = isoDate(dates.checkIn);
  const checkOut = isoDate(dates.checkOut);
  return {
    trips: toTrips(value.trips),
    plans: list(value.plans)
      .filter(isObject)
      .map((plan) => ({ id: text(plan.id), name: text(plan.name), trips: toTrips(plan.trips) })),
    dates: checkIn ? { checkIn, ...(checkOut && { checkOut }) } : {},
    hiddenRows: list(value.hiddenRows).map(text).filter(Boolean),
  };
}

// The previous site kept everything in cookies, with numbers as property names to save space

function readCookie(cookies: string, name: string): unknown {
  const cookie = cookies.split('; ').find((part) => part.startsWith(`${name}=`));
  if (!cookie) return undefined;
  try {
    return JSON.parse(decodeURIComponent(cookie.slice(name.length + 1)));
  } catch {
    return undefined;
  }
}

/** MM-DD-YYYY to YYYY-MM-DD */
const fromCookieDate = (value: unknown) =>
  text(value).replace(/^(\d{2})[-/](\d{2})[-/](\d{4})$/, '$3-$1-$2');

const fromCookieTrips = (value: unknown) =>
  list(value)
    .filter(isObject)
    .map((trip) => ({
      points: trip[1],
      resortId: trip[2],
      roomType: trip[3],
      roomView: trip[4],
      checkIn: fromCookieDate(trip[5]),
      checkOut: fromCookieDate(trip[6]),
    }));

export function readPreviousSite(cookies: string): Saved {
  const dates = readCookie(cookies, 'dvct-datePicker');
  return toSaved({
    trips: fromCookieTrips(readCookie(cookies, 'dvct-itinerary')),
    plans: list(readCookie(cookies, 'dvct-itinerary_plans'))
      .filter(isObject)
      .map((plan) => ({ id: plan[0], trips: fromCookieTrips(plan[1]), name: plan[2] })),
    dates: isObject(dates) && {
      checkIn: fromCookieDate(dates.startDate),
      checkOut: fromCookieDate(dates.endDate),
    },
    hiddenRows: list(readCookie(cookies, 'dvct-hiddenResorts')).map((row) =>
      text(row).replace(/^resort-/, ''),
    ),
  });
}
