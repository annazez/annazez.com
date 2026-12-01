import { describe, expect, test } from 'vitest';

import { lines } from '../../src/data/lines.ts';
import { BUSINESS, NAME } from '../../src/data/site.ts';
import { stops, type StopId } from '../../src/data/stops.ts';
import { dictionaries } from '../../src/i18n/index.ts';
import { locales } from '../../src/i18n/locales.ts';
import { businessText, hostOf, profile } from '../../src/lib/profile.ts';
import { startOf, yearOf } from '../../src/lib/time.ts';
import { typeset } from '../../src/lib/typeset.ts';

const NBSP = '\u00a0';

describe.each(locales)('the content of the map (%s)', (locale) => {
  const view = profile(locale);

  test('it has each line in the order of the lanes, with its name and its skills', () => {
    expect(view.lines.map(({ id }) => id)).toEqual([...lines]);
    for (const { id, name, skills } of view.lines) {
      expect(name.replaceAll(NBSP, ' ')).toBe(dictionaries[locale].lines[id].name);
      expect(skills.map((skill) => skill.replaceAll(NBSP, ' '))).toEqual(dictionaries[locale].lines[id].skills);
      expect(skills.length, id).toBeGreaterThan(0);
    }
  });

  test('it has each stop one time, the newest first', () => {
    expect(view.stops.map(({ id }) => id).toSorted()).toEqual(Object.keys(stops).toSorted());
    const starts = view.stops.map(({ start }) => startOf(start));
    expect(starts).toEqual(starts.toSorted((a, b) => b - a));
    // The order is the same in each language.
    expect(view.stops.map(({ id }) => id)).toEqual(profile('en').stops.map(({ id }) => id));
  });

  test('a stop has the facts of the data and the words of the dictionary', () => {
    const words = dictionaries[locale];
    for (const stop of view.stops) {
      const { id } = stop;
      const facts: { kind: string; start: string; end?: string; link?: string } = stops[id];
      expect(stop, id).toMatchObject({ kind: facts.kind, start: facts.start });
      // A fact that the data does not have is not in the stop: no empty end, and no empty link.
      for (const key of ['end', 'link'] as const) {
        if (facts[key] === undefined) expect(stop, `${id}: ${key}`).not.toHaveProperty(key);
        else expect(stop[key], `${id}: ${key}`).toBe(facts[key]);
      }
      expect(stop.kindName, id).toBe(words.kinds[stop.kind]);
      for (const key of ['title', 'place', 'text'] as const) {
        expect(stop[key], `${id}: ${key}`).toBe(typeset(words.stops[id][key], locale));
      }
      expect(stop.skills, id).toEqual(words.stops[id].skills.map((skill) => typeset(skill, locale)));
    }
  });

  test('the lines of a stop come in the order of the lanes, with their names', () => {
    for (const { id, lines: own, lineNames } of view.stops) {
      expect(own.toSorted(), id).toEqual([...stops[id].lines].toSorted());
      expect(own, id).toEqual(lines.filter((line) => own.includes(line)));
      expect(lineNames, id).toEqual(own.map((line) => view.lines.find((item) => item.id === line)?.name));
    }
  });

  test('a stop that goes on says so with its first year, and the year stays with the word before it', () => {
    const open = view.stops.filter(({ end }) => end === undefined);
    expect(open.length).toBeGreaterThan(0);
    for (const { id, start, years } of open) {
      const word = locale === 'cs' ? `od roku${NBSP}` : `since${NBSP}`;
      expect(years, id).toBe(`${word}${yearOf(start)}`);
    }
    // A stop with an end gives its years only: one year, or two years with a dash.
    for (const { id, start, end, years } of view.stops) {
      if (end === undefined) continue;
      const [from, to] = [yearOf(start), yearOf(end)];
      expect(years, id).toBe(from === to ? String(from) : `${from}–${to}`);
    }
  });
});

describe('the data of the map', () => {
  const ids = Object.keys(stops) as StopId[];

  test('each line has a stop, and the map has room for each line', () => {
    for (const line of lines)
      expect(
        ids.some((id) => stops[id].lines.some((own) => own === line)),
        line,
      ).toBe(true);
    // The styles have eight lanes: see src/styles/map.css.
    expect(lines.length).toBeLessThanOrEqual(8);
    expect(new Set(lines).size).toBe(lines.length);
  });

  test('a stop has a date of the right form, and it does not end before it starts', () => {
    for (const id of ids) {
      const { start, end }: { start: string; end?: string } = stops[id];
      expect(start, id).toMatch(/^\d{4}(-(0[1-9]|1[0-2]))?$/);
      if (end === undefined) continue;
      expect(end, id).toMatch(/^\d{4}(-(0[1-9]|1[0-2]))?$/);
      expect(end.slice(0, 4) >= start.slice(0, 4), id).toBe(true);
    }
  });

  test('a stop names each of its lines one time', () => {
    for (const id of ids) expect(new Set(stops[id].lines).size, id).toBe(stops[id].lines.length);
  });

  test('the name of a stop can be the id of an element and a name in a tool', () => {
    for (const id of ids) expect(id).toMatch(/^[a-z][A-Za-z0-9]*$/);
  });
});

describe.each(locales)('the business data of the owner (%s)', (locale) => {
  const text = businessText(locale);

  test('one text gives her name, her identification number, her registered office and her register', () => {
    expect(text.startsWith(`${NAME}, `)).toBe(true);
    for (const fact of Object.values(BUSINESS)) expect(text.replaceAll(NBSP, ' '), fact).toContain(fact);
    expect(text).not.toContain('%');
    expect(text.endsWith('.')).toBe(true);
  });

  test('the number stays with its name, and the parts of the post code stay together', () => {
    expect(text).toContain(`${NBSP}${BUSINESS.id}`);
    expect(text).toContain(`702${NBSP}00`);
  });

  test('the data are the data of a self-employed person in the Czech register', () => {
    // The identification number has eight digits, and its last digit checks the first seven.
    const digits = Array.from(BUSINESS.id, Number);
    expect(digits).toHaveLength(8);
    const sum = digits.slice(0, 7).reduce((total, digit, index) => total + digit * (8 - index), 0);
    expect((11 - (sum % 11)) % 10).toBe(digits[7]);
    expect(BUSINESS.office).toMatch(/\d{3} \d{2} Ostrava$/);
  });
});

describe('the short text of a link', () => {
  test('it is the host of the address, without www', () => {
    expect(hostOf('https://runshift.cz/')).toBe('runshift.cz');
    expect(hostOf('https://www.example.com/a/b?c=d')).toBe('example.com');
    expect(hostOf('https://fajnovka.annazez.eu/cs/')).toBe('fajnovka.annazez.eu');
  });
});
