import { readdirSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test as base, type Page } from '@playwright/test';
import cookies from '../fixtures/previous-site-cookies.json' with { type: 'json' };

// The day the tests think it is, so that they keep passing as time goes on
const NOW = new Date('2027-01-10T12:00:00-05:00');

// Firefox logs an error for a photo or font that was still loading when the test left the page
const LEFT_THE_PAGE =
  /ServiceWorker intercepted the request|download failed.*status=2152398850|Image corrupt or truncated/;

const test = base.extend<{ problems: string[] }>({
  // Every test also fails on an error in the console or a request to another site
  problems: [
    async ({ page, browserName }, use) => {
      const problems: string[] = [];
      page.on('pageerror', (error) => problems.push(error.message));
      page.on('console', (message) => {
        if (message.type() !== 'error') return;
        if (browserName === 'firefox' && LEFT_THE_PAGE.test(message.text())) return;
        problems.push(message.text());
      });
      page.on('request', (request) => {
        if (new URL(request.url()).hostname !== 'localhost') problems.push(request.url());
      });
      await page.clock.setFixedTime(NOW);
      await use(problems);
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});

async function chooseDates(page: Page) {
  await page.getByRole('button', { name: 'January 31, 2027', exact: true }).click();
  await page.getByRole('button', { name: 'Next month' }).click();
  await page.getByRole('button', { name: 'February 2, 2027', exact: true }).click();
}

const addStudio = (page: Page) =>
  page
    .getByRole('button', { name: /^Add Saratoga Springs (Standard|Resort) Studio, 26 points$/ })
    .click();

const usePreviousCookies = (page: Page, url: string | undefined) =>
  page.context().addCookies(
    cookies.map((cookie) => {
      const [name = '', value = ''] = cookie.split(/=(.*)/s);
      return { name, value, url };
    }),
  );

test('choose dates, add a trip and keep it after a reload', async ({ page }) => {
  await page.goto('/');
  await chooseDates(page);
  await expect(page.getByText('for a total of 2 nights (2 Sun-Thu and 0 Fri-Sat)')).toBeVisible();
  await addStudio(page);

  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('It consists of 1 trip, for a total of 26 points');
  await dialog.getByRole('button', { name: 'Add another trip' }).click();
  await expect(dialog).toBeHidden();

  await page.goto('/itinerary');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Trip #1 - January 31, 2027' })).toBeVisible();
  await expect(page.getByText('21 days!')).toBeVisible();
  await expect(page.getByText('BOOK NOW!')).toHaveCount(2);

  page.once('dialog', (confirmation) => confirmation.accept());
  await page.getByRole('button', { name: 'Remove' }).click();
  await expect(page.getByText('It consists of 0 trips')).toBeVisible();
});

test('save, rename, compare, edit and delete plans', async ({ page }) => {
  page.on('dialog', (confirmation) => confirmation.accept());
  await page.goto('/');
  await chooseDates(page);
  await addStudio(page);
  await page.getByRole('button', { name: 'Save your plan' }).click();
  await page.getByRole('button', { name: 'Yes' }).click();

  await expect(page).toHaveURL('/itinerary/compare');
  await expect(page.getByRole('row', { name: 'Total Points Used 26' })).toBeVisible();
  await page.getByRole('button', { name: 'Rename Plan 1' }).click();
  await page.getByRole('textbox', { name: 'Plan name' }).fill('Winter');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('columnheader', { name: 'Winter' })).toBeVisible();

  await page.getByRole('button', { name: 'Edit Winter' }).click();
  await expect(page).toHaveURL('/');
  await page.goto('/itinerary');
  await expect(page.getByText('It consists of 1 trip')).toBeVisible();

  await page.getByRole('button', { name: 'Save your plan' }).click();
  await page.getByRole('button', { name: 'No', exact: true }).click();
  await page.getByRole('button', { name: 'Delete Plan 1' }).click();
  await expect(page.getByText('You have no saved plans.')).toBeVisible();
});

test("trips and plans from the previous site's cookies are there", async ({ page, baseURL }) => {
  await usePreviousCookies(page, baseURL);
  await page.goto('/itinerary');
  await expect(page.getByText('It consists of 2 trips, for a total of 206 points')).toBeVisible();
  await page.goto('/itinerary/compare');
  await expect(page.getByRole('columnheader', { name: 'Mom & Dad; 50% "off" é' })).toBeVisible();

  await page.goto('/');
  await expect(page.getByText('for a total of 7 nights')).toBeVisible();
  await expect(page.getByRole('row', { name: /Aulani Ocean/ })).toHaveCount(0);
  await page.getByRole('button', { name: /Show All Resorts/ }).click();
  await expect(page.getByRole('row', { name: /Aulani Ocean/ })).toHaveCount(1);
});

test('sort and filter the points table', async ({ page }) => {
  await page.goto('/');
  await chooseDates(page);
  await page.getByRole('button', { name: 'Studio', exact: true }).click();
  const studios = await page
    .getByRole('button', { name: / Studio, \d+ points$/ })
    .evaluateAll((buttons) => buttons.map((button) => Number(button.textContent)));
  expect(studios.length).toBeGreaterThan(20);
  expect(studios).toEqual([...studios].sort((a, b) => a - b));

  await page.getByRole('button', { name: 'Orlando Resorts Only' }).click();
  await expect(page.getByRole('row', { name: /Aulani/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Show All Rooms' }).click();
  await expect(
    page.getByRole('button', { name: '3-Bedroom Treehouse', exact: true }),
  ).toBeVisible();
});

test('the print pages leave out buttons and menus', async ({ page, baseURL }) => {
  await usePreviousCookies(page, baseURL);
  await page.goto('/itinerary/print');
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByText('It consists of 2 trips')).toBeVisible();
  await expect(page.getByRole('button')).toHaveCount(0);
  await expect(page.getByRole('banner')).toBeHidden();
});

test('a resort page shows both years', async ({ page }) => {
  await page.goto('/resort/disneys-vero-beach-resort');
  await expect(page.getByRole('table')).toContainText('2027 vacation points per night');
  await page.getByRole('button', { name: '2028', exact: true }).click();
  await expect(page.getByRole('table')).toContainText('2028 vacation points per night');
});

test('a resort page opens on the current year', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2028-03-01T12:00:00-05:00'));
  await page.goto('/resort/disneys-riviera-resort');
  await expect(page.getByRole('table')).toContainText('2028 vacation points per night');
});

test('there are no accessibility problems that a tool can find', async ({ page }) => {
  const check = async (where: string) => {
    const { violations } = await new AxeBuilder({ page }).analyze();
    const found = violations.flatMap(({ id, nodes }) => nodes.map(({ html }) => `${id}: ${html}`));
    expect(found, where).toEqual([]);
  };
  await page.goto('/');
  await chooseDates(page);
  await check('points table');
  await addStudio(page);
  await expect(page.getByRole('dialog')).toBeVisible();
  await check('trip added');
  await page.goto('/itinerary');
  await check('itinerary');
  await page.getByRole('button', { name: 'Save your plan' }).click();
  await page.getByRole('button', { name: 'No', exact: true }).click();
  await expect(page).toHaveURL('/itinerary/compare');
  await check('compare');
  for (const path of ['/dvc-point-charts', '/community', '/resort/disneys-riviera-resort']) {
    await page.goto(path);
    await check(path);
  }
});

test('the guided tour starts and cleans up after itself', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Show me how' }).click();
  await expect(page.getByText('Start by choosing the start and end dates')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByText('You selected a trip')).toHaveCount(0);
});

test('every page works on its own and fits the screen', async ({ page }) => {
  const resorts = readdirSync('build/client/resort').map((slug) => `/resort/${slug}`);
  for (const path of ['/', '/itinerary', '/dvc-point-charts', '/community', ...resorts]) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    // The menu marks the page that is open
    expect(
      await page
        .locator('header a[aria-current="page"]')
        .evaluateAll((links) => links.every((a) => a.getAttribute('href') === location.pathname)),
    ).toBe(true);
    await expect(page.locator('header a[aria-current="page"]')).not.toHaveCount(0);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, `${path} is wider than the screen`).toBeLessThanOrEqual(0);
  }
});

test('a shared link has a preview', async ({ page, request }) => {
  await page.goto('/resort/disneys-riviera-resort');
  const tag = (name: string) => page.locator(`meta[property="og:${name}"]`).getAttribute('content');
  expect(await tag('title')).toBe('DVC Trip Planner :: Riviera');
  expect(await tag('url')).toBe('https://dvctripplanner.com/resort/disneys-riviera-resort');
  const image = await request.get(new URL((await tag('image')) ?? '').pathname);
  expect(image.headers()['content-type']).toBe('image/png');
});

test('the two misspelled addresses still lead to the right page', async ({ page }) => {
  await page.goto('/resort/disneys-polynesian-villas-and-bunglaows');
  await expect(page).toHaveURL('/resort/disneys-polynesian-villas-and-bungalows');
  await page.goto('/resort/the-villas-at-disneys-grand-floridian-report-and-spa');
  await expect(page).toHaveURL('/resort/the-villas-at-disneys-grand-floridian-resort-and-spa');
});

test('the licenses of the packages and the font come with the site', async ({ page, request }) => {
  await page.goto('/community');
  const href = await page.getByRole('link', { name: 'their licenses' }).getAttribute('href');
  const licenses = await (await request.get(href!)).text();
  expect(licenses).toContain('react-dom');
  expect(licenses).toContain('SIL OPEN FONT LICENSE');
});

test('an unknown address shows the not found page', async ({ page, problems }) => {
  const response = await page.goto('/resort/nowhere');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Page Not Found' })).toBeVisible();
  // Some browsers log the 404 itself
  expect(problems.splice(0).filter((problem) => !problem.includes('404'))).toEqual([]);
});

test('everything works offline after one visit', async ({ page, context, problems }) => {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect
    .poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null))
    .toBe(true);

  await context.setOffline(true);
  await page.goto('/?utm_source=pwa');
  await chooseDates(page);
  await addStudio(page);
  await page.goto('/itinerary');
  await expect(page.getByText('It consists of 1 trip')).toBeVisible();
  await page.goto('/resort/aulani-disney-vacation-club-villas-ko-olina-hawaii');
  await expect(page.getByRole('table')).toContainText('2027 vacation points per night');
  // Icons and photos are not kept for offline use
  problems.splice(0);
});
