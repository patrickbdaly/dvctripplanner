import { index, route, type RouteConfig } from '@react-router/dev/routes';

// These addresses are the same as on the previous site
export default [
  index('routes/home.tsx'),
  route('itinerary', 'routes/itinerary.tsx'),
  route('itinerary/print', 'routes/itinerary-print.tsx'),
  route('itinerary/compare', 'routes/compare.tsx'),
  route('itinerary/compare/print', 'routes/compare-print.tsx'),
  route('dvc-point-charts', 'routes/point-charts.tsx'),
  route('resort/:slug', 'routes/resort.tsx'),
  route('community', 'routes/community.tsx'),
  route('sitemap.xml', 'routes/sitemap.ts'),
  route('*', 'routes/not-found.tsx'),
] satisfies RouteConfig;
