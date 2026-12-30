import type { IsoDate } from './dates.ts';

export interface Resort {
  /** Also used in visitors' saved trips, so never change it */
  id: string;
  name: string;
  fullName: string;
  /** The page address: /resort/<slug> */
  slug: string;
  location: string;
  /** Resorts in one region have the same travel periods */
  region: string;
  officialUrls: string[];
  /** The photo files are not in this repository */
  photo?: { file: string; alt: string; credit: string; creditUrl: string };
  views: { id: string; name: string; shortName: string; code: string }[];
  rooms: {
    id: string;
    name: string;
    shortName: string;
    sleeps: number;
    description: string;
    views: string[];
  }[];
}

/** Points for one night, and the weekly total that Disney prints beside them */
export interface NightlyPoints {
  sunThu: number;
  friSat: number;
  weekly: number;
}

/** One resort's chart for one year, as Disney prints it */
export interface PointsChart {
  resort: string;
  year: number;
  /** Disney's PDF */
  source?: string;
  /** From the fewest points to the most, as in the PDF */
  periods: {
    /** Both ends of a range are included */
    dates: { start: IsoDate; end: IsoDate }[];
    /** Points by room, then by view */
    rooms: Record<string, Record<string, NightlyPoints>>;
  }[];
}

const load = <T>(files: Record<string, T>): T[] => Object.values(files);

export const resorts = load(
  import.meta.glob<Resort>('../../data/resorts/*.json', { eager: true, import: 'default' }),
);

export const pointsCharts = load(
  import.meta.glob<PointsChart>('../../data/points/*/*.json', { eager: true, import: 'default' }),
);

/** Every year that has at least one chart, oldest first */
export const chartYears = [...new Set(pointsCharts.map(({ year }) => year))].sort();
