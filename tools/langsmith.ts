// Shows a finished round in LangSmith: one dataset per round, one experiment per
// judge, so that the votes stand side by side. It only copies. The repository stays
// the record, and nothing is ever read back from LangSmith.
//   deno task langsmith 2026-12-26            says what would be sent
//   deno task langsmith 2026-12-26 --send
// Needs LANGSMITH_API_KEY, and LANGSMITH_ENDPOINT if the account isn't in the AWS region.

import { Ability, Case, Judge, loadCases, read, Vote } from "./cases.ts";

const round = Deno.args[0] ?? "";
if (!/^\d{4}-\d\d-\d\d$/.test(round)) {
  console.error("usage: deno task langsmith <date> [--send]");
  Deno.exit(2);
}
const send = Deno.args.includes("--send");

type Line = {
  judge: string;
  case: string;
  cost: number;
  started: string;
  ended: string;
  vote: Vote | null;
};
const { abilities, rules_version } = await read("data/abilities.json");
const { judges }: { judges: Judge[] } = await read("data/judges.json");
const { cells, graded_at } = await read(`data/snapshots/${round}/grades.json`);
const { cases } = await loadCases(round);

// The newest answer of each judge to each case.
const answers = new Map<string, Line>();
for (
  const line of (await Deno.readTextFile(`cache/votes/${round}.jsonl`))
    .split("\n").filter(Boolean)
) {
  const entry: Line = JSON.parse(line);
  if (entry.vote) answers.set(`${entry.judge} ${entry.case}`, entry);
}

const uuid = async (text: string) => {
  const hex = Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)),
    ),
    (b) => b.toString(16).padStart(2, "0"),
  ).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-5${hex.slice(13, 16)}-8${
    hex.slice(17, 20)
  }-${hex.slice(20, 32)}`;
};

const HOW_FAR: Record<string, number> = {
  "yes": 1,
  "nearly": 0.67,
  "first steps": 0.33,
  "no": 0,
};
const dataset = `how-close-to-her ${round}`;

const row = async (judge: Judge, c: Case, entry: Line) => {
  const ability = abilities.find((a: Ability) => a.id === c.ability);
  const vote = entry.vote!;
  const majority: string | undefined = cells[c.id]?.grade;
  const cell = cells[c.id]?.votes.find((v: { judge: string }) =>
    v.judge === judge.id
  );
  if (cell && cell.grade !== vote.grade) {
    throw new Error(`${judge.id} ${c.id}: the votes and the grades differ`);
  }
  const wanted = c.expected ?? (majority === "disputed" ? undefined : majority);
  // LangSmith takes four decimals at most.
  const scores = [{
    key: "cost_dollars",
    score: Number(entry.cost.toFixed(4)),
  }];
  if (vote.grade in HOW_FAR) {
    scores.push({ key: "how_far", score: HOW_FAR[vote.grade] });
  }
  if (wanted) {
    scores.push({
      key: c.expected ? "right_on_planted" : "with_majority",
      score: vote.grade === wanted ? 1 : 0,
    });
  }
  return {
    row_id: await uuid(`${dataset} ${c.id}`),
    run_name: `${judge.id}: ${ability.title}`,
    inputs: {
      company: c.provider ?? "invented",
      ability: ability.title,
      scene: ability.scene,
      test_for_yes: ability.yes,
      test_for_partly: ability.partly,
      passages: c.passages.map((text, i) => ({ from: c.labels[i], text })),
    },
    expected_outputs: {
      grade: wanted ?? "disputed",
      set_by: c.expected ? "planted case" : "majority of the judges",
    },
    actual_outputs: vote,
    evaluation_scores: scores,
    start_time: entry.started,
    end_time: entry.ended,
    run_metadata: {
      case: c.id,
      model: judge.model,
      counts: judge.home !== c.provider,
    },
  };
};

const uploads = [];
for (const judge of judges) {
  const rows = [];
  for (const c of cases) {
    const entry = answers.get(`${judge.id} ${c.id}`);
    if (entry) rows.push(await row(judge, c, entry));
  }
  if (rows.length === 0) continue;
  uploads.push({
    experiment_name: `${round} ${judge.id}`,
    experiment_description: `${judge.model} on the round of ${round}. ` +
      (judge.home
        ? `Its votes on ${judge.home}, its own company, don't count.`
        : "All its votes count."),
    dataset_name: dataset,
    dataset_description:
      "What Samantha does in the film Her, and what Claude, Gemini and ChatGPT can do. A copy; the repository is the record.",
    experiment_start_time: rows.map((r) => r.start_time).sort()[0],
    experiment_end_time: rows.map((r) => r.end_time).sort().at(-1),
    experiment_metadata: {
      model: judge.model,
      effort: judge.effort,
      home: judge.home,
      rules_version,
      graded_at,
    },
    results: rows,
  });
}
for (const u of uploads) {
  console.log(`${u.experiment_name}: ${u.results.length} votes`);
}
if (!send) {
  console.log(`nothing sent; --send puts this into the dataset "${dataset}"`);
  Deno.exit(0);
}

const apiKey = Deno.env.get("LANGSMITH_API_KEY");
if (!apiKey) {
  console.error("LANGSMITH_API_KEY is not set");
  Deno.exit(2);
}
const endpoint = Deno.env.get("LANGSMITH_ENDPOINT") ??
  "https://aws.api.smith.langchain.com";
for (const upload of uploads) {
  // One file per experiment, so that a second start doesn't send it twice.
  const receipt = `cache/votes/langsmith-${
    upload.experiment_name.replaceAll(" ", "-")
  }-${graded_at.replaceAll(":", "")}.json`;
  try {
    await Deno.stat(receipt);
    console.log(`${upload.experiment_name}: already there`);
    continue;
  } catch (error) {
    if (!(error instanceof Deno.errors.NotFound)) throw error;
  }
  const response = await fetch(
    `${endpoint}/api/v1/datasets/upload-experiment`,
    {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": apiKey },
      body: JSON.stringify(upload),
      signal: AbortSignal.timeout(120_000),
    },
  );
  const text = await response.text();
  if (!response.ok) {
    console.error(
      `${upload.experiment_name}: status ${response.status} ${
        text.slice(0, 300)
      }`,
    );
    Deno.exit(1);
  }
  await Deno.writeTextFile(receipt, text);
  console.log(`${upload.experiment_name}: sent`);
}
