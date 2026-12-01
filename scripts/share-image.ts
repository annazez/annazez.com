/**
 * Makes the picture that an app shows for a link to the site (Open Graph): public/share/annazez-<language>.png.
 *
 * Usage: pnpm run share:image
 *
 * The picture is a screenshot of the top of the page in Chromium, 1200 × 630 pixels, on white paper.
 * It shows the sign and the lines of the map. The lines go on to the edge of the picture, without the stops:
 * so a new stop needs no new picture.
 * It shows the page without its script: the page that knows no date, so the picture is right on each day.
 * The script also writes src/data/share-image.json with the signature of the page (see signature.ts).
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import { chromium } from '@playwright/test';
import { build, preview } from 'astro';

import { SHARE } from '../src/data/site.ts';
import { locales, localePath } from '../src/i18n/locales.ts';
import { NOT_IN_PICTURE, pageSignature } from './signature.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const PORT = 4397;
/** A picture of a few flat colours is small. A large file loads slowly in a chat app. */
const MAX_BYTES = 300 * 1024;

await build({ root, logLevel: 'warn', force: true });
const server = await preview({ root, logLevel: 'warn', server: { host: '127.0.0.1', port: PORT } });
const browser = await chromium.launch();
const record: Record<string, { signature: string }> = {};

try {
  await mkdir(new URL('../public/share/', import.meta.url), { recursive: true });

  for (const locale of locales) {
    const page = await browser.newPage({
      viewport: { width: SHARE.width, height: SHARE.height },
      deviceScaleFactor: 1,
      colorScheme: 'light',
      reducedMotion: 'reduce',
    });
    // The picture shows the page that the build made, before the script of the page gives it the day of the reader.
    await page.route('**/*.js', (route) => route.abort());
    await page.goto(`http://127.0.0.1:${PORT}${localePath(locale, '/')}`, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    // The picture shows no control and no stop. A hidden part keeps its place, so the lines stay where the page has them.
    // The content policy of the page forbids a new style element. A property of an element is not a style element.
    await page.locator(`${NOT_IN_PICTURE.controls}, ${NOT_IN_PICTURE.stops}`).evaluateAll((nodes) => {
      for (const node of nodes) (node as HTMLElement).style.visibility = 'hidden';
    });

    const picture = await page.screenshot({ type: 'png' });
    if (picture.length > MAX_BYTES) {
      throw new Error(
        `The picture of the ${locale} page has ${Math.round(picture.length / 1024)} kB. The limit is 300 kB.`,
      );
    }
    const file = `public${SHARE.path(locale)}`;
    await writeFile(new URL(`../${file}`, import.meta.url), picture);
    record[locale] = { signature: await pageSignature(page) };
    console.log(`${file}: ${Math.round(picture.length / 1024)} kB`);
    await page.close();
  }

  await writeFile(new URL('../src/data/share-image.json', import.meta.url), `${JSON.stringify(record, null, 2)}\n`);
} finally {
  await browser.close();
  await server.stop();
}
