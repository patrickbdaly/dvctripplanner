import { Link } from 'react-router';
import { ResortChart } from '../components/ResortChart';
import { resorts } from '../lib/charts';
import { pageMeta } from '../lib/meta';
import { photoOf } from '../lib/photos';
import { link, pageTitle } from '../lib/style';
import { resortPath } from '../lib/rooms';
import type { Route } from './+types/resort';
import NotFound from './not-found';

const find = (slug: string) => resorts.find((resort) => resort.slug === slug);

export function meta({ params }: Route.MetaArgs) {
  const resort = find(params.slug);
  if (!resort) return [{ title: 'DVC Trip Planner' }];
  const rooms = new Intl.ListFormat('en-US').format(resort.rooms.map(({ name }) => name));
  return pageMeta(
    resortPath(resort),
    resort.name,
    `DVC points chart for ${resort.fullName}: ${rooms}. DVC Trip Planner can help you plan your next trip to ${resort.name}.`,
  );
}

export default function ResortPage({ params }: Route.ComponentProps) {
  const resort = find(params.slug);
  if (!resort) return <NotFound />;
  const photo = photoOf(resort);
  return (
    <>
      <h1 className={pageTitle}>{resort.fullName}</h1>
      <p className="mt-2 mb-6 flex flex-wrap gap-x-5 gap-y-1">
        {resort.officialUrls.map((url, i) => (
          <a key={url} href={url} className={link}>
            View on DVC Website{resort.officialUrls.length > 1 && ` (${i + 1})`}
          </a>
        ))}
        <Link className={link} to="/">
          Plan a trip with the points calculator
        </Link>
      </p>
      {photo && (
        <figure className="mb-6">
          <img
            src={photo.src}
            alt={photo.alt}
            className="h-48 w-full rounded-2xl object-cover sm:h-72"
          />
          <figcaption className="mt-1.5 text-xs text-muted">
            Photo courtesy of{' '}
            <a className="underline" href={photo.creditUrl}>
              {photo.credit}
            </a>
          </figcaption>
        </figure>
      )}
      <ResortChart key={resort.id} resort={resort} />
    </>
  );
}
