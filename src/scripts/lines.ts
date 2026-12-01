/**
 * The lines that the reader selected. The map shows them without a script: each line is a checkbox.
 * This script adds what a style cannot do. It keeps the selection in the address of the page (`?line=it`),
 * so a reader can share the map of one field. The link to the other language keeps the selection too.
 */
import { all, required } from './dom.ts';

/** The name of a selected line in the address of the page. One line gives one `line=`. */
const KEY = 'line';

const picksOf = (map: HTMLElement): HTMLInputElement[] => all<HTMLInputElement>('.line__pick', map);

/** Writes the selection to the address of the page and to the link to each other language. */
function writeAddress(map: HTMLElement): void {
  const selected = picksOf(map)
    .filter((pick) => pick.checked)
    .map((pick) => [KEY, pick.value]);
  const query = new URLSearchParams(selected).toString();
  const withQuery = (address: string): string => {
    const target = new URL(address);
    target.search = query;
    return target.href;
  };

  const here = withQuery(location.href);
  if (here !== location.href) history.replaceState(history.state, '', here);
  for (const link of all<HTMLAnchorElement>('a[hreflang]')) link.href = withQuery(link.href);
}

/** Selects the given lines and clears each other line. A name that is not a line selects nothing. */
export function selectLines(map: HTMLElement, lines: readonly string[]): void {
  for (const pick of picksOf(map)) pick.checked = lines.includes(pick.value);
  writeAddress(map);
}

/** Reads the lines from the address when the page opens. Then it writes each choice of the reader to the address. */
export function keepLines(map: HTMLElement): void {
  const wanted = new URLSearchParams(location.search).getAll(KEY);
  if (wanted.length > 0) selectLines(map, wanted);
  required<HTMLElement>('.lines', map).addEventListener('change', () => {
    writeAddress(map);
  });
}
