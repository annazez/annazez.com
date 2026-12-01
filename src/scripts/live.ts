/**
 * The state of the map today. The page that the build makes knows no date, so it is the same on each day.
 * This script reads the clock of the reader: it gives each stop its state, and it writes the day under the key of the marks.
 */
import { languageTag, toLocale } from '../i18n/locales.ts';
import { shareAt, stateAt } from '../lib/time.ts';
import { insert } from '../lib/typeset.ts';
import { all, required, spanOf } from './dom.ts';

/**
 * Gives each stop its state at the moment `now`: finished, running or planned.
 * A running stop with an end also gets the share of its time that has passed. Its mark shows the share.
 */
export function showToday(map: HTMLElement, now: number): void {
  const stops = all<HTMLElement>('[data-stop]', map);
  let running = 0;

  for (const stop of stops) {
    const span = spanOf(stop);
    const state = stateAt(span, now);
    const share = shareAt(span, now);
    if (state === 'running') running += 1;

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

  const today = required<HTMLElement>('[data-today]', map);
  const date = new Intl.DateTimeFormat(languageTag[toLocale(document.documentElement.lang)], {
    dateStyle: 'long',
  }).format(now);
  today.textContent = insert(today.dataset.template ?? '', {
    date,
    running: String(running),
    total: String(stops.length),
  });
  map.classList.add('is-live');
}
