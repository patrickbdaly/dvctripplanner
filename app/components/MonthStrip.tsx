import { useNavigate } from 'react-router';
import { addMonths, formatDate, shortDate, startOfMonth } from '../lib/dates';
import { tripResortName } from '../lib/rooms';
import type { Trip } from '../lib/saved';
import { showMonth, useSaved, useToday } from '../lib/store';
import { cx } from '../lib/style';
import { totalPoints } from './Itinerary';

const describe = (trip: Trip) =>
  `${shortDate(trip.checkIn)}, ${tripResortName(trip)}, ${trip.points} points`;

/** The next two years across the top of the page, with the points of the trips that start in each month */
export function MonthStrip() {
  const { trips } = useSaved();
  const now = useToday();
  const navigate = useNavigate();

  return (
    <aside
      id="month-strip"
      className="hidden h-16 border-b border-line bg-surface lg:block print:hidden"
      aria-label="The next two years"
    >
      {/* Today is not known until the page loads. The box keeps its height until then */}
      {now && (
        <div className="mx-auto grid h-full max-w-7xl grid-cols-24 px-6">
          {Array.from({ length: 24 }, (_, i) => {
            const month = addMonths(startOfMonth(now), i);
            const newYear = i === 0 || month.slice(5, 7) === '01';
            const starting = trips.filter(({ checkIn }) => startOfMonth(checkIn) === month);
            return (
              <div
                key={month}
                className={cx('relative', newYear && i > 0 && 'border-l border-line')}
              >
                <button
                  type="button"
                  className="h-full w-full pt-1.5 text-xs font-medium text-muted hover:bg-brand-soft hover:text-ink"
                  onClick={() => {
                    showMonth(month);
                    navigate('/');
                  }}
                >
                  <span className="flex h-full flex-col items-center leading-tight">
                    <span className="h-3.5 text-[0.6875rem] font-bold text-ink">
                      {newYear && month.slice(0, 4)}
                    </span>{' '}
                    {formatDate(month, { month: 'short' })}
                  </span>
                </button>
                {starting.length > 0 && (
                  <span
                    className="absolute inset-x-1.5 bottom-1.5 rounded-full bg-accent text-center text-[0.6875rem] leading-4 font-bold text-on-accent"
                    title={starting.map(describe).join('\n')}
                  >
                    {totalPoints(starting)}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </aside>
  );
}
