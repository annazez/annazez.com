import { AxeBuilder } from '@axe-core/playwright';
import { type Page } from '@playwright/test';

import {
  content,
  expect,
  lineOf,
  LINES,
  LOCALES,
  on,
  openMap,
  pick,
  SAMPLE,
  stop,
  STOPS,
  test,
  texts,
} from './support.ts';

/** WCAG 2.2, levels A and AA, with the rules of the older versions. */
const RULES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/** The problems that axe finds on the page, one line for each element. */
async function problems(page: Page, least = 10): Promise<string[]> {
  const { violations, passes } = await new AxeBuilder({ page }).withTags(RULES).analyze();
  // A scan that checks nothing finds nothing: the page must pass a good number of rules.
  expect(passes.length).toBeGreaterThan(least);
  return violations.flatMap(({ id, help, nodes }) =>
    nodes.map(({ target, failureSummary }) => `${id} (${help}) at ${target.join(' ')}: ${failureSummary ?? ''}`),
  );
}

for (const locale of LOCALES) {
  test.describe(`accessibility (${locale})`, () => {
    for (const scheme of ['light', 'dark'] as const) {
      test(`the page has no WCAG 2.2 AA problem on ${scheme} paper`, async ({ page }) => {
        await openMap(page, { locale, scheme });
        expect(await problems(page)).toEqual([]);
      });

      test(`the page with open stops and one line has no WCAG 2.2 AA problem on ${scheme} paper`, async ({ page }) => {
        await openMap(page, { locale, scheme });
        // One line, with its skills, and its first stops open: a stop on two lines is one of them.
        const line = lineOf(SAMPLE.shared);
        await pick(page, line).check();
        for (const { id } of new Set([SAMPLE.shared, ...on(line).slice(0, 3), ...on(line).slice(-1)])) {
          await stop(page, id).locator('summary').click();
        }
        expect(await problems(page)).toEqual([]);
      });
    }

    test('the page for a missing address has no WCAG 2.2 AA problem', async ({ page }) => {
      await page.goto(locale === 'en' ? '/404.html' : '/cs/404.html');
      await expect(page.locator('h1')).toBeVisible();
      // The page has one heading, one sentence and one link: few rules have something to check.
      expect(await problems(page, 5)).toEqual([]);
    });
  });
}

test.describe('names and sizes of the controls', () => {
  test('each line is a checkbox with the name of the line, in one group', async ({ page }) => {
    await openMap(page);
    const group = page.getByRole('group', { name: texts().map.pick });
    for (const { name } of content().lines) {
      const line = group.getByRole('checkbox', { name, exact: true });
      await expect(line).toBeVisible();
      // A checkbox tells a screen reader its state: selected or not.
      await expect(line).not.toBeChecked();
    }
    await expect(group.getByRole('checkbox')).toHaveCount(LINES.length);
  });

  test('each control is 24 pixels wide and high at least, and a line or a stop is easy to hit with a finger', async ({
    page,
  }) => {
    await openMap(page);
    const sizes = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('a, summary, .line__label')].map((element) => {
        const { width, height } = element.getBoundingClientRect();
        return { name: element.className || element.tagName, width, height };
      }),
    );
    expect(sizes.length).toBeGreaterThan(STOPS + LINES.length);
    for (const { name, width, height } of sizes) {
      expect(Math.min(width, height), name).toBeGreaterThanOrEqual(24);
      if (/line__label|stop__summary/.test(name)) expect(height, name).toBeGreaterThanOrEqual(44);
    }
  });

  test('the drawing of the lines is hidden from a screen reader, and the words say the same', async ({ page }) => {
    await openMap(page);
    await expect(page.locator('.rail:not([aria-hidden="true"])')).toHaveCount(0);
    for (const line of LINES) {
      const count = await page.locator(`.stop:has(.stop__lines [data-line="${line}"])`).count();
      const marks = await page.locator(`.stop .rail__mark.lane--${LINES.indexOf(line) + 1}`).count();
      expect(marks, line).toBe(count);
    }
  });

  test('the page has one main part, one heading of the first level and a language', async ({ page }) => {
    await openMap(page);
    await expect(page.getByRole('main')).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 2, name: texts().map.title })).toHaveCount(1);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });
});
