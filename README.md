<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/logo-dark.svg">
  <img src="docs/images/logo-light.svg" alt="" width="96" height="96">
</picture>

# DVC Trip Planner

A points calculator and trip planner for Disney Vacation Club members. This is the React rebuild of
[dvctripplanner.com](https://dvctripplanner.com). It is a fully static site with no server.

**Status:** all pages are built. This version is not live yet.

## Run it

You need Node 24.

```bash
npm install
npm run dev
```

Then open http://localhost:5173. The resort photos are not in the repository, so the pages show none.
The rest works the same.

`npm run check` runs everything that runs on a pull request: formatting, lint, types, tests, the
build, and browser tests of the finished site. The browser tests need Google Chrome. To also run them
in Firefox and Safari's engine, run `npx playwright install webkit firefox` once and then
`npm run test:browser:all`.

`npm run build` writes the finished site to `build/client`, and `npm run preview` serves it.

## The look

The styling uses [Tailwind CSS](https://tailwindcss.com). The colours and the font are set at the
top of `app/styles.css`, each colour with a light and a dark value. To change the brand, change the
first seven colours there, the logo in `app/components/Logo.tsx`, the icons in `public` and
the pictures in `docs/images`.

## Hosting

Any static host works. [Hosting](docs/hosting.md) has the rules it has to follow, and how to deploy
to S3 and CloudFront.

To show the resort photos, put them in `public/photos` before the build. Pages leave out any photo
that is missing.

## Saved trips

Trips and plans stay in the visitor's browser, in `localStorage`. On the first visit they are copied
from the cookies of the previous site, which are left in place.

## Data

| Folder               | One file for each | Holds                                                      |
| -------------------- | ----------------- | ---------------------------------------------------------- |
| `data/resorts`       | resort            | Names, page address, rooms and views                       |
| `data/points/<year>` | resort            | Travel dates, points per night, and a link to Disney's PDF |

A script reads new charts from Disney's PDFs. [Updating the points charts](docs/points-charts.md)
explains how, for people and for AI agents. The site finds the years by itself, and shows no points
where a chart is missing.

Never change a resort, view or room `id`. Trips that visitors have saved refer to them.

## Contributing

Reports, ideas and fixes are welcome, and you do not need to know how to code to report a wrong
number. See [Contributing](CONTRIBUTING.md). Report security problems [in private](SECURITY.md).

## License

The code is available under the [MIT license](LICENSE). The license does not cover the resort
photos, which belong to their owners and are not in this repository, or the DVC Trip Planner name
and logo. The build writes the licenses of the packages and the font it uses to `licenses.txt`.

The names Disney, Disney Vacation Club and those of the resorts belong to The Walt Disney Company. They
are only used here to say which resort is meant. DVC Trip Planner is not affiliated with The Walt
Disney Company or Disney Vacation Club.
