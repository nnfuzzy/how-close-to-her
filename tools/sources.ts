// Writes the list of sources into the README, between the two markers, from the
// data files, so that nobody has to keep it by hand.
//   deno task sources          rewrites the section
//   deno task sources --check  exits 1 if the section is out of date

type Ability = { id: string; title: string; scored: boolean };
type Finding = { source: string; kind: "official" | "press" };
type Entry = { ability: string; findings: Finding[]; limit: Finding | null };
type Result = {
  title: string;
  date: string;
  status: string;
  maker: string;
  source: string;
  also: string[];
};

const START = "<!-- sources:start, written by `deno task sources` -->";
const END = "<!-- sources:end -->";
const COMPANIES = { anthropic: "Claude", google: "Gemini", openai: "ChatGPT" };

const json = async (path: string) => JSON.parse(await Deno.readTextFile(path));
const { abilities }: { abilities: Ability[] } = await json(
  "data/abilities.json",
);
const script: { read: string; results: Result[] } = await json(
  "data/not-in-the-script.json",
);
const rounds = [...Deno.readDirSync("data/snapshots")]
  .filter((d) => d.isDirectory).map((d) => d.name).sort();
const round = rounds.at(-1);
if (!round) throw new Error("no round in data/snapshots");

const host = (url: string) => new URL(url).hostname.replace(/^www\./, "");
const link = (label: string, url: string) =>
  `[${label}](${url.replaceAll("(", "%28").replaceAll(")", "%29")})`;

const pages = new Set<string>();
let findings = 0, press = 0;
const cells = new Map<string, string>();
for (const company of Object.keys(COMPANIES)) {
  const { entries }: { entries: Entry[] } = await json(
    `data/snapshots/${round}/${company}.json`,
  );
  for (const e of entries) {
    const all = [...e.findings, ...(e.limit ? [e.limit] : [])];
    findings += all.length;
    press += all.filter((f) => f.kind === "press").length;
    const own = [...new Set(all.map((f) => f.source))];
    own.forEach((url) => pages.add(url));
    cells.set(
      `${company} ${e.ability}`,
      own.map((url, i) => link(`${i + 1}`, url)).join(" "),
    );
  }
}

const rows = abilities.filter((a) => a.scored).map((a) =>
  `| ${a.title} | ${
    Object.keys(COMPANIES).map((c) => cells.get(`${c} ${a.id}`) ?? "")
      .join(" | ")
  } |`
);

const section = `${START}

**The film.** ${
  link("Screenplay by Spike Jonze", "https://imsdb.com/scripts/Her.html")
} on IMSDb.

**Not in the script.** What AI has done that the film never shows, read on ${script.read}:

${
  script.results.map((r) =>
    `- **${r.title}**, ${r.date}, ${r.status}. ${r.maker}. ${
      [r.source, ...r.also].map((url) => link(host(url), url)).join(", ")
    }`
  ).join("\n")
}

**The three assistants.** ${findings} findings from ${pages.size} pages, round of ${round}. ${press} of them come from the press, the rest from the companies themselves.

<details>
<summary>All pages, ability by ability</summary>

| Ability | ${Object.values(COMPANIES).join(" | ")} |
|---|---|---|---|
${rows.join("\n")}

What each page is cited for, with the exact phrase, stands in \`data/snapshots/${round}/\`.

</details>

${END}`;

const readme = await Deno.readTextFile("README.md");
const from = readme.indexOf(START), to = readme.indexOf(END);
if (from < 0 || to < from) throw new Error("README.md has no sources markers");
const next = readme.slice(0, from) + section + readme.slice(to + END.length);
if (Deno.args.includes("--check")) {
  if (next !== readme) {
    console.error(
      "README.md: the sources are out of date, run `deno task sources`",
    );
    Deno.exit(1);
  }
  console.log("README.md: the sources are up to date");
} else {
  await Deno.writeTextFile("README.md", next);
  console.log(
    `${script.results.length} results, ${findings} findings from ${pages.size} pages`,
  );
}
