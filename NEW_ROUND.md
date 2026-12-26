# A new round

Open this folder with Claude Code and say: "Do a new round as in NEW_ROUND.md." Below, `<date>` is the closing date, for example `2027-01-26`. Old rounds are never changed.

Two things stay with a person: the yes to the money in step 4, and the cases without a majority in step 5.

## 1. Collect

Start three separate agents, one per company, each with `COLLECT.md`, the closing date and its company. They work at the same time and don't see each other's files. Then:

```bash
deno task check --passages
deno task check --links
```

## 2. Look at what the judges will read

```bash
deno task masked <date>
```

It lists the names that are still visible. If a new product of one of the three companies is among them, add it to `tools/mask.ts`. A judge who recognises the company is no longer blind.

## 3. Check the judges

Do the six models in `data/judges.json` still exist at OpenRouter, and are the prices right? Keep the same judges as long as possible, otherwise a new grade can come from a new judge. If one is gone, take its successor from the same maker.

## 4. Grade

```bash
deno task grade <date>                  # the estimate; asks nobody
deno task grade <date> --pay --max 15   # only after a person has said yes to the price
deno task langsmith <date> --send       # optional, a view of the votes
```

If it stops, start the same command again. It only asks what is missing.

## 5. Decide what is disputed

Cases without three equal votes are "disputed" in `grades.json`. A person reads the sources and writes `data/snapshots/<date>/decisions.json`:

```json
{ "google/draw": { "grade": "nearly", "by": "a person", "why": "One plain sentence." } }
```

## 6. Forecasts

Every window that isn't "yes" for any of the three gets a date in `data/snapshots/<date>/forecasts.json`. Write `Q3 2027`, `2028`, `after 2030` or `no date`, as `RULES.md` says under "Over time". Start from the dates of the last round and change one only for a reason.

```json
{ "made": "<date>", "by": "Claude Opus 5.6", "forecasts": { "draw": { "when": "2028", "why": "One plain sentence." } } }
```

## 7. Picture two

Go through `data/not-in-the-script.json`: does every status still hold (a drug may have moved on, a proof may have fallen)? Is there something bigger? Open every source again and set `read` to the new date. Eight windows, no more.

## 8. Pictures, sources, comparison

```bash
deno task lights <date>
mkdir -p cache/final-<date>   # only finished pictures end in -final
deno task image data/snapshots/<date>/lights.json cache/final-<date>/1-and-now-here-we-are-final.png
deno task city data/snapshots/<date>/lights.json cache/final-<date>/3-not-in-the-script-final.png
deno task panes <date> cache/final-<date>/2-look-closer-final.png
deno task table      # the traffic lights in the README
deno task sources    # the list in the README
deno task compare    # what changed since the last round, and which forecasts came true
```

The comparison is the story of the next post. Look at all pictures in phone size before anyone posts them.
