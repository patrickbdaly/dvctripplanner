import { addDays, addMonths, startOfMonth, today } from './dates';
import type { Saved } from './saved';
import { showMonth, updateSaved } from './store';

/** The guided tour. It shows sample dates if none are chosen, and removes them at the end */
export async function startTour(dates: Saved['dates']): Promise<void> {
  // Loaded only when someone asks for the tour
  const [{ driver }] = await Promise.all([
    import('driver.js'),
    import('driver.js/dist/driver.css'),
  ]);

  const usesSample = !dates.checkIn || !dates.checkOut;
  if (usesSample) {
    const checkIn = addMonths(startOfMonth(today()), 11);
    updateSaved(() => ({ dates: { checkIn, checkOut: addDays(checkIn, 7) } }));
    showMonth(checkIn);
  }

  const row = '#points-table tbody tr:nth-child(4)';
  const steps = [
    ['#calendar', 'Start by choosing the start and end dates of your trip'],
    [
      row,
      'The trip points table shows how many points are required at each resort, view and room type for your dates',
    ],
    [
      `${row} button.points`,
      'Selecting the point value for your choice adds the resort to your itinerary',
    ],
    ['#orlando-only', 'Too many choices? Filter the table to only show DVC resorts in Orlando'],
    [
      `${row} button.close`,
      "Or hide resorts you don't plan on staying at. You can always get them back with 'Show All Resorts'",
    ],
    ['#all-rooms', "View room types that aren't common to all resorts"],
    ['#occupancy', 'Compare how many people each room sleeps'],
    [
      '#month-strip',
      'See your upcoming trips. Each marker shows the points for the trips that start that month. Select a month to move the calendar to it',
    ],
    ['#full-itinerary', 'View and print your itinerary summary'],
    ['#compare-plans', 'Build multiple plans and compare different ways to use your points'],
  ] as const;

  // Let the table fill in before looking for the steps
  await new Promise(requestAnimationFrame);
  driver({
    showProgress: true,
    steps: steps
      // Some of these are hidden on small screens
      .filter(([element]) => document.querySelector(element)?.getClientRects().length)
      .map(([element, description]) => ({ element, popover: { description } })),
    onDestroyed: () => {
      if (usesSample) updateSaved(() => ({ dates }));
    },
  }).drive();
}
