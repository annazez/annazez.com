import { describe, expect, test } from 'vitest';

import { passRow, startRows, stopRows, type Row } from '../../src/lib/map.ts';

const lines = ['a', 'b', 'c'] as const;
type Line = (typeof lines)[number];

/** A row as text: one sign for each lane. `|` passes, `v` starts, `^` ends, `.` is no line; a capital sign has a mark. */
const SIGNS = { none: '.', start: 'v', through: '|', end: '^' } as const;
const drawn = ({ lanes, link }: Row<Line>): string =>
  lanes.map(({ segment, stop }) => (stop ? (segment === 'end' ? 'E' : 'X') : SIGNS[segment])).join('') +
  (link ? ` ${link[0]}-${link[1]}` : '');

describe('the rows above the stops', () => {
  test('each line starts in its own row, under the lines that started before it', () => {
    expect(startRows(lines).map(drawn)).toEqual(['v..', '|v.', '||v']);
  });

  test('no start row has a mark of a stop or a link', () => {
    for (const row of startRows(lines)) {
      expect(row.link).toBeUndefined();
      expect(row.lanes.every(({ stop }) => !stop)).toBe(true);
    }
  });

  test('the row between the starts and the stops lets each line pass', () => {
    expect(drawn(passRow(lines))).toBe('|||');
    expect(passRow(lines).lanes.map(({ line }) => line)).toEqual(['a', 'b', 'c']);
  });
});

describe('the rows of the stops', () => {
  const stops: { lines: Line[] }[] = [
    { lines: ['a', 'b'] },
    { lines: ['c'] },
    { lines: ['a', 'c'] },
    { lines: ['b'] },
    { lines: ['a'] },
  ];

  test('a line passes each row down to its last stop and ends there', () => {
    expect(stopRows(lines, stops).map(drawn)).toEqual(['XX| 0-1', '||X', 'X|E 0-2', '|E.', 'E..']);
  });

  test('a stop on one line has no link, and a stop on two or more lines links its first and last lane', () => {
    const rows = stopRows(lines, [{ lines: ['b'] }, { lines: ['a', 'b', 'c'] }]);
    expect(rows[0]?.link).toBeUndefined();
    expect(rows[1]?.link).toEqual([0, 2]);
  });

  test('the lines of a stop can come in each order: the lanes decide', () => {
    const [row] = stopRows(lines, [{ lines: ['c', 'a'] }, { lines: ['b'] }]);
    expect(row && drawn(row)).toBe('E|E 0-2');
  });

  test('a row without a mark has no link', () => {
    const [row] = stopRows(lines, [{ lines: [] }, { lines: ['a', 'b', 'c'] }]);
    expect(row && drawn(row)).toBe('|||');
  });

  test('a line without a stop is an error that names the line', () => {
    expect(() => stopRows(lines, [{ lines: ['a', 'c'] }])).toThrow('A stop on the line "b" is missing.');
  });
});
