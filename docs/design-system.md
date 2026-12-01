# Design system

The design has few parts. Each part has one rule and one reason. Where a program can check a rule, a test does that: the last section gives the test for each rule.

The short form of these rules, for daily work, is in [`AGENTS.md`](../AGENTS.md).

## The idea

The page is a map of a transport network, as a strip map in a tram shows one route. Each field of work is a line with its own colour. Each job, project and course is a stop. A stop on two or more lines is an interchange.

A list of jobs shows what a person did. A map also shows how the fields connect, and that is the point of this page.

## Colours

The page is black and white. The lines of the map are the only colours. `src/styles/tokens.css` is the only file with colour values.

| Token      | Value     | Job on white paper | Job on black paper |
| ---------- | --------- | ------------------ | ------------------ |
| `--white`  | `#fff`    | Paper              | Ink                |
| `--black`  | `#000`    | Ink                | Paper              |
| `--grey`   | `#5c5c5c` | Quiet text, 6.8:1  | No job             |
| `--silver` | `#a6a6a6` | No job             | Quiet text, 8.6:1  |

A style does not use these tokens. It uses a role, and the colour scheme of the reader gives each role its colour.

| Role            | Job                                                                     |
| --------------- | ----------------------------------------------------------------------- |
| `--paper`       | Background                                                              |
| `--ink`         | Text, the marks of the stops, the link of a shared stop, the focus ring |
| `--quiet`       | Secondary text: a place, a year, a label, a note                        |
| `--line-<name>` | One line of the map: its mark, its lead and its line                    |

Each line has one colour for white paper and one colour for black paper.

| Line                    | White paper             | Black paper                   |
| ----------------------- | ----------------------- | ----------------------------- |
| Inclusion and diversity | `--teal` `#04a3aa`      | `--teal-night` `#1da8b8`      |
| Communication           | `--raspberry` `#bf1172` | `--raspberry-night` `#e72276` |
| Ecology                 | `--green` `#38a017`     | `--green-night` `#3bb212`     |
| IT                      | `--blue` `#1e40f9`      | `--blue-night` `#3370c7`      |
| Psychology and research | `--rust` `#a64f1d`      | `--rust-night` `#bf5818`      |
| Entrepreneurship        | `--violet` `#982ac7`    | `--violet-night` `#bd1efa`    |

Three rules decide if a colour can be the colour of a line. A unit test checks them for each paper.

- The colour has a contrast of 3:1 at least with the paper. So a reader with low vision sees the line.
- Each two lines are easy to tell apart with full colour sight.
- Two lines in neighbour lanes stay apart for a reader who does not see red or green.

A colour never tells a thing alone. The name of a line is text, next to its mark. The state of a stop is a shape: a ring, a part of a circle or a full circle. Text never has the colour of a line, because a colour with a contrast of 3:1 is too weak for text.

To select the colour of a new line, add the colour to `tokens.css` and run `pnpm run test:unit`. The test names each rule that the colour breaks.

## Type

The family is Atkinson Hyperlegible Next. The Braille Institute made it for people with low vision: each letter has a shape that is hard to mix up with a different letter. The site hosts the font files itself, in two parts: basic Latin, and Latin Extended for the Czech letters.

The two parts are one family. With two families, the browser takes each Czech letter from a font of the system. A letter in a font of the system is a fault.

The page has four type classes, in `src/styles/type.css`. They are the only way to set a text size.

| Class     | Size               | Weight | Job                                                       |
| --------- | ------------------ | ------ | --------------------------------------------------------- |
| `t-name`  | 2.5 rem to 4.5 rem | 800    | The name of the owner                                     |
| `t-lead`  | 1.1875 rem         | 400    | The sentence about the owner, in the sign and in the foot |
| `t-body`  | 1 rem              | 400    | The name of a line, the title and the text of a stop      |
| `t-small` | 0.875 rem          | 400    | A place, a year, a skill, a label, a note                 |

The name grows with the width of the screen between its two sizes. Each other size is fixed. The unit is the font size that the reader has set in the browser, so the page grows with it.

Weight shows what a reader can select: the name of a line and the title of a stop are heavy. The name of the selected line is the heaviest.

## Layout

A screen gets one of two layouts. `src/styles/media.css` decides which one.

| Layout | Screen | Page |
| --- | --- | --- |
| One column | Narrower than 64 rem: each phone, and a zoomed window | The sign, then the map, then the foot |
| Two columns | 64 rem and wider | The sign stays in view at the left side. The map scrolls at the right side |

Design for the phone first. Most readers open the page on a phone. The first screen of a phone shows the name, the lead, the two contact links and the start of the map.

A row of text is 38 rem wide at most, because a longer line of text is hard to read.

## The line with stops

The page has one graphic device: the line with stops. Do not add a second device, an icon or a picture.

Each row of the map has a rail at its left side. The rail has one lane for each line. The sizes of the rail are tokens in `src/styles/tokens.css`.

| Token     | Value      | What it is                                                 |
| --------- | ---------- | ---------------------------------------------------------- |
| `--pitch` | 1 rem      | From the centre of one lane to the centre of the next lane |
| `--line`  | 0.25 rem   | The width of a line                                        |
| `--mark`  | 0.875 rem  | The mark of a stop                                         |
| `--pick`  | 1 rem      | The mark at the start of a line: it selects the line       |
| `--ring`  | 0.1875 rem | The edge of the mark of a stop                             |
| `--gap`   | 0.875 rem  | Between the rail and the text                              |

These rules keep the map clear:

- A line is one piece from its name down to its last stop. It has no gap and no step to the side.
- The mark of a stop sits on the centre of its line.
- The mark of a stop has the ink colour, not the colour of its line. So the marks of one stop on three lines look the same.
- A stop on two or more lines has a link in the ink colour between its first mark and its last mark. The link lies over the lines that it crosses.
- Each line starts in its own row, at its own mark, and the lines to its right start lower. So the lead from a mark to its name crosses no line.
- The row "All lines" has one long mark over all lanes, as a station where each line stops.

## The state of a stop

The mark of a stop shows its state on the day of the reader.

| Mark                      | State                                                            |
| ------------------------- | ---------------------------------------------------------------- |
| A ring                    | Active, with no known end                                        |
| A circle with a dark part | Active, with a known end: the dark part is the time that is over |
| A full circle             | Finished                                                         |
| A ring with a dotted edge | Planned: the first month of the stop is in the future            |

The key under the map explains the first three marks. A screen reader hears the state as a word after the years of the stop.

## Motion

The page has no motion. A stop opens at once, and a line shows its stops at once.

If a change adds motion, the motion shows order or change, and it is never decoration. A person who asks the system for less motion gets each change at once: `src/styles/reset.css` has that rule.

## Controls

- A control is at least 24 px wide and 24 px high, on each screen. The row of a line and the row of a stop are 44 px high at least, so a finger hits them.
- The mark of a line is a radio button, and its name is the label. A click on the name selects the line.
- A stop is a `details` element. The plus at its right side shows that the row opens.
- The keyboard reaches each control. The focus has a ring in the ink colour, 3 px wide.
- A pointer over a line or a stop underlines its name. A touch screen has no pointer, so the weight of the name must be enough.
- The first stop of the Tab key is a link that jumps to the map.

## Paper

The print form is a document on white paper, with black text and the colours of the lines for white paper. It has one column and each stop open. It leaves out the parts that only a screen can use. These are the link to the other language, the note above the map and the plus of each stop.

## The picture for shared links

The picture shows the top of the page on white paper, 1200 × 630 pixels: the sign, and the lines of the map. The lines go on to the edge of the picture, and the picture shows no stop.

## The tests that keep the rules

| Rule | Test |
| --- | --- |
| Colour values only in `tokens.css`; sizes in `rem`; names of classes | Stylelint (`pnpm run check:styles`) |
| Contrast of each line; lines apart for each kind of colour sight | `tests/unit/colours.test.ts` |
| Four text sizes at most; the lines are the only colours; no text cut | `tests/e2e/design.spec.ts` |
| A line is one piece; each mark sits on its line; the page is not wider than the screen | `tests/e2e/map.spec.ts` |
| The first screen of a phone; one column and two columns | `tests/e2e/map.spec.ts` |
| Each letter comes from the font of the project, in English and in Czech | `tests/e2e/fonts.spec.ts` |
| The marks of the states; the page without its script | `tests/e2e/live.spec.ts` |
| Contrast, names, size of controls (WCAG 2.2 AA) | `tests/e2e/accessibility.spec.ts` |
| The focus ring; the link that jumps to the map | `tests/e2e/navigation.spec.ts` |
| The print form | `tests/e2e/print.spec.ts` |
| The picture of the sign, of the lines and of the end of the map | `tests/e2e/visual.spec.ts` |
| A stop has three sentences and six skills at most | `tests/unit/texts.test.ts` |
