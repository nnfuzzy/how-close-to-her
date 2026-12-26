// Draws the second picture for a post: the house of the first picture, small,
// and behind it a lit city with what AI has done and the film never shows.
// Every window comes from data/not-in-the-script.json, where its source stands.
// The windows have one colour on purpose: the traffic-light colours of the first
// picture mean "how close to Samantha", and nothing here is measured against her.
//   deno task city <lights.json> <out.png>      (lights.json as for `deno task image`)

type Result = {
  id: string;
  field: string;
  icon: string;
  date: string;
  title: string;
  lines: string[];
  status: string;
};
type Box = { x: number; y: number; w: number };

const [lightsPath, outPath] = Deno.args;
if (!lightsPath || !outPath) {
  console.error("usage: deno task city <lights.json> <out.png>");
  Deno.exit(2);
}
const { read, fields, results }: {
  read: string;
  fields: string[];
  results: Result[];
} = JSON.parse(
  await Deno.readTextFile("data/not-in-the-script.json"),
);
const { abilities }: { abilities: { id: string; scored: boolean }[] } = JSON
  .parse(await Deno.readTextFile("data/abilities.json"));
const input = JSON.parse(await Deno.readTextFile(lightsPath));

const icon = async (name: string) => {
  const svg = await Deno.readTextFile(`assets/icons/${name}.svg`);
  return svg.slice(
    svg.indexOf(">", svg.indexOf("<svg")) + 1,
    svg.lastIndexOf("</svg>"),
  );
};
const icons = new Map<string, string>();
for (const r of results) icons.set(r.icon, await icon(r.icon));

const day = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "long",
  timeZone: "UTC",
}).format(new Date(read));

const W = 1080, H = 1350, GROUND = 1240;
const pane = { w: 304, h: 256, gap: 14 };
const TOWERS: Record<string, Box> = {
  Maths: { x: 34, y: 344, w: 326 },
  Biology: { x: 377, y: 408, w: 326 },
  Medicine: { x: 720, y: 376, w: 326 },
};
const INK = "#3a2410";

const window_ = (r: Result, x: number, y: number) =>
  `<g transform="translate(${x} ${y})" filter="url(#glow)">
    <rect width="${pane.w}" height="${pane.h}" rx="6" fill="url(#lamp)" stroke="#fff3cf" stroke-width="2"/>
    <path d="M1 ${pane.h - 54}H${pane.w - 1}V${
    pane.h - 7
  }a6 6 0 0 1-6 6H7a6 6 0 0 1-6-6Z" fill="${INK}"/>
  </g>
  <g transform="translate(${x} ${y})" fill="${INK}">
    <g transform="translate(14 15) scale(2)" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${
    icons.get(r.icon)
  }</g>
    <text class="fit" data-max="${pane.w - 28}" x="${
    pane.w - 14
  }" y="50" text-anchor="end" font-size="29" font-weight="700">${r.date}</text>
    <text class="fit" data-max="${
    pane.w - 26
  }" x="14" y="104" font-size="30" font-weight="750">${r.title}</text>
    ${
    r.lines.map((line, i) =>
      `<text class="fit" data-max="${pane.w - 26}" x="14" y="${
        143 + i * 35
      }" font-size="28" font-weight="500">${line}</text>`
    ).join("")
  }
    <text class="fit" data-max="${pane.w - 26}" x="14" y="${
    pane.h - 18
  }" font-size="27" font-weight="650" fill="#ffe2a4">${r.status}</text>
  </g>`;

const sign = (text: string, x: number, y: number, size: number) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="800" letter-spacing="-1" fill="#fff1df" filter="url(#neon)">${text}</text>`;

const towers = fields.map((field) => {
  const t = TOWERS[field];
  const own = results.filter((r) => r.field === field);
  return `<path d="M${t.x + 30} ${t.y - 14}V${t.y}M${t.x + t.w - 30} ${
    t.y - 14
  }V${t.y}" stroke="#0f0a1c" stroke-width="6"/>
    <rect x="${t.x}" y="${t.y}" width="${t.w}" height="${
    GROUND - t.y
  }" fill="#1a1230"/>
    <rect x="${t.x - 7}" y="${t.y - 6}" width="${
    t.w + 14
  }" height="11" fill="#0f0a1c"/>
    ${sign(field, t.x + 12, t.y - 24, 56)}
    ${
    own.map((r, i) => window_(r, t.x + 11, t.y + 19 + i * (pane.h + pane.gap)))
      .join("")
  }`;
}).join("");

// The house of the first picture, with the same 30 windows in the same colours.
const SMALL: Record<string, string> = {
  yes: "#7fe09c",
  nearly: "#f8d65c",
  "first steps": "#ee9250",
  no: "#a02c3c",
  open: "none",
};
const home = { x: 58, y: 1012, w: 278, h: GROUND - 1012 };
const cell = { x: (home.w - 14) / 5, y: (home.h - 12) / 6 };
const house = `<path d="M${home.x + 24} ${home.y - 12}V${home.y}M${
  home.x + home.w - 24
} ${home.y - 12}V${home.y}" stroke="#0f0a1c" stroke-width="5"/>
  <rect x="${home.x}" y="${home.y}" width="${home.w}" height="${home.h}" fill="#2a1c46"/>
  <rect x="${home.x - 6}" y="${home.y - 5}" width="${
  home.w + 12
}" height="9" fill="#0f0a1c"/>
  ${sign("Her", home.x + 10, home.y - 20, 56)}
  <text x="${home.x + 112}" y="${
  home.y - 20
}" font-size="27" font-weight="600" fill="#ffd9b8">the film</text>
  ${
  abilities.map((a, i) => {
    const kind = a.scored ? input.lights[a.id] : "open";
    if (!(kind in SMALL)) throw new Error(`${a.id}: no light`);
    const x = home.x + 7 + (i % 5) * cell.x + 4;
    const y = home.y + 8 + (5 - Math.floor(i / 5)) * cell.y + 4;
    return `<rect x="${x}" y="${y}" width="${cell.x - 8}" height="${
      cell.y - 8
    }" rx="2" fill="${SMALL[kind]}"${
      kind === "open" ? ' stroke="#7a6a99" stroke-width="1.5"' : ""
    }/>`;
  }).join("")
}`;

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
  <linearGradient id="lamp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0c4"/><stop offset="1" stop-color="#ffcf86"/></linearGradient>
  <filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="0" stdDeviation="9" flood-color="#ffc26b" flood-opacity=".45"/></filter>
  <filter id="neon" x="-20%" y="-40%" width="140%" height="180%"><feDropShadow dx="0" dy="0" stdDeviation="11" flood-color="#ff9a6b" flood-opacity=".75"/></filter>
</defs>
<rect width="${W}" height="${H}" fill="url(#sky)"/>
<text x="42" y="76" font-size="37" font-weight="500" fill="#f3dff0">What AI has done, and Samantha never did:</text>
<text x="38" y="212" font-size="134" font-weight="800" letter-spacing="-3" fill="#fff1df" filter="url(#neon)" textLength="1000" lengthAdjust="spacingAndGlyphs">Not in the script.</text>
${towers}
${house}
<rect x="0" y="${GROUND}" width="${W}" height="${H - GROUND}" fill="#0f0a1c"/>
<g font-size="26" font-weight="500" fill="#cdbde6">
  <text x="42" y="1286">In the screenplay, no AI does any of this. Work of many labs, not of one assistant.</text>
  <text x="42" y="1322">Each window has a source, opened on ${day}.</text>
</g>
${
  input.draft
    ? `<text x="1038" y="76" text-anchor="end" font-size="34" font-weight="700" fill="#ffd98a">Draft</text>`
    : ""
}
</svg>
<script>
document.fonts.ready.then(() => {
  const wide = [...document.querySelectorAll(".fit")]
    .map((t) => [t.textContent, Math.round(t.getComputedTextLength()), +t.dataset.max])
    .filter(([, now, max]) => now > max);
  document.title = "WIDE " + JSON.stringify(wide);
});
</script>`;

const page = await Deno.makeTempFile({ suffix: ".html" });
await Deno.writeTextFile(page, html);
const chrome = async (...args: string[]) => {
  const profile = await Deno.makeTempDir();
  const run = await new Deno.Command(
    Deno.env.get("CHROME") ??
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    {
      args: [
        "--headless=new",
        `--user-data-dir=${profile}`,
        "--hide-scrollbars",
        ...args,
        `file://${page}`,
      ],
      stdout: "piped",
      stderr: "piped",
    },
  ).output();
  await Deno.remove(profile, { recursive: true }).catch(() => {});
  if (!run.success) {
    console.error(new TextDecoder().decode(run.stderr).slice(-800));
    Deno.exit(1);
  }
  return new TextDecoder().decode(run.stdout);
};
const [dom] = await Promise.all([
  chrome("--virtual-time-budget=3000", "--dump-dom"),
  chrome(
    "--force-device-scale-factor=2",
    `--window-size=${W},${H}`,
    `--screenshot=${
      outPath.startsWith("/") ? outPath : `${Deno.cwd()}/${outPath}`
    }`,
  ),
]);
await Deno.remove(page);
const wide = dom.match(/<title>WIDE (.*?)<\/title>/)?.[1];
if (wide !== "[]") {
  console.error(
    "Text wider than its window [text, width, room]:",
    wide ?? "not measured",
  );
  Deno.exit(1);
}
console.log(outPath, `${results.length} windows, every text fits`);
