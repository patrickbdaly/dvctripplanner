// Uploads the finished build to S3 and clears the CloudFront cache. It only shows what it would do,
// unless --go is given. See docs/hosting.md
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { parseArgs } from 'node:util';

const BUILD = 'build/client';

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { go: { type: 'boolean', default: false } },
});
const [name] = positionals;
if (!name) fail('Say where to deploy to, such as: npm run deploy -- dev');

const settings = `.env.deploy.${name}`;
if (!existsSync(settings)) fail(`${settings} is missing. docs/hosting.md says what goes in it`);
process.loadEnvFile(settings);

const [profile, bucket, folder, distribution, domain] = [
  'DEPLOY_PROFILE',
  'DEPLOY_BUCKET',
  'DEPLOY_FOLDER',
  'DEPLOY_DISTRIBUTION',
  'DEPLOY_DOMAIN',
].map((key) => process.env[key] || fail(`${key} is missing from ${settings}`));
// Without a folder, the clean-up at the end would delete everything else in the bucket
if (!/^[\w-]+$/.test(folder)) fail('DEPLOY_FOLDER has to be the name of one folder');

function fail(message) {
  console.error(message);
  process.exit(1);
}

const aws = (args, stdio = 'inherit') =>
  execFileSync('aws', [...args, '--profile', profile], {
    encoding: 'utf8',
    stdio: ['ignore', stdio, 'inherit'],
    env: { ...process.env, AWS_PAGER: '' },
  });

if (!existsSync(`${BUILD}/index.html`)) fail('Run npm run build first');
if (!existsSync(`${BUILD}/photos`)) {
  console.warn('The resort photos are missing, so the pages leave them out');
}

// A wrong id in the settings would clear the cache of another site
const { Aliases, Origins } = JSON.parse(
  aws(['cloudfront', 'get-distribution-config', '--id', distribution, '--output', 'json'], 'pipe'),
).DistributionConfig;
if (!Aliases.Items?.includes(domain)) fail(`That distribution does not serve ${domain}`);
if (!Origins.Items.some(({ DomainName }) => DomainName.startsWith(`${bucket}.s3.`))) {
  fail('That distribution does not use that bucket');
}

const target = `s3://${bucket}/${folder}`;
const FOREVER = 'public, max-age=31536000, immutable';
const A_DAY = 'public, max-age=86400';
const CHECK_FIRST = 'no-cache';

const upload = (from, to, cache, ...args) =>
  aws([
    's3',
    'cp',
    from,
    to,
    '--recursive',
    '--no-progress',
    '--cache-control',
    cache,
    ...args,
    ...(values.go ? [] : ['--dryrun']),
  ]);

console.log(`${values.go ? 'Deploying' : 'What would be deployed'} to ${domain}\n`);

// The pages go last, so that everything they need is there before them. A visitor with an old page
// open still needs the old files in assets, so those stay
upload(`${BUILD}/assets`, `${target}/assets`, FOREVER);
upload(
  BUILD,
  target,
  A_DAY,
  ...['assets/*', '*.html', 'service-worker.js', '*.DS_Store'].flatMap((f) => ['--exclude', f]),
);
upload(
  BUILD,
  target,
  CHECK_FIRST,
  ...['--exclude', '*', '--include', '*.html'],
  ...['--content-type', 'text/html; charset=utf-8'],
);
upload(BUILD, target, CHECK_FIRST, '--exclude', '*', '--include', 'service-worker.js');

// Everything is there by now, so with --delete this only removes pages that no longer exist. Before
// a deploy it also lists every upload again, which is left out here
const cleanUp = aws(
  [
    ...['s3', 'sync', BUILD, target, '--delete', '--size-only', '--exclude', 'assets/*'],
    ...['--exclude', '*.DS_Store', '--no-progress'],
    ...(values.go ? [] : ['--dryrun']),
  ],
  'pipe',
);
console.log(
  cleanUp
    .split('\n')
    .filter((line) => line.includes('delete:'))
    .join('\n') || 'Nothing to remove',
);

if (values.go) {
  aws(
    [
      ...['cloudfront', 'create-invalidation', '--distribution-id', distribution],
      ...['--paths', '/*', '--output', 'json'],
    ],
    'pipe',
  );
  console.log(`\nDone. https://${domain} shows the new version in a minute or two`);
} else {
  console.log(`\nNothing has changed. To deploy, run: npm run deploy -- ${name} --go`);
}
