// Lets several models look for evidence with the same tools. Every searcher looks at
// every company, so nobody only collects for its own house. Without --pay it only says
// what it would do.
//   deno task collect 2026-12-26 --abilities mood,grow --out cache/trial/search
//   deno task collect 2026-12-26 --abilities mood --out cache/trial/search --pay --max 6
// Needs OPENROUTER_API_KEY and TAVILY_API_KEY. A finished search is kept as one file, so
// a second start only does what is missing.

import { costKept } from "./cost.ts";
import { Ability, read } from "./cases.ts";
import { PROVIDERS } from "./mask.ts";
import { connect, LimitReached, Purse } from "./openrouter.ts";
import { collect, LIMITS, Searcher } from "./searcher.ts";
import { traces } from "./traces.ts";
import { CREDIT, creditsUsed } from "./web.ts";

const option = (name: string) => {
  const at = Deno.args.indexOf(`--${name}`);
  return at < 0 ? undefined : Deno.args[at + 1];
};
const closing = Deno.args[0] ?? "";
const out = option("out");
const wanted = option("abilities")?.split(",");
const companies = option("companies")?.split(",") ?? PROVIDERS;
const pay = Deno.args.includes("--pay");
const max = Number(option("max"));
if (
  !/^\d{4}-\d\d-\d\d$/.test(closing) || !out || !wanted || (pay && !(max > 0))
) {
  console.error(
    "usage: deno task collect <date> --abilities <ids> --out <folder> [--companies <ids>] [--pay --max <dollars>]",
  );
  Deno.exit(2);
}

const { abilities }: { abilities: Ability[] } = await read(
  "data/abilities.json",
);
const { searchers }: { searchers: Searcher[] } = await read(
  "data/searchers.json",
);
const chosen = wanted.map((id) => {
  const ability = abilities.find((a) => a.id === id && a.yes);
  if (!ability) throw new Error(`no ability with a test is called ${id}`);
  return ability;
});

const exists = async (path: string) => {
  try {
    await Deno.stat(path);
    return true;
  } catch (error) {
    if (error instanceof Deno.errors.NotFound) return false;
    throw error;
  }
};
const file = (s: Searcher, company: string, a: Ability) =>
  `${out}/${s.id}/${company}-${a.id}.json`;

// One searcher after the other for each cell, so that a stop hits all of them alike.
const cells = chosen.flatMap((a) =>
  companies.map((company) => ({ company, a }))
);
const jobs: { s: Searcher; company: string; a: Ability }[] = [];
for (const { company, a } of cells) {
  for (const s of searchers) {
    if (!await exists(file(s, company, a))) jobs.push({ s, company, a });
  }
}
console.log(
  `${cells.length} cells and ${searchers.length} searchers: ${jobs.length} searches still to do, each with at most ${LIMITS.searches} queries and ${LIMITS.pages} pages`,
);
if (!pay) Deno.exit(0);
for (const name of ["OPENROUTER_API_KEY", "TAVILY_API_KEY"]) {
  if (!Deno.env.get(name)) {
    console.error(`${name} is not set`);
    Deno.exit(2);
  }
}

await Deno.mkdir(out, { recursive: true });
const ledger = `${out}/calls.jsonl`;
const purse: Purse = { spent: 0, max };
if (await exists(ledger)) {
  for (const line of (await Deno.readTextFile(ledger)).split("\n")) {
    if (line) purse.spent += costKept(JSON.parse(line).cost);
  }
}
const before = purse.spent;
const { named, finish } = traces(`how-close-to-her ${closing} search`);
const ai = connect(purse, ledger);

let failed = 0;
await Promise.all(Array.from({ length: 9 }, async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const { s, company, a } = job;
    const name = `${s.id} ${company}/${a.id}`;
    try {
      const report = await named(
        name,
        () => collect(ai, s, company, a, closing),
      );
      await Deno.mkdir(`${out}/${s.id}`, { recursive: true });
      await Deno.writeTextFile(
        file(s, company, a),
        JSON.stringify(report, null, 2) + "\n",
      );
      console.log(
        `${name}: ${report.findings.length} findings, ${report.searched.length} queries, ${report.opened.length} pages`,
      );
    } catch (error) {
      failed++;
      if (error instanceof LimitReached) jobs.length = 0;
      console.error(
        `${name}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
}));

await finish();
const tavily = creditsUsed() * CREDIT;
await Deno.writeTextFile(
  ledger,
  JSON.stringify({ session: "tavily", credits: creditsUsed(), cost: tavily }) +
    "\n",
  { append: true },
);
console.log(
  `this start cost $${(purse.spent - before + tavily).toFixed(2)}, of it $${
    tavily.toFixed(2)
  } for ${creditsUsed()} search credits; all starts together $${
    (purse.spent + tavily).toFixed(2)
  }`,
);
if (failed > 0) {
  console.error(`${failed} searches are missing`);
  Deno.exit(1);
}
