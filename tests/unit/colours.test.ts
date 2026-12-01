import { readFileSync } from 'node:fs';

import { describe, expect, test } from 'vitest';

import { lines } from '../../src/data/lines.ts';
import { contrast, distance } from './colour.ts';

const css = readFileSync('src/styles/tokens.css', 'utf8');

/** The value of a token in a block of the styles, with each `var()` followed to its colour. */
function colourOf(token: string, block: string): string {
  const value = new RegExp(`--${token}:\\s*([^;]+);`).exec(block)?.[1]?.trim() ?? '';
  const inner = /^var\(--([\w-]+)\)$/.exec(value)?.[1];
  // A colour itself is in the first block of the file.
  return inner === undefined ? value : colourOf(inner, css);
}

const dark = css.slice(css.indexOf('@media (--dark)'));
const themes = [
  ['white paper', css.slice(0, css.indexOf('@media (--dark)'))],
  ['black paper', dark],
] as const;

describe('the method of the colour test', () => {
  test('black on white has the full contrast, and a colour has none on itself', () => {
    expect(contrast('#000', '#fff')).toBeCloseTo(21, 5);
    expect(contrast('#ffffff', '#000000')).toBeCloseTo(21, 5);
    expect(contrast('#38a017', '#38a017')).toBe(1);
  });

  test('red and green are far apart for full colour sight and near for a person without red or green cones', () => {
    expect(distance('#ff0000', '#00a000')).toBeGreaterThan(30);
    expect(distance('#d02020', '#6a8a00', 'deutan')).toBeLessThan(8);
    expect(distance('#000000', '#ffffff', 'protan')).toBeCloseTo(100, 0);
  });
});

describe.each(themes)('the colours on %s', (_, block) => {
  const paper = colourOf('paper', block);
  const colours = lines.map((line) => [line, colourOf(`line-${line}`, block)] as const);

  test('each line has its own colour', () => {
    for (const [line, colour] of colours) expect(colour, line).toMatch(/^#[0-9a-f]{6}$/);
    expect(new Set(colours.map(([, colour]) => colour)).size).toBe(lines.length);
  });

  test('the text has the contrast that WCAG 2 asks for at level AA, and the ink has much more', () => {
    expect(contrast(colourOf('ink', block), paper)).toBeGreaterThan(15);
    expect(contrast(colourOf('quiet', block), paper)).toBeGreaterThanOrEqual(4.5);
  });

  test('each line has a contrast of 3:1 at least with the paper', () => {
    for (const [line, colour] of colours) expect(contrast(colour, paper), line).toBeGreaterThanOrEqual(3);
  });

  test('each two lines are easy to tell apart with full colour sight', () => {
    for (const [first, a] of colours) {
      for (const [second, b] of colours) {
        if (first !== second) expect(distance(a, b), `${first} and ${second}`).toBeGreaterThanOrEqual(15);
      }
    }
  });

  test('two lines in neighbour lanes stay apart for a person who does not see red or green', () => {
    for (const [index, [line, colour]] of colours.entries()) {
      const next = colours[index + 1];
      if (!next) continue;
      for (const kind of ['protan', 'deutan'] as const) {
        expect(distance(colour, next[1], kind), `${line} and ${next[0]} (${kind})`).toBeGreaterThanOrEqual(8);
      }
    }
  });
});
