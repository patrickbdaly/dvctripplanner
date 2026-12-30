import { useMemo } from 'react';
import { chartYears } from '../lib/charts';
import {
  addDays,
  addMonths,
  dayOfWeek,
  formatDate,
  longDate,
  nightsBetween,
  startOfMonth,
  type IsoDate,
} from '../lib/dates';
import type { Saved } from '../lib/saved';
import { cx } from '../lib/style';
import { Icon } from './Icon';
import { showMonth, updateSaved, useSaved, useShownMonth, useToday } from '../lib/store';

const FIRST_DAY = `${chartYears[0]}-01-01`;
const LAST_DAY = `${chartYears.at(-1)}-12-31`;
// Disney's limit, counting both the check-in and the check-out day
const MAX_DAYS = 30;

/** The first click is check-in and the second is check-out. A click that cannot be a check-out starts over */
export function selectDay(dates: Saved['dates'], day: IsoDate): Saved['dates'] {
  const { checkIn, checkOut } = dates;
  if (!checkIn || checkOut) return { checkIn: day };
  const nights = nightsBetween(checkIn, day);
  return nights > 0 && nights < MAX_DAYS ? { checkIn, checkOut: day } : { checkIn: day };
}

const isSelected = ({ checkIn, checkOut }: Saved['dates'], day: IsoDate) =>
  day === checkIn || (!!checkIn && !!checkOut && day > checkIn && day <= checkOut);

function dayClass({ checkIn, checkOut }: Saved['dates'], day: IsoDate): string {
  if (!checkIn) return 'hover:enabled:bg-brand-soft rounded-lg';
  if (day === checkIn || day === checkOut) {
    return cx(
      'bg-brand font-bold text-on-brand',
      !checkOut ? 'rounded-lg' : day === checkIn ? 'rounded-l-lg' : 'rounded-r-lg',
    );
  }
  if (checkOut && day > checkIn && day < checkOut) return 'bg-brand-soft font-semibold';
  const nights = nightsBetween(checkIn, day);
  return !checkOut && nights > 0 && nights < MAX_DAYS
    ? 'bg-brand-soft/50 hover:enabled:bg-brand-soft rounded-lg'
    : 'hover:enabled:bg-brand-soft rounded-lg';
}

interface MonthProps {
  month: IsoDate;
  firstDay: IsoDate;
  dates: Saved['dates'];
  className?: string;
}

function Month({ month, firstDay, dates, className }: MonthProps) {
  const days = nightsBetween(month, addMonths(month, 1));
  const title = formatDate(month, { month: 'long', year: 'numeric' });
  return (
    <div className={className} role="group" aria-label={title}>
      <h3 className="mb-3 text-center text-sm leading-8 font-bold">{title}</h3>
      <div className="grid grid-cols-7 gap-y-1 text-center text-sm tabular-nums">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((letter, i) => (
          <span key={i} className="pb-1 text-xs font-medium text-muted" aria-hidden="true">
            {letter}
          </span>
        ))}
        {Array.from({ length: days }, (_, i) => {
          const day = addDays(month, i);
          return (
            <button
              key={day}
              type="button"
              className={cx('h-10 disabled:text-muted/45', dayClass(dates, day))}
              style={i === 0 ? { gridColumnStart: dayOfWeek(day) + 1 } : undefined}
              disabled={day < firstDay || day > LAST_DAY}
              aria-label={longDate(day)}
              aria-pressed={isSelected(dates, day)}
              onClick={() => updateSaved((saved) => ({ dates: selectDay(saved.dates, day) }))}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const arrow = cx('absolute top-0 rounded-lg p-1.5 hover:enabled:bg-brand-soft disabled:opacity-25');

export function Calendar() {
  const { dates } = useSaved();
  const now = useToday();
  const shown = useShownMonth();
  const firstDay = now && now > FIRST_DAY ? now : FIRST_DAY;

  const month = useMemo(() => {
    const wanted = startOfMonth(shown ?? dates.checkIn ?? firstDay);
    const last = startOfMonth(LAST_DAY);
    if (wanted < startOfMonth(firstDay)) return startOfMonth(firstDay);
    return wanted > last ? last : wanted;
  }, [shown, dates.checkIn, firstDay]);

  return (
    <div id="calendar" className="relative grid gap-x-8 gap-y-5 md:grid-cols-2 lg:grid-cols-1">
      <button
        type="button"
        className={cx(arrow, 'left-0')}
        aria-label="Previous month"
        disabled={month <= firstDay}
        onClick={() => showMonth(addMonths(month, -1))}
      >
        <Icon name="left" />
      </button>
      {/* The second month shows only where there is room for it */}
      {[0, 1]
        .map((i) => addMonths(month, i))
        .filter((m) => m <= LAST_DAY)
        .map((m, i) => (
          <Month
            key={m}
            month={m}
            firstDay={firstDay}
            dates={dates}
            className={i ? 'hidden md:block lg:hidden lg:tall:block' : undefined}
          />
        ))}
      <button
        type="button"
        className={cx(arrow, 'right-0')}
        aria-label="Next month"
        disabled={addMonths(month, 1) > LAST_DAY}
        onClick={() => showMonth(addMonths(month, 1))}
      >
        <Icon name="right" />
      </button>
    </div>
  );
}
