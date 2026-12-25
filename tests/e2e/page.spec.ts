import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { NAME } from '../../src/data/site.ts';
import { watchPage } from './support.ts';

test('the sheet has the name of the owner and nothing else', async ({ page }) => {
  const { problems } = watchPage(page);
  const answer = await page.goto('/');
  expect(answer?.status()).toBe(200);
  await expect(page).toHaveTitle(NAME);
  await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toHaveText(NAME);
  // The main part and the heading. A new thing on the sheet needs a row in docs/decisions.md first.
  await expect(page.locator('body *')).toHaveCount(2);
  expect(problems).toEqual([]);
});

test('the icon of the tab is a file of the site, so no browser asks for a file that is missing', async ({
  page,
  request,
}) => {
  await page.goto('/');
  const icon = (await page.locator('link[rel="icon"]').getAttribute('href')) ?? '';
  const answer = await request.get(icon);
  expect(answer.status()).toBe(200);
  expect(answer.headers()['content-type']).toContain('image/svg+xml');
});

test('the page has no fault against WCAG 2.2, levels A and AA, that a program can find', async ({ page }) => {
  await page.goto('/');
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes.length}`)).toEqual([]);
});

test('the page sets no cookie and stores nothing in the browser', async ({ page, context }) => {
  await page.goto('/');
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => ({ local: localStorage.length, session: sessionStorage.length }))).toEqual({
    local: 0,
    session: 0,
  });
});

test('an address without a page gets the answer 404', async ({ request }) => {
  const answer = await request.get('/no-such-page/');
  expect(answer.status()).toBe(404);
});
