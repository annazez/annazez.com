# Governance

This document tells who decides in the project, who has which role, and what happens if the owner cannot go on.

## How the project decides

The project has one owner, and the owner decides. [`AGENTS.md`](AGENTS.md) tells how a decision about the page comes to be, in its section "How we build".

1. A person or an AI agent proposes a change in an issue or in a pull request.
2. A maintainer reviews the change as [`CONTRIBUTING.md`](CONTRIBUTING.md) tells.
3. The owner decides when people do not agree.
4. The owner can change each rule. The change is in `AGENTS.md`, with its reason.

The site is about the owner. So the owner alone decides each part of the design and each text. [`docs/decisions.md`](docs/decisions.md) keeps her decisions with their reasons.

## Roles

| Role | Who | What the role does |
| --- | --- | --- |
| Owner and maintainer | Anna Zezulka ([@annazez](https://github.com/annazez)) | Decides, reviews each pull request and merges it. Rule 14 of [`AGENTS.md`](AGENTS.md) has the one exception. Approves each change of the rules, the legal texts and the settings of the repository. Keeps the accounts of the project: the repository at GitHub, and the site and the domains at Cloudflare |
| Contributor | Each person or AI agent with a pull request | Obeys `AGENTS.md` and `CONTRIBUTING.md`, and keeps the copyright of the contribution |

A maintainer has these tasks:

- to answer a report of a vulnerability in 7 days, as [`SECURITY.md`](SECURITY.md) tells,
- to read each issue and each pull request,
- to repair a failed check of the `main` branch or of the live site,
- to keep the documents true.

## If the owner cannot go on

Only the owner has access to the repository, to Cloudflare and to the domains. No second person can merge a change, close an issue or publish the site. If the owner stops, nobody can change the repository or the site.

The program code and the documents stay public under the European Union Public Licence 1.2. So each person can copy them and use them for a different site. The content keeps its own licence: [`LICENSE-CONTENT.md`](LICENSE-CONTENT.md).
