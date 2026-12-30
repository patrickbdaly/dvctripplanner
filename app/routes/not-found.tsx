import { Link } from 'react-router';
import { ResortLinks } from '../components/ResortLinks';
import { link, pageTitle } from '../lib/style';

export const meta = () => [
  { title: 'DVC Trip Planner :: Page Not Found' },
  { name: 'robots', content: 'noindex' },
];

export default function NotFound() {
  return (
    <>
      <h1 className={pageTitle}>Page Not Found</h1>
      <p className="mt-3">Here are some other pages you might be interested in visiting:</p>
      <ul className="mt-3 space-y-1">
        <li>
          <Link className={link} to="/">
            Build a DVC trip
          </Link>
        </li>
        <li>
          <Link className={link} to="/itinerary">
            Your itinerary
          </Link>
        </li>
        <li>
          <Link className={link} to="/itinerary/compare">
            Compare DVC trips
          </Link>
        </li>
      </ul>
      <ResortLinks />
    </>
  );
}
