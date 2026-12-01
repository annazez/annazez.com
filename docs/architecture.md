# Architecture

The site is a set of static pages. [Astro](https://astro.build) builds the pages. The browser gets plain HTML, CSS and a small amount of TypeScript, with no UI framework. No code runs on a server.

## The parts

| Part | Job | Where |
| --- | --- | --- |
| Page | The sign, the map and the foot, one page for each language | `src/pages/index.astro`, `src/pages/cs/index.astro` |
| Page for a missing address | One sentence and the way back to the map | `src/pages/404.astro`, `src/pages/cs/404.astro` |
| Files for programs | The same content for AI agents | `src/pages/llms.txt.ts`, `profile.md.ts`, `profile.json.ts`, `.well-known/` |

English is the default language and has no prefix. Czech is at `/cs/`. The page has the same structure in the two languages.

## One source for each thing

Each fact of the site has one home. All other places read it from there.

| Thing                                                 | Home                               |
| ----------------------------------------------------- | ---------------------------------- |
| A line of the map, and the order of the lanes         | `src/data/lines.ts`                |
| A stop: its kind, its dates, its lines and its link   | `src/data/stops.ts`                |
| A text of the page: a title, a place, a text, a skill | `src/i18n/en.ts`, `src/i18n/cs.ts` |
| The name, the profile link and the contact address    | `src/data/site.ts`                 |
| The business data of the owner                        | `src/data/site.ts`                 |
| A colour, the font, a size of the rail                | `src/styles/tokens.css`            |
| The address of the site                               | `src/data/site.ts`                 |

`src/lib/profile.ts` joins the facts and the words. It gives the lines and the stops of one language, in the order of the map. The page, the files for programs and the tests all read this one list. The same file makes the one sentence with the business data, for the foot and for the files for programs.

`src/lib/typeset.ts` adds the non-breaking spaces to each text. A writer types ordinary spaces only.

## The map

The map is a list of rows. Each row has a rail at its left side and text at its right side. The rail has one lane for each line.

1. `src/data/lines.ts` gives the lines. The order of the list is the order of the lanes, from the left.
2. `src/lib/profile.ts` sorts the stops: the stop that started last comes first.
3. `src/lib/map.ts` says what each line does in each row: it starts, it passes, it ends, or it is not there.
4. `src/components/Rail.astro` draws one row from that answer: a piece of each line, a mark for each stop, and a link.
5. `src/styles/map.css` gives each lane its place and each line its colour.

The first rows are the legend. Each line starts in its own row, next to its name, and the lines to its right start lower. So the lead from a mark to its name crosses no other line.

A line passes each row down to its last stop and ends there. A stop on two or more lines has one mark in each of its lanes. A link in the ink colour joins its first mark and its last mark.

The functions of `src/lib/map.ts` are pure, and unit tests cover each of their lines. A property test tries many maps to break their rules.

## The lines as switches

The mark of a line is a checkbox, so a line is a switch. A click selects the line: the map then shows only the stops of that line, and the skills of that field. A second click on the same line clears it, and the map shows each line again.

A reader can select two or more lines. The map then shows each stop that is on one of them.

The styles do this work, with no script. A stop has one class for each of its lanes. One rule with `:has()` hides each stop that has no class of a selected lane. The other lines go away, but the marks of a shared stop stay. They show where a selected line meets the other lines.

The first map had a seventh choice, "All lines", and the lines were radio buttons. A reader then had to find that choice to see the full map again. The owner saw that readers click the selected line again, so the lines became switches (design rule 17).

## The lines in the address

A script keeps the selected lines in the address of the page (`src/scripts/lines.ts`). The address `/?line=it` opens the map with the line "IT" selected, and `/?line=it&line=psychology` selects two lines. So the owner can send a link to the map of one field.

The script writes each click to the address, and it does not add a step to the history of the browser. The link to the other language gets the same lines. A name in the address that is no line selects nothing.

## The day

The build does not know the day. If it did, the files of the site changed each day, and the check of the live site failed.

The script of the page reads the clock of the reader (`src/scripts/live.ts`). It gives each stop its state from the dates of the stop: planned, active or finished. An active stop with an end also gets the share of its time that is over, and its mark shows the share. The script writes the day and the number of the active stops under the key of the marks.

`src/lib/time.ts` holds the rules of the dates as pure functions. A date is a year and a month, or a year only. A stop is active from the first day of its first month to the last day of its last month.

Without the script, a stop without an end is a ring, and each other stop is full. The page shows no day then, and the key leaves out the mark with a share.

## The scripts of the page

`src/scripts/main.ts` starts the scripts of the page. Each of them is small and works alone.

| File           | Job                                                                      |
| -------------- | ------------------------------------------------------------------------ |
| `lines.ts`     | Keeps the selected lines in the address of the page, such as `/?line=it` |
| `live.ts`      | Gives each stop its state today, and writes the day                      |
| `target.ts`    | Opens the stop that the address names, such as `/#lumi`                  |
| `print.ts`     | Opens each stop before the browser prints, and closes them again         |
| `map-tools.ts` | The tools of the map for an AI agent                                     |
| `tools.ts`     | Gives the tools to a browser that has WebMCP                             |
| `dom.ts`       | Finds an element, and fails with a clear error if the element is missing |

A stop is a `details` element. The browser opens and closes it, with a click or with the keyboard, so this function needs no script.

## The print form

`src/styles/print.css` makes the print form: white paper, one column, each stop open. The script opens the stops before the browser prints, because paper has no click.

The print form keeps the lines that the reader selected, and it does not name the other lines. So the address `/?line=it` prints the record of one field.

## The files for programs

`src/lib/agents.ts` and `src/lib/tools.ts` make all files for AI agents from the same texts and data as the page. A program never gets a second copy of a text that a person wrote by hand.

| File                                | Content                                                       |
| ----------------------------------- | ------------------------------------------------------------- |
| `/llms.txt`                         | A guide to the site                                           |
| `/profile.md`, `/cs/profile.md`     | Each line and each stop as one Markdown text                  |
| `/profile.json`, `/cs/profile.json` | The same lines and stops as data, with the dates of each stop |
| `/.well-known/ard.json`             | The catalogue of these resources                              |
| JSON-LD in each page                | What the page is: the profile page of a person                |
| WebMCP tools                        | Actions on the page for an agent in the browser               |

A tool reads the page that the reader sees. One tool, `show_line`, changes the page: it selects one line and clears each other line. The value `all` clears each line. Each other tool only reads.

The profile as Markdown and as JSON also gives the offer of the owner and her business data, as the page does.

The catalogue lists the profile as JSON, not as Markdown. The rules of ARD know a Markdown file only as an agent skill, and the profile is no skill. The names of the keys in the JSON file are the names in the answers of the tools.

## Previews of shared links

Each page gives the data of the Open Graph protocol: the title, the description, the address and a picture. A chat app, an e-mail program or a social network uses this data to show a card for a link. The picture is the top of the page in the language of the page, 1200 × 630 pixels (`public/share/`).

The picture shows the sign and the lines, without the stops. So a new stop needs no new picture. `pnpm run share:image` makes the picture, and a test fails if the sign or the lines changed after the last picture.

## Security and privacy

[`docs/security.md`](security.md) gives the reasons why these measures are enough: the boundaries of trust, the attacks and what stops each of them.

- The site sets no cookie, has no analytics and loads nothing from another site.
- Each page has a content policy with a hash for each script and each style of the build. `astro.config.ts` sets it.
- The same policy asks for Trusted Types: a script cannot make HTML or a script from a string without a policy for it. The site has no such policy.
- `public/_headers` adds the headers that a page cannot set: no frames, HTTPS only, no referrer, no access to sensors.
- People and programs can read each page, and search engines can list the site.

A static host cannot make a header with hashes for each page, so the policy is in the page.

The settings of the zone `annazez.com` at Cloudflare are not in the repository. The zone always uses HTTPS, with TLS 1.2 at least. Browsers send no network error reports (NEL) to Cloudflare. A browser keeps a file only as long as its own header permits (Browser Cache TTL: respect existing headers). The build of Cloudflare sets `WRANGLER_SEND_METRICS=false`.

Cloudflare must change no page on its way to a visitor. So Web Analytics, Email Address Obfuscation, Search for Agents, Bot Fight Mode and Zaraz stay off for this site: each of them changes a page. A setting of the zone applies to each site of the domain, and the repository cannot see it. So the workflow `live.yml` builds the `main` branch once a week and compares each file with the live site (`pnpm run test:live`). A page with a changed element fails the check.

## The other addresses

The site has one address: `https://annazez.com`. Three other addresses send a visitor there, each with the same path.

| Address                        | Where the rule is                                       |
| ------------------------------ | ------------------------------------------------------- |
| `www.annazez.com`              | A redirect rule of the zone `annazez.com` at Cloudflare |
| `annazez.eu`, `www.annazez.eu` | A redirect rule of the zone `annazez.eu` at Cloudflare  |
| `zezulka.me`                   | The registrar of that domain                            |

The rule of `annazez.eu` names these two hosts only. The other sites of that domain, such as `fajnovka.annazez.eu`, stay where they are.

## Build and deploy

Workers Builds of Cloudflare builds each push to the `main` branch with `pnpm run build`, and then runs `pnpm run deploy`. A failed build does not change the live site. The build is reproducible: one commit gives the same files on each machine, byte for byte. The check of the live site shows it each week, because the builder of Cloudflare and the runner of GitHub are two machines. `wrangler.json` has the settings of the Worker:

| Setting        | Value                  | Why                                               |
| -------------- | ---------------------- | ------------------------------------------------- |
| `routes`       | `annazez.com`          | The one address of the site                       |
| `workers_dev`  | `false`                | No second address on `workers.dev`                |
| `preview_urls` | `false`                | No address for a version that is not live         |
| `assets`       | `./dist`, with no code | The static files go out without code              |
| `assets`       | `404-page`             | An address without a file gets the page for it    |
| `send_metrics` | `false`                | The deploy tool sends no usage data to Cloudflare |
