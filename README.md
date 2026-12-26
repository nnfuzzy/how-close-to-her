# How close to *Her*?

In 2013 the film *Her* showed Samantha, an AI that reads your mail, composes music, falls in love and finally leaves. This project checks, one ability at a time, what Claude, Gemini and ChatGPT can do of that today, and repeats the check every few months.

**Status: private draft.** The rules and the list of abilities are fixed. The evidence of the first round is in. There are no grades yet.

## How it works

1. `data/abilities.json` lists 30 things Samantha does in the screenplay. 25 of them have a test for "yes" and "partly".
2. `RULES.md` says what counts as available, what counts as evidence and who grades.
3. `COLLECT.md` is the same brief for all three companies. `data/snapshots/<date>/` holds the evidence of one round, one file per company, each claim with its source.
4. Six models vote on every ability, and no model's vote counts for its own company (`data/judges.json`). `data/planted.json` holds the control cases each of them has to get right first. Where there is no majority, a person decides.

## The page (planned)

Every ability has its own icon, so that you recognise it wherever it is mentioned. The name always stands next to it. A click opens the scene, the test and the sources.

## Check the data

```bash
deno task check          # are all files complete and well-formed?
deno task check --links  # also opens every source and looks for the phrase it is cited for
```

## Grade a round

```bash
deno task grade 2026-12-26                  # what it would cost, asks nobody
deno task grade 2026-12-26 --pay --max 15   # 15 dollars for all starts together; needs OPENROUTER_API_KEY
deno task langsmith 2026-12-26 --send       # copies the votes to LangSmith, one experiment per judge; needs LANGSMITH_API_KEY
```

LangSmith is only a view. The votes, the reasons and the quotes are in `data/snapshots/<date>/grades.json`.

## Draw the pictures

```bash
deno task image <lights.json> <out.png>  # picture one: the house, one window per ability
deno task city <lights.json> <out.png>   # picture two: what AI has done that the film never shows
```

The windows of picture two come from `data/not-in-the-script.json`, each with its source and the phrase it is cited for. They are results of AI in general and are not graded.

This is a fan project. It has no connection to the makers of the film or to Anthropic, Google or OpenAI.
