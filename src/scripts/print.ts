/**
 * The print form shows each stop open: paper has no click.
 * The script opens the stops before the browser prints, and then it closes the stops that were closed.
 */
import { all } from './dom.ts';

export function openForPrint(map: HTMLElement): void {
  let closed: HTMLDetailsElement[] = [];

  window.addEventListener('beforeprint', () => {
    closed = all<HTMLDetailsElement>('details:not([open])', map);
    for (const stop of closed) stop.open = true;
  });
  window.addEventListener('afterprint', () => {
    for (const stop of closed) stop.open = false;
    closed = [];
  });
}
