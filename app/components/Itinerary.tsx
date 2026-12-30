import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { addMonths, formatDate, longDate, nightsBetween, type IsoDate } from '../lib/dates';
import { DVC_BOOKING } from '../lib/links';
import { resortPath, resortsById, tripResortName } from '../lib/rooms';
import { MAX_PLANS, type Trip } from '../lib/saved';
import { button, card, cx, link, quietButton } from '../lib/style';
import { updateSaved, useSaved, useToday } from '../lib/store';
import { Dialog } from './Dialog';

export const totalPoints = (trips: Trip[]) => trips.reduce((sum, { points }) => sum + points, 0);

const windowBox = 'px-3 py-3 text-sm font-semibold whitespace-nowrap sm:px-5';

/** Members can book 11 months ahead at their home resort and 7 months ahead elsewhere */
function BookingWindow({ trip, months, now }: { trip: Trip; months: number; now?: IsoDate }) {
  const opens = addMonths(trip.checkIn, -months);
  return (
    <div className={windowBox}>
      <small className="block text-xs text-muted">{months} months:</small>
      {now && now >= opens ? (
        <a href={DVC_BOOKING} className={cx(link, 'font-bold')}>
          BOOK NOW!
        </a>
      ) : (
        <span>{formatDate(opens, { month: 'short', day: 'numeric' })}, 8AM ET</span>
      )}
    </div>
  );
}

const tripDate = (date: IsoDate) =>
  formatDate(date, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

function TripCard({ trip, number, now }: { trip: Trip; number: number; now?: IsoDate }) {
  const resort = resortsById.get(trip.resortId);
  const name = tripResortName(trip);
  const nights = nightsBetween(trip.checkIn, trip.checkOut);

  const remove = () => {
    if (!confirm('Are you sure you want to delete this trip?')) return;
    updateSaved(({ trips }) => ({ trips: trips.filter((_, i) => i !== number - 1) }));
  };

  return (
    <article className={cx(card, 'break-inside-avoid overflow-hidden')}>
      <div className="flex items-start justify-between gap-4 p-4 sm:p-5">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-muted">
            Trip #{number} - {longDate(trip.checkIn)}
          </h3>
          <p className="mt-1 text-lg leading-snug font-bold sm:text-xl">
            {resort ? (
              <Link className="hover:text-brand hover:underline" to={resortPath(resort)}>
                {name}
              </Link>
            ) : (
              name
            )}
          </p>
          <p>{trip.roomType}</p>
          <p className="mt-2 text-sm">
            {tripDate(trip.checkIn)} to {tripDate(trip.checkOut)}
            <span className="whitespace-nowrap text-muted">
              {' '}
              ({nights} {nights === 1 ? 'night' : 'nights'})
            </span>
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-3xl leading-none font-bold">{trip.points}</p>
          <p className="text-sm text-muted">points</p>
          <button type="button" className={cx(link, 'mt-3 text-sm print:hidden')} onClick={remove}>
            Remove
          </button>
        </div>
      </div>
      <div className="grid grid-cols-3 divide-x divide-line border-t border-line bg-brand-soft/40">
        <div className={windowBox}>
          <small className="block text-xs text-muted">Check in:</small>
          <span>{now ? `${nightsBetween(now, trip.checkIn)} days!` : ''}</span>
        </div>
        <BookingWindow trip={trip} months={11} now={now} />
        <BookingWindow trip={trip} months={7} now={now} />
      </div>
    </article>
  );
}

export function SavePlanButton({ label }: { label: string }) {
  const { trips, plans } = useSaved();
  // The name of the plan that was just saved, or an empty string if there was no room for it
  const [result, setResult] = useState<string>();
  const navigate = useNavigate();

  const save = () => {
    if (plans.length >= MAX_PLANS) return setResult('');
    const name = `Plan ${plans.length + 1}`;
    updateSaved((saved) => ({
      plans: [...saved.plans, { id: String(Date.now()), name, trips: saved.trips }],
    }));
    setResult(name);
  };
  const finish = (clear: boolean) => {
    if (clear) updateSaved(() => ({ trips: [] }));
    setResult(undefined);
    navigate('/itinerary/compare');
  };

  if (!trips.length && result === undefined) return null;
  return (
    <>
      <button type="button" className={cx(quietButton, 'print:hidden')} onClick={save}>
        {label}
      </button>
      {result === '' && (
        <Dialog title="Plan Not Saved" onClose={() => setResult(undefined)}>
          <p>
            Only <strong>{MAX_PLANS}</strong> plans are allowed. Please delete a plan and try to
            save again.
          </p>
          <p>
            <Link className={link} to="/itinerary/compare">
              Compare all your saved plans
            </Link>
          </p>
        </Dialog>
      )}
      {result && (
        <Dialog title="Plan Saved!" onClose={() => setResult(undefined)}>
          <p>
            Successfully saved your plan as <strong>{result}</strong>. You can rename any of your
            saved plans when comparing.
          </p>
          <p>Would you like to clear your current itinerary and start a new plan?</p>
          <div className="flex gap-2">
            <button type="button" className={button} onClick={() => finish(true)}>
              Yes
            </button>
            <button type="button" className={quietButton} onClick={() => finish(false)}>
              No
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}

export function Itinerary() {
  const { trips } = useSaved();
  const now = useToday();
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-prose space-y-1">
          <p>
            Your planned Disney itinerary is listed below. It consists of{' '}
            <strong>{trips.length}</strong> {trips.length === 1 ? 'trip' : 'trips'}, for a total of{' '}
            <strong>{totalPoints(trips)}</strong> points.
          </p>
          <p className="print:hidden">
            Go to the{' '}
            <a className={link} href={DVC_BOOKING}>
              Disney Vacation Club
            </a>{' '}
            website to formally book your trip!
          </p>
        </div>
        <SavePlanButton label="Save your plan" />
      </div>
      {trips.map((trip, i) => (
        <TripCard key={i} trip={trip} number={i + 1} now={now} />
      ))}
    </section>
  );
}
