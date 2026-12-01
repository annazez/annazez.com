/**
 * The signature of the page: one hash of what the picture for shared links shows.
 * `scripts/share-image.ts` stores the signature of the page that it drew. A test compares it with the page of today,
 * so nobody can change the top of the page and forget the picture.
 */
import { createHash } from 'node:crypto';

import type { Page } from '@playwright/test';

/** The parts of the page that the picture does not show. `scripts/share-image.ts` hides them, and the signature leaves them out. */
export const NOT_IN_PICTURE = {
  /** The link to the other language is a control, and a picture has no controls. */
  controls: '.sign__languages',
  /** The texts and the marks of the stops: the picture shows the lines only, so a new stop needs no new picture. */
  stops: '.stops .stop__body, .stops .rail__mark, .stops .rail__link',
  /** The skills of a line show only after a click. The script of the page writes the day. */
  quiet: '.line__skills, [data-today]',
} as const;

/**
 * The words of the sign and of the lines, the order of the lines, and the colours of the page.
 * The stops, the key and the foot are not in the signature: the picture does not show them.
 */
export async function pageSignature(page: Page): Promise<string> {
  const content = await page.locator('.page').evaluate((root, hidden) => {
    const words = (selector: string): string => {
      const copy = root.querySelector(selector)?.cloneNode(true) as HTMLElement | undefined;
      for (const part of copy?.querySelectorAll(hidden) ?? []) part.remove();
      return (copy?.textContent ?? '').replace(/\s+/g, ' ').trim();
    };
    const lines = [...root.querySelectorAll<HTMLElement>('.line[data-line]')].map((line) => line.dataset.line ?? '');
    const style = getComputedStyle(document.documentElement);
    const colours = ['--paper', '--ink', '--quiet', ...lines.map((line) => `--line-${line}`)];
    return [
      words('.sign'),
      words('.map__intro'),
      words('.lines'),
      lines.join(' '),
      colours.map((name) => style.getPropertyValue(name).trim()).join(' '),
    ].join('\n');
  }, Object.values(NOT_IN_PICTURE).join(', '));
  return createHash('sha256').update(content).digest('hex');
}
