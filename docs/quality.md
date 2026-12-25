# Quality

Each rule that a program can check has a gate. This document lists the gates, and the few checks that only a person can do.

## Commands

Run these commands before you push. CI runs the same commands.

| Command | What it checks |
| --- | --- |
| `pnpm run check` | Format (Prettier), types (TypeScript, strictest), code (ESLint), styles (Stylelint), writing rules, licences of the packages |
| `pnpm run test:unit` | The settings and the checkers of the project. Pure code in `src/lib` has a test for each line and each branch |
| `pnpm run build`, then `pnpm run test:e2e` | The page in three browser engines, on a phone and on a computer |
| `pnpm run build`, then `pnpm run test:build` | A build in a second folder gives the same files, byte for byte |
| `pnpm run test:lighthouse` | The scores of Lighthouse, as a phone and as a computer. Each score must be 100. The command builds the site first |
| `pnpm test` | All automated tests in one command: the unit tests, the build and the browser tests |
| `pnpm run build`, then `pnpm run test:live` | The live site: it gives each file of the build, byte for byte. CI runs this check each Monday |

## Tests

| File | What it keeps |
| --- | --- |
| `tests/e2e/page.spec.ts` | What is on the page, WCAG 2.2 (levels A and AA, with axe), no cookies, the answer 404 |
| `tests/e2e/name.spec.ts` | The place of the name on seven screens, measured in a picture of the page. Its size, its colours, and its lines on a small phone and with large letters |
| `tests/e2e/fonts.spec.ts` | Each letter comes from the font of the project. The page loads one font, from the site itself |
| `tests/e2e/policy.spec.ts` | The content policy stops scripts and styles from outside the build, and HTML from a string |
| `tests/unit/devices.test.ts` | Each browser test runs on a phone and on a computer, also in CI |
| `tests/unit/font.test.ts` | The font has one weight, only the letters of the page, and its licence |
| `tests/unit/headers.test.ts` | The security headers in `public/_headers` and the settings of the Worker in `wrangler.json` |
| `tests/unit/ste.test.ts`, `licences.test.ts`, `live-site.test.ts` | The checkers of the project itself; the name of the licence file |

Playwright runs each browser test in six projects: Chromium, Firefox and WebKit, each on a phone and on a computer of 1440 × 900.

[`docs/decisions.md`](decisions.md) lists the gates of the old site that come back with the bricks that need them.

## Workflows

| Workflow | When | Jobs |
| --- | --- | --- |
| `ci.yml` | Each push and pull request | Static checks, unit tests, the same build in two folders, browser tests in six projects, the scores of Lighthouse. `ci-ok` passes only if all pass. |
| `security.yml` | Each push and pull request, and each Monday | CodeQL, OSV-Scanner, review of new dependencies, Semgrep, actionlint, zizmor, a list of software parts (SBOM). The job "Open alerts" fails while CodeQL or OSV-Scanner has an open finding. `security-ok` passes only if all pass. |
| `scorecard.yml` | Each push to `main`, and each Monday | The OpenSSF Scorecard of the repository |
| `zap.yml` | Each Monday | OWASP ZAP reads the live site and reports weak headers |
| `live.yml` | Each Monday | Builds the `main` branch and compares each file with the live site |
| `dependabot-merge.yml` | A pull request of Dependabot | Turns on auto-merge for patch and minor versions |

Each action has a full commit hash, each job has only the permissions that it needs, and no job keeps credentials. `actionlint` and `zizmor` check these rules.

`.zap/rules.tsv` lists the findings of ZAP that are decisions of the project, each with its reason.

The check of `live.yml` does two things. It finds a change that the host makes to a file, and it shows that the build is reproducible. The builder of Cloudflare and the runner of GitHub build the same commit, and the files must be the same.

## Dependencies

- `pnpm run check:licences` fails if a package has a licence that the project does not accept. `scripts/licences.ts` has the list and the reasons.
- pnpm installs the packages. `packageManager` in `package.json` names the version and its hash. The project uses pnpm 10, not pnpm 12. The dependency graph of GitHub cannot read the lockfile of pnpm 12 yet. Without it, Dependabot alerts and the review of new dependencies stop.
- Dependabot asks for new versions each Monday.
- A version must be seven days old, because a bad release is often removed in that time. Dependabot has this rule in `cooldown`, and pnpm has it in `minimumReleaseAge`.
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

The owner approves each change of the files in `.github/CODEOWNERS`. An administrator can go past the rule of the `main` branch. `.github/rulesets/main.json` holds the rule.

## The checks that only a person can do

Do these checks for each new brick.

1. Open the page on a real phone, and touch each thing that you can touch.
2. Go through the page with the keyboard only.
3. Listen to the page with a screen reader.
4. Zoom the browser to 400 % and read the page.
5. Print the page, or look at the print preview.

## Faults and their gates

Each fault that a person or a scanner found has a gate. The table keeps the lesson of each fault. The first rows come from Fajnovka, the project that gave this repository its tools.

| Fault | Cause | Gate |
| --- | --- | --- |
| Cloudflare added a script and meta elements to each live page | Web Analytics and Search for Agents were on for the full domain. They change a page on its way to a visitor, and no test reads the live pages | `live.yml` compares each file of the live site with the build; `live-site.test.ts` |
| Two findings of CodeQL stayed open for two weeks | A finding goes to the Security tab, and no check failed | The job "Open alerts" in `security.yml` |
| The form of the OpenSSF badge found no licence | The file had the name `LICENCE.md`. The form looks only for a file with the name `LICENSE` or `COPYING` | `licences.test.ts`: the name of the file, and each link to it |
| The check of the commit messages failed on the first push | The first repository of the project named its objects with SHA-256. The name that means "no commit" has 64 zeros there, and the workflow knew 40 zeros only | `ci.yml` takes a row of zeros of each length |
| A browser reported an error on the empty page | A page without an icon makes each browser ask for `/favicon.ico`, and the site does not have that file | `page.spec.ts`: the page names its icon, and the file exists |
| Cloudflare did not build the first push | The first repository of the project named its objects with SHA-256, and the builder of Cloudflare fetches into a repository with SHA-1 names | The repository has SHA-1 names now. The check "Workers Builds" of each commit shows a build that fails, and `live.yml` fails when the live site is not the build of `main` |
| The name in the corner of a phone looked like a name that is badly centred | The name took two thirds of the width. The white on its left was only three times the white on its right, so the eye saw no corner | `name.spec.ts`: on each screen, the name is exactly in the middle, or the white on its left is at least ten times the white on its right |
| The live page was not the build of `main`, but it looked correct | Astro makes the name of a typeface from the path of its file, and the path had the folder of the machine in it. So each machine gave the page another name of the typeface | `same-build.sh`: `ci.yml` builds the site in a second folder and compares the two builds before the merge. The path of the font starts at the root of the project |
