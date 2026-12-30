import { Link } from 'react-router';
import { CompareTable } from '../components/CompareTable';
import { SavePlanButton } from '../components/Itinerary';
import { DVC_BOOKING } from '../lib/links';
import { pageMeta } from '../lib/meta';
import { button, link, pageTitle, quietButton } from '../lib/style';

export const meta = () =>
  pageMeta(
    '/itinerary/compare',
    'Itinerary :: Compare',
    'Comparison of various possible DVC trips to visualize different possibilities for using points based on changing your vacation dates or the DVC resort you want to stay at.',
  );

export default function ComparePage() {
  return (
    <>
      <div className="mb-3 flex items-center gap-2">
        <h1 className={`${pageTitle} mr-auto`}>DVC Trip Comparison</h1>
        <Link className={quietButton} to="/itinerary/compare/print">
          Print
        </Link>
      </div>
      <div className="mb-6 max-w-prose space-y-3">
        <p>
          Each itinerary you have planned is listed below. Tweak the dates, change the resort and
          compare the results to find the best way to use your points.
        </p>
        <p>
          Go to the{' '}
          <a className={link} href={DVC_BOOKING}>
            Disney Vacation Club
          </a>{' '}
          website to formally book your trip!
        </p>
        <p className="flex flex-wrap gap-2 pt-1">
          <Link className={button} to="/">
            Build a new plan
          </Link>{' '}
          <SavePlanButton label="Create from itinerary" />
        </p>
      </div>
      <CompareTable />
    </>
  );
}
