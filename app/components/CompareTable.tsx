import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { nightsBetween, shortDate } from '../lib/dates';
import { photoOf } from '../lib/photos';
import { resortPath, resortsById, tripResortName } from '../lib/rooms';
import { MAX_PLAN_NAME, type Plan, type Trip } from '../lib/saved';
import { card, cx, link } from '../lib/style';
import { updateSaved, useSaved, useToday } from '../lib/store';
import { totalPoints } from './Itinerary';

function PlanName({ plan }: { plan: Plan }) {
  const [editing, setEditing] = useState(false);

  if (!editing) {
    return (
      <>
        {plan.name}{' '}
        <button
          type="button"
          className={cx(link, 'ml-1 text-xs print:hidden')}
          aria-label={`Rename ${plan.name}`}
          onClick={() => setEditing(true)}
        >
          Rename
        </button>
      </>
    );
  }

  const save = (name: string) => {
    if (name.trim()) {
      updateSaved(({ plans }) => ({
        plans: plans.map((p) => (p.id === plan.id ? { ...p, name: name.trim() } : p)),
      }));
    }
    setEditing(false);
  };
  return (
    <input
      autoFocus
      className="w-full rounded-md border border-line bg-page px-2 py-1"
      aria-label="Plan name"
      defaultValue={plan.name}
      maxLength={MAX_PLAN_NAME}
      onBlur={(event) => save(event.target.value)}
      onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
    />
  );
}

function TripResort({ trip }: { trip: Trip }) {
  const resort = resortsById.get(trip.resortId);
  const name = tripResortName(trip);
  const photo = photoOf(resort);
  return (
    <>
      {resort ? (
        <Link className={link} to={resortPath(resort)}>
          {name}
        </Link>
      ) : (
        name
      )}
      {photo && (
        <figure className="mx-auto mt-2 w-40">
          <img src={photo.src} alt={photo.alt} loading="lazy" className="rounded-lg" />
          <figcaption className="mt-1 text-[0.6875rem] text-muted">
            Photo courtesy of <a href={photo.creditUrl}>{photo.credit}</a>
          </figcaption>
        </figure>
      )}
    </>
  );
}

const value = 'border-line border-b px-4 py-2.5 align-top';
// Stays in place while the plans scroll sideways
const label = cx(
  value,
  'sticky left-0 w-40 bg-surface text-left font-medium whitespace-nowrap text-muted',
);

const tripRows: [label: string, value: (trip: Trip) => ReactNode][] = [
  ['Check In', (trip) => shortDate(trip.checkIn)],
  ['Check Out', (trip) => shortDate(trip.checkOut)],
  ['Nights', (trip) => nightsBetween(trip.checkIn, trip.checkOut)],
  ['Resort', (trip) => <TripResort trip={trip} />],
  ['Room Type', (trip) => trip.roomType],
  ['Points Used', (trip) => trip.points],
];

export function CompareTable() {
  const { plans } = useSaved();
  const loaded = useToday() !== undefined;
  const navigate = useNavigate();

  if (!loaded) return <p role="status">Loading your plans…</p>;
  if (!plans.length) {
    return (
      <p className={cx(card, 'p-6 text-center')}>
        You have no saved plans.{' '}
        <Link className={link} to="/">
          Go build one!
        </Link>
      </p>
    );
  }

  const without = (id: string) => plans.filter((plan) => plan.id !== id);
  const edit = (plan: Plan) => {
    const message =
      'Editing a plan will remove it from the saved plans list and replace any existing in ' +
      'progress itinerary. Are you sure you want to edit this plan?';
    if (!confirm(message)) return;
    updateSaved(() => ({ plans: without(plan.id), trips: plan.trips }));
    navigate('/');
  };
  const remove = (plan: Plan) => {
    if (confirm('Are you sure you want to delete this plan?')) {
      updateSaved(() => ({ plans: without(plan.id) }));
    }
  };

  const mostTrips = Math.max(...plans.map(({ trips }) => trips.length));
  return (
    <div className={cx(card, 'overflow-x-auto')}>
      <table className="w-full border-separate border-spacing-0 text-center text-sm">
        <thead>
          <tr>
            <td className={label} />
            {plans.map((plan) => (
              <th key={plan.id} scope="col" className={cx(value, 'min-w-44 text-base')}>
                <PlanName plan={plan} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="print:hidden">
            <td className={label} />
            {plans.map((plan) => (
              <td key={plan.id} className={cx(value, 'space-x-3 text-xs')}>
                <button type="button" className={link} onClick={() => edit(plan)}>
                  Edit {plan.name}
                </button>{' '}
                <button type="button" className={link} onClick={() => remove(plan)}>
                  Delete {plan.name}
                </button>
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row" className={label}>
              Total Points Used
            </th>
            {plans.map((plan) => (
              <td key={plan.id} className={value}>
                <strong className="text-2xl">{totalPoints(plan.trips)}</strong>
              </td>
            ))}
          </tr>
        </tbody>
        {Array.from({ length: mostTrips }, (_, i) => (
          <tbody key={i}>
            <tr>
              <th
                scope="rowgroup"
                colSpan={plans.length + 1}
                className="bg-brand-soft px-4 py-2 text-left font-bold"
              >
                Trip {i + 1}
              </th>
            </tr>
            {tripRows.map(([name, show]) => (
              <tr key={name}>
                <th scope="row" className={label}>
                  {name}
                </th>
                {plans.map(({ id, trips }) => (
                  <td key={id} className={value}>
                    {trips[i] && show(trips[i])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}
