// What changed between two rounds, and which forecasts came true.
//   deno task compare                 the last two rounds
//   deno task compare <old> <new>

import { best, due, loadRound, NAMES, scored } from "./result.ts";
import { PROVIDERS } from "./mask.ts";
import { GRADES } from "./cases.ts";

const rounds: string[] = [];
for (const d of Deno.readDirSync("data/snapshots")) {
  try {
    if (d.isDirectory) {
      Deno.statSync(`data/snapshots/${d.name}/grades.json`);
      rounds.push(d.name);
    }
  } catch { /* not graded yet */ }
}
const [older, newer] = Deno.args.length === 2
  ? Deno.args
  : rounds.sort().slice(-2);
if (!newer) {
  console.error("There is only one graded round, nothing to compare yet.");
  Deno.exit(2);
}
const before = await loadRound(older), after = await loadRound(newer);
const abilities = await scored();
const rank = (g: string) => GRADES.indexOf(g);

console.log(`# From ${older} to ${newer}\n`);
if (before.rules_version !== after.rules_version) {
  console.log(
    `The rules changed (version ${before.rules_version} to ${after.rules_version}): a new grade can come from the rules, not from the assistants.\n`,
  );
}

console.log("## Windows that changed (best of the three)\n");
let changed = 0;
for (const a of abilities) {
  const cells = [before, after].map((r) =>
    PROVIDERS.some((p) => r.cells[`${p}/${a.id}`] === "disputed")
  );
  if (cells.some(Boolean)) {
    console.log(`- ${a.title}: not decided yet`);
    continue;
  }
  const was = best(before, a.id).grade, is = best(after, a.id);
  if (was === is.grade) continue;
  changed++;
  console.log(
    `- ${a.title}: ${was} → ${is.grade}${
      rank(is.grade) < rank(was) ? "" : " (worse)"
    }, ${is.who.map((p) => NAMES[p]).join(" and ")}`,
  );
}
if (!changed) console.log("- none");

for (const p of PROVIDERS) {
  console.log(`\n## ${NAMES[p]}\n`);
  const moves = abilities.filter((a) =>
    before.cells[`${p}/${a.id}`] !== after.cells[`${p}/${a.id}`]
  );
  for (const a of moves) {
    console.log(
      `- ${a.title}: ${before.cells[`${p}/${a.id}`]} → ${
        after.cells[`${p}/${a.id}`]
      }`,
    );
  }
  if (!moves.length) console.log("- nothing changed");
}

console.log("\n## Forecasts\n");
const { forecasts, made, by } = before.forecasts ??
  { forecasts: {}, made: "", by: "" };
let checked = 0;
for (const a of abilities) {
  const when = forecasts[a.id]?.when;
  if (!when || after.open.some((id) => id.endsWith(`/${a.id}`))) continue;
  const there = best(after, a.id).grade === "yes";
  const last = due(when);
  if (there) {
    console.log(
      `- ${a.title}: there, expected ${when}${
        last && last >= newer ? ", so not later than expected" : ", so late"
      }`,
    );
  } else if (last && last <= newer) {
    console.log(`- ${a.title}: expected ${when}, still not there`);
  } else continue;
  checked++;
}
console.log(
  checked
    ? `\nMade on ${made} by ${by}.`
    : "- none was due, and nothing came early",
);
