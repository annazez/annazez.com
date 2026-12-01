import { ALL, expect, map, openMap, stop, test, type Locale } from './support.ts';

/**
 * The picture of the page, as a desktop screen and a phone show it.
 * Chromium on the CI machine draws the reference pictures. Each machine draws letters a little differently,
 * so the comparison runs only there. After a change of the design, run the workflow "Update the pictures".
 *
 * The pictures show the parts of the page that change seldom: the sign, the lines, and the end of the map
 * with its oldest stops, the key and the foot. So a new stop at the top of the map needs no new picture.
 */
const VIEWS: readonly (readonly [name: string, locale: Locale, scheme: 'light' | 'dark'])[] = [
  ['en', 'en', 'light'],
  ['cs', 'cs', 'light'],
  ['night', 'en', 'dark'],
];
/** The number of stops at the end of the map that the last picture shows. */
const OLDEST = 3;

test.describe('pictures of the page', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Chromium draws the reference pictures.');
  test.skip(!process.env.CI, 'The reference pictures come from the CI machine.');

  for (const [name, locale, scheme] of VIEWS) {
    test(`the sign (${name}) looks like its reference picture`, async ({ page }) => {
      await openMap(page, { locale, scheme });
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator('.sign')).toHaveScreenshot(`sign-${name}.png`);
    });

    test(`the lines (${name}) look like their reference picture`, async ({ page }) => {
      await openMap(page, { locale, scheme });
      await page.evaluate(() => document.fonts.ready);
      // The number of the active stops changes with the content, so the picture covers that text.
      await expect(page.locator('.lines')).toHaveScreenshot(`lines-${name}.png`, {
        mask: [page.locator('[data-today]')],
      });
    });

    test(`the end of the map (${name}) looks like its reference picture`, async ({ page }) => {
      await openMap(page, { locale, scheme });
      const oldest = ALL.slice(-OLDEST);
      // The last stop is open: the picture shows a closed row and an open row.
      await stop(page, oldest.at(-1)?.id ?? '')
        .locator('summary')
        .click();
      await page.evaluate(() => document.fonts.ready);

      const first = await stop(page, oldest[0]?.id ?? '').boundingBox();
      const column = await map(page).boundingBox();
      const { scroll, bottom } = await page.evaluate(() => ({
        scroll: window.scrollY,
        bottom: document.documentElement.scrollHeight,
      }));
      const top = (first?.y ?? 0) + scroll;
      await expect(page).toHaveScreenshot(`end-${name}.png`, {
        fullPage: true,
        clip: { x: column?.x ?? 0, y: top, width: column?.width ?? 0, height: bottom - top },
      });
    });
  }
});
