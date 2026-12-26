// Codex as a collector: OpenAI's own command line tool, signed in with a ChatGPT plan,
// with its own web search. It gets the same brief as the others, and the program holds
// every finding against the page in the same way. It costs no money, only plan usage.
// deno task codex 2026-12-26 --abilities mood,grow --out cache/trial/codex
// Needs `codex login` and TAVILY_API_KEY, for opening the pages it cites.

import { Ability, read } from "./cases.ts";
import { PROVIDERS } from "./mask.ts";
import { brief, Claim, LIMITS, Report, task, verify } from "./searcher.ts";
import { CREDIT, creditsUsed, open, Page } from "./web.ts";

const MODEL = "gpt-6.3-astra";
const option = (name: string) => {
  const at = Deno.args.indexOf(`--${name}`);
  return at < 0 ? undefined : Deno.args[at + 1];
};
const closing = Deno.args[0] ?? "";
const out = option("out");
const wanted = option("abilities")?.split(",");
if (!/^\d{4}-\d\d-\d\d$/.test(closing) || !out || !wanted) {
  console.error(
    "usage: deno task codex <date> --abilities <ids> --out <folder>",
  );
  Deno.exit(2);
}
const { abilities }: { abilities: Ability[] } = await read(
  "data/abilities.json",
);

const text = { type: "string" };
const FORM = {
  type: "object",
  properties: {
    findings: {
      type: "array",
      items: {
        type: "object",
        properties: { claim: text, source: text, published: text, find: text },
        required: ["claim", "source", "published", "find"],
        additionalProperties: false,
      },
    },
  },
  required: ["findings"],
  additionalProperties: false,
};

// It works in an empty folder and may only read, so it sees nothing of this project.
const room = await Deno.makeTempDir();
await Deno.writeTextFile(`${room}/form.json`, JSON.stringify(FORM));

async function ask(prompt: string, report: Report): Promise<Claim[]> {
  const { success, stdout, stderr } = await new Deno.Command("codex", {
    args: [
      "exec",
      "--ignore-user-config",
      "--ignore-rules",
      "--ephemeral",
      "--skip-git-repo-check",
      "--sandbox=read-only",
      `--model=${MODEL}`,
      '--config=model_reasoning_effort="medium"',
      '--config=web_search="live"',
      '--config=approval_policy="never"',
      "--json",
      "--output-schema=form.json",
      prompt,
    ],
    cwd: room,
    stdin: "null",
    signal: AbortSignal.timeout(900_000),
  }).output();
  const decode = (bytes: Uint8Array) => new TextDecoder().decode(bytes);
  let last = "";
  for (const line of decode(stdout).split("\n")) {
    if (!line.startsWith("{")) continue;
    const { type, item } = JSON.parse(line);
    if (type !== "item.completed") continue;
    if (item.type === "agent_message") last = item.text;
    if (item.type === "web_search") {
      if (item.action?.type === "search") {
        report.searched.push(item.action.query ?? item.query);
      } else if (item.action?.url) report.opened.push(item.action.url);
    }
  }
  if (!success || !last) {
    throw new Error(`codex gave no answer: ${decode(stderr).slice(-300)}`);
  }
  return JSON.parse(last).findings;
}

async function collect(company: string, ability: Ability): Promise<Report> {
  const report: Report = {
    findings: [],
    searched: [],
    opened: [],
    refused: [],
  };
  const pages = new Map<string, Page>();
  const first = [
    brief(company, closing),
    "Use your web search. Answer with the list of findings in the given form. If nothing was found, the list is empty.",
    task(ability),
  ].join("\n\n");
  let prompt = first;
  for (let attempt = 1; attempt <= LIMITS.tries; attempt++) {
    const claims = await ask(prompt, report);
    for (const { source } of claims) {
      const page = source.startsWith("https://")
        ? await open(source, closing)
        : null;
      if (page) pages.set(source, page);
    }
    const { good, problems } = verify(claims, pages, company, closing);
    report.findings = good;
    report.refused.push(...problems);
    if (problems.length === 0) break;
    prompt = `${first}\n\nYou handed in this before:\n${
      JSON.stringify(claims)
    }\n\nNot accepted yet. ${
      problems.join(" ").replaceAll(
        "you haven't opened this page",
        "we could not read this page, use another source",
      )
    } Correct it and hand in the whole list again.`;
  }
  return report;
}

const cells = wanted.flatMap((id) =>
  PROVIDERS.map((company) => ({
    company,
    ability: abilities.find((a) => a.id === id && a.yes)!,
  }))
);
await Deno.mkdir(out, { recursive: true });
let failed = 0;
await Promise.all(Array.from({ length: 3 }, async () => {
  for (let cell = cells.shift(); cell; cell = cells.shift()) {
    const { company, ability } = cell;
    const path = `${out}/${company}-${ability.id}.json`;
    try {
      await Deno.stat(path);
      continue;
    } catch (error) {
      if (!(error instanceof Deno.errors.NotFound)) throw error;
    }
    try {
      const report = await collect(company, ability);
      await Deno.writeTextFile(path, JSON.stringify(report, null, 2) + "\n");
      console.log(
        `codex ${company}/${ability.id}: ${report.findings.length} findings, ${report.searched.length} queries`,
      );
    } catch (error) {
      failed++;
      console.error(
        `codex ${company}/${ability.id}: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }
}));
await Deno.remove(room, { recursive: true });
await Deno.writeTextFile(
  `${out}/calls.jsonl`,
  JSON.stringify({
    session: "tavily",
    credits: creditsUsed(),
    cost: creditsUsed() * CREDIT,
  }) + "\n",
  { append: true },
);
console.log(`${creditsUsed()} search credits for opening the cited pages`);
if (failed > 0) Deno.exit(1);
