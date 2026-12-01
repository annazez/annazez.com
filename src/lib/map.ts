/**
 * The model of the map: for each row, what each line does there.
 * The map is a column of rows. Each line has its lane, and each stop has its row.
 * Pure functions: the component draws what they say, and the unit tests check them.
 */
import { need } from './need.ts';

/**
 * What a line does in a row.
 * `start`: the line starts at the mark and goes down. `through`: it passes from the top to the bottom.
 * `end`: it comes from the top and ends at the mark. `none`: the line is not in this row.
 */
export type Segment = 'none' | 'start' | 'through' | 'end';

export interface Lane<Line extends string> {
  line: Line;
  segment: Segment;
  /** True if the row has a mark on this line. */
  stop: boolean;
}

export interface Row<Line extends string> {
  /** One lane for each line, from the left. */
  lanes: Lane<Line>[];
  /** The first and the last lane with a mark, from 0, for a stop on two or more lines. */
  link?: readonly [from: number, to: number];
}

/** The rows above the stops: each line starts in its own row, under the lines that started before it. */
export function startRows<Line extends string>(lines: readonly Line[]): Row<Line>[] {
  return lines.map((_, row) => ({
    lanes: lines.map((line, lane) => ({
      line,
      segment: lane < row ? 'through' : lane === row ? 'start' : 'none',
      stop: false,
    })),
  }));
}

/** A row without a stop, between the starts and the first stop: each line passes. */
export function passRow<Line extends string>(lines: readonly Line[]): Row<Line> {
  return { lanes: lines.map((line) => ({ line, segment: 'through', stop: false })) };
}

/**
 * One row for each stop, in the order of the stops. A line passes each row down to its last stop and ends there.
 * Each line needs one stop at least: a line without a stop has no place to end.
 */
export function stopRows<Line extends string>(
  lines: readonly Line[],
  stops: readonly { lines: readonly Line[] }[],
): Row<Line>[] {
  const last = lines.map((line) => {
    const index = stops.findLastIndex((stop) => stop.lines.includes(line));
    return need(index === -1 ? undefined : index, `A stop on the line "${line}"`);
  });

  return stops.map((stop, row) => {
    const lanes = lines.map((line, lane): Lane<Line> => {
      const end = need(last[lane], `The last stop of the line "${line}"`);
      return { line, segment: row < end ? 'through' : row === end ? 'end' : 'none', stop: stop.lines.includes(line) };
    });
    const marks = lanes.flatMap(({ stop: mark }, lane) => (mark ? [lane] : []));
    const [from, to] = [marks.at(0), marks.at(-1)];
    return from !== undefined && to !== undefined && from !== to ? { lanes, link: [from, to] as const } : { lanes };
  });
}
