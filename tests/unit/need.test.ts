import { describe, expect, test } from 'vitest';

import { need } from '../../src/lib/need.ts';

describe('need', () => {
  test('a value that exists comes back, also when it is zero, empty or null', () => {
    expect(need('text', 'A text')).toBe('text');
    expect(need(0, 'A number')).toBe(0);
    expect(need('', 'A text')).toBe('');
    expect(need(null, 'A value')).toBeNull();
  });

  test('a missing value is an error that names the value', () => {
    expect(() => need(undefined, 'The row of the stop "lumi"')).toThrow('The row of the stop "lumi" is missing.');
  });
});
