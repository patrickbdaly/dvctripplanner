import type { PointsChart } from '../app/lib/charts.ts';
import { addDays } from '../app/lib/dates.ts';

/** A piece of text and where it sits on the page. As in a PDF, y grows upwards */
export interface TextItem {
  text: string;
  x: number;
  y: number;
  width: number;
}

/** What one resort's PDF looks like. See scripts/chart-layouts.json */
export interface ChartLayout {
  /** The name at the top of the page */
  title: string;
  /** The room headings from left to right */
  headings: string[];
  /** What each column of points is, from left to right: resort, room, view and Disney's view code */
  columns: { resort: string; room: string; view: string; code?: string }[];
}

/** The PDF is not laid out as expected, so nothing read from it can be trusted */
export class ChartError extends Error {}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const DATES =
  /^([A-Z][a-z]{2})[a-z]*\.? ?(\d{1,2})(?: ?[-–—] ?([A-Z][a-z]{2})[a-z]*\.? ?(\d{1,2}))?$/;
const HEADING = /STUDIO|BEDROOM|HOTEL ROOM|INN ROOM|GARDEN ROOM|^CABIN$/;
type Night = 'sunThu' | 'friSat' | 'all' | 'weekly';
const NIGHTS: [Night, RegExp][] = [
  // Aulani costs the same every night
  ['all', /^SUN.*SAT$/],
  ['sunThu', /^SUN/],
  ['friSat', /^FRI/],
  ['weekly', /^WEEKLY$/],
];

const letters = (text: string) => text.toLowerCase().replace(/[^a-z]/g, '');
const center = ({ x, width }: TextItem) => x + width / 2;
const joined = (items: TextItem[]) =>
  items
    .map(({ text }) => text)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Text on the same line, from the top of the page down and from left to right */
function toLines(items: TextItem[]): TextItem[][] {
  const lines: TextItem[][] = [];
  for (const item of items.toSorted((a, b) => b.y - a.y)) {
    const line = lines.at(-1);
    if (line?.[0] && line[0].y - item.y <= 3) line.push(item);
    else lines.push([item]);
  }
  return lines.map((line) => line.sort((a, b) => a.x - b.x));
}

export function headingsOf(items: TextItem[]): string[] {
  return items
    .filter(({ text }) => HEADING.test(text) && text === text.toUpperCase())
    .sort((a, b) => Math.round(center(a) / 5) - Math.round(center(b) / 5) || b.y - a.y)
    .map(({ text }) => text);
}

/**
 * Reads one Disney points chart. The order of the text in the PDF does not say which dates belong
 * to which points, so this goes by position. Anything unexpected throws a ChartError.
 */
export function readChart(allItems: TextItem[], layouts: ChartLayout[]): PointsChart[] {
  const items = allItems
    .map((item) => ({ ...item, text: item.text.trim() }))
    .filter(({ text }) => text);
  const yearItem = items.find(({ text }) => /^20\d\d$/.test(text));
  const nights = items.find(({ text }) => text === 'NIGHTS');
  const top = items.find(({ text }) => text === 'TRAVEL PERIODS');
  if (!yearItem || !nights || !top) throw new ChartError('This is not a resort points chart');
  const year = Number(yearItem.text);

  const title = letters(joined(toLines(items.filter(({ y }) => y > yearItem.y + 5)).flat()));
  const layout = layouts.find((l) => title.includes(letters(l.title)));
  if (!layout) throw new ChartError(`No layout for "${title}" in chart-layouts.json`);
  const { columns } = layout;

  const header = items.filter(({ x, y }) => y > top.y && x > nights.x + nights.width);
  const headings = headingsOf(header);
  if (headings.join() !== layout.headings.join()) {
    throw new ChartError(`The room headings changed to ${headings.join(', ')}`);
  }

  const iso = (month: string, day: string) => {
    const number = MONTHS.indexOf(month.toLowerCase()) + 1;
    if (!number) throw new ChartError(`Cannot read the month "${month}"`);
    return `${year}-${String(number).padStart(2, '0')}-${day.padStart(2, '0')}`;
  };

  // Each block is a travel period: its rows of points, and the height of its first row
  const blocks: { y: number; rows: Partial<Record<Night, TextItem[]>> }[] = [];
  const dates: { y: number; start: string; end: string }[] = [];
  const nightsLeft = nights.x - 20;
  let last: Night = 'weekly';
  for (const line of toLines(items.filter(({ y }) => y < top.y))) {
    const match = DATES.exec(joined(line.filter(({ x }) => x < nightsLeft)));
    if (match) {
      const [, month = '', day = '', endMonth = month, endDay = day] = match;
      dates.push({ y: line[0]?.y ?? 0, start: iso(month, day), end: iso(endMonth, endDay) });
    }

    const right = line.filter(({ x }) => x >= nightsLeft);
    const cells = right.filter(({ text }) => /^\d+$/.test(text));
    const labels = right.filter((item) => !cells.includes(item));
    // Some PDFs have a label without points, or leave out the label "Weekly"
    if (!cells.length) continue;
    const night = labels.length
      ? NIGHTS.find(([, pattern]) => pattern.test(joined(labels)))?.[0]
      : 'weekly';
    const expected = {
      weekly: ['sunThu', 'all'],
      sunThu: ['friSat'],
      friSat: ['weekly'],
      all: ['weekly'],
    };
    if (!night || !expected[last].includes(night)) {
      throw new ChartError(`Did not expect the row "${joined(right)}"`);
    }
    if (cells.length !== columns.length) {
      throw new ChartError(`Expected ${columns.length} numbers, found "${joined(cells)}"`);
    }
    if (last === 'weekly') blocks.push({ y: cells[0]?.y ?? 0, rows: {} });
    const block = blocks.at(-1);
    if (block) block.rows[night] = cells;
    last = night;
  }
  if (!blocks.length || last !== 'weekly') throw new ChartError('The last period has no total');

  // Disney labels most columns with a view code, right above the points
  const firstCells = blocks[0]?.rows.weekly ?? [];
  const codes = new Set(columns.map(({ code }) => code));
  for (const item of header.filter(({ text }) => codes.has(text))) {
    const distances = firstCells.map((cell) => Math.abs(center(cell) - center(item)));
    const expected = columns[distances.indexOf(Math.min(...distances))];
    if (expected?.code !== item.text) {
      throw new ChartError(`${expected?.room} ${expected?.view} is labeled ${item.text}`);
    }
  }

  // Dates sit in the box that starts just above its first row of points
  const rowHeight = ((blocks[0]?.y ?? 0) - (firstCells[0]?.y ?? 0)) / (blocks[0]?.rows.all ? 1 : 2);
  const datesOf = blocks.map((block, i) => {
    const boxTop = block.y + rowHeight;
    const boxBottom = (blocks[i + 1]?.y ?? -Infinity) + rowHeight;
    return dates
      .filter(({ y }) => y <= boxTop && y > boxBottom)
      .map(({ start, end }) => ({ start, end }));
  });

  return [...new Set(columns.map(({ resort }) => resort))].map((resort) => ({
    resort,
    year,
    periods: blocks.map(({ rows }, i) => {
      const rooms: PointsChart['periods'][number]['rooms'] = {};
      columns.forEach((column, c) => {
        if (column.resort !== resort) return;
        const points = (night: Night) => Number((rows[night] ?? rows.all)?.[c]?.text);
        (rooms[column.room] ??= {})[column.view] = {
          sunThu: points('sunThu'),
          friSat: points('friSat'),
          weekly: points('weekly'),
        };
      });
      return { dates: datesOf[i] ?? [], rooms };
    }),
  }));
}

/** Mistakes that a chart shows by itself. The tests run this on every chart too */
export function findProblems({ year, periods }: PointsChart): string[] {
  const problems: string[] = [];
  const ranges = periods.flatMap(({ dates }) => dates);
  for (const { start, end } of ranges) {
    if (!start.startsWith(`${year}-`) || !end.startsWith(`${year}-`) || start > end) {
      problems.push(`${start} to ${end} is not a date range in ${year}`);
    }
  }
  for (let day = `${year}-01-01`; day <= `${year}-12-31`; day = addDays(day, 1)) {
    const matches = ranges.filter(({ start, end }) => day >= start && day <= end).length;
    if (matches !== 1) problems.push(`${day} is in ${matches} travel periods`);
  }
  periods.forEach(({ rooms }, i) => {
    for (const [room, views] of Object.entries(rooms)) {
      for (const [view, { sunThu, friSat, weekly }] of Object.entries(views)) {
        const where = `Period ${i + 1} ${room} ${view}`;
        if (![sunThu, friSat, weekly].every((n) => Number.isInteger(n) && n > 0)) {
          problems.push(`${where} is not a positive whole number`);
        } else if (sunThu * 5 + friSat * 2 !== weekly) {
          problems.push(`${where} adds up to ${sunThu * 5 + friSat * 2}, not ${weekly}`);
        }
      }
    }
  });
  return problems;
}

/** Points that differ between two charts of one resort, for a person to look over */
export function comparePoints(before: PointsChart, after: PointsChart): string[] {
  if (before.periods.length !== after.periods.length) {
    return [`**${before.periods.length} travel periods became ${after.periods.length}**`];
  }
  return after.periods.flatMap(({ rooms }, i) =>
    Object.entries(rooms).flatMap(([room, views]) =>
      Object.entries(views).flatMap(([view, points]) =>
        (['sunThu', 'friSat'] as const).flatMap((night) => {
          const old = before.periods[i]?.rooms[room]?.[view]?.[night];
          const now = points[night];
          if (old === now) return [];
          const large = old === undefined || Math.abs(now - old) > old * 0.1;
          const change = `Period ${i + 1} ${room} ${view} ${night}: ${old ?? 'none'} to ${now}`;
          return [large ? `**${change} (more than 10%)**` : change];
        }),
      ),
    ),
  );
}
