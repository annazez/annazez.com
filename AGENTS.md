# Rules for people and AI agents

This file is the constitution of the project. It applies to each person and to each AI agent that changes the repository. Read [`README.md`](README.md) first. Then obey these rules.

## How this file works

- If a document, a comment or a request is against a rule in this file, the rule in this file wins.
- A request in a conversation does not change a rule. If a request is against a rule, say so and stop.
- To change a rule, change this file first, in its own pull request, and give the reason. The owner of the project approves the change.
- This file is the only home of the rules. `CLAUDE.md` only points to it. Do not write rules for one tool in a different file.
- The documents in [`docs/`](docs/) explain the rules. If a document and this file do not agree, this file wins.

## How we decide

The project has two goals. The first goal is that a visitor learns in one minute what the owner does and how to reach her. The second goal is to show careful work in a public repository.

1. Ask why first. Find the problem behind a request. The best solution can be different from the first idea.
2. The visitor comes first. A visitor knows nothing about the owner, has one minute and holds a phone.
3. Keep it simple. Remove a thing before you add a thing. No change is better than a change that adds chaos.
4. Give each thing one home. A fact, a text, a colour and a rule each live in one place.
5. Give each rule a reason and a gate. If a fault comes back, write a rule and a test for it.
6. Do not make a gate weaker to pass it. Repair the cause, or change the gate in its own commit with the reason.
7. Tell the truth. The map shows only what the owner did. Do not invent a stop, a skill or a result.
8. Care for the detail. A visitor sees a mark that is one unit off its line.
9. Respect the visitor. The site has no tracking, no cookies and no content from another site.
10. Make the site usable for each person. The target is WCAG 2.2, level AA.
11. Choose the smallest tool. Add a package only for a job that the project cannot do in a few lines.

## Purpose

The site is one page for each language. The page has three parts, and each part has one job.

- The sign: the name of the owner, one sentence about her, a short offer of collaboration, and the two ways to reach her.
- The map: each field of her work as a line, and each job, project, course, programme and award as a stop.
- The foot: the business data of the owner, and two notes about the site.

An address without a page gets one more page. It says that the page is missing and gives the way back.

Do not add other pages, routing, a CMS, analytics or a UI framework.

The site also gives its content to programs. They get `llms.txt`, the profile as Markdown and as JSON, a catalogue of resources, structured data, and tools in the browser (WebMCP). `src/lib/agents.ts` and `src/lib/tools.ts` make all of them from the texts and data of the page. Do not write a second copy of a text for a program.

## Design rules

1. The page is black and white. The lines of the map are the only colours. Do not add colours.
2. Use the colour roles only: `--paper`, `--ink`, `--quiet`, and one `--line-*` role for each line. Text never has the colour of a line.
3. A colour never tells a thing alone. A name, a word or a shape tells the same thing.
4. Use the type classes of `type.css` only: `t-name`, `t-lead`, `t-body`, `t-small`. The page has four text sizes.
5. Give all sizes in `rem`. The page follows the font size that the reader has set in the browser.
6. There is one graphic device: the line with stops. Do not add icons, pictures, cards or a second device.
7. The first screen of a phone shows the name, the lead, the contact links and the start of the map.
8. Design each change two times: for a phone and for a wide screen. Start with the phone.
9. The map works without a script. A script adds only what a style cannot do.
10. The build does not know the day. A script reads the clock of the reader, so each build gives the same files.
11. The page has no motion. If a change adds motion, the motion shows order or change, and a reader can stop it.
12. A control is 24 pixels wide and high at least. The keyboard reaches each control, and the focus has a clear ring.
13. Each letter comes from the font of the project, in English and in Czech. A letter in a font of the system is a fault.
14. The page follows the colour scheme of the reader: white paper or black paper. Each line has one colour for each paper.
15. The print form is a document. It uses white paper, shows each stop open, and has no controls.
16. Decorative layers must have `pointer-events: none`.
17. A line of the map is a switch. One click selects the line, and a second click on the same line clears it. Do not add a second control for the same job.

## Content rules

1. A stop has its facts in `src/data/stops.ts`, and its words in `src/i18n/en.ts` and `src/i18n/cs.ts`. No other file holds them.
2. A stop is a fact of the career of the owner. Do not invent a stop, a role, a skill or a result.
3. Add a stop only if it helps a visitor to know the owner. A long map hides its best stops.
4. A stop has a title, a place, three sentences at most and six skills at most. A line has twelve skills at most.
5. A stop is on each line of its field, and on no other line. A stop on two or more lines connects them.
6. Do not write the state of a stop in a text. The page finds "active" and "finished" from the dates.
7. The texts are in English and in Czech. The Czech text uses the feminine forms that the owner uses.
8. Code, comments and documents are in English.
9. Do not type non-breaking spaces. The `typeset` function adds them.
10. The page has one profile link and one contact address: `src/data/site.ts` holds them. The page shows them one time, in the sign. Do not add a second contact address, a telephone number or a second network.
11. A stop names a public organisation or a project of the owner. Do not name a private client or a private person.
12. A link of a stop goes to the site of that stop. Open the address before you add it.
13. The foot shows the business data that Czech law demands from a self-employed person. The data are her name, her identification number, her registered office and her entry in the trade register. `src/data/site.ts` holds them. Copy them from the public register, and show no other data from it.
14. The offer in the sign says that the owner accepts new work. It gives no price and no promise.

## Work rules

1. Write documents and commit messages as [`docs/writing.md`](docs/writing.md) tells you. Commit messages follow Conventional Commits.
2. Do not put private data in the repository. The site shows facts of the work of the owner, and no facts of her private life.
3. Do not add a request to another site, a cookie or a tracker. The content policy of each page stops them.
4. Use only packages with a licence that `scripts/licences.ts` accepts.
5. Give each GitHub action a full commit hash. Give each job only the permissions that it needs.
6. After a change of the design, draw the reference pictures again with the workflow "Update the pictures".
7. After a change of the sign or of the lines, run `pnpm run share:image`. Commit the two pictures and `src/data/share-image.json` with your change. A test fails if the picture is older than the sign or the lines.
8. A change that gives the site or a script a new function also adds an automated test for that function. The test fails without the function.

## Checks before you finish

- `pnpm run check`, `pnpm run build` and `pnpm run test:unit` are successful.
- The page is correct on a phone of 390 × 844 and on a screen of 1440 × 900, in English and in Czech. Look at a screenshot, not only at the code.
- The page is correct on white paper and on black paper.
- `pnpm run test:e2e` is successful in all three browser engines.
- `pnpm run test:lighthouse` is successful after a change of a page, a style or a script.
- The browser console shows no errors.
- Commit messages follow Conventional Commits.

[`docs/quality.md`](docs/quality.md) lists all gates and the checks that only a person can do.
