// What every picture needs: the icons, the font, and Chrome to turn the page into a PNG.

/** The inside of a Lucide icon, so that the picture sets size and colour itself. */
export async function icon(name: string): Promise<string> {
  const svg = await Deno.readTextFile(`assets/icons/${name}.svg`);
  return svg.slice(
    svg.indexOf(">", svg.indexOf("<svg")) + 1,
    svg.lastIndexOf("</svg>"),
  );
}

export async function font(): Promise<string> {
  return btoa(
    Array.from(
      await Deno.readFile("assets/fonts/bricolage-grotesque-latin.woff2"),
      (b) => String.fromCharCode(b),
    ).join(""),
  );
}

/** Writes the page as a PNG at twice its size. Ends the program if Chrome fails. */
export async function render(
  html: string,
  outPath: string,
  width: number,
  height: number,
) {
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
        `--window-size=${width},${height}`,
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
}
