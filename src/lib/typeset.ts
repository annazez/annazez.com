/**
 * Typography rules that a writer must not do by hand.
 * All languages: a word stays with the year that follows it ("since 2026", "v roce 2025"), the groups of a number
 * stay together ("702 00"), and an abbreviation in capitals stays with its number ("IČO 29810141").
 * Czech: a one-letter preposition or conjunction stays with the next word, and a number stays with the word
 * that follows it ("208 hodin").
 */
import type { Locale } from '../i18n/locales.ts';

const NBSP = '\u00a0';
const WORD_AND_YEAR = /(\p{L}) (?=\d{4}(?!\d))/gu;
const NUMBER_AND_NUMBER = /(\d) (?=\d)/gu;
// The abbreviation can stand in brackets: "(IČO) 29810141".
const ABBREVIATION_AND_NUMBER = /(\p{Lu}{2}\)?) (?=\d)/gu;
// The lookbehind does not take the space before the word, so two one-letter words in a row both stay with the next word.
const ONE_LETTER_WORD = /(?<=^|[\s(„])([ksvzouai]) /giu;
const NUMBER_AND_WORD = /(\d) (?=\p{L})/gu;

export function typeset(text: string, locale: Locale): string {
  const shared = text
    .replace(WORD_AND_YEAR, `$1${NBSP}`)
    .replace(NUMBER_AND_NUMBER, `$1${NBSP}`)
    .replace(ABBREVIATION_AND_NUMBER, `$1${NBSP}`);
  if (locale !== 'cs') return shared;
  return shared.replace(ONE_LETTER_WORD, `$1${NBSP}`).replace(NUMBER_AND_WORD, `$1${NBSP}`);
}

/** Replaces each `%name` in a text with the value of that name. */
export function insert(text: string, values: Readonly<Record<string, string>>): string {
  return text.replace(/%(\w+)/g, (token, name: string) => {
    const value = values[name];
    if (value === undefined) throw new Error(`No value for "${token}" in text: ${text}`);
    return value;
  });
}
