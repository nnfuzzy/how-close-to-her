// Shows what the judges will read, so that new product names are found before the
// judges are paid. Writes all masked passages to cache/<date>/masked.txt and lists
// the names with a capital letter that are left in them, most frequent first.
//   deno task masked <date>

import { loadCases } from "./cases.ts";

const round = Deno.args[0] ?? "";
if (!/^\d{4}-\d\d-\d\d$/.test(round)) {
  console.error("usage: deno task masked <date>");
  Deno.exit(2);
}
const { cases } = await loadCases(round);
const real = cases.filter((c) => c.provider);
const path = `cache/${round}/masked.txt`;
await Deno.writeTextFile(
  path,
  real.map((c) => `##### ${c.id}\n\n${c.passages.join("\n\n---\n\n")}`)
    .join("\n\n\n"),
);

for (const provider of new Set(real.map((c) => c.provider))) {
  const seen = new Map<string, Set<string>>();
  for (const c of real.filter((c) => c.provider === provider)) {
    // A capital in the middle of a sentence: a name rather than a first word.
    for (
      const [, name] of c.passages.join("\n").matchAll(
        /(?<=[a-z,] )([A-Z][\w-]+(?: [A-Z0-9][\w.-]*)*)/g,
      )
    ) {
      if (!seen.has(name)) seen.set(name, new Set());
      seen.get(name)!.add(c.ability);
    }
  }
  const names = [...seen].sort((a, b) => b[1].size - a[1].size).slice(0, 40);
  console.log(
    `${provider}: ${
      names.map(([n, where]) => `${n} (${where.size})`).join(", ")
    }\n`,
  );
}
console.log(`${real.length} cases in ${path}`);
