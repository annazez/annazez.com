/**
 * The dates of a stop, and what they mean at a given moment.
 * Pure functions: the pages, the files for programs and the script of the page share them.
 * A page shows years only. The months give the order of the stops and their state today.
 */
import type { Moment } from '../data/stops.ts';
import { insert } from './typeset.ts';

/** When a stop starts and when it ends. A span without an end goes on. */
export interface Span {
  start: Moment;
  end?: Moment;
}

/** What a stop is at a given moment. */
export type State = 'planned' | 'running' | 'done';

function parts(moment: Moment): [year: number, month: number | undefined] {
  const [year = '', month] = moment.split('-');
  return [Number(year), month === undefined ? undefined : Number(month)];
}

export function yearOf(moment: Moment): number {
  return parts(moment)[0];
}

/** The first instant of a moment, in milliseconds. A year only starts in January. */
export function startOf(moment: Moment): number {
  const [year, month = 1] = parts(moment);
  return Date.UTC(year, month - 1, 1);
}

/** The first instant after a moment: the next month, or the next year for a year only. */
export function endOf(moment: Moment): number {
  const [year, month] = parts(moment);
  return month === undefined ? Date.UTC(year + 1, 0, 1) : Date.UTC(year, month, 1);
}

export function stateAt({ start, end }: Span, now: number): State {
  if (now < startOf(start)) return 'planned';
  if (end !== undefined && now >= endOf(end)) return 'done';
  return 'running';
}

/** The share of its time that a running stop with an end has used, from 0 to 1. Each other stop has no share. */
export function shareAt(span: Span, now: number): number | undefined {
  if (span.end === undefined || stateAt(span, now) !== 'running') return undefined;
  const from = startOf(span.start);
  return (now - from) / (endOf(span.end) - from);
}

/** The years of a stop for a reader: "2026", "2023–2025", or the `since` text with the first year for a stop that goes on. */
export function years({ start, end }: Span, since: string): string {
  const from = yearOf(start);
  if (end === undefined) return insert(since, { year: String(from) });
  const to = yearOf(end);
  return from === to ? String(from) : `${from}–${to}`;
}

/**
 * The order of the map: the stop that started last comes first.
 * Of two stops with the same start, the stop that goes on comes first, and then the stop that ends later.
 */
export function newestFirst(a: Span, b: Span): number {
  const byStart = startOf(b.start) - startOf(a.start);
  if (byStart !== 0) return byStart;
  const last = (span: Span): number => (span.end === undefined ? Infinity : endOf(span.end));
  // Two stops that go on have no order between them: Infinity minus Infinity is not a number.
  return last(a) === last(b) ? 0 : last(b) - last(a);
}
