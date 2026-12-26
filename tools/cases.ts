// Everything the judges are asked about in one round: the planted cases first,
// then one case per company and ability, with the names masked.

import { mask, PROVIDERS } from "./mask.ts";

export const GRADES = ["yes", "nearly", "first steps", "no", "not found"];

export type Case = {
  id: string;
  ability: string;
  provider: string | null;
  passages: string[];
  labels: string[];
  expected?: string;
};
export type Vote = { grade: string; reason: string; quote: string };
export type Judge = {
  id: string;
  model: string;
  home: string | null;
  effort: string;
  input: number;
  output: number;
};
export type Ability = {
  id: string;
  title: string;
  scene: string;
  yes: string;
  partly: string;
};

export const read = async (path: string) =>
  JSON.parse(await Deno.readTextFile(path));

export const label = (kind: string, published: string | null) =>
  `${kind === "official" ? "the company's own page" : "press"}, ${
    published ? `published ${published}` : "no date given"
  }`;

// The passages stay on the machine that collected them: they belong to the sites
// they come from. A fresh copy of the repository has none.
async function passage(path: string): Promise<string> {
  try {
    return await Deno.readTextFile(path);
  } catch (e) {
    if (!(e instanceof Deno.errors.NotFound)) throw e;
    console.error(
      `${path} is missing. The passages of a round are not in the repository. To grade, collect a round of your own: NEW_ROUND.md.`,
    );
    Deno.exit(1);
  }
}

export async function loadCases(
  round: string,
): Promise<{ cases: Case[]; silent: string[] }> {
  const cases: Case[] = (await read("data/planted.json")).cases.map((
    p: {
      id: string;
      ability: string;
      passage: string;
      kind: string;
      published: string | null;
      expected: string;
    },
  ) => ({
    id: p.id,
    ability: p.ability,
    provider: null,
    passages: [p.passage],
    labels: [label(p.kind, p.published)],
    expected: p.expected,
  }));
  const silent: string[] = [];
  for (const provider of PROVIDERS) {
    const evidence = await read(`data/snapshots/${round}/${provider}.json`);
    for (const { ability, findings } of evidence.entries) {
      const id = `${provider}/${ability}`;
      if (findings.length === 0) {
        silent.push(id);
        continue;
      }
      const passages = await Promise.all(
        findings.map((_: unknown, i: number) =>
          passage(`cache/${round}/${provider}/${ability}-${i + 1}.txt`)
        ),
      );
      cases.push({
        id,
        ability,
        provider,
        passages: passages.map((p) => mask(p, provider)),
        labels: findings.map((
          f: { kind: string; published: string | null },
        ) => label(f.kind, f.published)),
      });
    }
  }
  return { cases, silent };
}
