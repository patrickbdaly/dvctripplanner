// Runs after the build. Adds the font's license to the others, and lists every page, script and font,
// so that all of them are available offline
import { createHash } from 'node:crypto';
import { appendFileSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const BUILD = 'build/client';

// Vite only lists packages with code
const font = readFileSync('node_modules/@fontsource-variable/figtree/LICENSE', 'utf8');
appendFileSync(`${BUILD}/licenses.txt`, `\n## Figtree, the font (OFL-1.1)\n\n${font}`);

const files = readdirSync(BUILD, { recursive: true, encoding: 'utf8' })
  .map((file) => file.replaceAll('\\', '/'))
  .filter(
    (file) =>
      /^assets\/.+\.(js|css|woff2)$/.test(file) || /(^|\/)(index|__spa-fallback)\.html$/.test(file),
  )
  .sort();

const version = createHash('sha256');
files.forEach((file) => version.update(file).update(readFileSync(`${BUILD}/${file}`)));

const urls = files.map((file) => `/${file.replace(/(^|\/)index\.html$/, '')}`);
const source = readFileSync('scripts/service-worker.js', 'utf8')
  .replace('__VERSION__', version.digest('hex').slice(0, 12))
  .replace('__FILES__', JSON.stringify(urls));
writeFileSync(`${BUILD}/service-worker.js`, source);
console.log(`The service worker keeps ${urls.length} files for offline use`);
