# Rules for people and AI agents

This file holds the rules of the project. They apply to each person and to each AI agent that changes the repository. The documents in [`docs/`](docs/) explain the rules. If a document and this file do not agree, this file wins.

## What we build

The personal site of Anna Zezulka. It has three readers, and each of them gets one thing.

- A person who looks her up sees her work, as on a business card.
- Anna sees her own work in order, and finds what comes next.
- A program gets the same facts in a clean form.

On 25 December 2026 the owner removed the old site. The page became an empty sheet. We build it again from the smallest parts that she likes.

## How we build

1. **The owner decides.** Each part of the design is her decision. An AI agent offers, explains and builds.
2. **One brick at a time.** A brick is the smallest part that she can like or refuse on its own. Examples are a typeface, a colour, a place and one sentence.
3. **One difference at a time.** The choices for a brick differ in one thing only. So her answer tells one thing only.
4. **Closed choices.** Offer two to four choices. Give the reason for each of them, and name the one that you recommend.
5. **A phone and a computer have the same weight.** Show each choice on both, side by side. A brick that is good on one of them only is not good.
6. **A brick has three parts:** the piece, its reason and its gate. [`docs/decisions.md`](docs/decisions.md) holds the reason. The gate is a test that fails without the piece.
7. **Nothing else is on the page.** If a thing has no row in `docs/decisions.md`, remove it.
8. **The page is always live and always complete at its size.** It has no text such as "coming soon".

## How we work

1. Ask why first. The best solution can be different from the first idea.
2. Keep it simple. Remove a thing before you add a thing.
3. Give each thing one home. A fact, a text, a colour and a rule each live in one place.
4. Give each rule a reason and a gate. If a fault comes back, write a test for it.
5. Do not make a gate weaker to pass it. Repair the cause, or change the gate in its own commit with the reason.
6. Tell the truth. The site shows only what the owner did.
7. Make the site usable for each person. The target is WCAG 2.2, level AA.
8. Respect the visitor. The site has no tracking, no cookies and no request to another site.
9. Keep private data out of the repository, because the repository is public. Name a private client or a private person only with their permission.
10. Choose the smallest tool. Add a package only for a job that the project cannot do in a few lines.
11. Use only packages with a licence that `scripts/licences.ts` accepts.
12. Give each GitHub action a full commit hash. Give each job only the permissions that it needs.
13. Write code, comments, documents and commit messages in English, as [`docs/writing.md`](docs/writing.md) tells you.
14. An AI agent of the owner merges its own technical change if no visitor sees it and all checks pass. Each other change waits for the yes of the owner. This includes a rule, a legal text and a setting of the repository.

The owner can change each rule at any time. Change this file in the same pull request, and give the reason there.

## Checks before you finish

- `pnpm run check`, `pnpm run test:unit` and `pnpm run build` are successful.
- `pnpm run test:e2e` is successful in all three browser engines, on a phone and on a computer.
- You looked at the page on a phone of 390 × 844 and on a computer of 1440 × 900. Look at a screenshot, not only at the code.
- `docs/decisions.md` has a row for each new brick.

[`docs/quality.md`](docs/quality.md) lists all gates.
