// Serves the finished build the way S3 and CloudFront do. Anything missing gets the fallback page,
// which finds the right route in the browser
import { createReadStream, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const ROOT = 'build/client';
const PORT = Number(process.env.PORT ?? 4173);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};
const isFile = (path) => statSync(path, { throwIfNoEntry: false })?.isFile() ?? false;

// CloudFront functions are plain scripts without exports
const source = readFileSync('hosting/viewer-request.js', 'utf8');
const viewerRequest = new Function(`${source}; return handler;`)();

createServer((request, response) => {
  const { pathname } = new URL(request.url ?? '/', 'http://localhost');
  const { uri } = viewerRequest({ request: { uri: decodeURIComponent(pathname) } });
  // normalize() keeps ".." from leaving the build folder, because the path starts with a slash
  const path = join(ROOT, normalize(uri));
  const found = isFile(path);
  const file = found ? path : join(ROOT, '__spa-fallback.html');
  response.writeHead(found ? 200 : 404, {
    'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
  });
  createReadStream(file).pipe(response);
}).listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}`));
