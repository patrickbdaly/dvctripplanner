# Hosting

The site is a folder of files. `npm run build` writes it to `build/client`, and `npm run preview`
serves it with the same rules as below.

## The rules

- `/itinerary` serves `itinerary/index.html`, without a redirect. `hosting/viewer-request.js` does
  this on CloudFront.
- A missing page serves `__spa-fallback.html` with status 404.
- The HTML files and `service-worker.js` are checked for a new version on every visit. Files in
  `assets` can be cached forever, because their names change with their content.
- `service-worker.js` stays at that address. Visitors of the previous site have one there, and the
  new one has to replace it.

## CloudFront

The files are in one folder of a private bucket, such as `site`. The distribution needs:

- An S3 origin with that folder as its origin path, and access to the bucket
- That origin in the default behavior, for `GET`, `HEAD` and `OPTIONS`
- `hosting/viewer-request.js` as a CloudFront function on viewer requests of the default behavior
- A custom error response that turns 403 into `/__spa-fallback.html` with status 404. S3 answers 403
  for a missing file, because CloudFront may not list the bucket

## Deploying

This needs the AWS command line tool and a file `.env.deploy.<name>` for each place to deploy to.
Git ignores these files. Never commit one.

```bash
DEPLOY_PROFILE=       # The AWS profile to use
DEPLOY_BUCKET=        # The bucket
DEPLOY_FOLDER=site    # The folder in the bucket. Everything else in the bucket is left alone
DEPLOY_DISTRIBUTION=  # The id of the CloudFront distribution
DEPLOY_DOMAIN=        # An address of that distribution, to be sure it is the right one
```

Build the site, look at what would change, and then deploy it:

```bash
npm run build
npm run deploy -- dev
npm run deploy -- dev --go
```

To go back to an earlier version, check out its commit and do the same.
