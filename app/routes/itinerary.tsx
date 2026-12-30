import { Link } from 'react-router';
import { Itinerary } from '../components/Itinerary';
import { pageMeta } from '../lib/meta';
import { button, pageTitle, quietButton } from '../lib/style';

export const meta = () =>
  pageMeta(
    '/itinerary',
    'Itinerary',
    'Summarized itinerary of all your upcoming DVC trips, including dates, resorts and points used. Also includes reminders for when to book the trip on the DVC website.',
  );

export default function ItineraryPage() {
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <h1 className={`${pageTitle} mr-auto`}>Almost Home!</h1>
        <Link className={quietButton} to="/itinerary/compare">
          Compare
        </Link>
        <Link className={quietButton} to="/itinerary/print">
          Print
        </Link>
      </div>
      <Itinerary />
      <p className="mt-6">
        <Link className={button} to="/">
          Add another trip
        </Link>
      </p>
    </>
  );
}
