import { type Page } from '@playwright/test';

import { expect, home, LINES, LOCALES, on, openMap, pick, stop, test } from './support.ts';

interface UsedFont {
  familyName: string;
  isCustomFont: boolean;
  glyphCount: number;
}

/**
 * The fonts that the browser really used for the text of the page, with a sample of the text of each wrong font.
 * The style of an element names a list of fonts, and the browser takes each letter from the first font that has it.
 * So the style cannot show this fault: only the browser knows which font drew a letter.
 */
async function wrongFonts(page: Page, least: number): Promise<string[]> {
  const client = await page.context().newCDPSession(page);
  await client.send('DOM.enable');
  await client.send('CSS.enable');
  const { root } = await client.send('DOM.getDocument', { depth: 0 });
  const { nodeIds } = await client.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: 'body *' });

  const wrong: string[] = [];
  let glyphs = 0;
  for (const nodeId of nodeIds) {
    const { fonts } = (await client.send('CSS.getPlatformFontsForNode', { nodeId })) as { fonts: UsedFont[] };
    for (const font of fonts) {
      glyphs += font.glyphCount;
      if (font.isCustomFont && font.familyName.startsWith('Atkinson Hyperlegible Next')) continue;
      const { node } = await client.send('DOM.describeNode', { nodeId, depth: 1 });
      const sample = (node.children ?? [])
        .filter((child) => child.nodeType === 3)
        .map((child) => child.nodeValue.trim())
        .join(' ')
        .slice(0, 40);
      wrong.push(`${font.familyName}: ${font.glyphCount} letters in "${sample}"`);
    }
  }
  // A check that reads no letters finds no wrong letters.
  expect(glyphs).toBeGreaterThan(least);
  return wrong;
}

test.describe('fonts', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Only Chromium tells which font drew each letter.');

  for (const locale of LOCALES) {
    test(`each letter of the page (${locale}) comes from the font of the project`, async ({ page }) => {
      await openMap(page, { locale });
      // Each stop is open, and one line shows its skills: the check then reads each text of the page.
      await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
      // The longest line shows its skills, and each of its stops stays on the page.
      const line = LINES.toSorted((a, b) => on(b).length - on(a).length)[0] ?? 'it';
      await pick(page, line).check();
      await expect(stop(page, on(line)[0]?.id ?? '').locator('.stop__text')).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      expect(await wrongFonts(page, 2000)).toEqual([]);
    });

    test(`each letter of the page for a missing address (${locale}) comes from the font of the project`, async ({
      page,
    }) => {
      await page.goto(`${home(locale)}404.html`);
      await page.evaluate(() => document.fonts.ready);
      expect(await wrongFonts(page, 30)).toEqual([]);
    });
  }

  test('the page loads the font from the site itself, and a Czech page loads its two files at once', async ({
    page,
  }) => {
    await page.goto(home('cs'));
    const preloads = await page
      .locator('link[rel="preload"][as="font"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));
    expect(preloads).toHaveLength(2);
    for (const address of preloads) expect(address).toMatch(/^\/_astro\/fonts\/[\w.-]+\.woff2$/);
    await page.goto(home('en'));
    await expect(page.locator('link[rel="preload"][as="font"]')).toHaveCount(1);
  });
});
