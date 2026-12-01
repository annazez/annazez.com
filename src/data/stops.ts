/**
 * The stops of the map: each job, project, course, programme and award.
 * This file holds the facts that are the same in each language: the dates, the lines and the link.
 * The words of a stop are in `src/i18n/en.ts` and `src/i18n/cs.ts`, under the same name.
 *
 * A date is a year and a month (`2026-11`), or a year only (`2026`) if the month is not known.
 * A stop without `end` goes on. A stop with the same `start` and `end` is one event, such as an award.
 */
import type { LineId } from './lines.ts';

/** A year, or a year and a month: `2026` or `2026-11`. */
export type Moment = `${number}` | `${number}-${number}`;

export type Kind = 'work' | 'volunteering' | 'project' | 'study' | 'programme' | 'award';

export interface StopFacts {
  kind: Kind;
  start: Moment;
  end?: Moment;
  /** The lines of the stop, at least one. A stop on two or more lines connects them. */
  lines: readonly [LineId, ...LineId[]];
  /** The address of the thing itself, if it has a public page. */
  link?: `https://${string}`;
}

export const stops = {
  digiwell: { kind: 'work', start: '2026-11', lines: ['it', 'psychology'] },
  fajnovka: {
    kind: 'project',
    start: '2026-10',
    end: '2026-12',
    lines: ['ecology', 'it', 'business'],
    link: 'https://fajnovka.annazez.eu/',
  },
  climateFresk: { kind: 'work', start: '2026-09', lines: ['ecology'] },
  bizou: { kind: 'programme', start: '2026-09', end: '2026-12', lines: ['business'] },
  neomentor: {
    kind: 'programme',
    start: '2026-09',
    end: '2026-09',
    lines: ['inclusion'],
    link: 'https://neomentor.annazez.eu/',
  },
  impactHub: { kind: 'work', start: '2026-07', end: '2026-09', lines: ['communication'] },
  youthExchange: { kind: 'programme', start: '2026-07', end: '2026-07', lines: ['inclusion'] },
  summaBac: { kind: 'award', start: '2026-05', end: '2026-05', lines: ['business'] },
  runshift: { kind: 'work', start: '2026-01', lines: ['it', 'psychology'], link: 'https://runshift.cz/' },
  freelance: { kind: 'work', start: '2026', lines: ['it', 'business'] },
  telperion: {
    kind: 'work',
    start: '2025-11',
    lines: ['communication', 'ecology', 'it'],
    link: 'https://telperion.cz/',
  },
  workSkills: { kind: 'study', start: '2025-11', end: '2026-06', lines: ['business'] },
  lumi: { kind: 'project', start: '2025-10', lines: ['it', 'psychology', 'business'] },
  buddy: { kind: 'volunteering', start: '2025-09', lines: ['inclusion'] },
  psychology: { kind: 'study', start: '2025-09', end: '2028-06', lines: ['psychology'] },
  assistance: { kind: 'work', start: '2025-09', end: '2026-06', lines: ['inclusion'] },
  itnetwork: { kind: 'study', start: '2025-06', end: '2025-09', lines: ['it'] },
  amnesty: { kind: 'volunteering', start: '2025-05', lines: ['inclusion', 'communication'] },
  schoolMedia: { kind: 'work', start: '2023-11', end: '2025-06', lines: ['communication'] },
  oracle: { kind: 'study', start: '2023-06', end: '2023-06', lines: ['it'] },
  k2: { kind: 'study', start: '2023', end: '2024', lines: ['it'] },
  secondarySchool: { kind: 'study', start: '2021-09', end: '2025-06', lines: ['it'] },
} as const satisfies Record<string, StopFacts>;

export type StopId = keyof typeof stops;
