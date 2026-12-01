import type { Page } from '@playwright/test';

import {
  ACTIVE,
  activeAt,
  ALL,
  dayAfter,
  dayBefore,
  expect,
  home,
  LINES,
  LOCALES,
  map,
  on,
  onAny,
  openMap,
  partOf,
  pick,
  SAMPLE,
  stateOf,
  stop,
  stops,
  STOPS,
  tally,
  test,
  texts,
  TODAY_TEXT,
  watchPage,
} from './support.ts';

/** How much of the mark of a stop is dark: the share of its time that has passed. */
const shareOf = (row: ReturnType<typeof stop>): Promise<string> =>
  row.evaluate((element) => (element as HTMLElement).style.getPropertyValue('--share'));

/** The name and the state of each stop of the page, in the order of the page. */
const states = (page: Page): Promise<(string | undefined)[][]> =>
  stops(page).evaluateAll((rows) =>
    rows.map((row) => [(row as HTMLElement).dataset.stop, (row as HTMLElement).dataset.state]),
  );
/** The same list from the dates of the data, at a moment. */
const expected = (at?: string): string[][] => ALL.map((item) => [item.id, stateOf(item, at)]);

/** The fill of the mark of a stop, with the ink and the paper of the page. */
const fill = (page: Page, name: string): Promise<{ mark: string; ink: string; paper: string; edge: string }> =>
  stop(page, name)
    .locator('.rail__mark')
    .first()
    .evaluate((element) => {
      const probe = document.createElement('i');
      document.body.append(probe);
      const colour = (role: string): string => {
        probe.style.color = `var(${role})`;
        return getComputedStyle(probe).color;
      };
      const style = getComputedStyle(element);
      const result = {
        mark: style.backgroundColor,
        ink: colour('--ink'),
        paper: colour('--paper'),
        edge: style.borderTopStyle,
      };
      probe.remove();
      return result;
    });

test.describe('the state of the map today', () => {
  test('each stop has its state on the day of the reader', async ({ page }) => {
    const { problems } = watchPage(page);
    await openMap(page);

    expect(await states(page)).toEqual(expected());
    await expect(stops(page).and(page.locator('[data-state="running"]'))).toHaveCount(ACTIVE);
    // The map of the tests has a stop of each kind: one that goes on, and one that is finished.
    await expect(stop(page, SAMPLE.open.id)).toHaveAttribute('data-state', 'running');
    await expect(stop(page, SAMPLE.done.id)).toHaveAttribute('data-state', 'done');
    expect(problems).toEqual([]);
  });

  test('an active stop with an end shows the share of its time that has passed', async ({ page }) => {
    const row = stop(page, SAMPLE.fixed.id);

    await openMap(page, { now: partOf(SAMPLE.fixed, 0.25) });
    await expect(row).toHaveAttribute('data-state', 'running');
    await expect(row).toHaveAttribute('data-share', '0.25');
    expect(Number(await shareOf(row))).toBeCloseTo(0.25, 3);

    await openMap(page, { now: partOf(SAMPLE.fixed, 0.5) });
    await expect(row).toHaveAttribute('data-share', '0.50');
    expect(Number(await shareOf(row))).toBeCloseTo(0.5, 3);
    const mark = row.locator('.rail__mark').first();
    expect(await mark.evaluate((element) => getComputedStyle(element).backgroundImage)).toContain('conic-gradient');
  });

  test('a stop without an end, and a stop that is finished, have no share', async ({ page }) => {
    await openMap(page, { now: dayAfter(SAMPLE.fixed) });
    for (const { id } of [SAMPLE.open, SAMPLE.fixed]) {
      await expect(stop(page, id)).not.toHaveAttribute('data-share');
      expect(await shareOf(stop(page, id)), id).toBe('');
    }
    await expect(stop(page, SAMPLE.fixed.id)).toHaveAttribute('data-state', 'done');
  });

  test('the mark of an active stop is a ring, and the mark of a finished stop is full', async ({ page }) => {
    await openMap(page);
    const running = await fill(page, SAMPLE.open.id);
    expect(running.mark).toBe(running.paper);
    expect(running.edge).toBe('solid');
    const done = await fill(page, SAMPLE.done.id);
    expect(done.mark).toBe(done.ink);
  });

  test('a screen reader hears the state of each stop in words', async ({ page }) => {
    await openMap(page);
    const { state, lines } = texts('en').map;
    await expect(stop(page, SAMPLE.open.id).locator('[data-state-text]')).toHaveText(`, ${state.running}`);
    await expect(stop(page, SAMPLE.done.id).locator('[data-state-text]')).toHaveText(`, ${state.done}`);
    await expect(stop(page, SAMPLE.shared.id).locator('summary')).toContainText(
      `${lines}: ${SAMPLE.shared.lineNames.join(', ')}.`,
    );
  });

  for (const locale of LOCALES) {
    test(`the key of the marks gives the day and the number of the active stops (${locale})`, async ({ page }) => {
      await openMap(page, { locale });
      const today = page.locator('[data-today]');
      await expect(today).toContainText(TODAY_TEXT[locale]);
      await expect(today).toContainText(tally(locale, ACTIVE));
      expect(tally(locale, ACTIVE)).toContain(String(STOPS));
      // The day stands under the key: the marks show the state on that day.
      await expect(page.locator('.key + [data-today]')).toBeVisible();
      await expect(page.locator('.key__item')).toHaveText([
        texts(locale).map.key.running,
        texts(locale).map.key.share,
        texts(locale).map.key.done,
        texts(locale).map.key.shared,
      ]);
    });
  }

  test('the state follows the clock: a later day finishes the stops that have an end', async ({ page }) => {
    const ends = ALL.filter(({ end }) => end !== undefined).map((item) => dayAfter(item));
    const later = ends.toSorted().at(-1) ?? dayAfter(SAMPLE.fixed);
    await openMap(page, { now: later });

    expect(await states(page)).toEqual(expected(later));
    await expect(stop(page, SAMPLE.fixed.id)).toHaveAttribute('data-state', 'done');
    await expect(page.locator('[data-share]')).toHaveCount(0);
    // Only the stops without an end stay active.
    const open = ALL.filter(({ end }) => end === undefined).length;
    expect(activeAt(later)).toHaveLength(open);
    await expect(page.locator('[data-today]')).toContainText(tally('en', open));
  });

  test('the state follows the clock: an earlier day shows the later stops as planned', async ({ page }) => {
    const newest = ALL[0] ?? SAMPLE.open;
    const earlier = dayBefore(newest);
    await openMap(page, { now: earlier });

    expect(await states(page)).toEqual(expected(earlier));
    await expect(stop(page, newest.id)).toHaveAttribute('data-state', 'planned');
    await expect(stop(page, newest.id).locator('[data-state-text]')).toHaveText(`, ${texts('en').map.state.planned}`);
    // A planned stop has a ring with a dotted edge.
    const planned = await fill(page, newest.id);
    expect(planned.mark).toBe(planned.paper);
    expect(planned.edge).toBe('dotted');
    await expect(page.locator('[data-today]')).toContainText(tally('en', activeAt(earlier).length));
  });
});

test.describe('the page without its script', () => {
  test.use({ javaScriptEnabled: false });

  test('the map has each line and each stop, and a stop opens', async ({ page }) => {
    await page.goto(home('en'));
    await expect(page.locator('h1')).toHaveText('Anna Zezulka');
    await expect(stops(page)).toHaveCount(STOPS);
    await expect(map(page)).not.toHaveClass(/is-live/);
    await stop(page, SAMPLE.open.id).locator('summary').click();
    await expect(stop(page, SAMPLE.open.id).locator('.stop__text')).toBeVisible();
  });

  test('the key has no day and no mark that needs the script', async ({ page }) => {
    await page.goto(home('en'));
    await expect(page.locator('[data-today]')).toBeHidden();
    await expect(page.locator('.key__item')).toHaveCount(4);
    await expect(page.locator('.key__item').filter({ visible: true })).toHaveCount(3);
    await expect(page.locator('.key__item--share')).toBeHidden();
  });

  test('a line is still a switch: the styles show only its stops, and a second click clears it', async ({ page }) => {
    await page.goto(home('en'));
    for (const line of LINES) {
      const name = page.locator(`.line[data-line="${line}"] .line__name`);
      await name.click();
      await expect(pick(page, line)).toBeChecked();
      await expect(stops(page).filter({ visible: true })).toHaveCount(on(line).length);
      await expect(page.locator(`.line[data-line="${line}"] .line__skills`)).toBeVisible();

      await name.click();
      await expect(pick(page, line)).not.toBeChecked();
      await expect(stops(page).filter({ visible: true })).toHaveCount(STOPS);
    }
    // Without the script, the address of the page stays as it is.
    expect(new URL(page.url()).search).toBe('');
  });

  test('two selected lines show the stops of the two lines', async ({ page }) => {
    await page.goto(home('en'));
    const lines = SAMPLE.shared.lines.slice(0, 2);
    for (const line of lines) await pick(page, line).check();
    await expect(stops(page).filter({ visible: true })).toHaveCount(onAny(lines).length);
  });

  test('a stop without an end is a ring, and no stop has a state', async ({ page }) => {
    await page.goto(home('en'));
    await expect(page.locator('.stop--open')).toHaveCount(ALL.filter(({ end }) => end === undefined).length);
    await expect(page.locator('[data-state]')).toHaveCount(0);
  });
});
