import { readFileSync } from 'node:fs';

import { expect, test } from 'vitest';

import config from '../../playwright.config.ts';

const projects = (config.projects ?? []).map(({ name = '' }) => name);
const enginesOf = (device: string): string[] =>
  projects.filter((name) => name.startsWith(`${device}-`)).map((name) => name.replace(`${device}-`, ''));

test('a phone and a computer have the same weight: each browser engine runs each test on both', () => {
  expect(enginesOf('computer')).toEqual(['chromium', 'firefox', 'webkit']);
  expect(enginesOf('phone')).toEqual(enginesOf('computer'));
  expect(projects).toHaveLength(6);
});

test('CI runs each of these projects', () => {
  const workflow = readFileSync('.github/workflows/ci.yml', 'utf8');
  const matrix = [...workflow.matchAll(/project: ([\w-]+),/g)].map(([, name]) => name);
  expect(matrix.toSorted()).toEqual(projects.toSorted());
});
