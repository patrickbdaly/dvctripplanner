// Reads Disney's points chart PDFs into data/points. docs/points-charts.md explains how to use it
import { existsSync, globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { format, resolveConfig } from 'prettier';
import type { PointsChart } from '../app/lib/charts.ts';
import {
  ChartError,
  comparePoints,
  findProblems,
  readChart,
  type ChartLayout,
} from './read-chart.ts';

const HOSTS = ['disney.com', 'disney.go.com', 'disneyvacationclub.com'];
const root = new URL('../', import.meta.url);
const pathOf = ({ resort, year }: { resort: string; year: number }) =>
  new URL(`data/points/${year}/${resort}.json`, root);
const readJson = <T>(path: URL): T => JSON.parse(readFileSync(path, 'utf8')) as T;
const layouts = readJson<ChartLayout[]>(new URL('scripts/chart-layouts.json', root));

async function download(source: string): Promise<PointsChart[]> {
  const { protocol, hostname } = new URL(source);
  if (protocol !== 'https:' || !HOSTS.some((h) => hostname === h || hostname.endsWith(`.${h}`))) {
    throw new ChartError('Only https links to Disney are read');
  }
  const response = await fetch(source, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new ChartError(`Disney answered ${response.status}`);
  const data = new Uint8Array(await response.arrayBuffer());
  const pdf = await getDocument({ data, verbosity: 0 }).promise;
  if (pdf.numPages !== 1) throw new ChartError(`Expected 1 page, found ${pdf.numPages}`);
  const { items } = await (await pdf.getPage(1)).getTextContent();
  const text = items.flatMap((item) =>
    'str' in item
      ? [{ text: item.str, x: item.transform[4], y: item.transform[5], width: item.width }]
      : [],
  );
  const charts = readChart(text, layouts).map(({ resort, year, periods }) => ({
    resort,
    year,
    source,
    periods,
  }));
  const problems = charts.flatMap(findProblems);
  if (problems.length) throw new ChartError(problems.join('\n  '));
  return charts;
}

/** One line for each date range and each view, which keeps the files short and the diffs clear */
async function save(path: URL, chart: PointsChart) {
  const text = JSON.stringify(chart, null, 2).replace(
    /\{\s+("(?:start|sunThu)"[^{}]*?)\s+\}/g,
    (_, fields: string) => `{ ${fields.replace(/\s*\n\s*/g, ' ')} }`,
  );
  const options = await resolveConfig(fileURLToPath(path));
  mkdirSync(new URL('.', path), { recursive: true });
  writeFileSync(path, await format(text, { ...options, parser: 'json' }));
}

async function add(sources: string[]) {
  for (const source of sources) {
    let charts: PointsChart[];
    try {
      charts = await download(source);
    } catch (error) {
      if (!(error instanceof ChartError)) throw error;
      console.error(`\nNothing was saved from ${source}\n  ${error.message}`);
      process.exitCode = 1;
      continue;
    }
    for (const chart of charts) {
      const path = pathOf(chart);
      const lastYear = pathOf({ ...chart, year: chart.year - 1 });
      const compareTo = [path, lastYear].find((p) => existsSync(p));
      console.log(`\n### ${chart.resort} ${chart.year}\n\n${source}\n`);
      if (compareTo) {
        const before = readJson<PointsChart>(compareTo);
        const changes = comparePoints(before, chart);
        const against = compareTo === path ? 'the chart we had' : before.year;
        console.log(`Nightly points changed from ${against}: ${changes.length || 'none'}`);
        changes.forEach((change) => console.log(`- ${change}`));
      } else console.log('There is no earlier chart to compare with');
      await save(path, chart);
    }
  }
}

/** Reads every PDF again, to find charts that Disney corrected after we read them */
async function check() {
  const saved = globSync('data/points/*/*.json', { cwd: root }).map((path) =>
    readJson<PointsChart>(new URL(path, root)),
  );
  const sources = [...new Set(saved.flatMap(({ source }) => source ?? []))];
  const results = await Promise.all(
    sources.map(async (source) => {
      const ours = saved.filter((chart) => chart.source === source);
      const names = ours.map(({ resort, year }) => `${resort} ${year}`).join(', ');
      try {
        const same = (await download(source)).every((chart) =>
          ours.some((our) => JSON.stringify(our) === JSON.stringify(chart)),
        );
        return same ? undefined : `${names} changed: ${source}`;
      } catch (error) {
        return `${names} could not be read: ${source}\n  ${(error as Error).message}`;
      }
    }),
  );
  const problems = results.filter((result) => result !== undefined);
  problems.forEach((problem) => console.log(problem));
  console.log(`${sources.length - problems.length} of ${sources.length} PDFs match our data`);
  if (problems.length) process.exitCode = 1;
}

const [command, ...sources] = process.argv.slice(2);
if (command === 'add' && sources.length) await add(sources);
else if (command === 'check' && !sources.length) await check();
else {
  console.log('Use "npm run charts -- add <link to a PDF> ..." or "npm run charts -- check"');
  process.exitCode = 1;
}
