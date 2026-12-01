/**
 * A link to a stop, such as `/#lumi`, opens that stop: the reader of the link wants its text.
 * The browser already scrolls to the stop. An address that names no stop changes nothing.
 */
import { all } from './dom.ts';

export function openTarget(map: HTMLElement): void {
  const open = (): void => {
    const id = location.hash.slice(1);
    const stop = all<HTMLElement>('[data-stop]', map).find((row) => row.id === id);
    const body = stop?.querySelector('details');
    if (body) body.open = true;
  };

  open();
  window.addEventListener('hashchange', open);
}
