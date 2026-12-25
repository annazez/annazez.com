import { expect, test, type Page } from '@playwright/test';

/** A browser puts a line of text on a full pixel, so two equal distances can differ by one pixel. */
const ROUNDING = 1.5;

/** Screens from the smallest phone to a computer. The name changes its place between 559 and 560 pixels. */
const SCREENS = [
  { screen: 'the smallest phone', width: 320, height: 568, place: 'the middle' },
  { screen: 'the phone of the owner', width: 411, height: 780, place: 'the middle' },
  { screen: 'the widest screen without a corner', width: 559, height: 900, place: 'the middle' },
  { screen: 'the narrowest screen with a corner', width: 560, height: 900, place: 'the corner' },
  { screen: 'a phone on its side', width: 664, height: 390, place: 'the corner' },
  { screen: 'a tablet', width: 820, height: 1180, place: 'the corner' },
  { screen: 'the computer of the owner', width: 1536, height: 702, place: 'the corner' },
];

/** The white from the ink to the left, the right and the bottom edge of the screen, as a person sees it. */
async function white(page: Page): Promise<{ left: number; right: number; bottom: number }> {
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
    let first = width;
    let last = 0;
    let lowest = 0;
    for (let pixel = 0; pixel < width * height; pixel += 1) {
      if ((pixels[pixel * 4] ?? 255) > 127) continue;
      first = Math.min(first, pixel % width);
      last = Math.max(last, (pixel % width) + 1);
      lowest = Math.floor(pixel / width) + 1;
    }
    const scale = width / window.innerWidth;
    return { left: first / scale, right: (width - last) / scale, bottom: (height - lowest) / scale };
  }, picture);
}

/** The place of the name. In the corner, the white on the left is at least ten times the white on the right. */
function placeOf({ left, right }: { left: number; right: number }): string {
  if (Math.abs(left - right) <= ROUNDING) return 'the middle';
  return left >= 10 * right ? 'the corner' : 'between them, as a name that is badly centred';
}

/** The size of the letters of the name, in pixels. */
async function lettersOf(page: Page): Promise<number> {
  return page.locator('.name').evaluate((name) => Number.parseFloat(getComputedStyle(name).fontSize));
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

for (const { screen, width, height, place } of SCREENS) {
  test(`on ${screen}, the name is in ${place} of the bottom edge, and nobody scrolls`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const ink = await white(page);
    expect(placeOf(ink)).toBe(place);
    expect(Math.abs(ink.bottom - ink.right)).toBeLessThanOrEqual(ROUNDING);
    const rest = await page.evaluate(() => {
      const { scrollWidth, scrollHeight } = document.documentElement;
      return { right: scrollWidth - window.innerWidth, bottom: scrollHeight - window.innerHeight };
    });
    expect(rest).toEqual({ right: 0, bottom: 0 });
  });
}

test('on the phone of the owner, the letters have the size that she set by hand', async ({ page }) => {
  await page.setViewportSize({ width: 411, height: 780 });
  expect(Math.abs((await lettersOf(page)) - 52)).toBeLessThanOrEqual(1);
});

test('on the computer of the owner, the name has the size and the distance to the edge that she set by hand', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1536, height: 702 });
  expect(Math.abs((await lettersOf(page)) - 110)).toBeLessThanOrEqual(1);
  expect(Math.abs((await white(page)).right - 46)).toBeLessThanOrEqual(ROUNDING);
});

test('the paper is white and the ink is black', async ({ page }) => {
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(page.locator('.name')).toHaveCSS('color', 'rgb(0, 0, 0)');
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
