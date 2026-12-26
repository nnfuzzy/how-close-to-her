// Turns a graded round into the colours and dates of the pictures. A window
// shows the best of the three assistants.
//   deno task lights <date>      writes data/snapshots/<date>/lights.json

import { best, due, loadRound, NAMES, scored } from "./result.ts";

const round = Deno.args[0] ?? "";
if (!/^\d{4}-\d\d-\d\d$/.test(round)) {
  console.error("usage: deno task lights <date>");
  Deno.exit(2);
}
const result = await loadRound(round);
const problems = result.open.map((id) =>
  `${id} has no majority: write your decision into decisions.json`
);
const lights: Record<string, string> = {};
const dates: Record<string, string> = {};
const who: Record<string, string[]> = {};
if (problems.length === 0) {
  for (const { id } of await scored()) {
    const top = best(result, id);
    lights[id] = top.grade;
    who[id] = top.who.map((p) => NAMES[p]);
    if (top.grade === "not found") {
      problems.push(`${id}: nothing was found for any of the three`);
    }
    if (top.grade === "yes") continue;
    const when = result.forecasts?.forecasts[id]?.when;
    if (!when) {
      problems.push(
        `${id} is "${top.grade}" and has no date in forecasts.json`,
      );
      continue;
    }
    due(when); // refuses anything that can't be read as a date
    dates[id] = when.replace(/^(Q\d) 20(\d\d)$/, "$1 ’$2")
      .replace(/^after (20\d\d)$/, "$1+");
  }
}
if (problems.length > 0) {
  for (const problem of problems) console.error(`- ${problem}`);
  Deno.exit(1);
}
const month = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
}).format(new Date(round));
const path = `data/snapshots/${round}/lights.json`;
await Deno.writeTextFile(
  path,
  JSON.stringify(
    {
      caption: [
        "30 things from the film. A window shows the best of Claude, Gemini and ChatGPT.",
        `Graded by six AI models${
          result.decided
            ? `, ${result.decided} ${
              result.decided === 1 ? "tie" : "ties"
            } by a person`
            : ""
        }, ${month}. Dates: guesses by ${result.forecasts!.by}.`,
      ],
      draft: false,
      lights,
      dates,
      who,
    },
    null,
    2,
  ) + "\n",
);
console.log(
  path,
  Object.fromEntries(
    [...new Set(Object.values(lights))].map((
      g,
    ) => [g, Object.values(lights).filter((l) => l === g).length]),
  ),
);
