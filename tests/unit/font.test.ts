import subsetFont from 'subset-font';
import { describe, expect, test } from 'vitest';

import { cutFont } from '../../scripts/font.ts';
import { NAME } from '../../src/data/site.ts';

/** The tables of a font, each under its name of four letters, as the OpenType format has them. */
async function tablesOf(font: Buffer): Promise<Map<string, Buffer>> {
  const file = await subsetFont(font, NAME, { targetFormat: 'sfnt', preserveNameIds: [0, 13, 14] });
  const count = file.readUInt16BE(4);
  return new Map(
    Array.from({ length: count }, (_, index) => {
      const row = 12 + index * 16;
      const start = file.readUInt32BE(row + 8);
      return [file.toString('latin1', row, row + 4), file.subarray(start, start + file.readUInt32BE(row + 12))];
    }),
  );
}

describe('the font of the site', () => {
  test('it has one weight: the light one that the owner chose', async () => {
    const tables = await tablesOf(await cutFont(NAME));
    expect(tables.get('OS/2')?.readUInt16BE(4)).toBe(268);
    // A font with this table has more than one weight.
    expect(tables.has('fvar')).toBe(false);
  });

  test('it has the letters of the text and no other, so a phone loads it at once', async () => {
    const font = await cutFont(NAME);
    expect(font.byteLength).toBeLessThan(2000);
    expect((await cutFont(`${NAME}?`)).byteLength).toBeGreaterThan(font.byteLength);
  });

  test('it keeps its copyright and its licence, as the licence of Inter asks', async () => {
    const names = (await tablesOf(await cutFont(NAME))).get('name');
    for (const text of ['The Inter Project Authors', 'SIL Open Font License']) {
      // A font writes each letter of its names in two bytes, the high byte first.
      expect(names?.includes(Buffer.from(text, 'utf16le').swap16())).toBe(true);
    }
  });

  test('each build makes the same file, byte for byte', async () => {
    expect((await cutFont(NAME)).equals(await cutFont(NAME))).toBe(true);
  });
});
