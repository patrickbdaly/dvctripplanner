import { resorts } from '../lib/charts';
import { SITE } from '../lib/links';
import { resortPath } from '../lib/rooms';

export function loader() {
  const paths = [
    '/',
    '/itinerary',
    '/itinerary/compare',
    '/dvc-point-charts',
    '/community',
    ...resorts.map(resortPath),
  ];
  const urls = paths.map((path) => `  <url><loc>${SITE}${path}</loc></url>`).join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
}
