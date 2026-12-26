# Rules, version 2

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
2. The main grader is a model from a company that isn't being graded. It sees the test and the original passage from the source. Company and product names are masked.
3. Claude writes down its own grades before it sees the grader's answers.
4. The grader also gets a few planted cases with a known answer. If it gets one wrong, the whole run is thrown away.
5. Where the two disagree, a person decides from the sources, and the reason is written down.

A model's grade for its own company is shown but never decides anything.

## Over time

- Each round is a dated folder under `data/snapshots/`. Old rounds are never changed.
- Forecasts are stored with the date they were made and who made them, so that they can be checked later. They name a quarter only where a product or an announcement points to it, otherwise a year. "No date" stands where a maker rules it out on purpose or where nobody knows a way.

## What you should know

- Claude, one of the three assistants graded here, built this repository and wrote these rules. That is why it doesn't decide the grades.
- An earlier private draft had already looked at what Claude can do. So the tests were written with some knowledge of Claude's side, and with less knowledge of the other two.
- The scenes come from the screenplay. The finished film can differ in details.
- This is a fan project. It has no connection to the makers of the film or to Anthropic, Google or OpenAI.

## Changes

- **Version 2, 26 December 2026, before any grade was given.** The first evidence file arrived while this change was being written; nobody had read it. "Partly" is now split into "nearly" and "first steps". The tests for "yes" and "partly" are unchanged. Reason: a first draft of the picture, with provisional lights for Claude only, had thirteen yellow windows that meant very different things. The split applies to all three companies, and the grader makes it, not Claude.
