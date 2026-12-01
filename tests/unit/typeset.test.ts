import { describe, expect, test } from 'vitest';

import { insert, typeset } from '../../src/lib/typeset.ts';

/** Shows each non-breaking space as a low line, so a person can read the expected text. */
const shown = (text: string): string => text.replaceAll('\u00a0', '_');

describe('typography rules', () => {
  test('a word stays with the year that follows it, in each language', () => {
    expect(shown(typeset('since 2026', 'en'))).toBe('since_2026');
    expect(shown(typeset('four students in 2025/26, and five in 2026/27', 'en'))).toBe(
      'four students in_2025/26, and five in_2026/27',
    );
    expect(shown(typeset('od roku 2026', 'cs'))).toBe('od roku_2026');
  });

  // The number of a house has four digits here, so it stays with its street as a year stays with its word.
  test('the groups of a number stay together, and an abbreviation stays with its number, in each language', () => {
    expect(shown(typeset('702 00 Ostrava, Czech Republic', 'en'))).toBe('702_00 Ostrava, Czech Republic');
    expect(shown(typeset('business ID (IČO) 29810141, registered office', 'en'))).toBe(
      'business ID (IČO)_29810141, registered office',
    );
    expect(shown(typeset('IČO 29810141, sídlo Sokolská třída 1263/24, 702 00 Ostrava', 'cs'))).toBe(
      'IČO_29810141, sídlo Sokolská třída_1263/24, 702_00_Ostrava',
    );
  });

  test('English: other numbers and words keep their ordinary spaces', () => {
    const text = 'A course of 208 hours for a team of three.';
    expect(typeset(text, 'en')).toBe(text);
  });

  test('Czech: a one-letter word stays with the next word', () => {
    expect(shown(typeset('V Ostravě a okolí (s dětmi) „k zastávce“', 'cs'))).toBe(
      'V_Ostravě a_okolí (s_dětmi) „k_zastávce“',
    );
  });

  test('Czech: two one-letter words in a row both stay with the next word', () => {
    expect(shown(typeset('studenty a s nimi i v Ostravě', 'cs'))).toBe('studenty a_s_nimi i_v_Ostravě');
  });

  test('Czech: a number stays with the word that follows it', () => {
    expect(shown(typeset('Kurz v rozsahu 208 hodin', 'cs'))).toBe('Kurz v_rozsahu 208_hodin');
  });

  test('Czech: a one-letter name of a skill at the end of a text stays as it is', () => {
    expect(typeset('R', 'cs')).toBe('R');
    expect(shown(typeset('REDCap a R', 'cs'))).toBe('REDCap a_R');
  });

  test('a text with non-breaking spaces stays as it is', () => {
    const text = 'od\u00a0roku\u00a02026';
    expect(typeset(text, 'cs')).toBe(text);
  });
});

describe('values in a text', () => {
  test('each %name takes the value of that name', () => {
    expect(
      insert('Today, %date. Active stops: %running of %total.', {
        date: '1 December 2026',
        running: '11',
        total: '22',
      }),
    ).toBe('Today, 1 December 2026. Active stops: 11 of 22.');
    expect(insert('%year–%year', { year: '2026' })).toBe('2026–2026');
  });

  test('a text without a name stays as it is', () => {
    expect(insert('All lines', {})).toBe('All lines');
  });

  test('a name without a value is an error that names it', () => {
    expect(() => insert('since %year', {})).toThrow('No value for "%year" in text: since %year');
  });
});
