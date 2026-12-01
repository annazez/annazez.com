import { describe, expect, test } from 'vitest';

import { BUSINESS, EMAIL, LINKEDIN, NAME, REPOSITORY, SITE } from '../../src/data/site.ts';
import { dictionaries } from '../../src/i18n/index.ts';
import { locales } from '../../src/i18n/locales.ts';
import {
  absolute,
  aiCatalog,
  ardManifest,
  catalogEntries,
  llmsText,
  profileData,
  profileJson,
  profileJsonLd,
  profileMd,
  profileText,
} from '../../src/lib/agents.ts';
import { businessText, profile } from '../../src/lib/profile.ts';

/** Paths of the site that exist after a build. */
const BUILT = ['/', '/cs/', '/profile.md', '/cs/profile.md', '/profile.json', '/cs/profile.json', '/llms.txt'];
const exists = (address: string): boolean => {
  if ([REPOSITORY, LINKEDIN, `mailto:${EMAIL}`].includes(address)) return true;
  const { origin, pathname } = new URL(address);
  return origin === SITE && BUILT.includes(pathname);
};

describe('addresses', () => {
  test('a path becomes a full address of the site', () => {
    expect(absolute('/cs/')).toBe(`${SITE}/cs/`);
    expect(profileMd('en')).toBe('/profile.md');
    expect(profileMd('cs')).toBe('/cs/profile.md');
    expect(profileJson('en')).toBe('/profile.json');
    expect(profileJson('cs')).toBe('/cs/profile.json');
  });
});

describe('llms.txt', () => {
  const text = llmsText();
  const lines = text.split('\n');
  const linkLines = lines.filter((line) => line.startsWith('- '));

  test('it has the form of llmstxt.org: one title, a summary in a quote, then sections of links', () => {
    expect(lines[0]).toBe(`# ${NAME}`);
    expect(lines.filter((line) => line.startsWith('# '))).toHaveLength(1);
    expect(lines[2]).toMatch(/^> \S/);
    expect(lines.filter((line) => line.startsWith('## '))).toEqual(['## Profile', '## Contact', '## Optional']);
    expect(lines.filter((line) => /^#{3,}/.test(line))).toEqual([]);
    expect(text.endsWith('\n')).toBe(true);
  });

  test('each item of a list is one link with a full address that exists', () => {
    expect(linkLines).toHaveLength(9);
    for (const line of linkLines) {
      const match = /^- \[([^\]]+)\]\(((?:https:\/\/|mailto:)[^)\s]+)\)(: \S.*)?$/.exec(line);
      expect(match, line).not.toBeNull();
      expect(exists(match?.[2] ?? ''), line).toBe(true);
    }
  });

  test('it gives the profile as Markdown first, and it names the one contact address', () => {
    expect(linkLines[0]).toContain(`${SITE}/profile.md`);
    expect(text).toContain(`(mailto:${EMAIL})`);
    expect(text).toContain(`(${LINKEDIN})`);
  });

  test('it has ordinary spaces only', () => {
    expect(text).not.toContain('\u00a0');
  });
});

describe.each(locales)('the profile as Markdown (%s)', (locale) => {
  const text = profileText(locale);
  const t = dictionaries[locale];
  const { lines, stops } = profile(locale);

  test('it starts with the name, the lead, the offer and the two ways to reach the owner', () => {
    const [title, , lead, , offer] = text.split('\n');
    expect(title).toBe(`# ${NAME}`);
    expect(lead).toBe(`> ${t.sign.lead}`);
    expect(offer).toBe(t.sign.offer);
    expect(text.match(/^# /gm)).toHaveLength(1);
    expect(text).toContain(`- LinkedIn: ${LINKEDIN}`);
    expect(text).toContain(`- E-mail: ${EMAIL}`);
  });

  test('it gives the business data of the owner in one line, as the foot of the page does', () => {
    const line = text.split('\n').find((item) => item.includes(BUSINESS.id)) ?? '';
    expect(line).toBe(`- ${businessText(locale).replaceAll('\u00a0', ' ')}`);
    for (const fact of [NAME, ...Object.values(BUSINESS)]) expect(line).toContain(fact);
  });

  test('it has one section for the lines and one for the stops', () => {
    expect(text.match(/^## .+$/gm)).toEqual([`## ${t.map.lines}`, `## ${t.map.stops}`]);
  });

  test('each line and each stop has its heading, in the order of the page', () => {
    expect(text.match(/^### .+$/gm)).toEqual([
      ...lines.map(({ id }) => `### ${t.lines[id].name}`),
      ...stops.map(({ id }) => `### ${t.stops[id].title}`),
    ]);
  });

  test('each skill of each line is an item of a list', () => {
    for (const { id } of lines) for (const skill of t.lines[id].skills) expect(text).toContain(`- ${skill}\n`);
  });

  test('each stop gives its place, its years, its kind, its lines, its skills, its link and its text', () => {
    // The text of the stops, cut at each heading of a stop: one part for each stop, in the order of the page.
    const parts = text
      .slice(text.indexOf(`## ${t.map.stops}`))
      .split(/^### /m)
      .slice(1);
    expect(parts).toHaveLength(stops.length);
    for (const [index, { id, years, kind, lines: own, link }] of stops.entries()) {
      const words = t.stops[id];
      expect((parts[index] ?? '').trim().split('\n'), id).toEqual([
        words.title,
        '',
        `- ${words.place}`,
        `- ${years.replaceAll('\u00a0', ' ')}`,
        `- ${t.kinds[kind]}`,
        `- ${t.map.lines}: ${own.map((line) => t.lines[line].name).join(', ')}`,
        ...(words.skills.length > 0 ? [`- ${t.map.skills}: ${words.skills.join(', ')}`] : []),
        ...(link === undefined ? [] : [`- ${link}`]),
        '',
        words.text,
      ]);
    }
    expect(stops.some(({ link }) => link !== undefined)).toBe(true);
  });

  test('a stop without skills has no empty list of skills', () => {
    expect(text).not.toMatch(new RegExp(`^- ${t.map.skills}: *$`, 'm'));
    const bare = stops.filter(({ skills }) => skills.length === 0);
    const lists = text.match(new RegExp(`^- ${t.map.skills}: .+$`, 'gm')) ?? [];
    expect(lists).toHaveLength(stops.length - bare.length);
  });

  test('it has ordinary spaces only, and it ends with one line break', () => {
    expect(text).not.toContain('\u00a0');
    expect(text.endsWith('.\n')).toBe(true);
    expect(text).not.toMatch(/\n{3,}/);
  });
});

describe.each(locales)('the profile as JSON (%s)', (locale) => {
  const data = profileData(locale);
  const t = dictionaries[locale];
  const { lines, stops } = profile(locale);

  test('it gives the name, the lead, the offer, the two ways to reach the owner and the address of the page', () => {
    expect(data).toMatchObject({
      name: NAME,
      about: t.sign.lead,
      offer: t.sign.offer,
      linkedin: LINKEDIN,
      email: EMAIL,
      page: `${SITE}${locale === 'cs' ? '/cs/' : '/'}`,
    });
  });

  test('it gives the business data of the owner as the public register has them', () => {
    expect(data.business).toEqual({ ...BUSINESS });
    expect(data.business.id).toMatch(/^\d{8}$/);
  });

  test('it has each line with its name, its skills and the number of its stops', () => {
    expect(data.lines).toEqual(
      lines.map(({ id }) => ({
        line: id,
        name: t.lines[id].name,
        skills: [...t.lines[id].skills],
        stops: stops.filter(({ lines: own }) => own.includes(id)).length,
      })),
    );
  });

  test('it has each stop in the order of the page, with its dates and its words', () => {
    expect(data.stops.map(({ stop }) => stop)).toEqual(stops.map(({ id }) => id));
    for (const [index, { id, start, end, kind, lines: own, link }] of stops.entries()) {
      const stop = data.stops[index];
      expect(stop, id).toMatchObject({
        stop: id,
        title: t.stops[id].title,
        place: t.stops[id].place,
        kind: t.kinds[kind],
        start,
        lines: [...own],
        skills: [...t.stops[id].skills],
        text: t.stops[id].text,
      });
      // A stop that goes on has no end, and a stop without a link has no link: the key is not there.
      if (end === undefined) expect(stop, id).not.toHaveProperty('end');
      else expect(stop?.end, id).toBe(end);
      if (link === undefined) expect(stop, id).not.toHaveProperty('link');
      else expect(stop?.link, id).toBe(link);
    }
  });

  test('it is data that JSON can hold, with ordinary spaces only', () => {
    const text = JSON.stringify(data);
    expect(JSON.parse(text)).toEqual(data);
    expect(text).not.toContain('\u00a0');
    expect(text).not.toContain('\\u00a0');
  });
});

describe('the catalogue of resources', () => {
  const entries = catalogEntries();

  test('each entry has a unique identifier of the site, a media type and an address that exists', () => {
    expect(entries.length).toBeGreaterThan(0);
    expect(new Set(entries.map(({ identifier }) => identifier)).size).toBe(entries.length);
    for (const { identifier, displayName, type, url, description, representativeQueries } of entries) {
      expect(identifier).toMatch(/^urn:air:annazez\.com:[a-z]+:[a-z-]+$/);
      expect(displayName).toContain(NAME);
      // An extension type of the kind `application/…` is valid in a catalogue. Markdown is there for agent skills only.
      expect(type).toBe('application/json');
      expect(exists(url), url).toBe(true);
      expect(description.length).toBeGreaterThan(60);
      expect(representativeQueries.length).toBeGreaterThanOrEqual(2);
      expect(representativeQueries.length).toBeLessThanOrEqual(5);
      for (const query of representativeQueries) expect(query).toMatch(/\?$/);
    }
  });

  test('the catalogue has an entry for the profile of each language', () => {
    expect(entries.map(({ url }) => url)).toEqual(locales.map((locale) => absolute(profileJson(locale))));
  });

  test('the manifest has the entries only, and the older form adds its version and the name of the host', () => {
    expect(ardManifest()).toEqual({ entries });
    expect(aiCatalog()).toEqual({ specVersion: '1.0', host: { displayName: NAME }, entries });
  });
});

describe.each(locales)('structured data of the page (%s)', (locale) => {
  const data = profileJsonLd(locale) as Record<string, unknown>;
  const person = data.mainEntity as Record<string, unknown>;

  test('the page is the profile page of one person, in its language and at its address', () => {
    expect(data).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      '@id': `${SITE}${locale === 'cs' ? '/cs/' : '/'}`,
      url: `${SITE}${locale === 'cs' ? '/cs/' : '/'}`,
      inLanguage: locale,
      name: dictionaries[locale].meta.title,
      description: dictionaries[locale].meta.description,
    });
  });

  test('the English page names its translation, and the Czech page names its original', () => {
    if (locale === 'en') expect(data.workTranslation).toEqual([{ '@id': `${SITE}/cs/` }]);
    else expect(data.translationOfWork).toEqual([{ '@id': `${SITE}/` }]);
    expect('workTranslation' in data).toBe(locale === 'en');
    expect('translationOfWork' in data).toBe(locale === 'cs');
  });

  test('the person is the same in each language, with the two ways to reach her', () => {
    expect(person).toMatchObject({
      '@type': 'Person',
      '@id': `${SITE}/#person`,
      name: NAME,
      url: `${SITE}/`,
      email: `mailto:${EMAIL}`,
      sameAs: [LINKEDIN],
    });
    expect(person.description).toBe(dictionaries[locale].sign.lead);
    // The page names no language that the owner speaks, so the structured data names none.
    expect(person).not.toHaveProperty('knowsLanguage');
  });

  test('the person knows each skill of the lines, one time each', () => {
    const skills = person.knowsAbout as string[];
    const all = Object.values(dictionaries[locale].lines).flatMap((line) => line.skills);
    expect(skills).toEqual([...new Set(all)]);
    expect(new Set(skills).size).toBe(skills.length);
  });

  test('the data has ordinary spaces only', () => {
    expect(JSON.stringify(data)).not.toContain('\u00a0');
  });
});
