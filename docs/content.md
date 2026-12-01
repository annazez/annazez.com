# Content

This document tells what the site says, to whom, and where each statement comes from.

## The readers

| Reader | What the reader has | What the site gives |
| --- | --- | --- |
| A person who decides about a job, a grant or a project | One minute, a phone, and no knowledge of the owner | The sign, and the lines of the map |
| A person who wants to know more | A few minutes | The stops of one line, and the text of a stop |
| A person who wants the full record | Time | The link to the LinkedIn profile |
| An AI agent | No eyes for the layout | The same content as text and data |

Write for the first reader. A label must be clear to a person who hears of the owner for the first time. Do not use a term that only a colleague knows.

## What the page says

The page answers four questions, in this order.

| Question                   | Part of the page                                           |
| -------------------------- | ---------------------------------------------------------- |
| Who is this?               | The sign: the name and one sentence                        |
| Does she accept new work?  | The sign: the offer of collaboration                       |
| How do I reach her?        | The sign: the two contact links                            |
| What does she do, and how? | The map: the lines, the stops and the skills of each field |

The map has one idea: the owner works in many fields, and her best work connects them. So a stop on two or more lines is the most important shape of the map.

## The lines

A line is one field of work. The order of the lines is the order of the lanes.

| Line                    | What it holds                                                     |
| ----------------------- | ----------------------------------------------------------------- |
| Inclusion and diversity | Mentoring, human rights, support of students, personal assistance |
| Communication           | PR, social media, content, events                                 |
| Ecology                 | Climate education and climate communication                       |
| IT                      | Web development, courses and the school                           |
| Psychology and research | The studies of psychology and the work for research projects      |
| Entrepreneurship        | Own projects, self-employment, programmes and an award            |

Fields that share many stops are neighbours. So the link of a shared stop is short, and it crosses few lines.

Add a line only if three or more stops belong to it, and no line of today can hold them. The styles have room for eight lines.

## The stops

A stop is one job, one project, one course, one programme or one award. Each stop has a kind.

| Kind         | What it is                                        |
| ------------ | ------------------------------------------------- |
| Work         | A job, with or without a contract                 |
| Volunteering | Work without pay for an organisation              |
| Project      | A thing that the owner builds, alone or in a team |
| Study        | A school, a degree, a course or a certificate     |
| Programme    | A time-limited programme with a group of people   |
| Award        | A prize                                           |

A stop has these parts:

- a title: the role, or the name of the thing,
- a place: the organisation, the project or the town,
- two dates: the first month, and the last month if the stop has an end,
- a text of three sentences at most, for a reader who opens the stop,
- six skills at most,
- a link, if the thing has its own public page.

The limits are rules, and a unit test keeps them (`tests/unit/texts.test.ts`). A long text hides its point.

## The rules for a statement

- A stop is a fact of the career of the owner. The site does not invent a stop, a role, a skill or a result.
- The sources of the facts are the curriculum vitae of the owner, her LinkedIn profile and her own words.
- If two sources do not agree, the curriculum vitae wins, because it is the newest.
- A text does not say that a stop is active or finished. The page finds the state from the dates.
- A text says what the owner did, not how good she is. A number or a result is better than an adjective.
- A stop names a public organisation or a project of the owner. It does not name a private client or a private person.
- The site says nothing about the private life of the owner: no health, no family, no home address.

## The offer

The sign has a short offer of collaboration, between the sentence about the owner and the contact links. Without the offer, the page reads as a record of past work, and a visitor does not learn that the owner accepts new work.

The offer says that the owner is open to new projects, and it asks the visitor to write. It gives no price and no promise. The two contact links come directly after it, so the visitor can answer at once.

## The contact

The page gives two ways to reach the owner, and no more.

| Way                  | Why                                                             |
| -------------------- | --------------------------------------------------------------- |
| The LinkedIn profile | It holds the full record of her work. The map is its short form |
| One e-mail address   | One address is enough, and a second address splits the mail     |

`src/data/site.ts` holds the two values. The page has no telephone number, no form and no other network. A browser test fails if the page shows a second address or a telephone link.

The page shows the two links one time, in the sign. On a wide screen, the sign stays in view while the map scrolls. The first page had the links a second time, under the map. The owner took that copy away, because it said the same as the sign.

## The business data

The owner is self-employed. Section 435 of the Czech Civil Code demands that an entrepreneur gives these data on her website:

- her name,
- her identification number (IČO),
- her registered office,
- her entry in the register: for a self-employed person, the trade register.

The foot of each page shows the four data in one sentence, in small quiet text. `BUSINESS` in `src/data/site.ts` holds the values. They come from the public register of the Czech Republic, <https://ares.gov.cz>. Copy them from there, and do not type them from memory.

The registered office is a business address, and each person can read it in the public register. It is no home address and no contact address: the page does not ask a visitor to write there. The register also holds data that the law does not demand on a website, such as a date of birth. The site does not show them.

If the owner becomes a payer of value added tax, add her tax number (DIČ) to the sentence.

## The two languages

- English comes first, because most readers from other countries read it. The Czech text follows it and has the same structure.
- A text is in `src/i18n/en.ts` and `src/i18n/cs.ts`. The types make sure that the two files have the same keys.
- The Czech text uses the feminine forms that the owner uses, and it speaks to the reader with the formal "you".
- The family name of the owner has the same form in the two languages.
- Code, comments and documents are in English.

## The files for programs

A program gets the same words as a person. `src/lib/agents.ts` writes `llms.txt`, the profile as Markdown and as JSON, and the structured data from the same lists as the page. The profile also gives the offer and the business data. One text is there for programs only: the summary at the start of `llms.txt`. Change it when the lead or the offer of the page changes.

## How to change the content

[`README.md`](../README.md) gives the steps for a stop, a text, a line and the contact. A change of the content needs no change of a test: the tests read the content from the data.
