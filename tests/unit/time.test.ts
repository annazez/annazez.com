import { describe, expect, test } from 'vitest';

import { endOf, newestFirst, shareAt, startOf, stateAt, yearOf, years, type Span } from '../../src/lib/time.ts';

const at = (date: string): number => Date.parse(`${date}T12:00:00Z`);

describe('the dates of a stop', () => {
  test('a date with a month starts on the first day of the month and ends with the month', () => {
    expect(startOf('2026-11')).toBe(Date.UTC(2026, 10, 1));
    expect(endOf('2026-11')).toBe(Date.UTC(2026, 11, 1));
    // December ends with the year.
    expect(endOf('2026-12')).toBe(Date.UTC(2027, 0, 1));
    expect(yearOf('2026-11')).toBe(2026);
  });

  test('a date with a year only starts in January and ends with the year', () => {
    expect(startOf('2026')).toBe(Date.UTC(2026, 0, 1));
    expect(endOf('2026')).toBe(Date.UTC(2027, 0, 1));
    expect(yearOf('2026')).toBe(2026);
  });
});

describe('the state of a stop at a moment', () => {
  const course: Span = { start: '2025-06', end: '2025-09' };
  const job: Span = { start: '2026-01' };

  test('a stop is planned before its first day', () => {
    expect(stateAt(course, at('2025-05-31'))).toBe('planned');
    expect(stateAt(job, at('2025-12-31'))).toBe('planned');
  });

  test('a stop runs from its first day to the last day of its last month', () => {
    expect(stateAt(course, at('2025-06-01'))).toBe('running');
    expect(stateAt(course, at('2025-09-30'))).toBe('running');
    expect(stateAt(course, at('2025-10-01'))).toBe('done');
  });

  test('a stop without an end runs for all time', () => {
    expect(stateAt(job, at('2026-01-01'))).toBe('running');
    expect(stateAt(job, at('2099-01-01'))).toBe('running');
  });

  test('an event of one month runs in that month only', () => {
    const award: Span = { start: '2026-05', end: '2026-05' };
    expect(stateAt(award, at('2026-04-30'))).toBe('planned');
    expect(stateAt(award, at('2026-05-15'))).toBe('running');
    expect(stateAt(award, at('2026-06-01'))).toBe('done');
  });
});

describe('the share of its time that a stop has used', () => {
  const degree: Span = { start: '2025-09', end: '2028-06' };

  test('a running stop with an end has a share between 0 and 1', () => {
    expect(shareAt(degree, startOf('2025-09'))).toBe(0);
    const half = (startOf('2025-09') + endOf('2028-06')) / 2;
    expect(shareAt(degree, half)).toBe(0.5);
    expect(shareAt(degree, endOf('2028-06') - 1)).toBeCloseTo(1, 6);
  });

  test('a stop that is planned or finished has no share, and a stop without an end has none', () => {
    expect(shareAt(degree, at('2025-08-31'))).toBeUndefined();
    expect(shareAt(degree, at('2028-07-01'))).toBeUndefined();
    expect(shareAt({ start: '2026-01' }, at('2026-06-01'))).toBeUndefined();
  });
});

describe('the years of a stop for a reader', () => {
  test('a stop that goes on names its first year in the text of the language', () => {
    expect(years({ start: '2026-11' }, 'since %year')).toBe('since 2026');
    expect(years({ start: '2026' }, 'od roku %year')).toBe('od roku 2026');
  });

  test('a stop in one year names that year, and a longer stop names two years with a dash', () => {
    expect(years({ start: '2026-07', end: '2026-09' }, 'since %year')).toBe('2026');
    expect(years({ start: '2026-05', end: '2026-05' }, 'since %year')).toBe('2026');
    expect(years({ start: '2021-09', end: '2025-06' }, 'since %year')).toBe('2021–2025');
    expect(years({ start: '2023', end: '2024' }, 'since %year')).toBe('2023–2024');
  });
});

describe('the order of the map', () => {
  const sorted = (spans: Span[]): Span[] => spans.toSorted(newestFirst);

  test('the stop that started last comes first', () => {
    const old: Span = { start: '2021-09', end: '2025-06' };
    const mid: Span = { start: '2025-05' };
    const recent: Span = { start: '2026-11' };
    expect(sorted([old, recent, mid])).toEqual([recent, mid, old]);
  });

  test('a year only counts as its January', () => {
    const year: Span = { start: '2026' };
    const february: Span = { start: '2026-02' };
    const december: Span = { start: '2025-12' };
    expect(sorted([december, year, february])).toEqual([february, year, december]);
  });

  test('of two stops with the same start, the stop that goes on comes first, then the stop that ends later', () => {
    const open: Span = { start: '2025-09' };
    const long: Span = { start: '2025-09', end: '2028-06' };
    const short: Span = { start: '2025-09', end: '2026-03' };
    expect(sorted([short, long, open])).toEqual([open, long, short]);
    expect(sorted([long, open, short])).toEqual([open, long, short]);
  });

  test('two stops with the same dates keep the order of the data', () => {
    const first: Span = { start: '2026-01' };
    const second: Span = { start: '2026' };
    expect(newestFirst(first, second)).toBe(0);
    expect(sorted([first, second])[0]).toBe(first);
    const one: Span = { start: '2026-09', end: '2026-12' };
    const two: Span = { start: '2026-09', end: '2026-12' };
    expect(newestFirst(one, two)).toBe(0);
  });
});
