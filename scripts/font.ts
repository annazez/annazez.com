/**
 * Cuts the typeface of the site from the complete Inter: one weight, and only the letters that the site uses.
 * Inter has 2,937 signs in 352 kB. The name needs 9 letters, so a phone loads 1.5 kB.
 *
 * `astro.config.ts` cuts the font each time that the site is built, so a new text brings its letters with it.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import subsetFont from 'subset-font';

const INTER = fileURLToPath(import.meta.resolve('inter-ui/variable/InterVariable.woff2'));
const CUT = fileURLToPath(new URL('../.astro/inter-light.woff2', import.meta.url));

/** The axes of Inter: the light weight that the owner chose, and the shapes that Inter has for a large text. */
const LIGHT = { wght: 268, opsz: 32 };
/** The copyright, the licence and its address stay in the file, as the licence of Inter asks. */
const LEGAL_NAMES = [0, 13, 14];

/** The bytes of a font that has only the letters of the text. */
export async function cutFont(text: string): Promise<Buffer> {
  return subsetFont(await readFile(INTER), text, {
    targetFormat: 'woff2',
    variationAxes: LIGHT,
    preserveNameIds: LEGAL_NAMES,
    noLayoutClosure: true,
  });
}

/** Writes the font to a file that git does not keep, and gives its path. */
export async function writeFont(text: string): Promise<string> {
  await mkdir(dirname(CUT), { recursive: true });
  await writeFile(CUT, await cutFont(text));
  return CUT;
}
