/**
 * The state of the map today. The page that the build makes knows no date, so it is the same on each day.
 * This script reads the clock of the reader and gives each stop its state.
 */
import { shareAt, stateAt } from '../lib/time.ts';
import { all, required, spanOf } from './dom.ts';

/**
 * Gives each stop its state at the moment `now`: finished, running or planned.
 * A running stop with an end also gets the share of its time that has passed. Its mark shows the share.
 */
export function showToday(map: HTMLElement, now: number): void {
  for (const stop of all<HTMLElement>('[data-stop]', map)) {
    const span = spanOf(stop);
    const state = stateAt(span, now);
    const share = shareAt(span, now);

    stop.dataset.state = state;
    if (share === undefined) {
      delete stop.dataset.share;
      stop.style.removeProperty('--share');
    } else {
      stop.dataset.share = share.toFixed(2);
      stop.style.setProperty('--share', share.toFixed(3));
    }
    // A screen reader says the state in words: the mark is a drawing.
    required<HTMLElement>('[data-state-text]', stop).textContent = `, ${map.dataset[state] ?? state}`;
  }
  map.classList.add('is-live');
}
