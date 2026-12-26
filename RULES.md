# Rules, version 3

Written on 26 December 2026, before any evidence was collected for this repository. A change to these rules gets a new version number, a date and a reason at the end of this file. Old grades keep the version they were made under.

## The question

For each thing Samantha does in *Her*: can an ordinary person do that today with an assistant from Anthropic (Claude), Google (Gemini) or OpenAI (ChatGPT)?

## The grades

| Grade | Meaning |
| --- | --- |
| **yes** | An ordinary person can get what the scene shows, today, without programming. |
| **partly** | An ordinary person gets a real part of it, or all of it only as a developer. The missing part is named. |
| ↳ **nearly** | Partly, and an ordinary person already gets the main result of the scene, only less well, more slowly or with one more step of their own. |
| ↳ **first steps** | Partly, but the main result of the scene is still missing, or only developers get it. |
| **no** | A source shows that it isn't offered, or that it exists only as a demo, a research paper or a waitlist. |
| **not found** | We looked and found nothing either way. This is not a "no". |

Each ability has its own test for "yes" and "partly" in `data/abilities.json`. If this page and that test disagree, the test counts.

## What counts as available

- Free and paid consumer plans count. So does a public beta that anyone can join.
- A waitlist, an invitation, a stage demo or a paper doesn't count.
- Something only developers can use through an API is "partly" at most.
- Something that works only through another company's product connected to the assistant is "partly" at most.
- Connecting your own mailbox, calendar or shop account is normal use, not another company's product.
- An option that people can switch on counts, even if it is off by default. A feature that is switched off for now doesn't count.
- A published number of users in the millions is enough to show thousands of conversations at the same time. Hiding or encrypting text is not talking without words.
- One large market is enough for "yes". Whether it works in the EU is recorded separately, because the answer is often different there.

## What counts as evidence

- Every "yes", "partly" and "no" needs at least one source that was opened and read, not only seen in search results.
- The company's own help pages, product pages and changelogs come first. Independent press comes second. Blogs that only repeat others don't count.
- If the company and the press disagree, both are recorded.
- Every source has a link, its date and the day it was read.
- All three companies get the same questions, the same search order and the same closing date.

## Limits on purpose

Some things are missing because the maker doesn't want them. That is recorded next to the grade, with a source, for all three companies. It never changes the grade. Otherwise "we chose not to" would look better than "we can't".

## Left out of the count

Five things Samantha does have no test that anyone could check: her humour and character, her feelings, her love, running without matter, and leaving. They are on the list, but nobody gets a grade for them. That leaves 25 abilities with a grade.

## Who grades

1. One pass collects the evidence and gives no grades.
2. Six models grade, all with the same words: three from companies that aren't graded (DeepSeek, Mistral, xAI) and one each from OpenAI, Google and Anthropic. `data/judges.json` names them. They see the test, the original passages, their dates and whether each comes from the company or the press. Company and product names are masked; a company's website for developers is marked as that.
3. A model's vote on its own company is shown and never counted. So five votes count for each company.
4. A grade needs three equal votes. Without three, a person decides from the sources, and the reason is written down.
5. Every judge first gets six planted cases with a known answer. A judge that gets one wrong is out and grades nothing. At least two of the three neutral judges have to pass, and at least three votes have to count for every company, or the run stops.
6. Every vote needs a quote that really stands in the passages. A vote without one is asked again, and after three tries it is missing. A run with missing votes doesn't count.

## Over time

- Each round is a dated folder under `data/snapshots/`. Old rounds are never changed.
- Forecasts are stored with the date they were made and who made them, so that they can be checked later. They name a quarter only where a product or an announcement points to it, otherwise a year. "No date" stands where a maker rules it out on purpose or where nobody knows a way.

## What you should know

- Claude, one of the three assistants graded here, built this repository and wrote these rules. That is why no Claude vote counts for Claude. It is one of five votes on the other two.
- An earlier private draft had already looked at what Claude can do. So the tests were written with some knowledge of Claude's side, and with less knowledge of the other two.
- The scenes come from the screenplay. The finished film can differ in details.
- This is a fan project. It has no connection to the makers of the film or to Anthropic, Google or OpenAI.

## Changes

- **Version 2, 26 December 2026, before any grade was given.** The first evidence file arrived while this change was being written; nobody had read it. "Partly" is now split into "nearly" and "first steps". The tests for "yes" and "partly" are unchanged. Reason: a first draft of the picture, with provisional lights for Claude only, had thirteen yellow windows that meant very different things. The split applies to all three companies, and the grader makes it, not Claude.
- **Version 3, 26 December 2026, before any grade was given.** Six judges and a majority replace the single grader, because one model can be wrong in its own way. A failed planted case now removes that judge, not the whole run. Claude no longer writes separate grades; it is one of the six judges. The three new lines under "What counts as available" answer questions the evidence collectors raised about unclear tests. Claude wrote them after reading the collectors' reports on Claude and ChatGPT, so with some knowledge of what they would mean. Two of them currently touch only ChatGPT: its Wallet was switched off for the time being, and its coding agents encrypt what they send each other. They apply to all three companies. The tests are unchanged.
