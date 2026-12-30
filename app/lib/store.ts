import { useSyncExternalStore } from 'react';
import { startOfMonth, today, type IsoDate } from './dates';
import { emptySaved, readPreviousSite, toSaved, type Saved } from './saved';

const KEY = 'dvct';

let saved: Saved | undefined;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

function load(): Saved {
  try {
    const stored = localStorage.getItem(KEY);
    // The cookies are left alone, so the previous site still works if it has to come back
    const found = stored ? toSaved(JSON.parse(stored)) : readPreviousSite(document.cookie);
    // Trips that are over leave the itinerary. Saved plans keep theirs
    const now = today();
    return { ...found, trips: found.trips.filter(({ checkOut }) => checkOut > now) };
  } catch {
    return emptySaved;
  }
}

function getSaved(): Saved {
  saved ??= load();
  return saved;
}

export function updateSaved(change: (current: Saved) => Partial<Saved>): void {
  const current = getSaved();
  saved = { ...current, ...change(current) };
  try {
    localStorage.setItem(KEY, JSON.stringify(saved));
  } catch {
    // Storage is blocked or full. The trips still work until the page is closed
  }
  notify();
}

function subscribe(listener: () => void): () => void {
  // Another tab changed something
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    saved = undefined;
    notify();
  };
  listeners.add(listener);
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

/** What the visitor saved. Empty in the pre-rendered HTML, and filled in once the page loads */
export const useSaved = () => useSyncExternalStore(subscribe, getSaved, () => emptySaved);

/** Undefined in the pre-rendered HTML, which can be months old when it is served */
export const useToday = (): IsoDate | undefined =>
  useSyncExternalStore<IsoDate | undefined>(subscribe, today, () => undefined);

// The month the calendar shows. The month strip beside the page can change it

let month: IsoDate | undefined;

export function showMonth(date: IsoDate): void {
  month = startOfMonth(date);
  notify();
}

export const useShownMonth = () =>
  useSyncExternalStore<IsoDate | undefined>(
    subscribe,
    () => month,
    () => undefined,
  );
