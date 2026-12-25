import { expect, test, type Page } from '@playwright/test';

/** A browser puts a line of text on a full pixel, so two equal distances can differ by one pixel. */
const ROUNDING = 1.5;

/** The distances from the ink to the right and to the bottom edge of the screen, as a person sees them. */
async function corner(page: Page): Promise<{ right: number; bottom: number }> {
  const picture = (await page.screenshot()).toString('base64');
  return page.evaluate(async (data) => {
    const bytes = Uint8Array.from(atob(data), (byte) => byte.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes]));
    const { width, height } = bitmap;
    const context = Object.assign(document.createElement('canvas'), { width, height }).getContext('2d');
    if (!context) throw new Error('The browser cannot read its own picture.');
    context.drawImage(bitmap, 0, 0);
    // Four numbers for each pixel: red, green, blue and alpha. The ink is black, so its red is low.
    const pixels = context.getImageData(0, 0, width, height).data;
    let right = 0;
    let bottom = 0;
    for (let pixel = 0; pixel < width * height; pixel += 1) {
      if ((pixels[pixel * 4] ?? 255) > 127) continue;
      right = Math.max(right, (pixel % width) + 1);
      bottom = Math.floor(pixel / width) + 1;
    }
    const scale = width / window.innerWidth;
    return { right: (width - right) / scale, bottom: (height - bottom) / scale };
  }, picture);
}

/** How the browser set the name: the number of its lines, its left side, and its line height as a part of the size. */
async function setting(page: Page): Promise<{ lines: number; left: number; lineHeight: number }> {
  return page.locator('.name').evaluate((name) => {
    const { fontSize, lineHeight } = getComputedStyle(name);
    const text = document.createRange();
    text.selectNodeContents(name);
    return {
      lines: text.getClientRects().length,
      left: text.getBoundingClientRect().left,
      lineHeight: Number.parseFloat(lineHeight) / Number.parseFloat(fontSize),
    };
  });
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
});

test('the name is in the bottom right corner, and its ink has the same distance to both edges', async ({ page }) => {
  const { right, bottom } = await corner(page);
  const edge = await page
    .locator('.sheet')
    .evaluate((sheet) => Number.parseFloat(getComputedStyle(sheet).paddingRight));
  expect(Math.abs(right - edge)).toBeLessThanOrEqual(ROUNDING);
  expect(Math.abs(bottom - edge)).toBeLessThanOrEqual(ROUNDING);
});

test('the paper is white and the ink is black', async ({ page }) => {
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(page.locator('.name')).toHaveCSS('color', 'rgb(0, 0, 0)');
});

test('the sheet has the height of the screen, so nobody scrolls', async ({ page }) => {
  const rest = await page.evaluate(() => {
    const { scrollWidth, scrollHeight } = document.documentElement;
    return { right: scrollWidth - window.innerWidth, bottom: scrollHeight - window.innerHeight };
  });
  expect(rest).toEqual({ right: 0, bottom: 0 });
});

test('the smallest phone shows the full name in one line', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const { lines, left } = await setting(page);
  expect(lines).toBe(1);
  expect(left).toBeGreaterThan(0);
});

test('with letters of double size, the name breaks between its words and stays on the sheet', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%';
  });
  const { lines, left, lineHeight } = await setting(page);
  expect(lines).toBe(2);
  expect(left).toBeGreaterThan(0);
  // A capital letter is 0.73 of the size. A line of the full size keeps white between the two words.
  expect(lineHeight).toBeGreaterThanOrEqual(1);
});
