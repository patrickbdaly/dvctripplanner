import type { Resort } from './charts';

// Set by vite.config.ts. The photos are not in the repository, so a copy of the site can lack them
declare const __PHOTOS__: string[];

export const photoOf = (resort: Resort | undefined) =>
  resort?.photo && __PHOTOS__.includes(resort.photo.file)
    ? { ...resort.photo, src: `/photos/${resort.photo.file}` }
    : undefined;
