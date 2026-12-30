/** A calendar day as YYYY-MM-DD. These sort and compare correctly as plain strings */
export type IsoDate = string;

const DAY_MS = 24 * 60 * 60 * 1000;

// Everything here uses UTC, so daylight saving and the visitor's time zone cannot shift a night
function toTime(date: IsoDate): number {
  const time = /^\d{4}-\d{2}-\d{2}$/.test(date) ? Date.parse(`${date}T00:00:00Z`) : NaN;
  // Date.parse can roll 2027-02-30 over to March, so check that the day survives a round trip
  if (Number.isNaN(time) || toIsoDate(time) !== date) throw new RangeError(`Invalid date: ${date}`);
  return time;
}

function toIsoDate(time: number): IsoDate {
  return new Date(time).toISOString().slice(0, 10);
}

export function addDays(date: IsoDate, days: number): IsoDate {
  return toIsoDate(toTime(date) + days * DAY_MS);
}

/** The number of nights between two days. Negative if checkOut is first */
export function nightsBetween(checkIn: IsoDate, checkOut: IsoDate): number {
  return (toTime(checkOut) - toTime(checkIn)) / DAY_MS;
}

/** Friday and Saturday nights cost more points than Sunday to Thursday nights */
export function isFriSat(date: IsoDate): boolean {
  const day = new Date(toTime(date)).getUTCDay();
  return day === 5 || day === 6;
}

/** Moves by whole months. January 31 plus one month is the last day of February */
export function addMonths(date: IsoDate, months: number): IsoDate {
  const from = new Date(toTime(date));
  const target = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0));
  target.setUTCDate(Math.min(from.getUTCDate(), lastDay.getUTCDate()));
  return toIsoDate(target.getTime());
}

export const startOfMonth = (date: IsoDate): IsoDate => `${date.slice(0, 7)}-01`;

/** 0 is Sunday */
export const dayOfWeek = (date: IsoDate): number => new Date(toTime(date)).getUTCDay();

/** Today in the visitor's own time zone */
export function today(): IsoDate {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function formatDate(date: IsoDate, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' }).format(toTime(date));
}

export const longDate = (date: IsoDate) =>
  formatDate(date, { month: 'long', day: 'numeric', year: 'numeric' });
export const shortDate = (date: IsoDate) => formatDate(date, { month: 'numeric', day: 'numeric' });
