# annazez.com

The personal site of Anna Zezulka: <https://annazez.com>.

On 25 December 2026 the owner removed the old site. The page became an empty sheet, and it grows again from the smallest parts, one brick at a time. Each brick has a reason and a test.

| Document                                 | Content                                                     |
| ---------------------------------------- | ----------------------------------------------------------- |
| [`docs/decisions.md`](docs/decisions.md) | What is on the page, and why                                |
| [`AGENTS.md`](AGENTS.md)                 | How we build, for people and AI agents                      |
| [`CONTRIBUTING.md`](CONTRIBUTING.md)     | How to make a change                                        |
| [`GOVERNANCE.md`](GOVERNANCE.md)         | Who decides, who has which role                             |
| [`docs/quality.md`](docs/quality.md)     | The tests, the workflows and the settings of the repository |
| [`docs/security.md`](docs/security.md)   | What the site protects, the attacks and what stops them     |
| [`docs/writing.md`](docs/writing.md)     | The writing rules for documents and commit messages         |

## Develop

```sh
pnpm install
pnpm run dev              # http://localhost:4321
pnpm run check            # format, types, code, styles, writing rules and licences
pnpm run test:unit        # tests of the settings, the checkers and the pure code
pnpm run build            # static site in dist/
pnpm run test:e2e         # browser tests on a phone and on a computer; run build first
pnpm run test:lighthouse  # the scores of Lighthouse; it builds the site first
pnpm test                 # all automated tests: test:unit, build and test:e2e
pnpm run test:live        # after build: the live site gives each file of the build, byte for byte
```

Node 22.23.4 or later is necessary (Astro 7).

## Structure

```text
src/pages/index.astro      the page
src/data/site.ts           the address of the site and the name of its owner
src/styles/tokens.css      each colour and each size
src/styles/page.css        the layout of the page
public/_headers            the security headers of each file of the site
wrangler.json              how Cloudflare serves the site
scripts/font.ts            cuts the typeface: one weight, and only the letters of the page
scripts/                   also the checkers of the project, and the settings of the repository
tests/unit/                Vitest tests
tests/e2e/                 Playwright tests
docs/                      the documents of the project
.github/                   workflows, Dependabot, templates, the rule of the main branch
```

## Deploy

Workers Builds of Cloudflare builds each push to `main` (`pnpm run build`) and serves it at the address above (`pnpm run deploy`). `wrangler.json` has the settings. The site is a set of static files: no code runs on a server. The site has no analytics and no cookies.

The addresses `annazez.eu` and `zezulka.me` send a visitor to `annazez.com`.

## Licence

Copyright © 2026 Anna Zezulka.

- The program code and its documentation: Licensed under the EUPL (European Union Public Licence 1.2). See [`LICENSE.md`](LICENSE.md).
- The content (the texts, the facts and the pictures of the page): CC BY-NC-ND 4.0. See [`LICENSE-CONTENT.md`](LICENSE-CONTENT.md).

The names of the two files have the spelling `LICENSE`, because some programs find a licence only in a file with that name.

The tools and the structure of the repository come from [Fajnovka](https://github.com/annazez/fajnovka), under the same licence. Fajnovka is Copyright © 2026 Anna Zezulka, Richard Albrecht and Jakub Dedek. This project changed its tools in December 2026 for a different site.

Report a problem or propose a change with an [issue form](https://github.com/annazez/annazez.com/issues/new/choose). Report a security problem as [`SECURITY.md`](SECURITY.md) tells you. All persons who take part obey the [code of conduct](CODE_OF_CONDUCT.md).
