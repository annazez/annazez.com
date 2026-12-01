/** Small DOM helpers that fail loudly: a missing element is a bug in the page, not a state to handle. */
import type { Moment } from '../data/stops.ts';
import type { Span } from '../lib/time.ts';

// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- The caller names the type of the element, as with querySelector.
export function required<T extends Element>(selector: string, root: ParentNode = document): T {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`Map: ${selector} is missing`);
  return element;
}

export function all<T extends Element>(selector: string, root: ParentNode = document): T[] {
  return Array.from(root.querySelectorAll<T>(selector));
}

/** The dates of a stop, from the attributes of its row. */
export function spanOf(stop: HTMLElement): Span {
  const { start = '', end } = stop.dataset;
  return { start: start as Moment, ...(end === undefined ? {} : { end: end as Moment }) };
}
