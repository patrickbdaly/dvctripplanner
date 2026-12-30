import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { resorts, type Resort } from '../lib/charts';
import { priceStay } from '../lib/points';
import { resortPath, roomColumns } from '../lib/rooms';
import type { Trip } from '../lib/saved';
import { card, chip, cx, link } from '../lib/style';
import { Icon } from './Icon';
import { updateSaved, useSaved } from '../lib/store';

interface Row {
  id: string;
  resort: Resort;
  view: Resort['views'][number];
  name: string;
}

const rows: Row[] = resorts
  .flatMap((resort) =>
    resort.views.map((view) => ({
      id: `${resort.id}-${view.id}`,
      resort,
      view,
      name: `${resort.name} ${view.shortName}`.trim(),
    })),
  )
  .sort((a, b) => a.name.localeCompare(b.name));

const HIGHLIGHTED: Record<number, string> = {
  4: 'bg-sleeps-4',
  5: 'bg-sleeps-5',
  8: 'bg-sleeps-8',
  9: 'bg-sleeps-9',
};
const wideOnly = 'hidden md:table-cell';

const cell = 'border-line border-b px-1 group-last:border-b-0 sm:px-2';

export function PointsTable({ onChoose }: { onChoose: (trip: Trip) => void }) {
  const { dates, hiddenRows } = useSaved();
  const [allRooms, setAllRooms] = useState(false);
  const [occupancy, setOccupancy] = useState(false);
  const [sort, setSort] = useState('name');
  const { checkIn, checkOut } = dates;

  const points = useMemo(
    () => (checkIn && checkOut ? priceStay(checkIn, checkOut).points : {}),
    [checkIn, checkOut],
  );

  const columns = roomColumns.filter(({ common }) => common || allRooms);
  const visible = rows.filter(({ id }) => !hiddenRows.includes(id));
  const outside = visible.filter(({ resort }) => resort.location !== 'Orlando');
  const sorted = [...visible].sort((a, b) => {
    if (sort === 'name') return 0;
    if (sort === 'location') return a.resort.location.localeCompare(b.resort.location);
    // Rooms without points go last
    return (points[`${a.id}-${sort}`] ?? Infinity) - (points[`${b.id}-${sort}`] ?? Infinity) || 0;
  });

  /** The fewest points for each room among the resorts in the table */
  const lowest = Object.fromEntries(
    columns.map(({ id }) => [
      id,
      Math.min(...visible.map((row) => points[`${row.id}-${id}`] ?? Infinity)),
    ]),
  );

  const hide = (ids: string[]) =>
    updateSaved((saved) => ({ hiddenRows: [...new Set([...saved.hiddenRows, ...ids])] }));

  // The wide table scrolls inside its own box, so its headings stick to that box
  const headingCell = cx(
    'sticky z-10 border-b border-line bg-surface text-muted',
    allRooms ? 'top-0' : 'top-14',
  );

  const heading = (id: string, label: string, className?: string) => (
    <th
      key={id}
      scope="col"
      className={cx(headingCell, className)}
      aria-sort={sort === id ? 'ascending' : undefined}
    >
      <button
        type="button"
        className={cx(
          'w-full px-1 py-3 font-semibold hover:text-ink sm:px-2',
          sort === id && 'text-brand',
          (id === 'name' || id === 'location') && 'text-left',
        )}
        onClick={() => setSort(id)}
      >
        {label}
        {sort === id && <Icon name="down" className="ml-0.5 inline size-3" />}
      </button>
    </th>
  );

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {outside.length > 0 && (
          <button
            type="button"
            id="orlando-only"
            className={chip}
            onClick={() => hide(outside.map(({ id }) => id))}
          >
            Orlando Resorts Only
          </button>
        )}
        {hiddenRows.length > 0 && (
          <button
            type="button"
            className={chip}
            onClick={() => updateSaved(() => ({ hiddenRows: [] }))}
          >
            Show All Resorts{' '}
            <span className="ml-1 rounded-full bg-accent px-1.5 text-on-accent">
              {hiddenRows.length}
            </span>
          </button>
        )}
        <button
          type="button"
          id="all-rooms"
          className={chip}
          aria-pressed={allRooms}
          onClick={() => setAllRooms(!allRooms)}
        >
          {allRooms ? 'Show Common Rooms' : 'Show All Rooms'}
        </button>
        <button
          type="button"
          id="occupancy"
          className={chip}
          aria-pressed={occupancy}
          onClick={() => setOccupancy(!occupancy)}
        >
          {occupancy ? 'Hide Occupancy' : 'Show Occupancy'}
        </button>
        <Link id="full-itinerary" className={cx(link, 'text-sm lg:ml-auto')} to="/itinerary">
          Full Itinerary
        </Link>
        <Link id="compare-plans" className={cx(link, 'ml-2 text-sm')} to="/itinerary/compare">
          Compare Plans
        </Link>
      </div>

      {occupancy && (
        <p className="mb-3 flex items-center gap-2 text-sm">
          <strong>Sleeps:</strong>
          {Object.entries(HIGHLIGHTED).map(([sleeps, color]) => (
            <span key={sleeps} className={cx('w-10 rounded-md text-center font-semibold', color)}>
              {sleeps}
            </span>
          ))}
        </p>
      )}

      <p className="mb-3 text-xs text-muted">
        {checkIn && checkOut ? (
          <>
            <span className="mr-1.5 inline-block size-3 rounded-sm bg-accent align-[-0.1em]" />
            The fewest points for each room type. Select any number to add that trip.
          </>
        ) : (
          'Choose your dates to fill in the points.'
        )}
      </p>

      <div className={cx(card, allRooms && 'max-h-[calc(100dvh-4rem)] overflow-auto')}>
        <table
          id="points-table"
          className="w-full border-separate border-spacing-0 text-xs sm:text-sm"
        >
          <thead>
            <tr>
              {heading('location', 'Location', cx(wideOnly, 'rounded-tl-2xl'))}
              {heading('name', 'Resort', 'max-md:rounded-tl-2xl')}
              <th scope="col" className={cx(headingCell, wideOnly)}>
                Hide
              </th>
              {columns.map(({ id, name }) => heading(id, name, 'last:rounded-tr-2xl'))}
            </tr>
          </thead>
          <tbody>
            {sorted.map(({ id, resort, view, name }) => (
              <tr key={id} data-row={id} className="group hover:bg-brand-soft/60">
                <td className={cx(cell, wideOnly, 'pl-3 whitespace-nowrap text-muted')}>
                  {resort.location}
                </td>
                <th scope="row" className={cx(cell, 'py-2 pl-3 text-left font-semibold')}>
                  <Link className="hover:text-brand hover:underline" to={resortPath(resort)}>
                    {name}
                  </Link>
                </th>
                <td className={cx(cell, wideOnly, 'text-center')}>
                  <button
                    type="button"
                    className="close rounded-md p-1 align-middle text-muted hover:bg-brand-soft hover:text-ink"
                    aria-label={`Hide ${name}`}
                    onClick={() => hide([id])}
                  >
                    <Icon name="close" className="size-4" />
                  </button>
                </td>
                {columns.map((column) => {
                  const room = resort.rooms.find(
                    (r) => r.id === column.id && r.views.includes(view.id),
                  );
                  const total = points[`${id}-${column.id}`];
                  const highlight = occupancy && room && HIGHLIGHTED[room.sleeps];
                  return (
                    <td key={column.id} className={cx(cell, 'text-center', highlight)}>
                      {total !== undefined && checkIn && checkOut ? (
                        <button
                          type="button"
                          className={cx(
                            'points w-full max-w-20 rounded-md py-1.5 font-semibold tabular-nums transition-colors',
                            total === lowest[column.id]
                              ? 'bg-accent text-on-accent hover:bg-accent/80'
                              : cx(
                                  'hover:bg-brand hover:text-on-brand',
                                  highlight ? 'text-ink' : 'text-brand',
                                ),
                          )}
                          aria-label={`Add ${name} ${column.name}, ${total} points`}
                          onClick={() =>
                            onChoose({
                              resortId: resort.id,
                              roomView: view.shortName,
                              roomType: column.name,
                              checkIn,
                              checkOut,
                              points: total,
                            })
                          }
                        >
                          {total}
                        </button>
                      ) : (
                        <span className="text-muted/60">–</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
