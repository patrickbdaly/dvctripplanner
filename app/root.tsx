import { useEffect, type ReactNode } from 'react';
import { Link, Links, Meta, Outlet, Scripts, ScrollRestoration, useLocation } from 'react-router';
import { Icon } from './components/Icon';
import { Logo } from './components/Logo';
import { MonthStrip } from './components/MonthStrip';
import { ISSUES } from './lib/links';
import { orlandoResorts, otherResorts, resortPath } from './lib/rooms';
import { useSaved } from './lib/store';
import { cx } from './lib/style';
import './styles.css';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#103641" media="(prefers-color-scheme: dark)" />
        <link rel="icon" href="/favicon.ico" sizes="32x32" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/icons/180x180.png" />
        <link rel="manifest" href="/manifest.json" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

const pages = [
  ['/', 'Home'],
  ['/itinerary', 'Full Itinerary'],
  ['/itinerary/compare', 'Compare Plans'],
  ['/dvc-point-charts', 'Point Charts'],
  ['/community', 'Open Source'],
] as const;

interface PageLinkProps {
  to: string;
  className: string;
  current: string;
  children: ReactNode;
}

/** Marks the page that is open. NavLink misses it, because pages are built with a slash at the end */
function PageLink({ to, className, current, children }: PageLinkProps) {
  const open = useLocation().pathname.replace(/(.)\/$/, '$1') === to;
  return (
    <Link
      to={to}
      aria-current={open ? 'page' : undefined}
      className={cx(className, open && current)}
    >
      {children}
    </Link>
  );
}

const menuLink = {
  className: 'hover:bg-brand-soft block rounded-lg px-3 py-1.5 text-sm',
  current: 'bg-brand-soft font-semibold',
};

/** Every page on a small screen. A wide screen has room for the main pages in the header itself */
function Menu() {
  return (
    <details className="group relative">
      <summary className="flex list-none items-center gap-1 rounded-lg p-2 text-sm font-medium hover:bg-brand-soft lg:px-3 [&::-webkit-details-marker]:hidden">
        <span className="hidden lg:inline">Resorts</span>
        <Icon name="down" className="hidden size-4 group-open:rotate-180 lg:block" />
        <span className="sr-only lg:hidden">Menu</span>
        <Icon name="menu" className="size-6 lg:hidden" />
      </summary>
      <nav
        aria-label="All pages"
        className="absolute top-full right-0 mt-2 max-h-[calc(100dvh-5rem)] w-72 overflow-y-auto rounded-2xl bg-surface p-2 shadow-xl ring-1 ring-line"
      >
        <div className="lg:hidden">
          {pages.map(([path, name]) => (
            <PageLink key={path} to={path} {...menuLink}>
              {name}
            </PageLink>
          ))}
        </div>
        {[
          ['Orlando Resorts', orlandoResorts] as const,
          ['Other Resorts', otherResorts] as const,
        ].map(([title, resorts]) => (
          <div key={title}>
            <h2 className="px-3 pt-3 pb-1 text-xs font-semibold text-muted">{title}</h2>
            {resorts.map((resort) => (
              <PageLink key={resort.id} to={resortPath(resort)} {...menuLink}>
                {resort.name}
              </PageLink>
            ))}
          </div>
        ))}
      </nav>
    </details>
  );
}

function Header() {
  const { pathname } = useLocation();
  const { trips } = useSaved();
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface print:hidden">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-1 px-4 sm:px-6">
        <Link to="/" className="mr-auto flex items-center gap-2 text-lg tracking-tight">
          <Logo className="size-9" />
          <span>
            DVC <span className="font-extrabold">Trip Planner</span>
          </span>
        </Link>
        <nav aria-label="Main" className="hidden gap-1 lg:flex">
          {pages.map(([path, name]) => (
            <PageLink
              key={path}
              to={path}
              className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-brand-soft"
              current="font-semibold text-brand"
            >
              {name}
              {path === '/itinerary' && trips.length > 0 && (
                <span className="ml-1.5 rounded-full bg-accent px-1.5 py-0.5 text-xs font-bold text-on-accent">
                  {trips.length}
                </span>
              )}
            </PageLink>
          ))}
        </nav>
        {/* A new key closes the menu when the page changes */}
        <Menu key={pathname} />
      </div>
    </header>
  );
}

export default function Root() {
  useEffect(() => {
    if (import.meta.env.PROD && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/service-worker.js').catch(() => {
        // Offline mode is an extra. The site works without it
      });
    }
  }, []);

  return (
    <>
      <Header />
      <MonthStrip />
      <main className="mx-auto min-h-[70vh] max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>
      <footer className="border-t border-line text-muted">
        <div className="mx-auto max-w-7xl space-y-2 px-4 py-6 text-xs sm:px-6">
          <p>DVC Trip Planner is not affiliated with The Walt Disney Company in any way.</p>
          <p className="max-w-prose">
            DVC Trip Planner is a planning tool only, has no information on room availability, and
            does not book any vacation reservations. All DVC vacations can only be booked through
            Disney Vacation Club.
          </p>
          <p className="print:hidden">
            <a className="underline" href={ISSUES}>
              Report a problem on GitHub
            </a>
          </p>
        </div>
      </footer>
    </>
  );
}
