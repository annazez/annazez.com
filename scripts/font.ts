/**
 * Cuts the typeface of the site from the complete Inter: one weight, and only the letters that the site uses.
 * Inter has 2,937 signs in 352 kB. The name needs 9 letters, so a phone loads 1.5 kB.
 *
 * `astro.config.ts` cuts the font each time that the site is built, so a new text brings its letters with it.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import subsetFont from 'subset-font';

const INTER = fileURLToPath(import.meta.resolve('inter-ui/variable/InterVariable.woff2'));
const ROOT = new URL('../', import.meta.url);
/**
 * The cut font, in a folder that git does not keep. The path starts at the root of the project. Astro makes a hash of it
 * for the name of the typeface, so a full path gives other bytes to the page on each machine.
 */
const CUT = './.astro/inter-light.woff2';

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

/** Writes the font to its file, and gives the path from the root of the project. */
export async function writeFont(text: string): Promise<string> {
  const file = new URL(CUT, ROOT);
  await mkdir(new URL('./', file), { recursive: true });
  await writeFile(file, await cutFont(text));
  return CUT;
}
