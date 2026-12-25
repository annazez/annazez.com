/**
 * Measures the page with Lighthouse, as a phone and as a computer, and fails if a score is below its limit.
 * The script builds the site first.
 *
 * Use: `pnpm run test:lighthouse`
 */
import { fileURLToPath } from 'node:url';

import { chromium } from '@playwright/test';
import { build, preview } from 'astro';
import { launch } from 'chrome-launcher';
import lighthouse, { desktopConfig, type Config, type Result } from 'lighthouse';

const root = fileURLToPath(new URL('..', import.meta.url));
const PORT = 4398;
const ORIGIN = `http://127.0.0.1:${PORT}`;

/** Each category must have the full score. */
const CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo', 'agentic-browsing'] as const;
const LIMIT = 1;
/** The page has no sentence yet, so it cannot have a description. This line goes away with the first sentence. */
const NOT_YET = ['meta-description'];
/** A lab number changes a little from run to run. The middle one of three runs is the result. */
const RUNS = 3;

const pages = ['/'];
const devices: readonly (readonly [name: string, config: Config | undefined])[] = [
  ['phone', undefined],
  ['computer', desktopConfig],
];

const middle = (values: readonly number[]): number =>
  values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)] ?? 0;

/** The audits of a category that do not have the full score, with their numbers. */
function weakAudits({ categories, audits }: Result, category: string): string[] {
  return (categories[category]?.auditRefs ?? [])
    .map(({ id }) => audits[id])
    .filter((audit) => audit?.score !== null && audit?.score !== undefined && audit.score < 1)
    .map((audit) => `${audit?.id ?? ''}${audit?.displayValue ? ` (${audit.displayValue})` : ''}`);
}

await build({ root, logLevel: 'warn' });
const server = await preview({ root, logLevel: 'warn', server: { host: '127.0.0.1', port: PORT } });
// Lighthouse uses the same Chromium as the browser tests. It opens only the pages of this project.
const chrome = await launch({ chromePath: chromium.executablePath(), chromeFlags: ['--headless=new', '--no-sandbox'] });
const failures: string[] = [];

try {
  for (const path of pages) {
    for (const [device, config] of devices) {
      const results: Result[] = [];
      for (let run = 0; run < RUNS; run += 1) {
        const outcome = await lighthouse(
          `${ORIGIN}${path}`,
          { port: chrome.port, logLevel: 'error', onlyCategories: [...CATEGORIES], skipAudits: NOT_YET },
          config,
        );
        if (!outcome) throw new Error(`Lighthouse gave no result for ${path}.`);
        results.push(outcome.lhr);
      }

      const scores = CATEGORIES.map((category) => {
        const score = middle(results.map(({ categories }) => categories[category]?.score ?? 0));
        if (score < LIMIT) {
          const weak = [...new Set(results.flatMap((result) => weakAudits(result, category)))];
          failures.push(`${path} (${device}) ${category}: ${Math.round(score * 100)}. Audits: ${weak.join(', ')}`);
        }
        return `${category} ${Math.round(score * 100)}`;
      });
      console.log(`${path.padEnd(6)} ${device.padEnd(8)} ${scores.join('  ')}`);
    }
  }
} finally {
  chrome.kill();
  await server.stop();
}

for (const failure of failures) console.error(`Below the limit: ${failure}`);
process.exitCode = failures.length === 0 ? 0 : 1;
