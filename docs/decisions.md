# Decisions

Each brick of the page has one row here: the piece, its reason and its gate. The owner made each decision. A thing without a row is not on the page ([`AGENTS.md`](../AGENTS.md), "How we build").

## The page

| Date | Piece | Reason | Gate |
| --- | --- | --- | --- |
| 25 December 2026 | An empty sheet: the title of the tab, an empty icon, and nothing else | A finished design hides which part of it is wrong. From an empty sheet, each part shows if it is right | `page.spec.ts`: the page has a title and nothing else |

## The way of work

| Date | Decision | Reason | Gate |
| --- | --- | --- | --- |
| 25 December 2026 | The owner decides each part of the design | The site speaks for her | `CODEOWNERS`: she approves each change of this file |
| 25 December 2026 | A phone and a computer have the same weight | Most visitors come with a phone. The page on a computer is not less important | `devices.test.ts`: each browser test runs on both |

## What the empty sheet does not have

The old site was a map of the work of the owner. Its last version is the commit [`fb0d08a`](https://github.com/annazez/annazez.com/tree/fb0d08a). Its tools are ready to come back, each with the first brick that needs it.

| Tool | It comes back with |
| --- | --- |
| The scores of Lighthouse | The first brick that a visitor sees. Lighthouse cannot measure a page without a first paint |
| The check that each letter comes from the font of the project | The typeface |
| The contrast of each colour | The first two colours |
| The non-breaking spaces of the Czech and the English typography | The first sentence |
| The page for an address without a page | The first way back that the owner likes |
| The files for programs (`llms.txt`, Markdown, JSON, JSON-LD) | The first facts |
| The business data of the owner | The first offer of work. Czech law demands the data on the site of a self-employed person |
