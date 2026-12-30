import { useState } from 'react';
import { chartYears, pointsCharts, type NightlyPoints, type Resort } from '../lib/charts';
import { formatDate } from '../lib/dates';
import { useToday } from '../lib/store';
import { card, chip, cx } from '../lib/style';

const nights: [name: string, key: keyof NightlyPoints][] = [
  ['Sun-Thu', 'sunThu'],
  ['Fri-Sat', 'friSat'],
  ['Weekly', 'weekly'],
];
const VIEW_COLORS = ['bg-view-0', 'bg-view-1', 'bg-view-2', 'bg-view-3'];
const cell = 'border-line border-r border-b px-2 py-1.5';
const headCell = cx(cell, 'border-on-brand/25 bg-brand font-semibold text-on-brand');
const day = (date: string) => formatDate(date, { month: 'short', day: 'numeric' });

/** A stronger line under the last row of each travel period */
const last = (row: number) => row === nights.length - 1 && 'border-b-muted/50 border-b-2';

function YearChart({ resort, year }: { resort: Resort; year: number }) {
  const chart = pointsCharts.find((c) => c.resort === resort.id && c.year === year);
  if (!chart) {
    return (
      <p className={cx(card, 'p-6')}>
        Disney has not published the {year} points chart for this resort yet.
      </p>
    );
  }

  const showViews = resort.views.length > 1;
  const viewOf = (id: string) => resort.views.find((view) => view.id === id);
  return (
    // Focusable, so that the keyboard can scroll it on a small screen
    <div
      className={cx(card, 'overflow-x-auto')}
      role="region"
      aria-label={`${year} points chart`}
      tabIndex={0}
    >
      <table className="w-full border-separate border-spacing-0 text-center text-xs tabular-nums sm:text-sm">
        <caption className="p-4 text-left text-base font-bold">
          {year} vacation points per night
          {showViews && (
            <span className="block text-sm font-normal text-muted">
              {resort.views.map(({ code, name }) => `${code} - ${name}`).join(', ')}
            </span>
          )}
        </caption>
        <thead>
          <tr>
            <th scope="col" className={headCell} rowSpan={showViews ? 2 : 1}>
              Travel Period
            </th>
            <th scope="col" className={headCell} rowSpan={showViews ? 2 : 1}>
              Nights
            </th>
            {resort.rooms.map((room) => (
              <th key={room.id} scope="colgroup" className={headCell} colSpan={room.views.length}>
                {room.name} <small className="block font-normal">({room.description})</small>
              </th>
            ))}
          </tr>
          {showViews && (
            <tr>
              {resort.rooms.flatMap((room) =>
                room.views.map((view) => (
                  <th
                    key={`${room.id}-${view}`}
                    scope="col"
                    className={headCell}
                    title={viewOf(view)?.name}
                  >
                    {viewOf(view)?.code}
                  </th>
                )),
              )}
            </tr>
          )}
        </thead>
        {chart.periods.map(({ dates, rooms }, period) => (
          <tbody key={period}>
            {nights.map(([name, key], i) => (
              <tr key={key}>
                {i === 0 && (
                  <th
                    scope="rowgroup"
                    rowSpan={nights.length}
                    className={cx(
                      cell,
                      'border-b-2 border-b-muted/50 text-left font-semibold whitespace-nowrap',
                    )}
                  >
                    {dates.map(({ start, end }) => (
                      <div key={start}>
                        {start === end ? day(start) : `${day(start)} - ${day(end)}`}
                      </div>
                    ))}
                  </th>
                )}
                <th
                  scope="row"
                  className={cx(cell, 'font-medium whitespace-nowrap text-muted', last(i))}
                >
                  {name}
                </th>
                {resort.rooms.flatMap((room) =>
                  room.views.map((view, column) => (
                    <td
                      key={`${room.id}-${view}`}
                      className={cx(
                        cell,
                        VIEW_COLORS[column],
                        key === 'weekly' && 'font-bold',
                        last(i),
                      )}
                    >
                      {rooms[room.id]?.[view]?.[key]}
                    </td>
                  )),
                )}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}

export function ResortChart({ resort }: { resort: Resort }) {
  const [chosen, setChosen] = useState<number>();
  const thisYear = Number(useToday()?.slice(0, 4));
  const shown = chosen ?? chartYears.findLast((year) => year <= thisYear) ?? chartYears[0];
  return (
    <section>
      <div className="mb-4 flex gap-2 print:hidden" role="group" aria-label="Year">
        {chartYears.map((year) => (
          <button
            key={year}
            type="button"
            className={cx(chip, 'px-4 text-sm')}
            aria-pressed={year === shown}
            onClick={() => setChosen(year)}
          >
            {year}
          </button>
        ))}
      </div>
      {/* Every year is in the HTML, so search engines can read them all */}
      {chartYears.map((year) => (
        <div key={year} hidden={year !== shown}>
          <YearChart resort={resort} year={year} />
        </div>
      ))}
    </section>
  );
}
