// The result of one graded round, for the pictures and for the comparison of two
// rounds: the majority grades, plus what a person decided where there was none.

import { Ability, GRADES, read } from "./cases.ts";
import { PROVIDERS } from "./mask.ts";

export const NAMES: Record<string, string> = {
  anthropic: "Claude",
  google: "Gemini",
  openai: "ChatGPT",
};
export type Forecasts = {
  made: string;
  by: string;
  forecasts: Record<string, { when: string; why: string }>;
};
export type Result = {
  round: string;
  rules_version: number;
  cells: Record<string, string>;
  open: string[];
  decided: number;
  forecasts: Forecasts | null;
};

const optional = async (path: string) => {
  try {
    return await read(path);
  } catch (error) {
    if (error instanceof Deno.errors.NotFound) return null;
    throw error;
  }
};

export async function scored(): Promise<Ability[]> {
  return (await read("data/abilities.json")).abilities.filter((
    a: { scored: boolean },
  ) => a.scored);
}

export async function loadRound(round: string): Promise<Result> {
  const folder = `data/snapshots/${round}`;
  const grades = await read(`${folder}/grades.json`);
  if (!grades.valid) throw new Error(`${round}: this grading doesn't count`);
  const decided: Record<string, { grade: string; by: string; why: string }> =
    await optional(`${folder}/decisions.json`) ?? {};
  const cells: Record<string, string> = {};
  for (const [id, cell] of Object.entries(grades.cells)) {
    cells[id] = (cell as { grade: string }).grade;
  }
  for (const [id, d] of Object.entries(decided)) {
    if (cells[id] !== "disputed") {
      throw new Error(`${round}: ${id} has a majority, nobody can decide it`);
    }
    if (!GRADES.includes(d.grade) || !d.by || !d.why) {
      throw new Error(
        `${round}: the decision on ${id} needs grade, by and why`,
      );
    }
    cells[id] = d.grade;
  }
  return {
    round,
    rules_version: grades.rules_version,
    cells,
    decided: Object.keys(decided).length,
    open: Object.keys(cells).filter((id) => cells[id] === "disputed"),
    forecasts: await optional(`${folder}/forecasts.json`),
  };
}

/** The best grade any of the three has for an ability, and who has it. */
export function best(result: Result, ability: string) {
  const grade = GRADES.find((g) =>
    PROVIDERS.some((p) => result.cells[`${p}/${ability}`] === g)
  );
  if (!grade) throw new Error(`${result.round}: no grade for ${ability}`);
  return {
    grade,
    who: PROVIDERS.filter((p) => result.cells[`${p}/${ability}`] === grade),
  };
}

/** The last day of a forecast: "Q3 2027", "2028". Null where none can be checked. */
export function due(when: string): string | null {
  const quarter = when.match(/^Q([1-4]) (20\d\d)$/);
  if (quarter) {
    const last = ["03-31", "06-30", "09-30", "12-31"][Number(quarter[1]) - 1];
    return `${quarter[2]}-${last}`;
  }
  if (/^20\d\d$/.test(when)) return `${when}-12-31`;
  if (/^after 20\d\d$/.test(when) || when === "no date") return null;
  throw new Error(
    `"${when}" is not "Q3 2027", "2028", "after 2030" or "no date"`,
  );
}
