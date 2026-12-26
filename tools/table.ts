// Writes the traffic-light table of the newest graded round into the README,
// between the two markers. Where the judges did not agree, a small line says how
// they voted.
//   deno task table          rewrites the section
//   deno task table --check  exits 1 if the section is out of date

import { read } from "./cases.ts";
import { PROVIDERS } from "./mask.ts";
import { loadRound, NAMES, scored } from "./result.ts";

const START = "<!-- table:start, written by `deno task table` -->";
const END = "<!-- table:end -->";
const DOT: Record<string, string> = {
  "yes": "🟢",
  "nearly": "🟡",
  "first steps": "🟠",
  "no": "🔴",
  "not found": "⚪",
};
const ORDER = Object.keys(DOT);

const rounds: string[] = [];
for (const d of Deno.readDirSync("data/snapshots")) {
  try {
    Deno.statSync(`data/snapshots/${d.name}/grades.json`);
    rounds.push(d.name);
  } catch (error) {
    if (!(error instanceof Deno.errors.NotFound)) throw error;
  }
}
const round = rounds.sort().at(-1);
if (!round) throw new Error("no graded round in data/snapshots");
const result = await loadRound(round);
const { cells } = await read(`data/snapshots/${round}/grades.json`);
const abilities = await scored();

type Vote = { grade: string; counts: boolean };
const cell = (id: string) => {
  const votes = (cells[id].votes as Vote[]).filter((v) => v.counts);
  const tally = ORDER.map((g) => [votes.filter((v) => v.grade === g).length, g])
    .filter(([n]) => n);
  const grade = result.cells[id];
  const head = grade === "disputed"
    ? "🔵 split"
    : `${DOT[grade]} ${grade}${
      cells[id].grade === "disputed" ? ", decided by a person" : ""
    }`;
  return tally.length === 1
    ? head
    : `${head}<br><sub>${tally.map(([n, g]) => `${n} ${g}`).join(", ")}</sub>`;
};
const green = (p: string) =>
  abilities.filter((a) => result.cells[`${p}/${a.id}`] === "yes").length;

const section = `${START}

Round of ${round}. The light is the grade of five judges. A small line below it shows how they voted. No small line means that all five agreed.

🟢 yes, 🟡 nearly, 🟠 first steps, 🔴 no, ⚪ not found${
  result.open.length ? ", 🔵 the judges are split" : ""
}

| What Samantha does | ${PROVIDERS.map((p) => NAMES[p]).join(" | ")} |
|---|---|---|---|
${
  abilities.map((a) =>
    `| ${a.title} | ${PROVIDERS.map((p) => cell(`${p}/${a.id}`)).join(" | ")} |`
  ).join("\n")
}
| **Green, of ${abilities.length}** | ${
  PROVIDERS.map((p) => `**${green(p)}**`).join(" | ")
} |

${END}`;

const readme = await Deno.readTextFile("README.md");
const from = readme.indexOf(START), to = readme.indexOf(END);
if (from < 0 || to < from) throw new Error("README.md has no table markers");
const next = readme.slice(0, from) + section + readme.slice(to + END.length);
if (Deno.args.includes("--check")) {
  if (next !== readme) {
    console.error(
      "README.md: the table is out of date, run `deno task table`",
    );
    Deno.exit(1);
  }
  console.log("README.md: the table is up to date");
} else {
  await Deno.writeTextFile("README.md", next);
  console.log(
    `${abilities.length} abilities, round of ${round}, ${result.open.length} cells split`,
  );
}
