// Draws the picture for a post: a house at dusk with one window per ability.
// The lowest floor holds the everyday things, the last window at the top is
// "Leaves". A window is lit when an assistant can do it today; the further the
// blind is down, the more is missing. The date says when it is expected.
//   deno task image <lights.json> <out.png>
// lights.json comes from `deno task lights`, or by hand for a draft: { "who": "…", "when": "…", "draft": true or "a note", "lights": { "talk": "nearly", … },
//                "dates": { "talk": "Q2 ’27", … } }

type Light = "yes" | "nearly" | "first steps" | "no" | "open";
const KINDS: Light[] = ["yes", "nearly", "first steps", "no", "open"];
type Ability = { id: string; icon: string; short: string; scored: boolean };

const [lightsPath, outPath] = Deno.args;
if (!lightsPath || !outPath) {
  console.error("usage: deno task image <lights.json> <out.png>");
  Deno.exit(2);
}
const { abilities }: { abilities: Ability[] } = JSON.parse(
  await Deno.readTextFile("data/abilities.json"),
);
const input = JSON.parse(await Deno.readTextFile(lightsPath));
const light = (a: Ability): Light => {
  const value = a.scored ? input.lights[a.id] : "open";
  if (!KINDS.includes(value)) {
    throw new Error(`${a.id}: no light`);
  }
  return value;
};
const date = (a: Ability): string => {
  const kind = light(a);
  if (kind === "yes") return "now";
  if (kind === "open") return "?";
  if (!input.dates[a.id]) throw new Error(`${a.id}: no date`);
  return input.dates[a.id];
};

// From a graded round the caption comes ready-made (deno task lights).
const caption: string[] = input.caption ?? [
  `30 things Samantha does in the film, and what ${input.who} can do. ${input.when}.`,
  `The dates are ${input.who}’s own guesses.`,
];

const icons = new Map<string, string>();
for (const a of abilities) {
  const svg = await Deno.readTextFile(`assets/icons/${a.icon}.svg`);
  icons.set(
    a.icon,
    svg.slice(
      svg.indexOf(">", svg.indexOf("<svg")) + 1,
      svg.lastIndexOf("</svg>"),
    ),
  );
}

const W = 1080, H = 1350;
const COLUMNS = 5, FLOORS = 6;
const house = { x: 50, y: 424, w: 980, h: 790 };
const pitch = { x: (house.w - 24) / COLUMNS, y: (house.h - 26) / FLOORS };
const pane = { w: pitch.x - 16, h: pitch.y - 16 };

const LOOK: Record<Light, { fill: string; edge: string; ink: string }> = {
  yes: { fill: "url(#yes)", edge: "#d9ffe0", ink: "#0d3320" },
  nearly: { fill: "url(#nearly)", edge: "#fff0b0", ink: "#40300a" },
  "first steps": { fill: "url(#first)", edge: "#ffc794", ink: "#3f1c06" },
  no: { fill: "#7a1d2b", edge: "#d4505c", ink: "#ffc9c4" },
  open: { fill: "none", edge: "#7a6a99", ink: "#c3b5de" },
};

const pane_ = (kind: Light, w: number, h: number) => {
  const { fill, edge } = LOOK[kind];
  const dash = kind === "open" ? ' stroke-dasharray="7 6"' : "";
  const slats = kind === "nearly" ? 1 : kind === "first steps" ? 3 : 0;
  const blind = Array.from(
    { length: slats },
    (_, i) =>
      `<rect x="3" y="${h * (0.045 + i * 0.065)}" width="${w - 6}" height="${
        h * 0.035
      }" fill="#6b3208" opacity=".5"/>`,
  ).join("");
  return `<rect width="${w}" height="${h}" rx="5" fill="${fill}" stroke="${edge}" stroke-width="2"${dash}/>${blind}`;
};

const windows = abilities.map((a, i) => {
  const kind = light(a);
  const floor = Math.floor(i / COLUMNS); // 0 is the ground floor
  const x = house.x + 12 + (i % COLUMNS) * pitch.x + 8;
  const y = house.y + 13 + (FLOORS - 1 - floor) * pitch.y + 8;
  const size = 44;
  const ink = LOOK[kind].ink;
  return `<g transform="translate(${x} ${y})"${
    kind === "yes" ? ' filter="url(#glow)"' : ""
  }>
    ${pane_(kind, pane.w, pane.h)}
    <g transform="translate(12 27) scale(${
    size / 24
  })" fill="none" stroke="${ink}"
       stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${
    icons.get(a.icon)
  }</g>
    <text x="${
    pane.w - 13
  }" y="58" text-anchor="end" font-size="25" font-weight="700" fill="${ink}">${
    date(a)
  }</text>
    <text x="13" y="${
    pane.h - 13
  }" font-size="23.5" font-weight="600" fill="${ink}">${a.short}</text>
  </g>`;
}).join("\n");

const count = (kind: Light) =>
  abilities.filter((a) => light(a) === kind).length;
const NAMES: Record<Light, string> = {
  yes: "Can do it",
  nearly: "Nearly",
  "first steps": "First steps",
  no: "Not yet",
  open: "No test",
};
let legendX = house.x;
const legend = KINDS.map((kind) => {
  const label = `${NAMES[kind]} ${count(kind)}`;
  const item = `<g transform="translate(${legendX} 1235)">${pane_(kind, 38, 28)}
    <text x="48" y="23" font-size="26" font-weight="600" fill="#fff1df">${label}</text></g>`;
  legendX += 48 + label.length * 12.6 + 28;
  return item;
}).join("");

const struts = Array.from({ length: 12 }, (_, i) => house.x + 40 + i * 82).map((
  x,
) => `<path d="M${x} 391V${house.y}" stroke="#0f0a1c" stroke-width="6"/>`).join(
  "",
);

const font = btoa(
  Array.from(
    await Deno.readFile("assets/fonts/bricolage-grotesque-latin.woff2"),
    (b) => String.fromCharCode(b),
  ).join(""),
);

const html = `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: Sign; src: url(data:font/woff2;base64,${font}); font-weight: 200 800; }
html, body { margin: 0; } svg { display: block; font-family: Sign; }
</style>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#1d1538"/><stop offset=".3" stop-color="#4a2a5e"/>
    <stop offset=".62" stop-color="#b9566a"/><stop offset=".9" stop-color="#f0a071"/>
  </linearGradient>
  <linearGradient id="yes" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9f5c4"/><stop offset="1" stop-color="#5fd488"/></linearGradient>
  <linearGradient id="nearly" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffec9c"/><stop offset="1" stop-color="#f6cb41"/></linearGradient>
  <linearGradient id="first" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb877"/><stop offset="1" stop-color="#e67c32"/></linearGradient>
  <filter id="glow" x="-30%" y="-40%" width="160%" height="180%"><feDropShadow dx="0" dy="0" stdDeviation="11" flood-color="#7df0a4" flood-opacity=".55"/></filter>
  <filter id="neon" x="-10%" y="-30%" width="120%" height="160%"><feDropShadow dx="0" dy="0" stdDeviation="14" flood-color="#ff9a6b" flood-opacity=".7"/></filter>
</defs>
<rect width="${W}" height="${H}" fill="url(#sky)"/>
<text x="${house.x}" y="86" font-size="37" font-weight="500" fill="#f3dff0">Around 2015 a friend told me: you have to watch <tspan font-weight="700">Her</tspan>.</text>
${struts}
<g filter="url(#neon)" fill="#fff1df" font-weight="800" letter-spacing="-3">
  <text x="${
  house.x - 6
}" y="244" font-size="158" textLength="652" lengthAdjust="spacingAndGlyphs">And now</text>
  <text x="${
  house.x - 4
}" y="390" font-size="158" textLength="980" lengthAdjust="spacingAndGlyphs">here we are.</text>
</g>
<rect x="${house.x - 12}" y="${house.y - 8}" width="${
  house.w + 24
}" height="14" fill="#0f0a1c"/>
<rect x="${house.x}" y="${house.y}" width="${house.w}" height="${
  H - house.y
}" fill="#1a1230"/>
<rect x="0" y="1214" width="${W}" height="${H - 1214}" fill="#0f0a1c"/>
${windows}
${legend}
<g font-size="24" font-weight="500" fill="#cdbde6">
  <text x="${house.x}" y="1301">${caption[0]}</text>
  <text x="${house.x}" y="1331">${caption[1]}</text>
</g>
${
  input.draft
    ? `<g transform="translate(${
      W - 50
    } 150)"><text text-anchor="end" font-size="34" font-weight="700" fill="#ffd98a">Draft</text><text y="34" text-anchor="end" font-size="24" font-weight="500" fill="#ffd98a">${
      typeof input.draft === "string" ? input.draft : "not graded yet"
    }</text></g>`
    : ""
}
</svg>`;

const page = await Deno.makeTempFile({ suffix: ".html" });
const profile = await Deno.makeTempDir();
await Deno.writeTextFile(page, html);
const chrome = await new Deno.Command(
  Deno.env.get("CHROME") ??
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  {
    args: [
      "--headless=new",
      `--user-data-dir=${profile}`,
      "--hide-scrollbars",
      "--force-device-scale-factor=2",
      `--window-size=${W},${H}`,
      `--screenshot=${
        outPath.startsWith("/") ? outPath : `${Deno.cwd()}/${outPath}`
      }`,
      `file://${page}`,
    ],
    stderr: "piped",
  },
).output();
await Deno.remove(page);
await Deno.remove(profile, { recursive: true }).catch(() => {});
if (!chrome.success) {
  console.error(new TextDecoder().decode(chrome.stderr).slice(-800));
  Deno.exit(1);
}
console.log(
  outPath,
  Object.fromEntries(
    KINDS.map((k) => [k, count(k)]),
  ),
);
