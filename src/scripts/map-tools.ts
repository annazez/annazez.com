/** The tools of the map for an AI agent: read the lines and the stops, select one line, read the contact. */
import { EMAIL, LINKEDIN, NAME } from '../data/site.ts';
import { shareAt, stateAt } from '../lib/time.ts';
import { ALL_LINES, mapToolSpecs, nameFrom, plainText, type Tool } from '../lib/tools.ts';
import { all, required, spanOf } from './dom.ts';
import { selectLines } from './lines.ts';

/** The text of an element as an agent reads it. A missing element gives no text. */
const textOf = (selector: string, root: ParentNode): string =>
  plainText(root.querySelector(selector)?.textContent ?? '');

/** The items of a list on the page. Each item but the last has a comma for the eye. */
const itemsOf = (selector: string, root: ParentNode): string[] =>
  all(`${selector} > li`, root).map((item) => plainText(item.textContent).replace(/,$/, ''));

export function mapTools(map: HTMLElement): Tool[] {
  const lines = all<HTMLElement>('.line[data-line]', map);
  const stops = all<HTMLElement>('[data-stop]', map);
  const lineNames = lines.map((line) => line.dataset.line ?? '');
  const stopNames = stops.map((stop) => stop.dataset.stop ?? '');
  const specs = mapToolSpecs(lineNames, stopNames);

  const linesOf = (stop: HTMLElement): string[] =>
    all<HTMLElement>('.stop__lines [data-line]', stop).map((tag) => tag.dataset.line ?? '');
  /** The short form of a stop, with its state at this moment. */
  const summaryOf = (stop: HTMLElement) => {
    const span = spanOf(stop);
    const share = shareAt(span, Date.now());
    return {
      stop: stop.dataset.stop,
      title: textOf('.stop__title', stop),
      place: textOf('.stop__place', stop),
      years: textOf('.stop__years', stop),
      kind: textOf('.stop__kind', stop),
      lines: linesOf(stop),
      state: stateAt(span, Date.now()),
      ...(share === undefined ? {} : { share: Number(share.toFixed(2)) }),
    };
  };

  return [
    {
      ...specs.listLines,
      run: () => ({
        lines: lines.map((line) => ({
          line: line.dataset.line,
          name: textOf('.line__name', line),
          skills: itemsOf('.line__skills', line),
          stops: stops.filter((stop) => linesOf(stop).includes(line.dataset.line ?? '')).length,
        })),
      }),
    },
    {
      ...specs.listStops,
      run(input) {
        const line = input.line === undefined ? undefined : nameFrom(input, 'line', lineNames);
        return { stops: stops.filter((stop) => line === undefined || linesOf(stop).includes(line)).map(summaryOf) };
      },
    },
    {
      ...specs.getStop,
      run(input) {
        const stop = required<HTMLElement>(`[data-stop="${nameFrom(input, 'stop', stopNames)}"]`, map);
        const link = stop.querySelector<HTMLAnchorElement>('.stop__link')?.href;
        return {
          ...summaryOf(stop),
          text: textOf('.stop__text', stop),
          skills: itemsOf('.stop__skills', stop),
          ...(link === undefined ? {} : { link }),
        };
      },
    },
    {
      ...specs.showLine,
      run(input) {
        const line = nameFrom(input, 'line', [...lineNames, ALL_LINES]);
        selectLines(map, line === ALL_LINES ? [] : [line]);
        return {
          line,
          stops: all<HTMLElement>('[data-stop]', map).filter((stop) => stop.offsetParent !== null).length,
        };
      },
    },
    {
      ...specs.getContact,
      run: () => ({ name: NAME, linkedin: LINKEDIN, email: EMAIL }),
    },
  ];
}
