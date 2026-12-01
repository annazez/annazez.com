import { describe, expect, test } from 'vitest';

import { dictionaries, useDictionary } from '../../src/i18n/index.ts';
import { locales } from '../../src/i18n/locales.ts';

/** Each text of a dictionary, with its place in the dictionary. */
function texts(node: unknown, place: string): [place: string, text: string][] {
  if (typeof node === 'string') return [[place, node]];
  if (Array.isArray(node)) return node.flatMap((item: unknown, index) => texts(item, `${place}[${index}]`));
  if (typeof node === 'object' && node !== null) {
    return Object.entries(node).flatMap(([key, value]) => texts(value, `${place}.${key}`));
  }
  return [];
}

/** The places of a dictionary without the items of its lists: a list can have a different length in each language. */
const places = (node: unknown): string[] => texts(node, '').map(([place]) => place.replace(/\[\d+\]$/, '[]'));

/** The most that a stop and a line can hold. */
const LIMITS = { title: 48, text: 240, sentences: 3, skills: 6, lineSkills: 12 } as const;

describe('texts of the page', () => {
  test('the two languages have the same texts', () => {
    expect([...new Set(places(dictionaries.cs))]).toEqual([...new Set(places(dictionaries.en))]);
  });

  for (const locale of locales) {
    const all = texts(dictionaries[locale], locale);

    test(`no text is empty, and no text has a space at its start or its end (${locale})`, () => {
      expect(all.length).toBeGreaterThan(150);
      expect(all.filter(([, text]) => text.trim() === '' || text !== text.trim()).map(([place]) => place)).toEqual([]);
    });

    test(`a writer types no non-breaking space: the typography rules add them (${locale})`, () => {
      expect(all.filter(([, text]) => text.includes('\u00a0')).map(([place]) => place)).toEqual([]);
    });

    test(`a sentence ends with a full stop, and a title or a name has none (${locale})`, () => {
      const sentences = all.filter(([place]) => /\.(text|lead|offer|intro|privacy|business|description)$/.test(place));
      expect(sentences.length).toBeGreaterThan(20);
      expect(sentences.filter(([, text]) => !text.endsWith('.')).map(([place]) => place)).toEqual([]);
      const labels = all.filter(([place]) => /\.(title|name|place)$/.test(place) || /\.skills\[\d+\]$/.test(place));
      expect(labels.filter(([, text]) => /[.,;:]$/.test(text)).map(([place]) => place)).toEqual([]);
    });

    test(`a skill has no comma: the page puts a comma between two skills (${locale})`, () => {
      const skills = all.filter(([place]) => /\.skills\[\d+\]$/.test(place));
      expect(skills.length).toBeGreaterThan(60);
      expect(skills.filter(([, text]) => text.includes(',')).map(([place]) => place)).toEqual([]);
    });

    // Content rule 4 of AGENTS.md: a long map hides its best stops, and a long text hides its point.
    test(`a stop is short, and a line has a short list of skills (${locale})`, () => {
      const { stops, lines } = dictionaries[locale];
      for (const [id, { title, text, skills }] of Object.entries(stops)) {
        expect(title.length, `${id}: letters of the title`).toBeLessThanOrEqual(LIMITS.title);
        expect(text.length, `${id}: letters of the text`).toBeLessThanOrEqual(LIMITS.text);
        expect(text.split(/(?<=[.!?])\s+/).length, `${id}: sentences`).toBeLessThanOrEqual(LIMITS.sentences);
        expect(skills.length, `${id}: skills`).toBeLessThanOrEqual(LIMITS.skills);
      }
      for (const [id, { skills }] of Object.entries(lines)) {
        expect(skills.length, `${id}: skills`).toBeLessThanOrEqual(LIMITS.lineSkills);
      }
    });

    test(`the texts of the page have the typography of the language (${locale})`, () => {
      const { map, stops } = useDictionary(locale);
      // The place for a value stays a place: the page puts the value in.
      expect(map.since).toContain('%year');
      expect(dictionaries[locale].foot.business).toMatch(/%name.+%id.+%office.+%register/);
      expect(stops.buddy.text).toContain(`${locale === 'cs' ? 'roce' : 'in'}\u00a02025/26`);
    });
  }

  test('Czech: a one-letter word stays with the next word', () => {
    expect(useDictionary('cs').sign.lead).toContain('z\u00a0Ostravy');
  });
});
