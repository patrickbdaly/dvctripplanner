import { ISSUES, REPOSITORY } from '../lib/links';
import { pageMeta } from '../lib/meta';
import { link, pageTitle, sectionTitle } from '../lib/style';

export const meta = () =>
  pageMeta(
    '/community',
    'Open Source',
    'DVC Trip Planner is an open source project. Anyone can report a problem, suggest an idea or help keep the DVC point charts up to date.',
  );

export default function CommunityPage() {
  return (
    <div className="max-w-prose space-y-4">
      <h1 className={pageTitle}>DVC Trip Planner is open source</h1>
      <p>
        DVC Trip Planner is a hobby project for the DVC community. All of its code and points data
        is{' '}
        <a className={link} href={REPOSITORY}>
          on GitHub
        </a>
        , where anyone can use it and help improve it.
      </p>
      <h2 className={`${sectionTitle} pt-2`}>How you can help</h2>
      <ul className="list-disc space-y-2 pl-5 marker:text-brand">
        <li>
          <strong>Report a wrong point value or a problem.</strong> Open an{' '}
          <a className={link} href={ISSUES}>
            issue on GitHub
          </a>
          . You do not need to know how to code.
        </li>
        <li>
          <strong>Update the point charts.</strong> Disney publishes new charts every year, and
          entering them is most of the work.
        </li>
        <li>
          <strong>Improve the site.</strong> Pick an open issue, or suggest something new.
        </li>
      </ul>
      <p>
        The site is built with the work of others. These are{' '}
        <a className={link} href="/licenses.txt">
          their licenses
        </a>
        .
      </p>
      <p>Thank you for supporting the community!</p>
    </div>
  );
}
