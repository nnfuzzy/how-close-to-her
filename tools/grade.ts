// Lets several judges read the passages and vote on every ability. Without --pay
// it calls nobody and only estimates the price.
//   deno task grade 2026-12-26
//   deno task grade 2026-12-26 --pay --max 10     10 dollars for all starts together
// Needs OPENROUTER_API_KEY in the environment. Every answer is kept in
// cache/votes/, so a second start only asks what is still missing.

import { PROVIDERS } from "./mask.ts";
import { askAll, makeJobs, openLedger } from "./judge.ts";
import { Case, GRADES, Judge, loadCases, read } from "./cases.ts";

const round = Deno.args[0] ?? "";
const pay = Deno.args.includes("--pay");
const max = Number(Deno.args[Deno.args.indexOf("--max") + 1]);
if (!/^\d{4}-\d\d-\d\d$/.test(round) || (pay && !(max > 0))) {
  console.error("usage: deno task grade <date> [--pay --max <dollars>]");
  Deno.exit(2);
}

const { abilities, rules_version } = await read("data/abilities.json");
const { judges, votes_needed }: { judges: Judge[]; votes_needed: number } =
  await read("data/judges.json");
const { cases, silent } = await loadCases(round);
const planted = cases.filter((c) => c.expected);

const ledger = await openLedger(`cache/votes/${round}.jsonl`);
const spentBefore = ledger.spent;
const jobs = await makeJobs(round, judges, cases, abilities);
const open = jobs.filter((job) => !ledger.votes.has(job.hash));

console.log(
  `${cases.length} cases (${planted.length} planted) and ${judges.length} judges: ${jobs.length} votes, ${open.length} still to ask`,
);
let low = 0, high = 0;
for (const judge of judges) {
  const mine = open.filter((job) => job.judge === judge);
  const tokens = mine.reduce(
    (n, { system, user }) => n + (system.length + user.length) / 4,
    0,
  );
  const price = (out: number) =>
    (tokens * judge.input + mine.length * out * judge.output) / 1e6;
  low += price(400);
  high += price(2500);
  console.log(
    `  ${judge.id.padEnd(9)} ${judge.model.padEnd(34)} $${
      price(400).toFixed(2)
    } to $${price(2500).toFixed(2)}`,
  );
}
console.log(`together $${low.toFixed(2)} to $${high.toFixed(2)}`);
if (spentBefore > 0) console.log(`spent so far $${spentBefore.toFixed(2)}`);
if (silent.length) console.log(`no finding at all: ${silent.join(", ")}`);
if (!pay) Deno.exit(0);

const apiKey = Deno.env.get("OPENROUTER_API_KEY");
if (!apiKey) {
  console.error("OPENROUTER_API_KEY is not set");
  Deno.exit(2);
}

// The planted cases first: a judge who fails one is not asked anything else.
const errors = await askAll(
  open.filter((job) => job.c.expected),
  ledger,
  max,
  apiKey,
);
const exam = judges.map((judge) => ({
  judge: judge.id,
  answers: Object.fromEntries(
    jobs.filter((job) => job.judge === judge && job.c.expected).map((
      job,
    ) => [job.c.id, ledger.votes.get(job.hash)?.grade ?? "no answer"]),
  ),
}));
const passed = (id: string) =>
  planted.every((p: Case) =>
    exam.find((e) => e.judge === id)!.answers[p.id] === p.expected
  );
for (const { judge, answers } of exam) {
  const wrong = planted.filter((p: Case) => answers[p.id] !== p.expected);
  console.log(
    `${judge}: ${
      wrong.length === 0
        ? "passed the planted cases"
        : wrong.map((p: Case) =>
          `${p.id} is "${p.expected}", said "${answers[p.id]}"`
        ).join("; ")
    }`,
  );
}
const stop = (why: string) => {
  for (const error of errors) console.error(`- ${error}`);
  console.error(
    `Stopped after $${(ledger.spent - spentBefore).toFixed(2)}: ${why}`,
  );
  Deno.exit(1);
};
if (exam.some((e) => Object.values(e.answers).includes("no answer"))) {
  stop("a planted case has no answer. Start again to ask only for that.");
}
const neutral = judges.filter((j) => j.home === null && passed(j.id)).length;
if (neutral < 2) stop("fewer than two neutral judges passed.");
for (const provider of PROVIDERS) {
  const counting = judges.filter((j) => j.home !== provider && passed(j.id));
  if (counting.length < votes_needed) {
    stop(`only ${counting.length} votes would count for ${provider}.`);
  }
}
errors.push(
  ...await askAll(
    open.filter((job) => !job.c.expected && passed(job.judge.id)),
    ledger,
    max,
    apiKey,
  ),
);

const cells: Record<string, unknown> = {};
let missing = 0;
for (const c of cases.filter((c) => !c.expected)) {
  const votes = jobs.filter((job) => job.c === c && passed(job.judge.id)).map((
    { judge, hash },
  ) => ({
    judge: judge.id,
    counts: judge.home !== c.provider,
    ...(ledger.votes.get(hash) ??
      { grade: "no answer", reason: "", quote: "" }),
  }));
  missing += votes.filter((v) => v.grade === "no answer").length;
  const grade = GRADES.find((g) =>
    votes.filter((v) => v.counts && v.grade === g).length >= votes_needed
  );
  cells[c.id] = { grade: grade ?? "disputed", votes };
}
for (const id of silent) cells[id] = { grade: "not found", votes: [] };

const valid = missing === 0;
await Deno.writeTextFile(
  `data/snapshots/${round}/grades.json`,
  JSON.stringify(
    {
      round,
      rules_version,
      graded_at: new Date().toISOString(),
      valid,
      votes_needed,
      cost_dollars: Number(ledger.spent.toFixed(2)),
      judges: judges.map(({ id, model, home }) => ({
        id,
        model,
        home,
        passed: passed(id),
      })),
      exam,
      cells,
    },
    null,
    2,
  ) + "\n",
);
console.log(`this run cost $${(ledger.spent - spentBefore).toFixed(2)}`);
for (const error of errors) console.error(`- ${error}`);
if (!valid) {
  console.error(
    `This run doesn't count yet: ${missing} votes are missing${
      ledger.spent >= max ? ", the money limit is reached" : ""
    }.`,
  );
  Deno.exit(1);
}
