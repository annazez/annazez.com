/**
 * Property tests: each test states a rule for all inputs, and fast-check tries many inputs to break it.
 * If it finds a failing input, it makes the input as small as it can and shows it.
 * The tests are for the pure functions where a list of examples is too short.
 */
import fc from 'fast-check';
import { describe, expect, test } from 'vitest';

import type { Moment } from '../../src/data/stops.ts';
import { stopRows } from '../../src/lib/map.ts';
import { endOf, newestFirst, shareAt, startOf, stateAt, years, type Span } from '../../src/lib/time.ts';
import { typeset } from '../../src/lib/typeset.ts';

const NBSP = '\u00a0';

/** A date of the data: a year, or a year and a month. */
const MONTHS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'] as const;
const moment = fc
  .tuple(fc.integer({ min: 1990, max: 2090 }), fc.option(fc.constantFrom(...MONTHS), { nil: undefined }))
  .map(([year, month]): Moment => (month === undefined ? `${year}` : `${year}-${month}`));
/** The dates of a stop: the end, if it has one, is not before the start. */
const span = fc
  .tuple(moment, fc.option(moment, { nil: undefined }))
  .map(([a, b]): Span =>
    b === undefined ? { start: a } : startOf(a) <= startOf(b) ? { start: a, end: b } : { start: b, end: a },
  );
const instant = fc.integer({ min: Date.UTC(1980, 0, 1), max: Date.UTC(2100, 0, 1) });
/** Text of the kind that the dictionaries hold: words, years, numbers and one-letter words. */
const text = fc
  .array(
    fc.constantFrom(
      'since',
      'od',
      'roku',
      '2026',
      '2025/26',
      'v',
      'a',
      's',
      'Ostravě',
      '208',
      'hodin',
      'R',
      '(C1)',
      'team.',
    ),
    {
      maxLength: 12,
    },
  )
  .map((parts) => parts.join(' '));

describe('properties of the dates', () => {
  test('a stop starts before it ends, and a stop is planned, then running, then finished', () => {
    fc.assert(
      fc.property(span, instant, instant, (stop, a, b) => {
        const [first, second] = [Math.min(a, b), Math.max(a, b)];
        const order = ['planned', 'running', 'done'];
        if (stop.end !== undefined) expect(startOf(stop.start)).toBeLessThan(endOf(stop.end));
        expect(order.indexOf(stateAt(stop, first))).toBeLessThanOrEqual(order.indexOf(stateAt(stop, second)));
      }),
    );
  });

  test('only a running stop with an end has a share, and the share is from 0 to 1 and never goes back', () => {
    fc.assert(
      fc.property(span, instant, instant, (stop, a, b) => {
        const [first, second] = [Math.min(a, b), Math.max(a, b)];
        const share = shareAt(stop, first);
        expect(share !== undefined).toBe(stop.end !== undefined && stateAt(stop, first) === 'running');
        if (share === undefined) return;
        expect(share).toBeGreaterThanOrEqual(0);
        expect(share).toBeLessThan(1);
        const later = shareAt(stop, second);
        if (later !== undefined) expect(later).toBeGreaterThanOrEqual(share);
      }),
    );
  });

  test('the years of a stop name its first year, and its last year if that is a different year', () => {
    fc.assert(
      fc.property(span, (stop) => {
        const shown = years(stop, 'since %year');
        expect(shown).toContain(stop.start.slice(0, 4));
        if (stop.end === undefined) expect(shown).toMatch(/^since \d{4}$/);
        else expect(shown).toMatch(stop.end.slice(0, 4) === stop.start.slice(0, 4) ? /^\d{4}$/ : /^\d{4}–\d{4}$/);
      }),
    );
  });

  test('the order of the map is one order: the newest stop is first in each list', () => {
    fc.assert(
      fc.property(fc.array(span, { maxLength: 20 }), (stops) => {
        const sorted = stops.toSorted(newestFirst);
        for (const [index, stop] of sorted.entries()) {
          const next = sorted[index + 1];
          if (next) expect(startOf(stop.start)).toBeGreaterThanOrEqual(startOf(next.start));
        }
        // A second sort changes nothing, and the order of two stops does not depend on the side.
        expect(sorted.toSorted(newestFirst)).toEqual(sorted);
        for (const stop of stops) expect(newestFirst(stop, stop)).toBe(0);
      }),
    );
  });
});

describe('properties of the map', () => {
  const lines = ['a', 'b', 'c', 'd'] as const;
  const stop = fc.record({ lines: fc.subarray([...lines], { minLength: 1 }) });
  /** A list of stops in which each line has a stop. */
  const stops = fc.array(stop, { maxLength: 15 }).map((list) => [...list, { lines: [...lines] }]);

  test('each line is one piece: it passes down to its last stop, ends there and never comes back', () => {
    fc.assert(
      fc.property(stops, (list) => {
        const rows = stopRows(lines, list);
        expect(rows).toHaveLength(list.length);
        for (const [lane] of lines.entries()) {
          const segments = rows.map((row) => row.lanes[lane]?.segment);
          expect(segments.join(' ')).toMatch(/^(through )*end( none)*$/);
          // The last mark of a line is at its end.
          const marks = rows.map((row) => row.lanes[lane]?.stop);
          expect(marks.lastIndexOf(true)).toBe(segments.indexOf('end'));
        }
      }),
    );
  });

  test('a row has a mark for each line of its stop, and a link from the first mark to the last', () => {
    fc.assert(
      fc.property(stops, (list) => {
        for (const [index, row] of stopRows(lines, list).entries()) {
          const marked = row.lanes.flatMap(({ stop: mark }, lane) => (mark ? [lane] : []));
          expect(marked.map((lane) => lines[lane])).toEqual(lines.filter((line) => list[index]?.lines.includes(line)));
          expect(row.link).toEqual(marked.length > 1 ? [marked[0], marked.at(-1)] : undefined);
        }
      }),
    );
  });
});

describe('properties of the typography', () => {
  test('the typography rules change only spaces, and a second run changes nothing more', () => {
    fc.assert(
      fc.property(text, fc.constantFrom('en' as const, 'cs' as const), (input, locale) => {
        const once = typeset(input, locale);
        expect(typeset(once, locale)).toBe(once);
        expect(once.replaceAll(NBSP, ' ')).toBe(input);
      }),
    );
  });
});
