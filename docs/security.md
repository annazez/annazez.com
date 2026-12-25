# Security

This document gives the reasons why the site is secure enough for its job. It names what the site protects, where trust ends, which attacks are possible and what stops each of them. Each claim names a file, a test or a workflow, so a reader can check it.

[`SECURITY.md`](../SECURITY.md) tells how to report a vulnerability.

## What the site is

The site is a set of static files: an empty page and a file for search engines. No code of the project runs on a server.

The site has no accounts, no forms, no database and no secret. It keeps no data of a visitor. All of its content and all of its code are public.

The site holds personal data of one person: its owner. She publishes her name on purpose.

## What you can expect

| You can expect | Why |
| --- | --- |
| The page that you get is the page that the `main` branch built | The build is reproducible, and `live.yml` compares each file of the live site with the build once a week |
| A page runs only the scripts and the styles of the build | Each page has a content policy with a hash for each script and each style (`astro.config.ts`, `policy.spec.ts`) |
| The site sets no cookie, stores nothing in your browser and asks no other site for a file | The pages have no such code. A browser test fails on a request to another site (`watchPage` in `tests/e2e/support.ts`) |
| The connection uses HTTPS, and your browser does not go back to HTTP | `Strict-Transport-Security` for two years (`public/_headers`, `headers.test.ts`) |
| No other site can show a page in a frame | `frame-ancestors 'none'` and `X-Frame-Options: DENY` (`public/_headers`, `headers.test.ts`) |

Do not expect these things:

- Protection from the host. Cloudflare serves the site, and it sees each request, as each host does.
- Protection from GitHub. It keeps the code and runs the checks.
- A site that is always there. One person runs the site, and it has one host.
- Secrecy. The site has nothing secret.

## Where trust ends

Data crosses a boundary at each row of this table. The site does not trust what comes in.

| Boundary | What comes in | What the site does with it |
| --- | --- | --- |
| A browser and the files | A request for an address | Cloudflare gives a file, or the answer 404. No code of the project reads the request |
| A contributor and the repository | A pull request | The workflows hold no secret, and each job has only the permissions that it needs. The owner approves each change of the files in `CODEOWNERS` |
| Other people's code and the build | The packages and the GitHub actions | A lockfile with a hash for each package, a full commit hash for each action, a review of each new package, and OSV-Scanner (`security.yml`) |
| The build and the live site | The files in `dist` | Cloudflare builds the `main` branch itself. `live.yml` makes a second build and compares the two |

## Attacks and what stops them

| Attack | What stops it |
| --- | --- |
| A script of an attacker runs in a page | The page has no script, and no text of a visitor or of another site becomes HTML. The content policy stops a script without a hash, and it takes no HTML from a string (Trusted Types): `policy.spec.ts` tries each of them. CodeQL and Semgrep read each change |
| Another site puts a page in a frame and takes a click | `frame-ancestors 'none'` and `X-Frame-Options: DENY` |
| A person in the network reads or changes the traffic | HTTPS only, with TLS 1.2 at least. The browser keeps the HTTPS rule for two years. The ZAP scan of each week reads the headers of the live site |
| A package or an action brings bad code | `pnpm install --frozen-lockfile` installs only what the lockfile names. Dependabot, OSV-Scanner and the review of new packages report a known vulnerability. `pnpm-workspace.yaml` gives a safe version to a package that still asks for an old one. No package sends its code to a browser: the pages run only the scripts of this repository |
| A change with a weakness reaches the `main` branch | CodeQL, Semgrep, the strictest TypeScript, ESLint and the tests run for each change. `ci-ok` and `security-ok` pass only if all jobs pass |
| A workflow gives a token to code of a stranger | No workflow uses `pull_request_target`, and each job names its permissions. No job keeps its credentials. `zizmor` and `actionlint` check each workflow file |
| The host changes a page on its way to a visitor | `live.yml` compares each file of the live site with the build |
| A person changes the page to say a false thing about the owner | Only the account of the owner can merge a change. An AI agent that uses this account merges only a change that no visitor can see. The rule of the `main` branch asks for a pull request and the two checks |

## Design principles

The project applies the eight design principles of Saltzer and Schroeder.

| Principle | In this project |
| --- | --- |
| Keep the design simple and small | Static files only. No server code, no database, no accounts and no UI framework |
| Refuse by default | The content policy starts with `default-src 'none'`. An address without a file gets the answer 404. Each workflow starts with `permissions: {}` |
| Check each access | Cloudflare adds the headers to each file |
| Do not depend on a secret design | All code, all rules and this document are public. Nothing in the site is secret |
| Ask for more than one condition | The rule of the `main` branch asks for a pull request and for the checks `ci-ok` and `security-ok`. A change of the rules also needs the approval of the owner. [`docs/quality.md`](quality.md) tells how the owner turns the rule on |
| Give each part the least privilege | The Worker has no code, no storage and no secret. A page can connect to its own address only (`connect-src 'self'`). The permissions policy gives a page no sensor, camera or microphone |
| Share as little as possible | A page shares its process with no other site (`Cross-Origin-Opener-Policy`). No other site can load a file of the site (`Cross-Origin-Resource-Policy`) |
| Make the secure way the easy way | A visitor has nothing to accept and nothing to sign in to. A contributor runs one command for all checks: `pnpm run check` |

## Common weaknesses

The table goes through the OWASP Top 10 of 2021.

| Weakness | In this project |
| --- | --- |
| Broken access control | The site has no private content and no roles |
| Cryptographic failures | The code does no cryptography. Cloudflare gives HTTPS, and the headers file keeps a browser on it |
| Injection | No database and no shell. No input becomes HTML. The content policy stops a script without a hash, and it takes no HTML from a string |
| Insecure design | This document. The site takes one input from a visitor: an address of a file |
| Security misconfiguration | The headers are in one file with a test for each header. ZAP reads the live site each week |
| Vulnerable and outdated components | Dependabot, OSV-Scanner and the review of new packages. The job "Open alerts" fails while a finding is open |
| Identification and authentication failures | The site has no accounts |
| Software and data integrity failures | A lockfile, a commit hash for each action, a reproducible build, and the check of the live site |
| Security logging and monitoring failures | The site has no server code to log. Each failed workflow is visible in the Actions tab of the repository |
| Server-side request forgery | No code of the project runs on a server, so nothing sends a request for a visitor |

## What is left

- One person maintains the project ([`GOVERNANCE.md`](../GOVERNANCE.md)). The accounts of that person at GitHub and at Cloudflare are the way into the project. No second person reviews a change of the owner.
- The settings of the domains at Cloudflare are not in the repository. The checks of the live site see their effect on a file and on a header, and no more.
- The addresses `annazez.eu` and `zezulka.me` send a visitor to the site. Their rules are at Cloudflare and at the registrar of `zezulka.me`, not in the repository.
- The project trusts GitHub, Cloudflare and the packages that the lockfile names.
