import { languageName } from '../../src/i18n/locales.ts';
import { expect, home, LINES, LOCALES, openMap, SAMPLE, stops, STOPS, test, texts } from './support.ts';

test.describe('the two languages', () => {
  test('the link in the corner goes to the Czech page, and the link there goes back', async ({ page }) => {
    await openMap(page);
    const link = page.getByRole('navigation', { name: texts('en').sign.language }).getByRole('link');
    await expect(link).toHaveText(languageName.cs);
    await expect(link).toHaveAttribute('lang', 'cs');
    await link.click();
    await expect(page).toHaveURL(/\/cs\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'cs');
    await expect(stops(page)).toHaveCount(STOPS);

    const back = page.getByRole('navigation', { name: texts('cs').sign.language }).getByRole('link');
    await expect(back).toHaveText(languageName.en);
    await back.click();
    await expect(page).toHaveURL(/127\.0\.0\.1:\d+\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  for (const locale of LOCALES) {
    test(`the page names its address and the address of each language (${locale})`, async ({ page }) => {
      await page.goto(home(locale));
      const site = 'https://annazez.com';
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${site}${home(locale)}`);
      await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', `${site}/`);
      await expect(page.locator('link[rel="alternate"][hreflang="cs"]')).toHaveAttribute('href', `${site}/cs/`);
      await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute('href', `${site}/`);
    });
  }

  test('the two pages have the same stops and the same lines', async ({ page }) => {
    const shape = async (locale: 'en' | 'cs'): Promise<string[]> => {
      await page.goto(home(locale));
      return stops(page).evaluateAll((rows) =>
        rows.map((row) => `${(row as HTMLElement).dataset.stop ?? ''} ${[...row.classList].join(' ')}`),
      );
    };
    expect(await shape('cs')).toEqual(await shape('en'));
  });
});

test.describe('the keyboard', () => {
  test('the first stop of the Tab key is a link that jumps to the map', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'Safari gives the keyboard focus to a link only with a system setting.');
    await openMap(page);
    await page.keyboard.press('Tab');
    const skip = page.locator('.skip');
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#map$/);
  });

  test('the element with the keyboard focus has a clear ring', async ({ page }) => {
    await openMap(page);
    for (const selector of [
      '.sign .contact__linkedin',
      '.sign .contact__email',
      '.foot__source',
      `[data-stop="${SAMPLE.open.id}"] summary`,
    ]) {
      const element = page.locator(selector);
      await element.focus();
      // A click gives the focus without the ring. The keyboard gives the ring.
      await page.keyboard.press('Shift+Tab');
      await page.keyboard.press('Tab');
      await expect(element, selector).toBeFocused();
      const outline = await element.evaluate((node) => {
        const { outlineStyle, outlineWidth } = getComputedStyle(node);
        return { outlineStyle, width: Number.parseFloat(outlineWidth) };
      });
      expect(outline.outlineStyle, selector).toBe('solid');
      expect(outline.width, selector).toBeGreaterThanOrEqual(2);
    }
  });

  test('a line with the keyboard focus has the ring around its name', async ({ page }) => {
    await openMap(page);
    const line = LINES.at(1) ?? LINES[0];
    const mark = page.locator(`.line__pick[value="${line}"]`);
    await mark.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(mark).toBeFocused();
    // The mark is too small to carry the ring, so its name carries it.
    const outline = await page.locator(`.line[data-line="${line}"] .line__name`).evaluate((node) => {
      const { outlineStyle, outlineWidth } = getComputedStyle(node);
      return { outlineStyle, width: Number.parseFloat(outlineWidth) };
    });
    expect(outline.outlineStyle).toBe('solid');
    expect(outline.width).toBeGreaterThanOrEqual(2);
    // A line without the focus has no ring.
    const other = page.locator(`.line[data-line="${LINES[0]}"] .line__name`);
    expect(await other.evaluate((node) => getComputedStyle(node).outlineStyle)).toBe('none');
  });
});
