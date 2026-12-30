import { Link } from 'react-router';
import { orlandoResorts, otherResorts, resortPath } from '../lib/rooms';
import { card, cx, sectionTitle } from '../lib/style';
import { Icon } from './Icon';

export function ResortLinks() {
  return (
    <>
      {[['Orlando Resorts', orlandoResorts] as const, ['Other Resorts', otherResorts] as const].map(
        ([title, resorts]) => (
          <section key={title} className="mt-8">
            <h2 className={sectionTitle}>{title}</h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {resorts.map((resort) => (
                <li key={resort.id}>
                  <Link
                    to={resortPath(resort)}
                    className={cx(
                      card,
                      'flex h-full items-center justify-between gap-3 p-4 text-sm font-semibold transition-shadow hover:ring-2 hover:ring-brand',
                    )}
                  >
                    {resort.fullName} Points Chart
                    <Icon name="right" className="size-4 shrink-0 text-brand" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ),
      )}
    </>
  );
}
