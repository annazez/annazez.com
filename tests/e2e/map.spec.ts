import { BUSINESS } from '../../src/data/site.ts';
import { languageName } from '../../src/i18n/locales.ts';
import { businessText, hostOf } from '../../src/lib/profile.ts';
import {
  ACTIVE,
  ALL,
  content,
  expect,
  home,
  isPhone,
  laneOf,
  lineOf,
  LINES,
  LOCALES,
  map,
  off,
  on,
  onAny,
  openMap,
  pick,
  SAMPLE,
  shown,
  stop,
  stops,
  STOPS,
  test,
  texts,
  watchPage,
  withCommas,
} from './support.ts';

test.describe('the sign', () => {
  for (const locale of LOCALES) {
    test(`the page gives the name, one lead, the offer and the two ways to reach the owner (${locale})`, async ({
      page,
    }) => {
      const { problems } = watchPage(page);
      await openMap(page, { locale });

      await expect(page.locator('h1')).toHaveText('Anna Zezulka');
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('.sign__lead')).toHaveText(texts(locale).sign.lead);
      // The offer says that the owner accepts new work, and the two ways to answer it come next.
      await expect(page.locator('.sign__offer')).toHaveText(texts(locale).sign.offer);
      await expect(page.locator('.sign__offer + .contact')).toBeVisible();
      const linkedin = page.locator('.sign .contact__linkedin');
      await expect(linkedin).toHaveAttribute('href', 'https://www.linkedin.com/in/anna-zezulka/');
      await expect(page.locator('.sign .contact__email')).toHaveText('anna.zezulka@pm.me');
      await expect(page.locator('.sign .contact__email')).toHaveAttribute('href', 'mailto:anna.zezulka@pm.me');
      expect(problems).toEqual([]);
    });

    test(`the page shows the two ways to reach the owner one time, and no telephone number (${locale})`, async ({
      page,
    }) => {
      await openMap(page, { locale });
      // Content rule 10: the sign has the contact, and no other part of the page has it again.
      await expect(page.locator('.contact')).toHaveCount(1);
      await expect(page.locator('a[href*="linkedin.com"]')).toHaveCount(1);
      await expect(page.locator('a[href^="mailto:"]')).toHaveCount(1);
      await expect(page.locator('a[href^="mailto:"]')).toHaveAttribute('href', 'mailto:anna.zezulka@pm.me');
      await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
      expect(new Set((await page.locator('body').innerText()).match(/[\w.+-]+@[\w-]+\.[\w.]+/g))).toEqual(
        new Set(['anna.zezulka@pm.me']),
      );
    });
  }

  test('the offer, the LinkedIn link and the e-mail address are on the first screen', async ({ page }) => {
    await openMap(page);
    await expect(page.locator('.sign__offer')).toBeInViewport({ ratio: 1 });
    await expect(page.locator('.sign .contact__linkedin')).toBeInViewport({ ratio: 1 });
    await expect(page.locator('.sign .contact__email')).toBeInViewport({ ratio: 1 });
  });

  test('the first line of the map is on the first screen', async ({ page }) => {
    await openMap(page);
    await expect(pick(page, LINES[0])).toBeInViewport({ ratio: 1 });
  });
});

test.describe('the foot', () => {
  for (const locale of LOCALES) {
    test(`it gives the business data that Czech law demands (${locale})`, async ({ page }) => {
      await openMap(page, { locale });
      const business = page.locator('.foot__business');
      await expect(business).toHaveText(businessText(locale));
      // The name, the identification number, the registered office and the entry in the trade register.
      await expect(business).toContainText('Anna Zezulka');
      await expect(business).toContainText(BUSINESS.id);
      await expect(business).toContainText('Sokolská třída 1263/24');
      await expect(business).toContainText(BUSINESS.register);
      await expect(business).toContainText(locale === 'cs' ? 'živnostenském rejstříku' : 'Trade Licensing Register');
    });
  }

  test('it has two notes about the site, and the link to the source code', async ({ page }) => {
    await openMap(page);
    await expect(page.locator('.foot__notes')).toContainText(texts().foot.privacy);
    await expect(page.locator('.foot__source')).toHaveText(texts().foot.source);
    await expect(page.locator('.foot__source')).toHaveAttribute('href', 'https://github.com/annazez/annazez.com');
  });
});

test.describe('the map', () => {
  test('it has each line with its mark and its name, and no line is selected', async ({ page }) => {
    await openMap(page);
    await expect(page.locator('.line[data-line]')).toHaveCount(LINES.length);
    expect(
      await page
        .locator('.line[data-line]')
        .evaluateAll((rows) => rows.map((row) => (row as HTMLElement).dataset.line)),
    ).toEqual([...LINES]);
    for (const line of LINES) await expect(pick(page, line)).not.toBeChecked();
    await expect(page.locator('.line[data-line] .line__name')).toHaveText(content().lines.map(({ name }) => name));
    // Each line is one switch, and the map has no other control for the lines (design rule 17).
    await expect(page.getByRole('group', { name: texts().map.pick }).getByRole('checkbox')).toHaveCount(LINES.length);
    await expect(map(page).locator('input')).toHaveCount(LINES.length);
    await expect(map(page).locator('button, select')).toHaveCount(0);
  });

  test('it has each stop one time, the newest first', async ({ page }) => {
    await openMap(page);
    await expect(stops(page)).toHaveCount(STOPS);
    const starts = await stops(page).evaluateAll((rows) =>
      rows.map((row) => ((row as HTMLElement).dataset.start ?? '').padEnd(7, '-01')),
    );
    expect(starts).toEqual(starts.toSorted().toReversed());
    const names = await stops(page).evaluateAll((rows) => rows.map((row) => (row as HTMLElement).dataset.stop));
    expect(names).toEqual(ALL.map(({ id }) => id));
    expect(new Set(names).size).toBe(STOPS);
  });

  test('a stop has one mark for each of its lines, and a stop on two or more lines has a link', async ({ page }) => {
    await openMap(page);
    const rows = await stops(page).evaluateAll((items) =>
      items.map((item) => ({
        name: (item as HTMLElement).dataset.stop,
        lines: item.querySelectorAll('.stop__lines [data-line]').length,
        marks: item.querySelectorAll('.rail__mark').length,
        links: item.querySelectorAll('.rail__link').length,
      })),
    );
    for (const { name, lines, marks, links } of rows) {
      expect(lines, name).toBeGreaterThan(0);
      expect(marks, name).toBe(lines);
      expect(links, name).toBe(lines > 1 ? 1 : 0);
    }
    // The page draws what the data says.
    expect(rows.map(({ name, lines }) => [name, lines])).toEqual(ALL.map(({ id, lines }) => [id, lines.length]));
    expect(rows.some(({ lines }) => lines > 1)).toBe(true);
  });

  test('each line is one piece from its name down to its last stop', async ({ page }) => {
    await openMap(page);
    const lanes = await map(page).evaluate((root, count) => {
      const rows = [...root.querySelectorAll<HTMLElement>('.row')];
      return Array.from({ length: count }, (_, lane) =>
        rows.flatMap((row) => {
          const line = row.querySelector(`.rail__line.lane--${lane + 1}`);
          if (!line) return [];
          const { top, bottom, left, right } = line.getBoundingClientRect();
          return [{ top, bottom, centre: (left + right) / 2 }];
        }),
      );
    }, LINES.length);

    for (const [lane, pieces] of lanes.entries()) {
      // A line has its first row, and one row for each stop down to its last stop.
      expect(pieces.length, LINES[lane]).toBeGreaterThan(1);
      for (const [index, piece] of pieces.entries()) {
        const next = pieces[index + 1];
        // A piece reaches one pixel into the next row, in the same lane: no gap and no step to the side.
        // Without that pixel, a screen that draws a part of a pixel shows a gap between two rows.
        if (next) {
          expect(piece.bottom - next.top, `${LINES[lane]}, row ${index}`).toBeGreaterThan(0.5);
          expect(piece.bottom - next.top, `${LINES[lane]}, row ${index}`).toBeLessThan(1.75);
        }
        expect(Math.abs(piece.centre - (pieces[0]?.centre ?? 0)), `${LINES[lane]}, row ${index}`).toBeLessThan(0.5);
      }
    }
    // The lanes come in the order of the lines, from the left.
    const centres = lanes.map((pieces) => pieces[0]?.centre ?? 0);
    expect(centres).toEqual(centres.toSorted((a, b) => a - b));
  });

  test('each mark sits on its line, and the mark of a line sits at the start of that line', async ({ page }) => {
    await openMap(page);
    const offsets = await map(page).evaluate((root) =>
      [...root.querySelectorAll<HTMLElement>('.row')].flatMap((row) => {
        const centre = (element: Element): number => {
          const { left, right } = element.getBoundingClientRect();
          return (left + right) / 2;
        };
        const marks = [...row.querySelectorAll('.rail__mark')].map((mark) => {
          const lane = /lane--\d/.exec(mark.className)?.[0] ?? '';
          const line = row.querySelector(`.rail__line.${lane}`);
          return line ? Math.abs(centre(mark) - centre(line)) : 99;
        });
        const start = row.querySelector('.rail__line--start');
        const own = row.querySelector('.line__pick');
        return start && own ? [...marks, Math.abs(centre(own) - centre(start))] : marks;
      }),
    );
    expect(offsets.length).toBeGreaterThanOrEqual(STOPS + LINES.length);
    expect(Math.max(...offsets)).toBeLessThan(0.5);
  });

  test('no part of the page is wider than the screen', async ({ page }) => {
    await openMap(page);
    for (const { id } of new Set([SAMPLE.longest, SAMPLE.shared, SAMPLE.linked])) {
      await stop(page, id).locator('summary').click();
    }
    const { scroll, client } = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(scroll).toBeLessThanOrEqual(client);
  });

  test('a wide screen shows two columns, and a phone shows one', async ({ page }, info) => {
    await openMap(page);
    const sign = await page.locator('.sign').boundingBox();
    const chart = await map(page).boundingBox();
    if (isPhone(info)) expect(chart?.y).toBeGreaterThan((sign?.y ?? 0) + (sign?.height ?? 0) - 1);
    else expect(chart?.x).toBeGreaterThan((sign?.x ?? 0) + (sign?.width ?? 0));
  });
});

test.describe('a stop', () => {
  test('a closed stop shows its title, its place and its years', async ({ page }) => {
    await openMap(page);
    for (const { id, title, place, years } of [SAMPLE.open, SAMPLE.fixed]) {
      const row = stop(page, id);
      await expect(row.locator('.stop__title')).toHaveText(title);
      await expect(row.locator('.stop__place')).toHaveText(place);
      await expect(row.locator('.stop__years')).toHaveText(years);
      await expect(row.locator('.stop__text')).toBeHidden();
    }
    // A stop that goes on names its first year. A stop with an end names its years only.
    expect(SAMPLE.open.years).toMatch(/^\D+\d{4}$/);
    expect(SAMPLE.fixed.years).toMatch(/^\d{4}(–\d{4})?$/);
  });

  test('a click opens a stop: it shows its kind, its text, its lines, its skills and its link', async ({ page }) => {
    await openMap(page);
    const { id, kindName, text, lineNames, skills, link = '' } = SAMPLE.linked;
    const row = stop(page, id);
    await row.locator('summary').click();
    await expect(row.locator('.stop__kind')).toHaveText(kindName);
    await expect(row.locator('.stop__text')).toHaveText(text);
    await expect(row.locator('.stop__lines [data-line]')).toHaveText(withCommas(lineNames));
    await expect(row.locator('.stop__skills li')).toHaveText(withCommas(skills));
    await expect(row.locator('.stop__link')).toHaveText(hostOf(link));
    await expect(row.locator('.stop__link')).toHaveAttribute('href', link);

    await row.locator('summary').click();
    await expect(row.locator('.stop__text')).toBeHidden();
  });

  test('the keyboard opens and closes a stop', async ({ page }) => {
    await openMap(page);
    const row = stop(page, SAMPLE.open.id);
    await row.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(row.locator('.stop__text')).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(row.locator('.stop__text')).toBeHidden();
  });

  test('a stop without a link shows no link, and a stop without skills shows no list of skills', async ({ page }) => {
    await openMap(page);
    for (const { id, link, skills } of ALL) {
      const row = stop(page, id);
      await expect(row.locator('.stop__link'), id).toHaveCount(link === undefined ? 0 : 1);
      await expect(row.locator('.stop__skills'), id).toHaveCount(skills.length === 0 ? 0 : 1);
      await expect(row.locator('.stop__skills li'), id).toHaveCount(skills.length);
    }
  });

  test('the address of a stop goes to that stop and opens it', async ({ page }) => {
    const [first, second] = [SAMPLE.done.id, SAMPLE.open.id];
    await page.goto(`${home('en')}#${first}`);
    await expect(stop(page, first)).toBeInViewport();
    await expect(stop(page, first).locator('details')).toHaveAttribute('open', '');
    await expect(stops(page).locator('details[open]')).toHaveCount(1);

    // A link on the page to a different stop opens that stop too.
    await page.evaluate((name) => {
      location.hash = name;
    }, second);
    await expect(stop(page, second).locator('details')).toHaveAttribute('open', '');
    await expect(stop(page, second)).toBeInViewport();
  });

  test('an address that names no stop opens no stop', async ({ page }) => {
    const { problems } = watchPage(page);
    for (const hash of ['#map', '#no-such-stop', '#%E0%A4%A', '#']) {
      await page.goto(`${home('en')}${hash}`);
      await expect(map(page)).toHaveClass(/is-live/);
      await expect(stops(page).locator('details[open]')).toHaveCount(0);
    }
    expect(problems).toEqual([]);
  });
});

test.describe('the lines as switches', () => {
  test('a click on a line shows only the stops of that line, and its skills', async ({ page }) => {
    await openMap(page);
    for (const { id: line, skills } of content().lines) {
      await pick(page, line).check();

      expect(await shown(page), line).toEqual(on(line).map(({ id }) => id));
      await expect(page.locator(`.line[data-line="${line}"] .line__skills li`)).toHaveText(withCommas(skills));
      // Only the selected line shows its skills.
      await expect(page.locator('.line__skills').filter({ visible: true })).toHaveCount(1);
      await pick(page, line).uncheck();
    }
  });

  test('a second click on the same line clears it, and the map shows each line again', async ({ page }) => {
    await openMap(page);
    for (const line of LINES) {
      const name = page.locator(`.line[data-line="${line}"] .line__name`);
      await name.click();
      await expect(pick(page, line), line).toBeChecked();
      await expect(stops(page).filter({ visible: true }), line).toHaveCount(on(line).length);

      await name.click();
      await expect(pick(page, line), line).not.toBeChecked();
      await expect(stops(page).filter({ visible: true }), line).toHaveCount(STOPS);
      await expect(page.locator('.line__skills').filter({ visible: true }), line).toHaveCount(0);
    }
  });

  test('two selected lines show the stops of the two lines, and a click on one of them leaves the other', async ({
    page,
  }) => {
    await openMap(page);
    const first = lineOf(SAMPLE.single);
    // The second line has a stop that is not on the first line, so the two lines show more than one line does.
    const second =
      LINES.find((line) => line !== first && on(line).some(({ lines }) => !lines.includes(first))) ?? LINES[0];
    await pick(page, first).check();
    await pick(page, second).check();

    expect(await shown(page)).toEqual(onAny([first, second]).map(({ id }) => id));
    expect(onAny([first, second]).length).toBeGreaterThan(on(first).length);
    await expect(page.locator('.line__skills').filter({ visible: true })).toHaveCount(2);

    await page.locator(`.line[data-line="${first}"] .line__name`).click();
    await expect(pick(page, second)).toBeChecked();
    expect(await shown(page)).toEqual(on(second).map(({ id }) => id));
  });

  test('the other lines go away, and the marks of a shared stop stay', async ({ page }) => {
    await openMap(page);
    const { id, lines } = SAMPLE.shared;
    const own = lineOf(SAMPLE.shared);
    await pick(page, own).check();

    const row = stop(page, id);
    await expect(row.locator(`.rail__line.lane--${laneOf(own)}`)).toBeVisible();
    // Each other line of the row is there, but the reader does not see it.
    const others = row.locator(`.rail__line:not(.lane--${laneOf(own)})`);
    for (const line of await others.all()) await expect(line).toBeHidden();
    await expect(row.locator('.rail__mark')).toHaveCount(lines.length);
    for (const mark of await row.locator('.rail__mark').all()) await expect(mark).toBeVisible();
    await expect(row.locator('.rail__link')).toBeVisible();
  });

  test('the name of each line stays, and the name of a selected line is the heaviest', async ({ page }) => {
    await openMap(page);
    const [first, later] = [LINES[0], LINES.at(-1) ?? LINES[0]];
    const weight = (line: string): Promise<number> =>
      page
        .locator(`.line[data-line="${line}"] .line__name`)
        .evaluate((name) => Number(getComputedStyle(name).fontWeight));
    const before = await weight(first);

    await pick(page, later).check();
    for (const line of LINES) await expect(page.locator(`.line[data-line="${line}"] .line__name`)).toBeVisible();
    // A colour never tells a thing alone: the weight of the name says which line is selected.
    expect(await weight(later)).toBeGreaterThan(before);
    expect(await weight(first)).toBeLessThan(before);

    await pick(page, later).uncheck();
    expect(await weight(first)).toBe(before);
    expect(await weight(later)).toBe(before);
  });

  test('the keyboard selects a line and clears it', async ({ page }) => {
    await openMap(page);
    const line = LINES.at(-1) ?? LINES[0];
    await pick(page, line).focus();
    await page.keyboard.press('Space');
    await expect(pick(page, line)).toBeChecked();
    await expect(stop(page, off(line).id)).toBeHidden();
    await page.keyboard.press('Space');
    await expect(pick(page, line)).not.toBeChecked();
    await expect(stop(page, off(line).id)).toBeVisible();
  });

  test('each line has a stop, and a selected line keeps the state of each of its stops', async ({ page }) => {
    await openMap(page);
    const running = stops(page).and(page.locator('[data-state="running"]'));
    for (const line of LINES) {
      await pick(page, line).check();
      expect(on(line).length, line).toBeGreaterThan(0);
      await expect(stops(page).filter({ visible: true }), line).toHaveCount(on(line).length);
      // A selected line hides stops. It does not change what a stop is today.
      await expect(running, line).toHaveCount(ACTIVE);
      await pick(page, line).uncheck();
    }
  });
});

test.describe('the selected lines in the address of the page', () => {
  /** The part of the address that names the selected lines. */
  const query = (lines: readonly string[]): string => (lines.length > 0 ? `?line=${lines.join('&line=')}` : '');
  const search = (page: { url(): string }): string => new URL(page.url()).search;

  test('the address follows each click, so a reader can share the map of one field', async ({ page }) => {
    await openMap(page);
    const [first, second] = [LINES.at(1) ?? LINES[0], LINES[0]];
    await pick(page, first).check();
    expect(search(page)).toBe(query([first]));
    // The address names the lines in the order of the lanes, not in the order of the clicks.
    await pick(page, second).check();
    expect(search(page)).toBe(query(LINES.filter((line) => line === first || line === second)));
    await pick(page, first).uncheck();
    await pick(page, second).uncheck();
    expect(search(page)).toBe('');
    expect(page.url().endsWith('/')).toBe(true);
  });

  test('an address with a line opens the map with that line selected', async ({ page }) => {
    const line = lineOf(SAMPLE.shared);
    await page.goto(`${home('en')}${query([line])}`);
    await expect(map(page)).toHaveClass(/is-live/);
    await expect(pick(page, line)).toBeChecked();
    expect(await shown(page)).toEqual(on(line).map(({ id }) => id));

    // The selection stays after the reader loads the page again.
    await page.reload();
    await expect(pick(page, line)).toBeChecked();
    expect(await shown(page)).toEqual(on(line).map(({ id }) => id));
  });

  test('an address with two lines and with a stop selects the lines and opens the stop', async ({ page }) => {
    const { id, lines } = SAMPLE.shared;
    await page.goto(`${home('en')}${query(lines)}#${id}`);
    await expect(map(page)).toHaveClass(/is-live/);
    for (const line of lines) await expect(pick(page, line)).toBeChecked();
    expect(await shown(page)).toEqual(onAny(lines).map(({ id: name }) => name));
    await expect(stop(page, id).locator('details')).toHaveAttribute('open', '');
    expect(new URL(page.url()).hash).toBe(`#${id}`);
  });

  test('a name in the address that is no line selects nothing, and the address loses it', async ({ page }) => {
    const { problems } = watchPage(page);
    await page.goto(`${home('en')}?line=tram&line=`);
    await expect(map(page)).toHaveClass(/is-live/);
    await expect(page.locator('.line__pick:checked')).toHaveCount(0);
    await expect(stops(page).filter({ visible: true })).toHaveCount(STOPS);
    expect(search(page)).toBe('');
    expect(problems).toEqual([]);
  });

  test('the link to the other language keeps the selected lines', async ({ page }) => {
    await openMap(page);
    const line = LINES.at(-1) ?? LINES[0];
    const link = page.getByRole('link', { name: languageName.cs });
    await expect(link).toHaveAttribute('href', /\/cs\/$/);

    await pick(page, line).check();
    await expect(link).toHaveAttribute('href', new RegExp(`/cs/\\?line=${line}$`));
    await link.click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'cs');
    await expect(pick(page, line)).toBeChecked();
    expect(await shown(page)).toEqual(on(line).map(({ id }) => id));

    // Without a selected line, the link is the plain address of the other language again.
    await pick(page, line).uncheck();
    await expect(page.getByRole('link', { name: languageName.en })).toHaveAttribute('href', /:\d+\/$/);
  });
});
