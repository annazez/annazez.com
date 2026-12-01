/**
 * What the site tells AI agents about itself: llms.txt, the profile as plain Markdown and as JSON,
 * the catalogue of resources (ARD) and structured data (JSON-LD).
 * All of it comes from the same texts and data as the pages, so it cannot go out of date.
 */
import type { LineId } from '../data/lines.ts';
import { BUSINESS, EMAIL, LINKEDIN, NAME, REPOSITORY, SITE } from '../data/site.ts';
import type { Moment, StopId } from '../data/stops.ts';
import { useDictionary } from '../i18n/index.ts';
import { defaultLocale, localePath, locales, type Locale } from '../i18n/locales.ts';
import { businessText, profile } from './profile.ts';

/** Full address of a path on the site. */
export const absolute = (path: string): string => new URL(path, SITE).href;

/** Text for a machine: ordinary spaces, no typography. */
const plain = (text: string): string => text.replaceAll('\u00a0', ' ');

/** The address of the profile of one language as Markdown. */
export const profileMd = (locale: Locale): string => localePath(locale, '/profile.md');
/** The address of the profile of one language as JSON. */
export const profileJson = (locale: Locale): string => localePath(locale, '/profile.json');

const SUMMARY =
  'Anna Zezulka is a full-stack developer and a psychology student from Ostrava, Czech Republic. She works on two research projects at the University of Ostrava, builds websites and web apps as a freelance developer, leads the PR of a climate NGO and develops an app for the mental well-being of students. She is open to new projects and collaboration.';

// llms.txt

/** The guide to the site for language models (https://llmstxt.org): one title, one summary, lists of links. */
export function llmsText(): string {
  const link = (name: string, address: string, note = ''): string =>
    `- [${name}](${address.startsWith('/') ? absolute(address) : address})${note && `: ${note}`}`;

  return [
    `# ${NAME}`,
    '',
    `> ${SUMMARY}`,
    '',
    'The site is one page: a map of her work. Each line of the map is a field, and each stop is a job, a project, a course, a programme or an award. The page is in English and in Czech.',
    '',
    '## Profile',
    '',
    link(
      'Profile as Markdown',
      profileMd('en'),
      'all lines and stops in one text file, the best form for a language model',
    ),
    link('Profile as JSON', profileJson('en'), 'the same lines and stops as data, with the dates of each stop'),
    link('The map as a page', '/'),
    link('LinkedIn profile', LINKEDIN, 'the full record of her work'),
    '',
    '## Contact',
    '',
    link('E-mail', `mailto:${EMAIL}`, 'the one contact address'),
    '',
    '## Optional',
    '',
    link('Profile in Czech as Markdown', profileMd('cs')),
    link('Profile in Czech as JSON', profileJson('cs')),
    link('The map in Czech', '/cs/'),
    link('Source code', REPOSITORY),
    '',
  ].join('\n');
}

// The profile as Markdown

/** The full content of the map in one language as one Markdown text. */
export function profileText(locale: Locale): string {
  const t = useDictionary(locale);
  const { lines, stops } = profile(locale);
  const list = (items: readonly string[]): string => items.map((item) => `- ${plain(item)}`).join('\n');

  const head = [
    `# ${NAME}`,
    `> ${plain(t.sign.lead)}`,
    plain(t.sign.offer),
    list([`LinkedIn: ${LINKEDIN}`, `E-mail: ${EMAIL}`, businessText(locale)]),
  ];
  const fields = lines.flatMap(({ name, skills }) => [`### ${plain(name)}`, list(skills)]);
  const places = stops.flatMap(({ title, place, years, kindName, lineNames, skills, link, text }) => [
    `### ${plain(title)}`,
    list([
      place,
      years,
      kindName,
      `${t.map.lines}: ${lineNames.join(', ')}`,
      ...(skills.length > 0 ? [`${t.map.skills}: ${skills.join(', ')}`] : []),
      ...(link === undefined ? [] : [link]),
    ]),
    plain(text),
  ]);

  return `${[...head, `## ${plain(t.map.lines)}`, ...fields, `## ${plain(t.map.stops)}`, ...places].join('\n\n')}\n`;
}

// The profile as JSON

/** The content of the map in one language as data. The names of the keys are the names in the tools of the page. */
export interface ProfileData {
  name: string;
  about: string;
  /** What the owner offers to a visitor. */
  offer: string;
  linkedin: string;
  email: string;
  /** The business data of the owner from the public register: her identification number, her office, her register. */
  business: { id: string; office: string; register: string };
  /** The address of the page with the same content. */
  page: string;
  lines: { line: LineId; name: string; skills: string[]; stops: number }[];
  /** The stops in the order of the map: the newest first. A stop without `end` goes on. */
  stops: {
    stop: StopId;
    title: string;
    place: string;
    kind: string;
    start: Moment;
    end?: Moment;
    years: string;
    lines: LineId[];
    skills: string[];
    text: string;
    link?: string;
  }[];
}

export function profileData(locale: Locale): ProfileData {
  const { sign } = useDictionary(locale);
  const { lines, stops } = profile(locale);

  return {
    name: NAME,
    about: plain(sign.lead),
    offer: plain(sign.offer),
    linkedin: LINKEDIN,
    email: EMAIL,
    business: { ...BUSINESS },
    page: absolute(localePath(locale)),
    lines: lines.map(({ id, name, skills }) => ({
      line: id,
      name: plain(name),
      skills: skills.map(plain),
      stops: stops.filter(({ lines: own }) => own.includes(id)).length,
    })),
    stops: stops.map(({ id, title, place, kindName, start, end, years, lines: own, skills, text, link }) => ({
      stop: id,
      title: plain(title),
      place: plain(place),
      kind: kindName,
      start,
      ...(end === undefined ? {} : { end }),
      years: plain(years),
      lines: [...own],
      skills: skills.map(plain),
      text: plain(text),
      ...(link === undefined ? {} : { link }),
    })),
  };
}

// Catalogue of resources (Agentic Resource Discovery)

export interface CatalogEntry {
  /** `urn:air:<publisher>:<namespace>:<name>`; the publisher is the domain of the site. */
  identifier: string;
  displayName: string;
  /**
   * Media type of the resource. The catalogue lists the profile as JSON: the rules of ARD know Markdown
   * only as the form of an agent skill, and the profile is no skill.
   */
  type: string;
  url: string;
  description: string;
  /** Two to five questions that this resource answers. Registries use them for search. */
  representativeQueries: string[];
}

const urn = (namespace: string, name: string): string => `urn:air:${new URL(SITE).hostname}:${namespace}:${name}`;

export function catalogEntries(): CatalogEntry[] {
  return [
    {
      identifier: urn('docs', 'profile-en'),
      displayName: `${NAME}: profile (English)`,
      type: 'application/json',
      url: absolute(profileJson('en')),
      description: `${SUMMARY} The profile lists her fields, her skills and each job, project, course, programme and award, as data.`,
      representativeQueries: [
        'Who is Anna Zezulka?',
        'What does Anna Zezulka work on?',
        'What are the skills of Anna Zezulka?',
        'How can I contact Anna Zezulka?',
      ],
    },
    {
      identifier: urn('docs', 'profile-cs'),
      displayName: `${NAME}: profil (česky)`,
      type: 'application/json',
      url: absolute(profileJson('cs')),
      description:
        'Anna Zezulka je full-stack vývojářka a studentka psychologie z Ostravy. Profil uvádí jako data její obory, dovednosti a každou práci, projekt, kurz, program a ocenění.',
      representativeQueries: [
        'Kdo je Anna Zezulka?',
        'Na čem Anna Zezulka pracuje?',
        'Jaké dovednosti má Anna Zezulka?',
        'Jak se dá Anna Zezulka kontaktovat?',
      ],
    },
  ];
}

/** The manifest at /.well-known/ard.json (ARD 0.91). */
export const ardManifest = (): { entries: CatalogEntry[] } => ({ entries: catalogEntries() });

/** The same entries in the older form at /.well-known/ai-catalog.json, which some tools still read. */
export const aiCatalog = (): { specVersion: string; host: { displayName: string }; entries: CatalogEntry[] } => ({
  specVersion: '1.0',
  host: { displayName: NAME },
  entries: catalogEntries(),
});

// Structured data (JSON-LD, schema.org)

/** The other language versions of a page, as schema.org translations. */
function translations(locale: Locale): object {
  const others = locales.filter((code) => code !== locale).map((code) => ({ '@id': absolute(localePath(code)) }));
  return locale === defaultLocale ? { workTranslation: others } : { translationOfWork: others };
}

/** What the page is: the profile page of one person. The person has the same identifier in each language. */
export function profileJsonLd(locale: Locale): object {
  const { meta, sign } = useDictionary(locale);
  const url = absolute(localePath(locale));
  const skills = profile(locale).lines.flatMap((line) => line.skills.map(plain));

  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': url,
    url,
    name: plain(meta.title),
    description: plain(meta.description),
    inLanguage: locale,
    isAccessibleForFree: true,
    ...translations(locale),
    mainEntity: {
      '@type': 'Person',
      '@id': `${absolute('/')}#person`,
      name: NAME,
      description: plain(sign.lead),
      url: absolute('/'),
      email: `mailto:${EMAIL}`,
      sameAs: [LINKEDIN],
      address: { '@type': 'PostalAddress', addressLocality: 'Ostrava', addressCountry: 'CZ' },
      knowsAbout: [...new Set(skills)],
    },
  };
}
