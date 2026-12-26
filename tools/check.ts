// Checks the data files and exits 1 if anything is wrong.
//   --passages  every finding has its original passage in cache/, with the phrase
//   --links     opens every source and looks for the phrase it is cited for

import { key } from "./plain.ts";

type Ability = {
  id: string;
  group: string;
  scored: boolean;
  icon: string;
  title: string;
  scene: string;
  yes?: string;
  partly?: string;
};

type Finding = {
  claim: string;
  source: string;
  kind: "official" | "press";
  published: string | null;
  read: string;
  find: string;
};

type Entry = {
  ability: string;
  findings: Finding[];
  eu: "yes" | "no" | "not found";
  eu_source: string | null;
  limit: Finding | null;
  searched: string[];
};

type Evidence = {
  provider: string;
  rules_version: number;
  closing_date: string;
  entries: Entry[];
};

const PROVIDERS = ["anthropic", "google", "openai"];
const problems: string[] = [];
const want = (ok: boolean, message: string) => {
  if (!ok) problems.push(message);
};

const list = JSON.parse(await Deno.readTextFile("data/abilities.json"));
const abilities: Ability[] = list.abilities;
const scored = abilities.filter((a) => a.scored);

want(
  new Set(abilities.map((a) => a.id)).size === abilities.length,
  "an ability id appears twice",
);
want(
  new Set(abilities.map((a) => a.icon)).size === abilities.length,
  "an icon is missing or used twice",
);
want(
  abilities.length === 30 && scored.length === 25,
  "expected 30 abilities, 25 of them scored",
);
for (const a of abilities) {
  want(a.group in list.groups, `${a.id}: unknown group ${a.group}`);
  want(Boolean(a.title && a.scene), `${a.id}: title or scene is missing`);
  want(
    a.scored === Boolean(a.yes && a.partly),
    `${a.id}: a test belongs to scored abilities only`,
  );
}

const findings: { where: string; passage: string; finding: Finding }[] = [];
let rounds = 0;
for await (const round of Deno.readDir("data/snapshots")) {
  if (!round.isDirectory) continue;
  rounds++;
  for (const provider of PROVIDERS) {
    const path = `data/snapshots/${round.name}/${provider}.json`;
    let evidence: Evidence;
    try {
      evidence = JSON.parse(await Deno.readTextFile(path));
    } catch (error) {
      problems.push(
        `${path}: ${error instanceof Error ? error.message : error}`,
      );
      continue;
    }
    want(
      evidence.provider === provider,
      `${path}: names the provider ${evidence.provider}`,
    );
    want(
      evidence.rules_version === list.rules_version,
      `${path}: wrong rules version`,
    );
    want(
      evidence.closing_date === round.name,
      `${path}: wrong closing date`,
    );
    for (const a of scored) {
      const entries = evidence.entries.filter((e) => e.ability === a.id);
      want(
        entries.length === 1,
        `${path}: ${a.id} has ${entries.length} entries`,
      );
    }
    for (const entry of evidence.entries) {
      const where = `${provider}/${entry.ability}`;
      want(
        scored.some((a) => a.id === entry.ability),
        `${where}: not a scored ability`,
      );
      want(!("grade" in entry), `${where}: evidence files hold no grades`);
      want(
        ["yes", "no", "not found"].includes(entry.eu),
        `${where}: eu is ${entry.eu}`,
      );
      want(
        entry.searched.length > 0,
        `${where}: says nothing about where we looked`,
      );
      want(
        (entry.eu === "not found") === (entry.eu_source === null),
        `${where}: the EU answer needs a source, and only then`,
      );
      want(entry.findings.length <= 3, `${where}: more than three findings`);
      const numbered = entry.findings.map((finding, i) => ({
        finding,
        part: String(i + 1),
      }));
      if (entry.limit) numbered.push({ finding: entry.limit, part: "limit" });
      for (const { finding, part } of numbered) {
        const at = `${where}/${part}`;
        want(Boolean(finding.claim), `${at}: no claim`);
        want(finding.source.startsWith("https://"), `${at}: no link`);
        want(
          ["official", "press"].includes(finding.kind),
          `${at}: kind is ${finding.kind}`,
        );
        want(
          /^\d{4}-\d\d-\d\d$/.test(finding.read),
          `${at}: no reading date`,
        );
        want(
          finding.published === null || finding.published <= round.name,
          `${at}: published after the closing date`,
        );
        const words = finding.find.trim().split(/\s+/).length;
        want(words >= 3 && words <= 10, `${at}: phrase has ${words} words`);
        findings.push({
          where: at,
          passage:
            `cache/${round.name}/${provider}/${entry.ability}-${part}.txt`,
          finding,
        });
      }
    }
  }
}

if (Deno.args.includes("--passages")) {
  for (const { where, passage, finding } of findings) {
    let text = "";
    try {
      text = await Deno.readTextFile(passage);
    } catch {
      problems.push(`${where}: ${passage} is missing`);
      continue;
    }
    want(text.length >= 200, `${where}: the passage is very short`);
    want(
      key(text).includes(key(finding.find)),
      `${where}: phrase not in passage`,
    );
  }
}

if (Deno.args.includes("--links")) {
  const pages = new Map<string, string | null>();
  for (const { finding } of findings) {
    if (pages.has(finding.source)) continue;
    try {
      const response = await fetch(finding.source, {
        headers: { "user-agent": "Mozilla/5.0 (Macintosh)" },
        signal: AbortSignal.timeout(40_000),
      });
      const text = key(await response.text());
      pages.set(finding.source, response.ok && text.length > 800 ? text : null);
    } catch {
      pages.set(finding.source, null);
    }
  }
  for (const { where, finding } of findings) {
    const page = pages.get(finding.source);
    if (page) {
      want(
        page.includes(key(finding.find)),
        `${where}: phrase not found at ${finding.source}`,
      );
    }
  }
  const closed = [...pages].filter(([, page]) => !page).map(([url]) => url);
  console.log(`${pages.size} sources, ${closed.length} did not open here:`);
  for (const url of closed) console.log(`  ${url}`);
}

console.log(
  `${abilities.length} abilities, ${scored.length} scored, ${rounds} rounds, ${findings.length} findings`,
);
for (const problem of problems) console.error(`- ${problem}`);
if (problems.length > 0) Deno.exit(1);
