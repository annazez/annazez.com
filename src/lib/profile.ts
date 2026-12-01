/**
 * The content of the map in one language: the lines and the stops, with their words and in their order.
 * The page, the files for programs and the structured data all read this one list.
 * The business data of the owner are here too: the foot of the page and the files for programs show them.
 */
import { lines, type LineId } from '../data/lines.ts';
import { BUSINESS, NAME } from '../data/site.ts';
import { stops, type Kind, type Moment, type StopFacts, type StopId } from '../data/stops.ts';
import { useDictionary } from '../i18n/index.ts';
import type { Locale } from '../i18n/locales.ts';
import { newestFirst, years } from './time.ts';
import { insert, typeset } from './typeset.ts';

export interface LineView {
  id: LineId;
  name: string;
  skills: readonly string[];
}

export interface StopView {
  id: StopId;
  kind: Kind;
  /** The name of the kind in the language of the page. */
  kindName: string;
  start: Moment;
  end?: Moment;
  /** The years of the stop as a reader sees them: "2026", "2023–2025" or "since 2026". */
  years: string;
  lines: readonly LineId[];
  /** The names of the lines of the stop, in the order of the lanes. */
  lineNames: readonly string[];
  link?: string;
  title: string;
  place: string;
  text: string;
  skills: readonly string[];
}

export interface Profile {
  lines: LineView[];
  /** The stops in the order of the map: the newest first. */
  stops: StopView[];
}

export function profile(locale: Locale): Profile {
  const t = useDictionary(locale);
  const facts = Object.entries(stops) as [StopId, StopFacts][];

  return {
    lines: lines.map((id) => ({ id, ...t.lines[id] })),
    stops: facts
      .toSorted(([, a], [, b]) => newestFirst(a, b))
      .map(([id, { kind, start, end, lines: own, link }]) => {
        // The lines of a stop come in the order of the lanes, in each place that shows them.
        const inLaneOrder = lines.filter((line) => own.includes(line));
        return {
          id,
          kind,
          kindName: t.kinds[kind],
          start,
          ...(end === undefined ? {} : { end }),
          years: typeset(years({ start, ...(end === undefined ? {} : { end }) }, t.map.since), locale),
          lines: inLaneOrder,
          lineNames: inLaneOrder.map((line) => t.lines[line].name),
          ...(link === undefined ? {} : { link }),
          ...t.stops[id],
        };
      }),
  };
}

/**
 * The business data of the owner as one text in one language: her name, her identification number,
 * her registered office and her entry in the trade register.
 */
export function businessText(locale: Locale): string {
  return typeset(insert(useDictionary(locale).foot.business, { name: NAME, ...BUSINESS }), locale);
}

/** The host of an address without `www.`: the short text of a link, for example `runshift.cz`. */
export function hostOf(address: string): string {
  return new URL(address).hostname.replace(/^www\./, '');
}
