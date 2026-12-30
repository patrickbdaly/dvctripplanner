import { useState } from 'react';
import { Link } from 'react-router';
import { Calendar } from '../components/Calendar';
import { Dialog } from '../components/Dialog';
import { Itinerary } from '../components/Itinerary';
import { PointsTable } from '../components/PointsTable';
import { formatDate, nightsBetween, type IsoDate } from '../lib/dates';
import { pageMeta } from '../lib/meta';
import { priceStay } from '../lib/points';
import { MAX_TRIPS, type Trip } from '../lib/saved';
import { button, card, cx, link, pageTitle, quietButton, sectionTitle } from '../lib/style';
import { updateSaved, useSaved } from '../lib/store';
import { startTour } from '../lib/tour';

export const meta = () =>
  pageMeta(
    '/',
    '',
    'A DVC points calculator for Disney Vacation Club members. DVC Trip Planner helps you plan your upcoming Disney DVC vacations by visualizing the various ways you can use your points. Choose your dates, resort and room type, then compare as many trips as you would like!',
  );

const fullDate = (date: IsoDate) =>
  formatDate(date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

function SelectedDates() {
  const { checkIn, checkOut } = useSaved().dates;
  if (!checkIn || !checkOut) return <p>Select your check-in and check-out dates.</p>;
  const { sunThuNights, friSatNights } = priceStay(checkIn, checkOut);
  const nights = nightsBetween(checkIn, checkOut);
  return (
    <p>
      You selected a trip from <strong>{fullDate(checkIn)}</strong> to{' '}
      <strong>{fullDate(checkOut)}</strong> for a total of <strong>{nights}</strong>{' '}
      {nights === 1 ? 'night' : 'nights'} ({sunThuNights} Sun-Thu and {friSatNights} Fri-Sat).
    </p>
  );
}

export default function Home() {
  const { dates, trips } = useSaved();
  const [dialog, setDialog] = useState<'added' | 'full'>();

  const choose = (trip: Trip) => {
    if (trips.length >= MAX_TRIPS) return setDialog('full');
    updateSaved((saved) => ({ trips: [...saved.trips, trip] }));
    setDialog('added');
  };

  return (
    <>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
        <div className="max-w-prose">
          <h1 className={pageTitle}>Welcome to DVC Trip Planner</h1>
          <details className="mt-2">
            <summary className={cx(link, 'w-fit list-none')}>What is DVC Trip Planner?</summary>
            <div className="mt-3 space-y-3">
              <p>
                A DVC Points Calculator that helps you visualize the various ways you can use your
                points.
              </p>
              <p>
                Choose your travel dates and we will calculate point usage at each DVC resort.
                Select your resort and room type and your trip is added to your itinerary. Then
                start planning your next trip! Plan as many trips as you would like, comparing the
                various ways you can use your points!
              </p>
            </div>
          </details>
        </div>
        <button type="button" className={quietButton} onClick={() => startTour(dates)}>
          Show me how
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <section className="self-start lg:sticky lg:top-18">
          <h2 className={cx(sectionTitle, 'mb-3')}>Travel Dates</h2>
          <div className={cx(card, 'p-4')}>
            <Calendar />
            <div aria-live="polite" className="mt-4 border-t border-line pt-4 text-sm">
              <SelectedDates />
            </div>
          </div>
        </section>
        <section className="min-w-0">
          <h2 className={cx(sectionTitle, 'mb-3')}>Trip Points</h2>
          <PointsTable onChoose={choose} />
        </section>
      </div>

      <p className="mt-10 text-sm text-muted">
        DVC Trip Planner is now open source.{' '}
        <Link className={link} to="/community">
          Learn more
        </Link>
      </p>

      {dialog && (
        <Dialog title="Almost Home!" wide onClose={() => setDialog(undefined)}>
          {dialog === 'full' && (
            <p className="rounded-xl bg-danger-soft p-4" role="alert">
              Only <strong>{MAX_TRIPS}</strong> trips are allowed on a single plan. To add more
              trips, save this plan and begin creating a new one. Then compare the plans to find
              your optimal vacation.
            </p>
          )}
          <Itinerary />
          <button type="button" className={button} onClick={() => setDialog(undefined)}>
            Add another trip
          </button>
        </Dialog>
      )}
    </>
  );
}
