// Draws the closer look at the house: one window per graded ability, three
// panes in each, for Claude, Gemini and ChatGPT. The colour of a pane is its
// grade. The blind shows the nuance: the lower the average of the votes that
// count, the further it is down. A pane without a majority says so.
//   deno task panes <date> <out.png>

import { ADDRESS, font, icon, render, SKY } from "./draw.ts";
import { read } from "./cases.ts";
import { PROVIDERS } from "./mask.ts";
import { loadRound, NAMES } from "./result.ts";

const [round, outPath] = Deno.args;
if (!/^\d{4}-\d\d-\d\d$/.test(round ?? "") || !outPath) {
  console.error("usage: deno task panes <date> <out.png>");
  Deno.exit(2);
}
const result = await loadRound(round);
const { cells } = await read(`data/snapshots/${round}/grades.json`);
const abilities: { id: string; short: string; icon: string }[] =
  (await read("data/abilities.json")).abilities.filter((
    a: { scored: boolean },
  ) => a.scored);

const POINTS: Record<string, number> = {
  "yes": 1,
  "nearly": 2 / 3,
  "first steps": 1 / 3,
  "no": 0,
};
/** The average of the votes that count, or null where nobody found anything. */
const average = (cell: string): number | null => {
  const points = cells[cell].votes
    .filter((v: { counts: boolean; grade: string }) =>
      v.counts && v.grade in POINTS
    )
    .map((v: { grade: string }) => POINTS[v.grade]);
  return points.length
    ? points.reduce((a: number, b: number) => a + b) / points.length
    : null;
};

const LOOK: Record<string, { name: string; fill: string; edge: string }> = {
  "yes": { name: "Can do it", fill: "url(#yes)", edge: "#d9ffe0" },
  "nearly": { name: "Nearly", fill: "url(#nearly)", edge: "#fff0b0" },
  "first steps": { name: "First steps", fill: "url(#first)", edge: "#ffc794" },
  "no": { name: "Not yet", fill: "#8c2233", edge: "#d4505c" },
  "disputed": { name: "Judges split", fill: "url(#split)", edge: "#d3e0ea" },
  "not found": { name: "Nothing found", fill: "none", edge: "#7b8894" },
};

const W = 1080, H = 1350, COLUMNS = 5, FLOORS = 5;
const house = { x: 50, y: 270, w: 980, h: 878 };
const pitch = { x: (house.w - 24) / COLUMNS, y: (house.h - 20) / FLOORS };
const frame = { w: pitch.x - 14, h: pitch.y - 14 };

let blinds = 0;
const pane = (grade: string, open: number | null, w: number, h: number) => {
  const { fill, edge } = LOOK[grade];
  const id = `b${blinds++}`;
  const down = grade === "not found" || open === null ? 0 : (1 - open) * h;
  const slats = Array.from(
    { length: Math.ceil(down / 7) },
    (_, i) =>
      `<rect y="${
        i * 7
      }" width="${w}" height="4.6" fill="#14181d" opacity=".62"/>`,
  ).join("");
  return `<clipPath id="${id}"><rect width="${w}" height="${down}" rx="3"/></clipPath>
    <rect width="${w}" height="${h}" rx="4" fill="${fill}" stroke="${edge}" stroke-width="2"${
    grade === "not found" ? ' stroke-dasharray="6 5"' : ""
  }/><g clip-path="url(#${id})">${slats}</g>`;
};

const windows = (await Promise.all(abilities.map(async (a, i) => {
  const x = house.x + 12 + (i % COLUMNS) * pitch.x + 7;
  const y = house.y + 10 + (FLOORS - 1 - Math.floor(i / COLUMNS)) * pitch.y + 7;
  const gap = 6, w = (frame.w - 20 - 2 * gap) / 3, top = 84;
  const grades = PROVIDERS.map((p) => result.cells[`${p}/${a.id}`]);
  const when = result.forecasts?.forecasts[a.id]?.when;
  const date = grades.includes("yes") || !when ? "" : when;
  return `<g transform="translate(${x} ${y})">
    <rect width="${frame.w}" height="${frame.h}" rx="6" fill="#181d23" stroke="#46515c" stroke-width="1.5"/>
    <g transform="translate(10 9) scale(${
    36 / 24
  })" fill="none" stroke="#f5f2ea" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${await icon(
    a.icon,
  )}</g>
    <text x="${
    frame.w - 11
  }" y="35" text-anchor="end" font-size="22" font-weight="600" fill="#bcc5cd">${date}</text>
    <text x="10" y="71" font-size="23.5" font-weight="600" fill="#f5f2ea">${a.short}</text>
    ${
    PROVIDERS.map((p, j) =>
      `<g transform="translate(${10 + j * (w + gap)} ${top})">${
        pane(grades[j], average(`${p}/${a.id}`), w, frame.h - top - 10)
      }</g>`
    ).join("")
  }</g>`;
}))).join("\n");

// The key next to the title: which pane belongs to whom, and how many are lit.
const key = PROVIDERS.map((p, i) => {
  const green = abilities.filter((a) =>
    result.cells[`${p}/${a.id}`] === "yes"
  ).length;
  return `<g transform="translate(${694 + i * 114} 60)">
    <rect width="106" height="112" rx="5" fill="url(#yes)" stroke="#d9ffe0" stroke-width="2"/>
    <text x="53" y="62" text-anchor="middle" font-size="50" font-weight="800" fill="#0d3320">${green}</text>
    <text x="53" y="92" text-anchor="middle" font-size="21" font-weight="600" fill="#0d3320">of ${abilities.length}</text>
    <text x="53" y="146" text-anchor="middle" font-size="26" font-weight="700" fill="#f5f2ea">${
    NAMES[p]
  }</text></g>`;
}).join("");

const SAMPLE: Record<string, number> = { ...POINTS, "disputed": 0.5 };
// The width of each name at this size, so that the gaps are even.
const WIDTH: Record<string, number> = {
  "yes": 84,
  "nearly": 63,
  "first steps": 101,
  "no": 70,
  "disputed": 110,
  "not found": 136,
};
let legendX = house.x;
const shown = new Set(Object.values(result.cells));
const legend = Object.entries(LOOK).filter(([grade]) => shown.has(grade)).map(
  ([grade, { name }]) => {
    const item = `<g transform="translate(${legendX} 1170)">${
      pane(grade, SAMPLE[grade] ?? null, 26, 34)
    }<text x="35" y="25" font-size="22" font-weight="600" fill="#f5f2ea">${name}</text></g>`;
    legendX += 35 + WIDTH[grade] + 40;
    return item;
  },
).join("");

const ties = result.decided
  ? `, ${result.decided} ${result.decided === 1 ? "tie" : "ties"} by a person`
  : "";
const month = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
}).format(new Date(round));

const html = `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: Sign; src: url(data:font/woff2;base64,${await font()}); font-weight: 200 800; }
html, body { margin: 0; } svg { display: block; font-family: Sign; }
</style>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    ${SKY}
  </linearGradient>
  <linearGradient id="yes" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9f5c4"/><stop offset="1" stop-color="#5fd488"/></linearGradient>
  <linearGradient id="nearly" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffec9c"/><stop offset="1" stop-color="#f6cb41"/></linearGradient>
  <linearGradient id="first" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb877"/><stop offset="1" stop-color="#e67c32"/></linearGradient>
  <linearGradient id="split" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b3c6d6"/><stop offset="1" stop-color="#7f99ae"/></linearGradient>
  <filter id="neon" x="-10%" y="-30%" width="120%" height="160%"><feDropShadow dx="0" dy="0" stdDeviation="14" flood-color="#f5f2ea" flood-opacity=".16"/></filter>
</defs>
<rect width="${W}" height="${H}" fill="url(#sky)"/>
<text x="${house.x}" y="86" font-size="34" font-weight="500" fill="#e3e7ea">Three panes in every window:</text>
<text x="${
  house.x - 5
}" y="205" font-size="112" font-weight="800" letter-spacing="-2" fill="#f5f2ea" filter="url(#neon)" textLength="600" lengthAdjust="spacingAndGlyphs">Look closer.</text>
${key}
<rect x="${house.x - 12}" y="${house.y - 14}" width="${
  house.w + 24
}" height="14" fill="#46515c"/>
<rect x="${house.x}" y="${house.y}" width="${house.w}" height="${
  H - house.y
}" fill="#29313a"/>
<rect x="0" y="1152" width="${W}" height="${H - 1152}" fill="#0c0f13"/>
${windows}
${legend}
<g font-size="24" font-weight="500" fill="#bcc5cd">
  <text x="${house.x}" y="1238">Colour: the grade most judges gave. Blind: the lower the votes, the further down.</text>
  <text x="${house.x}" y="1269">Graded by six AI models, none on its own company${ties}, ${month}.</text>
  <text x="${house.x}" y="1300">${
  result.forecasts
    ? `A year: when ${result.forecasts.by} expects the first green pane.`
    : ""
}</text>
  <text x="${house.x}" y="1333" font-weight="700" fill="#f5f2ea">${ADDRESS}</text>
</g>
</svg>`;

await render(html, outPath, W, H);
console.log(
  outPath,
  Object.fromEntries(PROVIDERS.map((p) => [
    NAMES[p],
    Object.fromEntries(
      Object.keys(LOOK).map((
        g,
      ) => [
        g,
        abilities.filter((a) => result.cells[`${p}/${a.id}`] === g).length,
      ]),
    ),
  ])),
);
