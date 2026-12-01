/** Shared helpers of the end-to-end tests. */
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { expect, test as base, type Locator, type Page, type TestInfo } from '@playwright/test';

import { TODAY } from '../content.ts';

export { expect };

/**
 * The `test` of each test file. In the coverage run (`pnpm run test:coverage`), a test in Chromium records which
 * code of the page scripts ran, and writes one file. `scripts/coverage.ts` names the folder and adds the files up.
 * In each other run, a test records nothing.
 */
export const test = base.extend<{ scriptCoverage: undefined }>({
  scriptCoverage: [
    async ({ page, browserName, javaScriptEnabled }, use) => {
      const folder = process.env.COVERAGE_FOLDER;
      // A page without scripts runs no code, and Chromium refuses to measure it.
      if (folder === undefined || browserName !== 'chromium' || !javaScriptEnabled) {
        await use(undefined);
        return;
      }
      await page.coverage.startJSCoverage({ resetOnNavigation: false });
      await use(undefined);
      const scripts = await page.coverage.stopJSCoverage();
      // Only a script of the build has a map to its source. The measurement needs no other script.
      const built = scripts
        .filter(({ source }) => source?.includes('sourceMappingURL=') === true)
        .map(({ source, functions }) => ({ source, functions }));
      await mkdir(folder, { recursive: true });
      await writeFile(join(folder, `${randomUUID()}.json`), JSON.stringify(built));
    },
    { auto: true },
  ],
});

export {
  ACTIVE,
  activeAt,
  ALL,
  content,
  dayAfter,
  dayBefore,
  example,
  laneOf,
  lineOf,
  LINES,
  off,
  on,
  onAny,
  partOf,
  plain,
  SAMPLE,
  shareOf,
  stateOf,
  STOPS,
  tally,
  texts,
  TODAY_TEXT,
  withCommas,
} from '../content.ts';
export type { LineId, StopView } from '../content.ts';

export const LOCALES = ['en', 'cs'] as const;
export type Locale = (typeof LOCALES)[number];

export const home = (locale: Locale): string => (locale === 'en' ? '/' : `/${locale}/`);

/** True for the projects that emulate a phone: they show one column. */
export const isPhone = (info: TestInfo): boolean => info.project.name.startsWith('phone');

interface OpenOptions {
  locale?: Locale;
  /** The moment that the clock of the page shows. */
  now?: string;
  /** Motion on: transitions run. Off (the default) gives a still, repeatable page. */
  motion?: boolean;
  scheme?: 'light' | 'dark';
}

/** Opens the page on a fixed day and waits until its script has given each stop its state. */
export async function openMap(
  page: Page,
  { locale = 'en', now = TODAY, motion = false, scheme = 'light' }: OpenOptions = {},
): Promise<void> {
  await page.clock.setFixedTime(new Date(now));
  await page.emulateMedia({ reducedMotion: motion ? 'no-preference' : 'reduce', colorScheme: scheme });
  await page.goto(home(locale));
  await expect(map(page)).toHaveClass(/is-live/);
}

export const map = (page: Page): Locator => page.locator('[data-map]');
export const stops = (page: Page): Locator => page.locator('[data-stop]');
export const stop = (page: Page, name: string): Locator => page.locator(`[data-stop="${name}"]`);
/** The mark that selects a line: a checkbox. */
export const pick = (page: Page, line: string): Locator => page.locator(`.line__pick[value="${line}"]`);
/** The names of the stops that the reader sees, in the order of the page. */
export const shown = (page: Page): Promise<(string | undefined)[]> =>
  stops(page)
    .filter({ visible: true })
    .evaluateAll((rows) => rows.map((row) => (row as HTMLElement).dataset.stop));

/** Collects everything that must not happen on a healthy page. */
export function watchPage(page: Page): { problems: string[] } {
  const problems: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(`console: ${message.text()}`);
  });
  page.on('pageerror', (error) => problems.push(`error: ${error.message}`));
  page.on('requestfailed', (request) => problems.push(`failed: ${request.url()}`));
  page.on('request', (request) => {
    const { hostname } = new URL(request.url());
    if (hostname !== '127.0.0.1') problems.push(`third party: ${request.url()}`);
  });
  return { problems };
}
