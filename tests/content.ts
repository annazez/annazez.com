/**
 * What the tests know about the content of the map.
 * A test checks how the page works. It reads here what the page holds: the lines, the stops and their dates.
 * So a new stop, a new date or a new text needs no change of a test.
 */
import { lines, type LineId } from '../src/data/lines.ts';
import { useDictionary, type Dictionary } from '../src/i18n/index.ts';
import type { Locale } from '../src/i18n/locales.ts';
import { profile, type Profile, type StopView } from '../src/lib/profile.ts';
import { endOf, shareAt, startOf, stateAt, type Span, type State } from '../src/lib/time.ts';
import { insert } from '../src/lib/typeset.ts';

export type { LineId, Locale, StopView };

/** The lines in the order of their lanes. */
export const LINES = lines;

/** The day of the tests. Each test gives it to the page, so the state of the map is the same on each day. */
export const TODAY = '2026-12-01T12:00:00Z';
/** That day as the page writes it. */
export const TODAY_TEXT: Record<Locale, string> = { en: '1 December 2026', cs: '1. prosince 2026' };

const maps: Record<Locale, Profile> = { en: profile('en'), cs: profile('cs') };
const words: Record<Locale, Dictionary> = { en: useDictionary('en'), cs: useDictionary('cs') };

/** The lines and the stops of the map in one language, as the page shows them. */
export const content = (locale: Locale = 'en'): Profile => maps[locale];
/** The texts of the page in one language. */
export const texts = (locale: Locale = 'en'): Dictionary => words[locale];

/** Each stop in the order of the map: the newest first. */
export const ALL: readonly StopView[] = maps.en.stops;
export const STOPS = ALL.length;

const DAY = 24 * 60 * 60 * 1000;
const moment = (instant: number): string => new Date(instant).toISOString();

/** The state of a stop at a moment: the day of the tests, if the test names no moment. */
export const stateOf = (stop: Span, at = TODAY): State => stateAt(stop, Date.parse(at));
/** The share of its time that an active stop with an end has used at a moment, as the page writes it. */
export function shareOf(stop: Span, at = TODAY): number | undefined {
  const share = shareAt(stop, Date.parse(at));
  return share === undefined ? undefined : Number(share.toFixed(2));
}
/** Text as a program gets it: ordinary spaces only. The page uses non-breaking spaces for the eye. */
export const plain = (text: string): string => text.replace(/\s+/g, ' ').trim();
/** The stops that are active at a moment. */
export const activeAt = (at = TODAY): StopView[] => ALL.filter((stop) => stateOf(stop, at) === 'running');
/** The number of stops that are active on the day of the tests. */
export const ACTIVE = activeAt().length;
/** The stops of a line, in the order of the map. */
export const on = (line: LineId): StopView[] => ALL.filter(({ lines: own }) => own.includes(line));
/** The first stop that is not on a line. */
export const off = (line: LineId): StopView =>
  example(`a stop that is not on the line "${line}"`, ({ lines: own }) => !own.includes(line));
/** The stops of one line or more, in the order of the map: a stop is there if one of its lines is. */
export const onAny = (lines: readonly LineId[]): StopView[] =>
  ALL.filter(({ lines: own }) => own.some((line) => lines.includes(line)));
/** The first line of a stop, in the order of the lanes. */
export const lineOf = ({ lines: own }: StopView): LineId => own[0] ?? LINES[0];
/** The lane of a line, from 1. */
export const laneOf = (line: LineId): number => lines.indexOf(line) + 1;

/** The moment when a given share of the time of a stop is over: 0.5 is the middle of the stop. */
export function partOf({ start, end = start }: Span, share: number): string {
  const from = startOf(start);
  return moment(from + (endOf(end) - from) * share);
}
/** The day before a stop starts. */
export const dayBefore = ({ start }: Span): string => moment(startOf(start) - DAY);
/** The day after a stop ends. A stop without an end has no such day: the test gets the day after its first month. */
export const dayAfter = ({ start, end = start }: Span): string => moment(endOf(end) + DAY);

/**
 * The first stop of the map that fits a rule. A test of one function of the page uses it as its example.
 * If the map has no such stop, the error says which example is missing.
 */
export function example(what: string, rule: (stop: StopView) => boolean): StopView {
  const found = ALL.find(rule);
  if (!found) throw new Error(`The tests need ${what}, and the map has no such stop. Add one, or change the test.`);
  return found;
}

/** The examples that many tests share. */
export const SAMPLE = {
  /** A stop that goes on, and that is active on the day of the tests. */
  open: example(
    'a stop without an end that is active on the day of the tests',
    (stop) => stop.end === undefined && stateOf(stop) === 'running',
  ),
  /** A stop that ends in a later month than it starts. */
  fixed: example(
    'a stop that ends in a later month than it starts',
    ({ start, end }) => end !== undefined && end !== start,
  ),
  /** A stop that is finished on the day of the tests. */
  done: example('a stop that is finished on the day of the tests', (stop) => stateOf(stop) === 'done'),
  /** A stop on two or more lines. */
  shared: example('a stop on two or more lines', ({ lines: own }) => own.length > 1),
  /** A stop on one line. */
  single: example('a stop on one line', ({ lines: own }) => own.length === 1),
  /** A stop with a link and with skills. */
  linked: example('a stop with a link and with skills', ({ link, skills }) => link !== undefined && skills.length > 0),
  /** The stop with the longest text: it shows first if a row is too narrow. */
  longest:
    ALL.toSorted((a, b) => b.text.length + b.place.length - (a.text.length + a.place.length))[0] ??
    example('a stop', () => true),
} as const;

/** The text under the key of the marks after the date: the number of the active stops and of all stops. */
export function tally(locale: Locale, running: number): string {
  const mark = '\u0000';
  const text = insert(texts(locale).map.today, { date: mark, running: String(running), total: String(STOPS) });
  return (text.split(mark)[1] ?? '').replace(/^\W+/, '');
}

/** A list as the page shows it: each item but the last has a comma. */
export const withCommas = (items: readonly string[]): string[] =>
  items.map((item, index) => (index < items.length - 1 ? `${item},` : item));
