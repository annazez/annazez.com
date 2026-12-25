import { expect, test, type Page } from '@playwright/test';

import { NAME } from '../../src/data/site.ts';

interface UsedFont {
  familyName: string;
  isCustomFont: boolean;
  glyphCount: number;
}

/**
 * The fonts that the browser really used for the text of the page, with the number of letters of each.
 * The style of an element names a list of fonts, and the browser takes each letter from the first font that has it.
 * So the style cannot show this fault: only the browser knows which font drew a letter.
 */
async function usedFonts(page: Page): Promise<UsedFont[]> {
  const client = await page.context().newCDPSession(page);
  await client.send('DOM.enable');
  await client.send('CSS.enable');
  const { root } = await client.send('DOM.getDocument', { depth: 0 });
  const { nodeIds } = await client.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: 'body *' });
  const used: UsedFont[] = [];
  for (const nodeId of nodeIds) {
    const { fonts } = (await client.send('CSS.getPlatformFontsForNode', { nodeId })) as { fonts: UsedFont[] };
    used.push(...fonts);
  }
  return used;
}

test('each letter of the page comes from the font of the project', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chromium tells which font drew each letter.');
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const fonts = await usedFonts(page);
  const names = fonts.map(
    (font) => `${font.familyName}, ${font.isCustomFont ? 'a file of the page' : 'from the system'}`,
  );
  expect([...new Set(names)]).toEqual(['Inter Variable, a file of the page']);
  // A check that reads no letters finds no wrong letters.
  expect(Math.max(...fonts.map(({ glyphCount }) => glyphCount))).toBe(NAME.length);
});

test('the page loads one font from the site itself, before the styles ask for it', async ({ page }) => {
  await page.goto('/');
  const preloads = await page
    .locator('link[rel="preload"][as="font"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));
  expect(preloads).toHaveLength(1);
  expect(preloads[0]).toMatch(/^\/_astro\/fonts\/[\w.-]+\.woff2$/);
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => [...document.fonts].map(({ status }) => status))).toEqual(['loaded']);
});
