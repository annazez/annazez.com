import { readFileSync } from 'node:fs';

import { describe, expect, test } from 'vitest';

import { SITE } from '../../src/data/site.ts';
import config from '../../wrangler.json' with { type: 'json' };

/** The rules of public/_headers: a path on its own line, then indented `Name: value` lines. */
function rulesOf(text: string): Map<string, Map<string, string>> {
  const rules = new Map<string, Map<string, string>>();
  let current = new Map<string, string>();
  for (const line of text.split('\n')) {
    if (line.trim() === '' || line.trimStart().startsWith('#')) continue;
    if (!line.startsWith(' ')) {
      current = new Map();
      rules.set(line.trim(), current);
      continue;
    }
    const [name = '', ...value] = line.trim().split(':');
    current.set(name.toLowerCase(), value.join(':').trim());
  }
  return rules;
}

const rules = rulesOf(readFileSync('public/_headers', 'utf8'));
/** The headers that Cloudflare sends with each file. */
const sent = rules.get('/*') ?? new Map<string, string>();
const directives = (value = ''): string[] => value.split(';').map((directive) => directive.trim());

describe('the headers of the site (public/_headers)', () => {
  test('search engines can list the site', () => {
    expect(sent.has('x-robots-tag')).toBe(false);
    expect(readFileSync('public/robots.txt', 'utf8')).toMatch(/^User-agent: \*\nAllow: \/$/m);
  });

  test('no other site can show a page in a frame, change its base address or receive a form', () => {
    expect(directives(sent.get('content-security-policy')).toSorted()).toEqual([
      "base-uri 'none'",
      "form-action 'none'",
      "frame-ancestors 'none'",
    ]);
    expect(sent.get('x-frame-options')).toBe('DENY');
  });

  test('the policy in the header does not limit scripts and styles: each page does that with hashes', () => {
    expect(sent.get('content-security-policy')).not.toMatch(/default-src|script-src|style-src/);
  });

  test('the browser uses HTTPS for two years', () => {
    const [age, ...rest] = directives(sent.get('strict-transport-security'));
    expect(Number(age?.replace('max-age=', ''))).toBeGreaterThanOrEqual(2 * 365 * 24 * 60 * 60);
    expect(rest).toContain('includeSubDomains');
  });

  test('the browser does not guess a content type and sends no referrer', () => {
    expect(sent.get('x-content-type-options')).toBe('nosniff');
    expect(sent.get('referrer-policy')).toBe('no-referrer');
  });

  test('a page shares its process and its files with no other site', () => {
    expect(sent.get('cross-origin-opener-policy')).toBe('same-origin');
    expect(sent.get('cross-origin-resource-policy')).toBe('same-origin');
  });

  test('a page gets no sensor, camera, microphone, position, payment or USB device', () => {
    const features = (sent.get('permissions-policy') ?? '').split(',').map((feature) => feature.trim());
    expect(features.length).toBeGreaterThanOrEqual(8);
    for (const feature of features) expect(feature).toMatch(/^[a-z-]+=\(\)$/);
    // Tools for AI agents must stay possible.
    expect(sent.get('permissions-policy')).not.toMatch(/tools/);
  });

  test('a browser keeps a file of the build for one year, because its name changes with its content', () => {
    expect([...rules.keys()]).toEqual(['/*', '/_astro/*']);
    expect(rules.get('/_astro/*')).toEqual(new Map([['cache-control', 'public, max-age=31536000, immutable']]));
  });
});

describe('the Worker of Cloudflare (wrangler.json)', () => {
  test('it serves the site at the address of the site, and at no other address', () => {
    expect(config.routes).toEqual([{ pattern: new URL(SITE).host, custom_domain: true }]);
    expect(config.workers_dev).toBe(false);
    expect(config.preview_urls).toBe(false);
  });

  test('it runs no code: the site is the files of the build, and an address without a file gets the page for it', () => {
    expect(config).not.toHaveProperty('main');
    expect(config.assets).toEqual({ directory: './dist', not_found_handling: '404-page' });
  });

  test('the deploy tool sends no usage data', () => {
    expect(config.send_metrics).toBe(false);
  });
});
