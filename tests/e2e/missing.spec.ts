import { expect, test, texts, watchPage } from './support.ts';

test.describe('an address without a page', () => {
  for (const [path, locale, target] of [
    ['/404.html', 'en', '/'],
    ['/cs/404.html', 'cs', '/cs/'],
  ] as const) {
    test(`${path} says that the page is missing and gives the way back`, async ({ page }) => {
      const { problems } = watchPage(page);
      const { title, text, back } = texts(locale).missing;
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page.getByText(text)).toBeVisible();
      await expect(page.locator('h1')).toHaveText(title);
      await expect(page).toHaveTitle(title);
      const link = page.getByRole('link', { name: back });
      await expect(link).toHaveAttribute('href', target);
      await link.click();
      await expect(page.locator('h1')).toHaveText('Anna Zezulka');
      expect(problems).toEqual([]);
    });

    test(`${path} is one column: the title, the sentence and the way back, from the top`, async ({ page }) => {
      await page.goto(path);
      const parts = [];
      for (const part of ['h1', 'p', 'a']) parts.push(await page.locator(`.missing > ${part}`).boundingBox());
      const [title, sentence, link] = parts;
      // A wide screen once put the sentence in a second column, next to the title.
      expect(Math.abs((sentence?.x ?? 0) - (title?.x ?? -9))).toBeLessThan(1);
      expect(Math.abs((link?.x ?? 0) - (title?.x ?? -9))).toBeLessThan(1);
      expect(sentence?.y ?? 0).toBeGreaterThan((title?.y ?? 0) + (title?.height ?? 0) - 1);
      expect(link?.y ?? 0).toBeGreaterThan((sentence?.y ?? 0) + (sentence?.height ?? 0) - 1);
    });

    test(`${path} is not a page for a search engine or for a shared link`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
      await expect(page.locator('meta[property^="og:"]')).toHaveCount(0);
    });
  }

  test('the test server gives the page for a missing address with the status 404', async ({ request }) => {
    const response = await request.get('/no-such-stop/');
    expect(response.status()).toBe(404);
  });
});
