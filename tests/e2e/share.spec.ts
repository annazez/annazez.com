import { type Page } from '@playwright/test';

import { pageSignature } from '../../scripts/signature.ts';
import record from '../../src/data/share-image.json' with { type: 'json' };
import { SHARE, SITE } from '../../src/data/site.ts';
import { expect, home, LOCALES, openMap, test } from './support.ts';

const TERRITORY = { en: 'en_GB', cs: 'cs_CZ' } as const;

/** The values of each Open Graph property of a page, and of the card type of X. */
async function previewOf(page: Page): Promise<(property: string) => (string | null)[]> {
  const pairs = await page.locator('meta[property^="og:"], meta[name="twitter:card"]').evaluateAll((nodes) =>
    nodes.map((node) => ({
      name: node.getAttribute('property') ?? node.getAttribute('name'),
      content: node.getAttribute('content'),
    })),
  );
  return (property) => pairs.filter(({ name }) => name === property).map(({ content }) => content);
}

/** The width and the height of a PNG file. They are the first two numbers of its first chunk (IHDR). */
const sizeOf = (png: Buffer) => ({ width: png.readUInt32BE(16), height: png.readUInt32BE(20) });

test.describe('a link to the page shows a preview in an app (Open Graph)', () => {
  for (const locale of LOCALES) {
    test(`${home(locale)} gives its title, its text, its address and the picture of its language`, async ({ page }) => {
      await page.goto(home(locale));
      const value = await previewOf(page);
      expect(value('og:title')).toEqual([await page.title()]);
      expect(value('og:description')).toEqual([await page.locator('meta[name="description"]').getAttribute('content')]);
      expect(value('og:url')).toEqual([`${SITE}${home(locale)}`]);
      expect(value('og:url')).toEqual([await page.locator('link[rel="canonical"]').getAttribute('href')]);
      expect(value('og:type')).toEqual(['profile']);
      expect(value('og:site_name')).toEqual(['Anna Zezulka']);
      expect(value('og:locale')).toEqual([TERRITORY[locale]]);
      expect(value('og:locale:alternate')).toEqual(
        LOCALES.filter((code) => code !== locale).map((code) => TERRITORY[code]),
      );
      expect(value('og:image')).toEqual([`${SITE}${SHARE.path(locale)}`]);
      expect(value('og:image:type')).toEqual(['image/png']);
      expect(value('og:image:width')).toEqual([String(SHARE.width)]);
      expect(value('og:image:height')).toEqual([String(SHARE.height)]);
      expect(value('og:image:alt')).toEqual([expect.stringMatching(/^Anna Zezulka: \S.+/)]);
      expect(value('twitter:card')).toEqual(['summary_large_image']);
    });

    test(`the ${locale} picture is a small PNG file of 1200 × 630 pixels`, async ({ request }) => {
      const response = await request.get(SHARE.path(locale));
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toBe('image/png');
      const body = await response.body();
      expect(body.subarray(1, 4).toString()).toBe('PNG');
      expect(sizeOf(body)).toEqual({ width: SHARE.width, height: SHARE.height });
      expect(body.length).toBeLessThan(300 * 1024);
    });

    test(`the ${locale} picture shows the page of today`, async ({ page }, info) => {
      test.skip(info.project.name !== 'chromium', 'One engine is enough: the signature does not depend on the engine.');
      await openMap(page, { locale });
      expect(
        await pageSignature(page),
        'The page changed after the last picture. Run `pnpm run share:image`, then commit public/share/ and src/data/share-image.json.',
      ).toBe(record[locale].signature);
    });
  }

  test('the signature of the page does not depend on the day', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium', 'One engine is enough: the signature does not depend on the engine.');
    await openMap(page, { now: '2031-03-09T08:00:00Z' });
    expect(await pageSignature(page)).toBe(record.en.signature);
  });
});
