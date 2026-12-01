import { expect, isPhone, lineOf, LINES, LOCALES, openMap, pick, SAMPLE, stop, test } from './support.ts';

test.describe('design rules', () => {
  for (const locale of LOCALES) {
    test(`the page has four text sizes at most (${locale})`, async ({ page }) => {
      await openMap(page, { locale });
      const line = lineOf(SAMPLE.shared);
      await pick(page, line).check();
      for (const { id } of new Set([SAMPLE.shared, SAMPLE.linked])) {
        if (await stop(page, id).isVisible()) await stop(page, id).locator('summary').click();
      }
      const sizes = await page.evaluate(() => {
        const found = new Set<string>();
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          const parent = walker.currentNode.parentElement;
          if (!parent || (walker.currentNode.textContent ?? '').trim() === '') continue;
          if (parent.closest('script, style, .sr-only') || parent.getClientRects().length === 0) continue;
          found.add(getComputedStyle(parent).fontSize);
        }
        return [...found];
      });
      expect(sizes.length, sizes.join(', ')).toBeLessThanOrEqual(4);
      // The reader sets the size of the text: no text is smaller than 14 pixels at the usual setting.
      for (const size of sizes) expect(Number.parseFloat(size)).toBeGreaterThanOrEqual(14);
    });
  }

  for (const scheme of ['light', 'dark'] as const) {
    test(`the lines are the only colours of the page on ${scheme} paper`, async ({ page }) => {
      await openMap(page, { scheme });
      await stop(page, SAMPLE.shared.id).locator('summary').click();
      const { used, roles } = await page.evaluate((lines) => {
        const probe = document.createElement('i');
        document.body.append(probe);
        const colourOf = (role: string): string => {
          probe.style.color = `var(${role})`;
          return getComputedStyle(probe).color;
        };
        const roles = ['--paper', '--ink', '--quiet', ...lines.map((line) => `--line-${line}`)].map(colourOf);
        probe.remove();

        const used = new Set<string>();
        for (const element of document.body.querySelectorAll('*')) {
          for (const pseudo of [null, '::before', '::after']) {
            const style = getComputedStyle(element, pseudo);
            if (pseudo && style.content === 'none') continue;
            used.add(style.color);
            if (style.backgroundColor !== 'rgba(0, 0, 0, 0)') used.add(style.backgroundColor);
            if (Number.parseFloat(style.borderTopWidth) > 0) used.add(style.borderTopColor);
          }
        }
        return { used: [...used], roles };
      }, LINES);
      expect(new Set(roles).size).toBe(3 + LINES.length);
      expect(used.filter((colour) => !roles.includes(colour))).toEqual([]);
    });
  }

  test('each line has its own colour, and its mark, its lead and its line have that colour', async ({ page }) => {
    await openMap(page);
    const colours = await page.locator('.line[data-line]').evaluateAll((rows) =>
      rows.map((row) => ({
        mark: getComputedStyle(row.querySelector('.line__pick') ?? row).backgroundColor,
        lead: getComputedStyle(row.querySelector('.line__label') ?? row, '::before').backgroundColor,
        line: getComputedStyle(row.querySelector('.rail__line--start') ?? row).backgroundColor,
      })),
    );
    expect(new Set(colours.map(({ mark }) => mark)).size).toBe(LINES.length);
    for (const { mark, lead, line } of colours) {
      expect(lead).toBe(mark);
      expect(line).toBe(mark);
    }
  });

  test('the name of a line in an open stop has the colour of its lane', async ({ page }) => {
    await openMap(page);
    await stop(page, SAMPLE.shared.id).locator('summary').click();
    const pairs = await stop(page, SAMPLE.shared.id).evaluate((row) =>
      [...row.querySelectorAll<HTMLElement>('.stop__lines [data-line]')].map((tag) => ({
        tag: getComputedStyle(tag, '::before').backgroundColor,
        lane: getComputedStyle(
          document.querySelector(`.line[data-line="${tag.dataset.line ?? ''}"] .line__pick`) ?? tag,
        ).backgroundColor,
      })),
    );
    expect(pairs).toHaveLength(SAMPLE.shared.lines.length);
    for (const { tag, lane } of pairs) expect(tag).toBe(lane);
  });

  test('the text of a row starts at one edge, to the right of the rail', async ({ page }) => {
    await openMap(page);
    const edges = await page.evaluate(() => {
      const rail = document.querySelector('.rail')?.getBoundingClientRect().right ?? 0;
      const texts = [...document.querySelectorAll('.line__name, .stop__title')].map(
        (text) => text.getBoundingClientRect().left,
      );
      return { rail, texts };
    });
    expect(new Set(edges.texts.map((left) => Math.round(left))).size).toBe(1);
    expect(edges.texts[0]).toBeGreaterThan(edges.rail);
  });

  test('no text is cut and no two rows lie on each other', async ({ page }) => {
    await openMap(page);
    const boxes = await page.locator('.row').evaluateAll((rows) =>
      rows.map((row) => {
        const { top, bottom } = row.getBoundingClientRect();
        return { top, bottom, cut: row.scrollWidth > row.clientWidth + 1 };
      }),
    );
    for (const [index, box] of boxes.entries()) {
      expect(box.cut, `row ${index}`).toBe(false);
      const next = boxes[index + 1];
      if (next) expect(next.top, `row ${index}`).toBeGreaterThanOrEqual(box.bottom - 0.5);
    }
  });

  test('the name is the largest text, and it fits in its column', async ({ page }, info) => {
    await openMap(page);
    const name = page.locator('.sign__name');
    const { size, width, parent } = await name.evaluate((element) => ({
      size: Number.parseFloat(getComputedStyle(element).fontSize),
      width: element.scrollWidth,
      parent: element.parentElement?.clientWidth ?? 0,
    }));
    const lead = await page
      .locator('.sign__lead')
      .evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize));
    // The name is two times the size of the lead at least, on each screen: no other text comes near it.
    expect(size).toBeGreaterThanOrEqual(2 * lead);
    expect(width).toBeLessThanOrEqual(parent);
    // On a phone, the name is one line.
    if (isPhone(info)) expect((await name.boundingBox())?.height).toBeLessThan(size * 1.2);
  });
});
