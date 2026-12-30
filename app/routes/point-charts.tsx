import { Link } from 'react-router';
import { ResortLinks } from '../components/ResortLinks';
import { chartYears } from '../lib/charts';
import { pageMeta } from '../lib/meta';
import { link, pageTitle } from '../lib/style';

const years = chartYears.slice(-2).join('/');

export const meta = () =>
  pageMeta(
    '/dvc-point-charts',
    'DVC Point Charts',
    'DVC Trip Planner Point Charts for Animal Kingdom, Boardwalk Villas and more! Our HTML DVC Point Charts allow easy comparison of year over year point changes.',
  );

export default function PointChartsPage() {
  return (
    <>
      <div className="max-w-prose space-y-2">
        <h1 className={pageTitle}>{years} DVC Point Charts</h1>
        <p>
          Switch between years on each chart to see how the points changed, and plan your next
          Disney vacation.
        </p>
        <p>
          <Link className={link} to="/">
            Plan your next trip!
          </Link>
        </p>
      </div>
      <ResortLinks />
    </>
  );
}
