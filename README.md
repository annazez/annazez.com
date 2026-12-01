# annazez.com: the map of my work

Personal site of Anna Zezulka. One page shows her work as the map of a transport network. Each field of work is a line, and each job, project and course is a stop.

- English: <https://annazez.com>
- Czech: <https://annazez.com/cs/>

## Read the map

| Action                 | Input                                                   |
| ---------------------- | ------------------------------------------------------- |
| Show one field of work | The mark or the name of a line                          |
| Show each field again  | "All lines"                                             |
| Read a stop            | The row of the stop: it opens                           |
| Link to a stop         | The address with the name of the stop, such as `/#lumi` |
| Language               | The link above the name (`/` English, `/cs/` Czech)     |
| Paper                  | The print command of the browser: each stop opens       |

The map knows the day. A stop that goes on has a ring. A stop with a known end shows how much of its time is over. A finished stop is full. The row "All lines" gives the date and the number of the active stops.

The page takes the day from the clock of the visitor. Thus the files of the site are the same on each day, and the map is never out of date.

The choice of a line needs no script: the styles of the page do it. Without a script, the map shows each line and each stop, and it does not show the day.

## For AI agents

A program gets the same content as a person, in a form that it can read without the layout.

| What | Address |
| --- | --- |
| Guide to the site (llms.txt) | `/llms.txt` |
| The profile as one Markdown text | `/profile.md`, `/cs/profile.md` |
| The profile as data (JSON), with the dates of each stop | `/profile.json`, `/cs/profile.json` |
| Catalogue of resources (ARD) | `/.well-known/ard.json`; `/.well-known/ai-catalog.json` is the older form |
| What the page is (JSON-LD) | a `script` element of the type `application/ld+json` in each page |
| Tools in the browser (WebMCP) | `list_lines`, `list_stops`, `get_stop`, `show_line`, `get_contact` |

A browser gives the tools to its agent only if it has WebMCP (`document.modelContext`). In November 2026, Chrome has WebMCP as an origin trial. A site then needs a token from Google, and sends it in the `Origin-Trial` header. This site has no token yet: the owner asks Google for one and adds it to `public/_headers`. Without WebMCP, the page works as before.

## Develop

```sh
pnpm install
pnpm run dev        # http://localhost:4321
pnpm run check      # format, types, code, styles, writing rules and licences
pnpm run build      # static site in dist/
pnpm run test:unit  # tests of the pure code, the data, the texts and the colours
pnpm run test:e2e   # browser tests (Chromium, Firefox, WebKit); run build first
pnpm run test:lighthouse # Lighthouse scores of each page, as a phone and as a desktop computer
pnpm test           # all automated tests: test:unit, build and test:e2e
pnpm run test:coverage # how much of the page scripts the browser tests run; it builds the site itself
pnpm run test:live  # after build: the live site gives each file of the build, byte for byte
pnpm run share:image # makes the picture of the page for shared links, in public/share/
```

Node 22.23.4 or later is necessary (Astro 7).

## Structure

```text
src/
  pages/                   the page of each language, the page for a missing address, the files for AI agents
  layouts/Base.astro       the head of each page: the metadata, the font, the structured data
  components/Profile.astro the one page: the sign, the map and the foot
  components/Sign.astro    the name, the lead and the link to the other language
  components/Contact.astro the two ways to reach the owner
  components/Map.astro     the lines, the stops and the key of the marks
  components/Rail.astro    the drawing of one row of the map
  data/lines.ts            the lines of the map, in the order of their lanes
  data/stops.ts            each stop: its kind, its dates, its lines and its link
  data/site.ts             the address of the site, the name, the profile link and the contact address
  i18n/en.ts, cs.ts        all texts of the page
  lib/                     pure functions (dates, the rows of the map, typography)
  lib/agents.ts, tools.ts  what the site gives to AI agents: llms.txt, Markdown, JSON, catalogue, JSON-LD, tools
  scripts/                 the state of today, the stop of the address, the print form, the tools
  styles/                  design tokens, reset, type, page, contact, sign, map, print
wrangler.json              how Cloudflare serves the site
public/_headers            the security headers of each file of the site
public/share/              the pictures of the page for shared links
scripts/share-image.ts     makes the picture of the page for shared links
scripts/                   the checkers of the project, the Lighthouse run, the settings of the repository
docs/                      the documents of the project
tests/content.ts           what the tests know about the content: they read it from the data
tests/unit/                Vitest tests
tests/e2e/                 Playwright tests
.github/                   workflows, Dependabot, templates, the rule of the main branch
```

## Change the content

The tests read the lines and the stops from the data. Thus a new stop, a new date or a new text needs no change of a test.

To add a stop, do these steps.

1. Add the stop to `src/data/stops.ts`: its kind, its first month, its last month, its lines and its link.
2. Add its title, its place, its text and its skills to `src/i18n/en.ts`, under the same name.
3. Add the same four texts in Czech to `src/i18n/cs.ts`.
4. Run `pnpm run check` and `pnpm run test:unit`.
5. Open the page on a phone and on a wide screen, and look at the new stop.

A stop that goes on has no last month. The map finds the place of a stop from its first month, and its state from the day.

- **Text:** edit `src/i18n/en.ts` and `src/i18n/cs.ts`. Type ordinary spaces only.
- **A line:** add it to `src/data/lines.ts`, to the two dictionaries, and to `src/styles/tokens.css` and `src/styles/map.css` with its colour. [`docs/design-system.md`](docs/design-system.md) tells how to select the colour.
- **Contact:** edit `src/data/site.ts` only.
- **Picture for shared links:** after a change of the sign or of the lines, run `pnpm run share:image`. Then commit the pictures in `public/share/` and `src/data/share-image.json`. An app shows this picture for a link to the site.

## Design

- The page is black and white. The six lines of the map are the only colours.
- The typeface is Atkinson Hyperlegible Next. The Braille Institute made it for people with low vision.
- A phone shows one column. A wide screen shows two columns: the name stays in view, and the map scrolls.
- The page follows the colour scheme of the visitor: white paper or black paper.

The rules that keep the page simple are in [`AGENTS.md`](AGENTS.md).

## Documents

| Document                                         | Content                                                     |
| ------------------------------------------------ | ----------------------------------------------------------- |
| [`AGENTS.md`](AGENTS.md)                         | The rules of the project, for people and AI agents          |
| [`CONTRIBUTING.md`](CONTRIBUTING.md)             | How to make a change                                        |
| [`GOVERNANCE.md`](GOVERNANCE.md)                 | Who decides, who has which role                             |
| [`docs/design-system.md`](docs/design-system.md) | Colours, type, layout, the line with stops                  |
| [`docs/architecture.md`](docs/architecture.md)   | The parts of the site and how they work together            |
| [`docs/content.md`](docs/content.md)             | What the map says, the sources and the limits               |
| [`docs/quality.md`](docs/quality.md)             | The tests, the workflows and the settings of the repository |
| [`docs/security.md`](docs/security.md)           | What the site protects, the attacks and what stops them     |
| [`docs/writing.md`](docs/writing.md)             | The writing rules for documents and commit messages         |

## Deploy

Workers Builds of Cloudflare builds each push to `main` (`pnpm run build`) and serves it at the address above (`pnpm run deploy`). `wrangler.json` has the settings. The site is a set of static files: no code runs on a server. The site has no analytics and no cookies. People and programs can read each page, and search engines can list the site (`robots.txt` permits all).

On 1 December 2026, the first step does not work yet. The repository names its objects with SHA-256, and the builder of Cloudflare cannot fetch such a repository. So the first build went to Cloudflare through its API for static assets. Until the builder can read the repository, a push does not change the live site, and the check "Workers Builds" of each commit fails.

The addresses `annazez.eu` and `zezulka.me` send a visitor to `annazez.com`.

## Licence

Copyright © 2026 Anna Zezulka.

- The program code and its documentation: Licensed under the EUPL (European Union Public Licence 1.2). See [`LICENSE.md`](LICENSE.md).
- The content (the texts of the page, the facts of the map, the pictures): CC BY-NC-ND 4.0. See [`LICENSE-CONTENT.md`](LICENSE-CONTENT.md).

The names of the two files have the spelling `LICENSE`, because some programs find a licence only in a file with that name.

The tools and the structure of the repository come from [Fajnovka](https://github.com/annazez/fajnovka), under the same licence. Fajnovka is Copyright © 2026 Anna Zezulka, Richard Albrecht and Jakub Dedek. This project changed its tools in December 2026 for a different site.

Report a problem or propose a change with an [issue form](https://github.com/annazez/annazez.com/issues/new/choose). Report a security problem as [`SECURITY.md`](SECURITY.md) tells you. All persons who take part obey the [code of conduct](CODE_OF_CONDUCT.md).
