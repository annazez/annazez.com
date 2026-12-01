import { expect, LINES, on, openMap, pick, SAMPLE, stop, stops, STOPS, test } from './support.ts';

test.describe('the print form', () => {
  test('each stop is open while the browser prints, and the stops that were closed close again', async ({ page }) => {
    await openMap(page);
    const open = stop(page, SAMPLE.open.id);
    await open.locator('summary').click();
    await expect(page.locator('details[open]')).toHaveCount(1);

    await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
    await expect(page.locator('details[open]')).toHaveCount(STOPS);

    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    await expect(page.locator('details[open]')).toHaveCount(1);
    await expect(open.locator('.stop__text')).toBeVisible();
  });

  test('paper is white with black text, also for a reader with a dark screen', async ({ page }) => {
    await openMap(page, { scheme: 'dark' });
    await page.emulateMedia({ media: 'print', colorScheme: 'dark' });
    const colours = await page.locator('body').evaluate((body) => {
      const { backgroundColor, color } = getComputedStyle(body);
      return { backgroundColor, color };
    });
    expect(colours).toEqual({ backgroundColor: 'rgb(255, 255, 255)', color: 'rgb(0, 0, 0)' });
  });

  test('paper has one column and no part that only a screen can use', async ({ page }) => {
    await openMap(page);
    await page.emulateMedia({ media: 'print' });
    for (const selector of ['.skip', '.sign__language', '.map__intro']) {
      await expect(page.locator(selector), selector).toBeHidden();
    }
    await expect(page.locator('.sign')).toHaveCSS('position', 'static');
    await expect(stops(page).filter({ visible: true })).toHaveCount(STOPS);
  });

  test('paper shows the line that the reader selected', async ({ page }) => {
    await openMap(page);
    const line = LINES.at(-1) ?? LINES[0];
    await pick(page, line).check();
    await page.emulateMedia({ media: 'print' });
    await expect(stops(page).filter({ visible: true })).toHaveCount(on(line).length);
    expect(on(line).length).toBeLessThan(STOPS);
    // The paper names the selected line only, with its skills.
    await expect(page.locator('.line[data-line]').filter({ visible: true })).toHaveCount(1);
    await expect(page.locator(`.line[data-line="${line}"] .line__skills`)).toBeVisible();
  });

  test('paper names each line if the reader selected no line', async ({ page }) => {
    await openMap(page);
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.line[data-line]').filter({ visible: true })).toHaveCount(LINES.length);
  });

  test('Chromium prints the full map with each stop open', async ({ page, browserName }, info) => {
    test.skip(browserName !== 'chromium' || info.project.name !== 'chromium', 'Only Chromium can print to a file.');
    await openMap(page);
    let opened = 0;
    await page.exposeFunction('countOpen', (count: number) => {
      opened = count;
    });
    await page.evaluate(() => {
      window.addEventListener('beforeprint', () => {
        void (window as unknown as { countOpen(count: number): Promise<void> }).countOpen(
          document.querySelectorAll('details[open]').length,
        );
      });
    });
    const pdf = await page.pdf({ format: 'A4' });
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
    await expect.poll(() => opened).toBe(STOPS);
    await expect(page.locator('details[open]')).toHaveCount(0);
  });
});
