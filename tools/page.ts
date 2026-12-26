// Opens one page, keeps its text in cache/pages/ and prints it, or only the
// places that match a pattern.
//   deno task page https://example.com/help
//   deno task page https://example.com/help "camera|video"

import { plain } from "./plain.ts";

const [url, pattern] = Deno.args;
if (!url?.startsWith("https://")) {
  console.error("usage: deno task page https://… [pattern]");
  Deno.exit(2);
}

const response = await fetch(url, {
  headers: { "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)" },
  signal: AbortSignal.timeout(40_000),
});
const text = plain(await response.text());
const name = url.replace("https://", "").replace(/[^a-z0-9]+/gi, "-").slice(
  0,
  120,
);
await Deno.mkdir("cache/pages", { recursive: true });
await Deno.writeTextFile(`cache/pages/${name}.txt`, text);
console.log(
  `status ${response.status}, ${text.length} characters, cache/pages/${name}.txt`,
);
if (!response.ok || text.length < 800) {
  console.log("Too little text: treat this page as NOT read.");
}

if (pattern) {
  let shownUntil = -1;
  let hits = 0;
  for (const match of text.matchAll(new RegExp(pattern, "gi"))) {
    if (match.index < shownUntil) continue;
    shownUntil = match.index + 400;
    if (++hits > 12) break;
    console.log(
      `\n[${match.index}] ${
        text.slice(Math.max(0, match.index - 250), shownUntil)
      }`,
    );
  }
  if (hits === 0) console.log("no match");
} else {
  console.log(text.slice(0, 6000));
}
