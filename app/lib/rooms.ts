import { resorts, type Resort } from './charts';

/** The room columns of the points table. The names are saved with each trip */
export const roomColumns: { id: string; name: string; common?: true }[] = [
  { id: 'tower', name: 'Tower Studio' },
  { id: 'duo', name: 'Duo Studio' },
  { id: 'hotel', name: 'Hotel Room' },
  { id: 'deluxeinn', name: 'Deluxe Inn' },
  { id: 'resort', name: 'Resort Studio' },
  { id: 'studio', name: 'Studio', common: true },
  { id: '1br', name: '1-Bedroom', common: true },
  { id: '2br', name: '2-Bedroom', common: true },
  { id: '2brv', name: '2-Bedroom Villa' },
  { id: '2brcab', name: '2-Bedroom Cabin' },
  { id: '3br', name: '3-Bedroom', common: true },
  { id: '3brtree', name: '3-Bedroom Treehouse' },
  { id: 'cabin', name: 'Cabin' },
];

export const resortsById = new Map(resorts.map((resort) => [resort.id, resort]));
const byName = (a: Resort, b: Resort) => a.name.localeCompare(b.name);
export const orlandoResorts = resorts.filter((r) => r.location === 'Orlando').sort(byName);
export const otherResorts = resorts.filter((r) => r.location !== 'Orlando').sort(byName);

export const resortPath = (resort: Resort) => `/resort/${resort.slug}`;

/** The resort with its view, such as "Saratoga Springs Standard" */
export const tripResortName = ({ resortId, roomView }: { resortId: string; roomView: string }) =>
  [resortsById.get(resortId)?.name ?? resortId, roomView].filter(Boolean).join(' ');
