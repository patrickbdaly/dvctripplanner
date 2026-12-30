import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

interface Event {
  request: { uri: string };
}
const source = readFileSync('hosting/viewer-request.js', 'utf8');
const handler = new Function(`${source}; return handler;`)() as (event: Event) => Event['request'];

test.each([
  ['/', '/index.html'],
  ['/itinerary', '/itinerary/index.html'],
  ['/itinerary/', '/itinerary/index.html'],
  ['/resort/disneys-riviera-resort', '/resort/disneys-riviera-resort/index.html'],
  ['/service-worker.js', '/service-worker.js'],
  ['/.well-known/assetlinks.json', '/.well-known/assetlinks.json'],
  ['/static/manifest.json', '/static/manifest.json'],
])('CloudFront serves %s from %s', (uri, file) => {
  expect(handler({ request: { uri } }).uri).toBe(file);
});
