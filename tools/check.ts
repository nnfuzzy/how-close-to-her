// Checks the data files. With --links it also opens every source and looks for
// the short phrase the source is cited for. Exits 1 if anything is wrong.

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
  limit: string | null;
  searched: string[];
};

type Evidence = { provider: string; rules_version: number; entries: Entry[] };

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

const findings: { where: string; finding: Finding }[] = [];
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
      for (const finding of entry.findings) {
        want(
          finding.source.startsWith("https://"),
          `${where}: source is not a link`,
        );
        want(
          ["official", "press"].includes(finding.kind),
          `${where}: kind is ${finding.kind}`,
        );
        want(
          /^\d{4}-\d\d-\d\d$/.test(finding.read),
          `${where}: no reading date`,
        );
        want(
          finding.find.split(/\s+/).length <= 10,
          `${where}: the phrase is longer than 10 words`,
        );
        findings.push({ where, finding });
      }
    }
  }
}

if (Deno.args.includes("--links")) {
  const plain = (text: string) =>
    text.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(
        /&#x27;|&#39;|&rsquo;|’/g,
        "'",
      )
      .replace(/\s+/g, " ").toLowerCase();
  const pages = new Map<string, string>();
  for (const { where, finding } of findings) {
    if (!pages.has(finding.source)) {
      try {
        const response = await fetch(finding.source, {
          headers: { "user-agent": "Mozilla/5.0 (link check)" },
          signal: AbortSignal.timeout(30_000),
        });
        const body = await response.text();
        pages.set(
          finding.source,
          response.ok ? plain(body) : `status ${response.status}`,
        );
      } catch (error) {
        pages.set(
          finding.source,
          `failed: ${error instanceof Error ? error.message : error}`,
        );
      }
    }
    const page = pages.get(finding.source)!;
    want(
      page.includes(plain(finding.find)),
      `${where}: phrase not found at ${finding.source} (${page.length} characters read)`,
    );
  }
  console.log(`${pages.size} sources opened`);
}

console.log(
  `${abilities.length} abilities, ${scored.length} scored, ${rounds} rounds, ${findings.length} findings`,
);
for (const problem of problems) console.error(`- ${problem}`);
if (problems.length > 0) Deno.exit(1);
