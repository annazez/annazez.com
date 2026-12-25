# Decisions

Each brick of the page has one row here: the piece, its reason and its gate. The owner made each decision. A thing without a row is not on the page ([`AGENTS.md`](../AGENTS.md), "How we build").

## The page

On 25 December 2026 the owner compared the choices in pairs, without their names. In each of the four rounds, one choice won against all others. No answer contradicted another one.

Then she set the size and the place of the name by hand, on her computer and on her phone. She did it two times on each of them: from a small value and from a large value. The mean of the two counts.

| Date | Piece | Reason | Gate |
| --- | --- | --- | --- |
| 25 December 2026 | The name of the owner, and nothing else | A visiting card starts with a name. A finished design hides which part of it is wrong, so the sheet gets one part at a time | `page.spec.ts`: the page has the name and nothing else |
| 25 December 2026 | The typeface Inter | It won against IBM Plex Sans, Figtree, Overused Grotesk and Mona Sans. It is the free typeface that is nearest to San Francisco, and San Francisco is a favourite of the owner | `fonts.spec.ts`: each letter comes from the font of the project |
| 25 December 2026 | White paper and black ink | They won against black paper, blue ink and a blueprint. A colour is free for the works: each work can bring its own | `name.spec.ts`: the colours of the paper and of the ink |
| 25 December 2026 | The light weight, 268 | It won against 399, 529 and 770. A thin line on much white is calm | `font.test.ts`: the font has this one weight |
| 25 December 2026 | The bottom right corner, on a screen with room for a corner | It won against the bottom left, the top left and the centre. A technical drawing has its title block there. The white on the left of the name is at least ten times the white on its right, so the eye sees the corner | `name.spec.ts`: the place on seven screens, and the same white on the right of the ink and under it |
| 25 December 2026 | The middle of the bottom edge, on a narrow screen, such as a phone in portrait | The idea of the owner. The name takes two thirds of the width there, so a name in the corner looked like a name that is badly centred. By hand she also moved it as far from the corner as possible, two times out of two, and that place is the middle | `name.spec.ts`: the place on seven screens, and the same white on the left of the ink, on its right and under it |
| 25 December 2026 | The size of the name: 110 px on her computer and 52 px on her phone. The distance to the edge on the computer: 46 px | She set them by hand. The size grows with the width of the screen, so the other screens get the same proportions | `name.spec.ts`: the values on her two screens, one line on the smallest phone, and two lines with letters of double size |
| 25 December 2026 | The usual letters a and l of Inter | They won against an a with one bowl and an l with a tail | `font.test.ts`: the font has no other form of a letter |

## The way of work

| Date | Decision | Reason | Gate |
| --- | --- | --- | --- |
| 25 December 2026 | The owner decides each part of the design | The site speaks for her | `CODEOWNERS`: she approves each change of this file |
| 25 December 2026 | A phone and a computer have the same weight | Most visitors come with a phone. The page on a computer is not less important | `devices.test.ts`: each browser test runs on both |

## What the sheet does not have yet

The old site was a map of the work of the owner. Its last version is the commit [`fb0d08a`](https://github.com/annazez/annazez.com/tree/fb0d08a). Its tools are ready to come back, each with the first brick that needs it.

| Tool | It comes back with |
| --- | --- |
| The description of the page, and its audit in Lighthouse | The first sentence |
| The non-breaking spaces of the Czech and the English typography | The first sentence |
| The distance between the colours, also for a person with colour blindness | The colour of the second work |
| The reference pictures of the page | The first part that numbers cannot describe |
| The coverage of the code that runs in the browser | The first script |
| The page for an address without a page | The first way back that the owner likes |
| The files for programs (`llms.txt`, Markdown, JSON, JSON-LD) | The first facts |
| The business data of the owner | The first offer of work. Czech law demands the data on the site of a self-employed person |
