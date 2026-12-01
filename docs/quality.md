# Quality

Each rule that a program can check has a gate. A change reaches the live site only if all gates pass. This document lists the gates, and the few checks that only a person can do.

## Commands

Run these commands before you push. CI runs the same commands.

| Command | What it checks |
| --- | --- |
| `pnpm run check` | Format (Prettier), types (TypeScript, strictest), code (ESLint), styles (Stylelint), writing rules, licences of the packages |
| `pnpm run test:unit` | The pure code in `src/lib`: each line and each branch must run in a test. The data, the texts and the colours |
| `pnpm run build`, then `pnpm run test:e2e` | The pages in three browser engines, on a wide screen and on a phone |
| `pnpm run test:lighthouse` | The Lighthouse scores of each page, as a phone and as a desktop computer |
| `pnpm test` | All automated tests in one command: the unit tests, the build and the browser tests |
| `pnpm run test:coverage` | The scripts of the pages: the browser tests must run 90 % of their statements and 80 % of their branches |
| `pnpm run build`, then `pnpm run test:live` | The live site: it gives each file of the build, byte for byte. CI runs this check each Monday |

## Tests and content

The owner changes the content often: a new stop, a new date, a new text. A test of a function must not fail then.

So no test names a stop. `tests/content.ts` reads the lines and the stops from the data, in the order of the map. A test selects its example there by a rule: a stop without an end, a stop on two lines, a stop with a link. If the map has no such stop, the error names the example that is missing.

A test that needs a day gives the page its own clock. The usual day of the tests is 1 December 2026. A test of a state takes its days from the dates of its example. Such a day is the middle of a stop, the day before it or the day after it.

A few values are in the tests on purpose, because they are requirements. These are the name, the one contact address and the address of the LinkedIn profile.

## Unit tests

Vitest runs the files in `tests/unit/`. The coverage limit for `src/lib` is 100 %: 134 statements and 78 branches on 1 December 2026.

The scripts of the pages need a browser, so the unit tests do not measure them. `pnpm run test:coverage` does that. It builds the site without minified scripts and runs the browser tests in the projects `chromium` and `phone-chromium`. Chromium tells which code ran, and `scripts/coverage.ts` adds the result up for each source file.

The limits are 90 % of the statements and 80 % of the branches. The measured files are the scripts in `src/scripts` and the data that they import. The code in `src/lib` is not in this sum. The unit tests already hold it at 100 %, and a browser runs only a part of it.

| File | What it keeps |
| --- | --- |
| `time`, `map` | The state of a stop at a moment, the order of the map, and what each line does in each row |
| `profile`, `texts` | The lines and the stops of each language; the business data; the two languages have the same texts; a stop is short |
| `typeset` | A year stays on one line with the word before it; the parts of a number stay together; the Czech rules for short words |
| `colours` | The contrast of each line with the paper; lines apart for each kind of colour sight |
| `properties` | Rules for all inputs, not only for examples: fast-check tries many inputs to break each rule, and it shows the smallest input that breaks it |
| `agents`, `tools` | The files and tools for AI agents |
| `headers` | The security headers in `public/_headers` and the settings of the Worker in `wrangler.json` |
| `ste`, `licences`, `coverage`, `live-site`, `need` | The checkers of the project itself; the name of the licence file of the project |

## Browser tests

Playwright runs the files in `tests/e2e/` in six projects: Chromium, Firefox and WebKit, each on a screen of 1440 × 900 and on a phone.

| File            | What it keeps                                                                              |
| --------------- | ------------------------------------------------------------------------------------------ |
| `map`           | The sign, the foot, the lines as switches, the lines and a stop in the address, the stops  |
| `live`          | The state of each stop on the day of the reader, the marks, the page without its script    |
| `navigation`    | The two languages, the keyboard, the focus ring                                            |
| `missing`       | The page for an address without a page                                                     |
| `print`         | The print form: each stop open, white paper, one column                                    |
| `agents`        | The files and the browser tools for AI agents                                              |
| `share`         | The preview of a shared link: Open Graph data, the picture of today                        |
| `security`      | The content policy stops scripts and styles from outside the build, and HTML from a string |
| `accessibility` | WCAG 2.2, levels A and AA, with axe: white paper and black paper, open stops, one line     |
| `design`        | Four text sizes, the colours, the edges of the text, no text cut                           |
| `fonts`         | Each letter comes from the font of the project (Chromium)                                  |
| `visual`        | The pictures of the page in Chromium                                                       |

## Lighthouse

`scripts/lighthouse.ts` measures the page in the two languages, as a phone and as a desktop computer. The result is the middle of three runs.

Each of the five categories must have the full score: performance, accessibility, best practices, SEO and agentic browsing.

## Reference pictures

`tests/e2e/visual.spec.ts` compares three parts of the page with reference pictures: the sign, the lines, and the end of the map. The end of the map has the three oldest stops, the key and the foot. Each part has a picture in English, in Czech and on black paper.

These parts change seldom. So a new stop at the top of the map needs no new picture. The other rules of the design have tests that measure the page: `design.spec.ts`, `map.spec.ts` and `live.spec.ts`.

The comparison runs only in CI, because each machine draws letters a little differently. The comparison accepts a small number of different pixels, so the workflow draws each picture again, not only the pictures that fail.

After a change of the design, draw the pictures again.

1. Open the Actions tab of the repository and run the workflow "Update the pictures" on your branch.
2. Find the new branch `pictures/<number>`. The workflow puts the pictures that changed there.
3. Look at each picture that changed.
4. Merge the branch `pictures/<number>` into your branch, then delete it.

## Workflows

| Workflow | When | Jobs |
| --- | --- | --- |
| `ci.yml` | Each push and pull request | Static checks, unit tests, browser tests in six projects, the coverage of the page scripts, Lighthouse. `ci-ok` passes only if all pass. |
| `security.yml` | Each push and pull request, and each Monday | CodeQL, OSV-Scanner, review of new dependencies, Semgrep, actionlint, zizmor, a list of software parts (SBOM). The job "Open alerts" fails while CodeQL or OSV-Scanner has an open finding. `security-ok` passes only if all pass. |
| `scorecard.yml` | Each push to `main`, and each Monday | The OpenSSF Scorecard of the repository |
| `zap.yml` | Each Monday | OWASP ZAP reads the live site and reports weak headers |
| `live.yml` | Each Monday | Builds the `main` branch and compares each file with the live site |
| `pictures.yml` | By hand | Draws the reference pictures again |
| `dependabot-merge.yml` | A pull request of Dependabot | Turns on auto-merge for patch and minor versions |

Each action has a full commit hash, each job has only the permissions that it needs, and no job keeps credentials without a reason. `actionlint` and `zizmor` check these rules.

`.zap/rules.tsv` lists the findings of ZAP that are decisions of the project, each with its reason.

The check of `live.yml` does two things. It finds a change that the host makes to a file, and it shows that the build is reproducible. The builder of Cloudflare and the runner of GitHub build the same commit, and the files must be the same.

## Dependencies

- `pnpm run check:licences` fails if a package has a licence that the project does not accept. `scripts/licences.ts` has the list and the reasons.
- pnpm installs the packages. `packageManager` in `package.json` names the version and its hash. The project uses pnpm 10, not pnpm 12. The dependency graph of GitHub cannot read the lockfile of pnpm 12 yet. Without it, Dependabot alerts and the review of new dependencies stop.
- Lighthouse brings Sentry for its error reports, and a part of Sentry has the FSL, which is not an open-source licence. The project sends no error reports, so `pnpm.overrides` in `package.json` removes `@sentry/node`.
- Dependabot asks for new versions each Monday. A version must be seven days old, because a bad release is often removed in that time.
- Patch and minor versions come in one pull request. It merges itself when `ci-ok` and `security-ok` pass.
- A major version waits for a person.

## Settings of the repository

An administrator runs one command one time: `sh scripts/repository-settings.sh`. The command needs the GitHub CLI.

| Setting | Value |
| --- | --- |
| Merges | Squash only; the title of the pull request is the commit message; a merged branch goes away |
| Auto-merge | On |
| Reports of vulnerabilities | Private reports are on |
| Secrets | GitHub stops a push that has a secret |
| Rule of the `main` branch | No deletion, no forced push, a straight history, a pull request for each change, and the checks `ci-ok` and `security-ok` |

The owner approves each change of the files in `.github/CODEOWNERS`: the rules, the legal texts and these settings. An administrator can go past the rule of the `main` branch. `.github/rulesets/main.json` holds the rule.

## The checks that only a person can do

Do these checks after a large change.

1. Open the page on a real phone and select each line with a finger.
2. Go through the page with the keyboard only.
3. Listen to the sign, the lines and two stops with a screen reader.
4. Zoom the browser to 400 % and read the map.
5. Set the system to a dark colour scheme and look at each line.
6. Print the page, or look at the print preview.
7. Send the address of the site to yourself in a chat app and look at the preview.

## Faults and their gates

Each fault that a person or a scanner found has a gate now (AGENTS.md, rule 5 of "How we decide"). The table keeps the lesson of each fault. The first rows come from Fajnovka, the project that gave this repository its tools.

| Fault | Cause | Gate |
| --- | --- | --- |
| Czech letters came from a font of the system | Two font families: a letter that the first family does not have went to its fallback | `fonts.spec.ts` |
| Cloudflare added a script and meta elements to each live page | Web Analytics and Search for Agents were on for the full domain. They change a page on its way to a visitor, and no test reads the live pages | `live.yml` compares each file of the live site with the build; `live-site.test.ts` |
| Two findings of CodeQL stayed open for two weeks | A finding goes to the Security tab, and no check failed | The job "Open alerts" in `security.yml` |
| A reference picture showed an old page | The comparison accepts a small number of pixels, and the workflow rewrote only the pictures that failed | `pictures.yml` draws each picture again |
| A second one-letter word kept an ordinary space | The Czech rule took the space before the word | `typeset.test.ts` and `properties.test.ts`: a second run changes nothing |
| The form of the OpenSSF badge found no licence | The file had the name `LICENCE.md`. The form looks only for a file with the name `LICENSE` or `COPYING` | `licences.test.ts`: the name of the file, and each link to it |
| The first colours of two lines looked the same to a reader who does not see green | The colours came from the eye of one person | `colours.test.ts` measures each two lines for each kind of colour sight |
| A link in a stop was too low for a finger | The link had the height of its text, 20 pixels | `accessibility.spec.ts` measures each control |
| The page for a missing address under `/cs/` was in English | The build made `/cs/404/index.html`, and the host looks for `/cs/404.html` | `missing.spec.ts`; `build.format` in `astro.config.ts` |
| Tests failed after each change of the content | The tests named stops and counted them | `tests/content.ts`: a test reads the content from the data |
| Lighthouse found a fault in the catalogue of resources | The catalogue listed the profile as Markdown. The rules of ARD know Markdown only as an agent skill | The catalogue lists the profile as JSON; `pnpm run test:lighthouse` |
| The check of the commit messages failed on the first push | The first repository of the project named its objects with SHA-256. The name that means "no commit" has 64 zeros there, and the workflow knew 40 zeros only | `ci.yml` takes a row of zeros of each length |
| The pictures of a phone were different on the CI machine | A person drew the first pictures on a different machine | The workflow `pictures.yml` draws each picture on the CI machine |
| Cloudflare did not build the first push | The first repository of the project named its objects with SHA-256, and the builder of Cloudflare fetches into a repository with SHA-1 names | The repository has SHA-1 names now. The check "Workers Builds" of each commit shows a build that fails, and `live.yml` fails when the live site is not the build of `main` |
| A reader did not find the way back to the full map | The lines were radio buttons with a seventh choice, "All lines". Readers click the selected line again, and a radio button does not clear | Design rule 17: a line is a switch. `map.spec.ts` clicks each line two times, with and without the script |
| The page read as a record of past work | The sign gave the contact, and no sentence said that the owner accepts new work | The offer in the sign; `map.spec.ts` |
| The site of a self-employed person did not name her business | Czech law demands the name, the identification number, the registered office and the register | The foot; `map.spec.ts` and `profile.test.ts`, which also checks the last digit of the number |
| The page for a missing address had two columns on a wide screen | The page took the two columns of the map, and its sentence went to the second column | `missing.spec.ts` measures the place of each part |
| A thin line showed a gap between two rows | A screen with a part of a pixel for each unit rounds the edge of each row | A line reaches one pixel into the next row; `map.spec.ts` measures that pixel |
| The owner asked what "Active stops: 11 of 22" means | A line under the key gave the day and two numbers, and no reader needs them: the marks say the state of each stop | The line is gone. `live.spec.ts`: the map ends with the key of the marks |
