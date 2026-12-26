// The web as every searcher sees it: one search service and one way to open a page,
// the same for all. Everything is kept in cache/web/ for one round, so a page that was
// opened once looks the same to the next searcher and is paid for only once. A new
// closing date reads it anew.
// Needs TAVILY_API_KEY in the environment.

import { plain } from "./plain.ts";

/** What a credit costs once the free ones of the month are used up. */
export const CREDIT = 0.008;

export type Hit = {
  title: string;
  url: string;
  text: string;
  published: string | null;
};
export type Page = { url: string; text: string; published: string | null };

const FOLDER = "cache/web";
let credits = 0;
export const creditsUsed = () => credits;

const day = (date: string | null | undefined): string | null => {
  const time = Date.parse(date ?? "");
  return Number.isNaN(time) ? null : new Date(time).toISOString().slice(0, 10);
};

async function tavily(path: string, body: Record<string, unknown>) {
  const response = await fetch(`https://api.tavily.com/${path}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${Deno.env.get("TAVILY_API_KEY")}`,
    },
    body: JSON.stringify({ ...body, include_usage: true }),
    signal: AbortSignal.timeout(60_000),
  });
  if (!response.ok) throw new Error(`Tavily answers ${response.status}`);
  const answer = await response.json();
  credits += answer.usage?.credits ?? 0;
  return answer;
}

/** The kept answer, or a new one. Two who ask at the same time share one call. */
const running = new Map<string, Promise<unknown>>();
async function kept<T>(name: string, ask: () => Promise<T>): Promise<T> {
  const bytes = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(name),
  );
  const path = `${FOLDER}/${
    Array.from(new Uint8Array(bytes).slice(0, 12), (b) =>
      b.toString(16).padStart(2, "0")).join("")
  }.json`;
  try {
    return JSON.parse(await Deno.readTextFile(path)).answer;
  } catch (error) {
    if (!(error instanceof Deno.errors.NotFound)) throw error;
  }
  if (!running.has(name)) {
    running.set(
      name,
      (async () => {
        const answer = await ask();
        await Deno.mkdir(FOLDER, { recursive: true });
        await Deno.writeTextFile(path, JSON.stringify({ name, answer }));
        return answer;
      })().finally(() => running.delete(name)),
    );
  }
  return await running.get(name) as T;
}

/** Up to six hits, nothing published after the closing date. */
export const search = (query: string, closing: string): Promise<Hit[]> =>
  kept(`search ${closing} ${query}`, async () => {
    const { results } = await tavily("search", {
      query,
      search_depth: "basic",
      auto_parameters: false,
      max_results: 6,
      include_published_date: true,
      end_date: closing,
    });
    return results.map((
      r: Record<string, string | null>,
    ) => ({
      title: r.title ?? "",
      url: r.url ?? "",
      text: plain(r.content ?? "").slice(0, 500),
      published: day(r.published_date),
    }));
  });

/** The plain text of a page, or null if it can't be read. */
export const open = (url: string, closing: string): Promise<Page | null> =>
  kept(`page ${closing} ${url}`, async () => {
    // The thorough way costs twice as much, so it only comes second.
    for (const extract_depth of ["basic", "advanced"]) {
      const { results } = await tavily("extract", {
        urls: [url],
        extract_depth,
        format: "text",
        include_published_date: true,
      });
      const text = plain(results?.[0]?.raw_content ?? "");
      if (text.length >= 800) {
        return { url, text, published: day(results[0].published_date) };
      }
    }
    return null;
  });
