// The one command for the film. Run it inside this folder, after `npm install`. In this order for a new film:
//
//   node film.mjs worlds all|a,b [quick]    the 3D pictures of the first part   -> out/worlds/
//   node film.mjs plates                   the pictures of the page that snip and bin print on paper -> out/plates/ (after stage)
//   node film.mjs tiles [3.5,8.5]           the logo for every frame of the page -> out/tiles/   (with seconds: only those, side by side)
//   node film.mjs stage                     puts the film into the site, as the page /film (needs `npm run dev`)
//   node film.mjs sheet 1.3,5.4,12.4        stills at those seconds             -> out/sheet.png
//   node film.mjs sheet all                 the whole film as small stills      -> out/sheet.png
//   node film.mjs all                       music, shoot, render, join and look, in that order
//   node film.mjs share all|home [quick]    the pictures people see when they share a link -> out/share/
//   node film.mjs strike                    takes the page out of the site again
//
// The steps of "all", one by one:
//
//   node film.mjs music                     the soundtrack, with measurements   -> out/music.wav
//   node film.mjs shoot [from] [to]         every frame between those seconds   -> out/frames/
//   node film.mjs strip 5.8 6.4 0.05 [w]    frames that are already shot, in a row -> out/sheet.png
//   node film.mjs render [from] [to]        the frames as video, in both sizes  -> out/parts/   (with seconds: only the parts they are in)
//   node film.mjs join                      video + soundtrack                  -> out/makeui-film.mp4 (1440p) and -1080.mp4
//   node film.mjs preview                   a silent moving picture for a README -> out/makeui-film.webp
//   node film.mjs look [file.mp4]           stills and facts from a finished file
import http from "node:http";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chrome, sleep } from "./chrome.mjs";
import { music } from "./music.mjs";
import { FPS, LENGTH, PLATES, SHOTS, WORLDS, WORLDS_AT, WORLD_FRAMES } from "./src/cuts.js";

const HERE = import.meta.dirname;
const SITE = process.env.SITE ?? "http://localhost:3000";
const APP = path.join(HERE, "../../../../src/app/film");
/** The piece with the muse in it. */
const MUSE = path.join(HERE, "../../../../src/components/ui/muse-trail.tsx");
const PART = 480; // frames
/** The film in both sizes. The names, the H.264 levels and the megabits per second belong together. */
const SIZES = [
  { tag: "", file: "out/makeui-film.mp4", w: 2560, h: 1440, level: "33", mbps: 38 },
  { tag: "-1080", file: "out/makeui-film-1080.mp4", w: 1920, h: 1080, level: "2a", mbps: 16 },
];
const FILE = SIZES[0].file;
/** The page is laid out for 1920 pixels, and every one of them is drawn with 1.33. */
const SHARP = 2560 / 1920;
/** The picture of the 3D world at frame n, or nothing when the page itself is the picture. */
function worldAt(n) {
  const shot = SHOTS.find(({ at, frames }) => n >= Math.round(at * FPS) && n < Math.round(at * FPS) + frames);
  if (shot) return `out/worlds/${shot.name}-${String(n - Math.round(shot.at * FPS)).padStart(2, "0")}.jpg`;
}
/** The frames that the page draws. */
const pageFrames = Array.from({ length: LENGTH * FPS }, (_, n) => n).filter((n) => !worldAt(n));
const [mode, ...args] = process.argv.slice(2);
const types = { html: "text/html", js: "text/javascript", mjs: "text/javascript", json: "application/json", jpg: "image/jpeg", png: "image/png", wav: "audio/wav", mp4: "video/mp4", webp: "image/webp", woff2: "font/woff2" };
mkdirSync(path.join(HERE, "out/parts"), { recursive: true });
mkdirSync(path.join(HERE, "out/frames"), { recursive: true });
mkdirSync(path.join(HERE, "out/worlds"), { recursive: true });
mkdirSync(path.join(HERE, "out/tiles"), { recursive: true });
mkdirSync(path.join(HERE, "out/share"), { recursive: true });
mkdirSync(path.join(HERE, "out/quick"), { recursive: true });
mkdirSync(path.join(HERE, "out/plates"), { recursive: true });

/** Serves this folder to our own Chrome, and saves what the page sends back (only into out/). */
const inside = (name, root) => {
  const file = path.resolve(HERE, name);
  if (!file.startsWith(path.resolve(HERE, root))) throw new Error(`outside ${root}: ${name}`);
  return file;
};
const server = http.createServer((request, response) => {
  const url = new URL(request.url, "http://film");
  try {
    if (request.method === "POST") {
      const chunks = [];
      request.on("data", (chunk) => chunks.push(chunk));
      request.on("end", () => {
        writeFileSync(inside(url.searchParams.get("f"), "out"), Buffer.concat(chunks));
        response.end("ok");
      });
      return;
    }
    const name = decodeURIComponent(url.pathname).slice(1);
    const body = readFileSync(name.startsWith("font/") ? path.join(HERE, "../../../../src/app/fonts", path.basename(name)) : inside(name, "."));
    // The page of the site fetches the pictures of the logo from here.
    response.setHeader("access-control-allow-origin", "*");
    response.setHeader("content-type", types[url.pathname.split(".").at(-1)] ?? "application/octet-stream");
    response.end(body);
  } catch {
    response.statusCode = 404;
    response.end();
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));

let page;
const frame = (n) => `out/frames/${String(n).padStart(5, "0")}.png`;
/** The finished picture of frame n. */
const picture = (n) => worldAt(n) ?? frame(n);
const still = (n) => worldAt(n) ?? `out/frames/still-${n}.png`;
const sprite = (n) => `out/tiles/${String(n).padStart(5, "0")}.webp`;

/** The site with the film in it, standing still at the first moment. */
async function set() {
  page = await chrome("1920,1080");
  await page.send("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: SHARP, mobile: false });
  await page.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "light" }, { name: "prefers-reduced-motion", value: "no-preference" }] });
  await page.send("Emulation.setFocusEmulationEnabled", { enabled: true });
  // The site allows pictures from its own address only.
  await page.send("Page.setBypassCSP", { enabled: true });
  await page.send("Page.addScriptToEvaluateOnNewDocument", { source: `window.ASSETS = "http://127.0.0.1:${server.address().port}";\n${readFileSync(path.join(HERE, "src/clock.js"), "utf8")}` });
  await page.send("Page.navigate", { url: `${SITE}/film` });
  for (let i = 0; ; i++) {
    if (await page.ev("!!window.film").catch(() => false)) break;
    if (i > 900) throw new Error(`The film did not load from ${SITE}/film. Is the site running, and did you run "stage"? ${page.log.join("\n")}`);
    await sleep(100);
  }
  await page.ev(`document.head.insertAdjacentHTML("beforeend", "<style>nextjs-portal{display:none!important} html{scrollbar-gutter:auto!important;overflow:hidden!important}</style>")`);
  await sleep(1200);
  await page.ev("clock.freeze()");
}
async function facts() {
  const all = JSON.parse(await page.ev("JSON.stringify({ events: film.events, LENGTH: film.LENGTH })"));
  for (const [i, name] of WORLDS.entries()) all.events.push({ t: WORLDS_AT + (i * WORLD_FRAMES) / FPS, kind: name, i, world: true });
  return all;
}

/** Plays the film from its start and calls `at(n)` on every frame. With `bare` there is no logo in it.
 * With `only`, the frames that somebody wants to see, it has the logo in those, and hurries through the time in between. */
async function play(last, at, { bare = false, only } = {}) {
  let before = 0;
  for (let n = 0; n <= last; n++) {
    if (only && n % 4 && !only.some((one) => one >= n && one - n < 24)) continue;
    const logo = !bare && !worldAt(n) && (!only || only.includes(n));
    if (logo) await page.ev(`film.ready(${n})`);
    await page.ev(`clock.step(${((n - before) * 1000) / FPS}, () => film.draw(${n}, ${!logo})).then(() => 1)`);
    before = n;
    await at(n);
  }
}
async function shot(name) {
  const { data } = await page.send("Page.captureScreenshot", { format: "png", optimizeForSpeed: true });
  writeFileSync(path.join(HERE, name), Buffer.from(data, "base64"));
}

/** The page that turns pictures into video. */
async function studio() {
  page = await chrome();
  await page.send("Page.navigate", { url: `http://127.0.0.1:${server.address().port}/src/index.html` });
  for (let i = 0; i < 400; i++) {
    if (await page.ev("!!window.studio").catch(() => false)) return;
    await sleep(100);
  }
  throw new Error(`The studio did not open. ${page.log.join("\n")}`);
}
const run = (code, minutes) =>
  Promise.race([page.ev(code), sleep(minutes * 60000).then(() => Promise.reject(new Error(`Took longer than ${minutes} minutes`)))]);
const saved = () => JSON.parse(readFileSync(path.join(HERE, "out/facts.json"), "utf8"));

const jobs = {
  /** worlds [name,name|all] [quick]: the 3D pictures of the first half. "quick" makes one rough picture of each, side by side. */
  async worlds(which = "all", quick) {
    const names = which === "all" ? SHOTS.map((shot) => shot.name) : which.split(",");
    await studio();
    for (const name of names) {
      const frames = SHOTS.find((shot) => shot.name === name)?.frames ?? WORLD_FRAMES;
      const how = quick ? { at: quick === "quick" ? [0.75] : quick.split("/").map(Number), n: 12, frames, folder: "out/quick" } : { frames, n: frames > 30 ? 24 : 32 };
      console.log(await run(`studio.photograph("${name}", ${JSON.stringify(how)})`, 12));
      for (const line of new Set(page.log.splice(0))) console.log("  ", line.slice(0, 400));
    }
    if (!quick) return;
    const moments = quick === "quick" ? [0] : quick.split("/").map((_, i) => i);
    const list = names.flatMap((name) => moments.map((i) => ({ file: `/out/quick/${name}-0${i}.jpg`, name })));
    console.log(await run(`studio.sheet(${JSON.stringify(list)}, 3, 640, "out/sheet.png")`, 1));
  },
  /** plates: the pictures of the page that the scenes "snip" and "bin" print on paper. */
  async plates() {
    await set();
    const wanted = new Map(Object.entries(PLATES).map(([name, t]) => [Math.round(t * FPS), name]));
    await play(Math.max(...wanted.keys()), async (n) => wanted.has(n) && (await shot(`out/plates/${wanted.get(n)}.png`)), { bare: true });
    for (const line of new Set(page.log)) console.log(line.slice(0, 300));
    console.log(Object.keys(PLATES).join(", "));
  },
  /** tiles [3.5,3.55,...]: the logo on its own, for every frame of the page or only for those seconds, side by side. */
  async tiles(which) {
    await studio();
    const list = which ? which.split(",").map((t) => Math.round(t * FPS)) : pageFrames;
    for (let i = 0; i < list.length; i += 60) console.log(await run(`studio.tiles(${JSON.stringify(list.slice(i, i + 60))})`, 4));
    for (const line of new Set(page.log)) console.log(line.slice(0, 400));
    if (which) console.log(await run(`studio.sheet(${JSON.stringify(list.map((n) => ({ file: `/${sprite(n)}`, name: (n / FPS).toFixed(2), square: true })))}, 6, 300, "out/sheet.png")`, 1));
  },
  /** share home|component|block|screen|ai|all [quick]: the pictures for links. */
  async share(which = "all", quick) {
    await studio();
    const names = which === "all" ? JSON.parse(await run('import("/src/share.js").then((m) => JSON.stringify(Object.keys(m.PICTURES)))', 1)) : which.split(",");
    for (const name of names) console.log(await run(`studio.share("${name}", ${quick ? 24 : 128})`, 5));
    for (const line of new Set(page.log)) console.log(line.slice(0, 400));
  },
  stage() {
    mkdirSync(APP, { recursive: true });
    copyFileSync(path.join(HERE, "src/film.tsx"), path.join(APP, "page.tsx"));
    copyFileSync(path.join(HERE, "src/cuts.js"), path.join(APP, "cuts.js"));
    // The dancers are the muse of the library, so the code that draws it is taken from there.
    const piece = readFileSync(MUSE, "utf8");
    const [, vertex] = piece.match(/const VERTEX = (".*?");/) ?? [];
    const [, fragment] = piece.match(/const FRAGMENT = `([\s\S]*?)`;/) ?? [];
    const [, ground] = piece.match(/\[BOX, GROUND\] = \[[\d.]+, ([\d.]+)\]/) ?? [];
    if (!vertex || !fragment || !ground) throw new Error("The code that draws the muse is not where it was in muse-trail.tsx.");
    writeFileSync(path.join(APP, "muse.js"), `export const VERTEX = ${vertex};\nexport const FRAGMENT = ${JSON.stringify(fragment.replaceAll("\r\n", "\n").replaceAll("${GROUND}", ground))};\n`);
    console.log(`${SITE}/film`);
  },
  strike() {
    for (const file of ["page.tsx", "cuts.js", "muse.js"]) rmSync(path.join(APP, file), { force: true });
    if (existsSync(APP) && !readdirSync(APP).length) rmSync(APP, { recursive: true });
  },
  async sheet(which = "all", tile) {
    await set();
    const all = which === "all";
    const times = all ? Array.from({ length: 48 }, (_, i) => 0.17 + (i * (LENGTH - 0.2)) / 47.5) : which.split(",").map(Number);
    const wanted = new Map(times.map((t) => [Math.round(t * FPS), t]));
    await play(Math.max(...wanted.keys()), async (n) => wanted.has(n) && !worldAt(n) && (await shot(still(n))), { only: [...wanted.keys()] });
    for (const line of new Set(page.log)) console.log(line.slice(0, 300));
    await page.close();
    await studio();
    const list = JSON.stringify([...wanted.keys()].map((n) => ({ file: `/${still(n)}`, name: `${(n / FPS).toFixed(2)} s, beat ${(n / FPS / 0.5).toFixed(1)}` })));
    console.log(await run(`studio.sheet(${list}, ${all ? 8 : 3}, ${tile ?? (all ? 236 : 620)}, "out/sheet.png")`, 2));
    for (const n of wanted.keys()) if (!worldAt(n)) rmSync(path.join(HERE, still(n)));
  },
  async music() {
    await set();
    const all = await facts();
    writeFileSync(path.join(HERE, "out/facts.json"), JSON.stringify(all));
    const { wav, report } = music(all);
    writeFileSync(path.join(HERE, "out/music.wav"), wav);
    console.log(report);
  },
  async shoot(from = 0, to = 999) {
    await set();
    const all = await facts();
    writeFileSync(path.join(HERE, "out/facts.json"), JSON.stringify(all));
    const [first, last] = [Math.round(from * FPS), Math.min(Math.round(all.LENGTH * FPS), Math.round(to * FPS)) - 1];
    const start = Date.now();
    await play(last, async (n) => {
      if (n >= first && !worldAt(n)) await shot(frame(n));
      if (n % 120 === 0) console.log(`frame ${n} of ${last}, ${Math.round((Date.now() - start) / 1000)} s`);
    });
    for (const line of new Set(page.log)) console.log(line.slice(0, 300));
  },
  async strip(from, to, by = 0.05, tile = 300) {
    const list = [];
    for (let t = +from; t <= +to + 1e-6; t += +by) list.push({ file: `/${picture(Math.round(t * FPS))}`, name: `${t.toFixed(2)} s, beat ${(t / 0.5).toFixed(1)}` });
    await studio();
    console.log(await run(`studio.sheet(${JSON.stringify(list)}, ${Math.floor(1860 / (+tile + 4))}, ${tile}, "out/sheet.png")`, 2));
  },
  async render(from = 0, to = 999) {
    const frames = Math.round(saved().LENGTH * FPS);
    await studio();
    for (let i = 0; i * PART < frames; i++) {
      if ((i + 1) * PART <= from * FPS || i * PART >= to * FPS) continue;
      const list = Array.from({ length: Math.min(PART, frames - i * PART) }, (_, k) => `/${picture(i * PART + k)}`);
      const sizes = SIZES.map((size) => ({ ...size, name: `out/parts/${String(i).padStart(2, "0")}${size.tag}.mp4` }));
      console.log(await run(`studio.part(${JSON.stringify(list)}, ${JSON.stringify(sizes)})`, 10));
    }
  },
  async join() {
    await studio();
    for (const { tag, file, level } of SIZES) {
      const parts = Array.from({ length: Math.ceil((LENGTH * FPS) / PART) }, (_, i) => `/out/parts/${String(i).padStart(2, "0")}${tag}.mp4`);
      console.log(await run(`studio.join(${JSON.stringify(parts)}, "/out/music.wav", "${file}", ${LENGTH}, "${level}")`, 4));
    }
  },
  async preview(w = 960, fps = 15, quality = 0.62) {
    await studio();
    const list = Array.from({ length: LENGTH * fps }, (_, i) => `/${picture(Math.round((i * FPS) / fps))}`);
    console.log(await run(`studio.moving(${JSON.stringify(list)}, ${w}, ${1000 / fps}, ${quality}, "out/makeui-film.webp")`, 3));
  },
  async look(file = path.join(HERE, FILE)) {
    const own = path.resolve(file) === path.join(HERE, FILE);
    if (!own) copyFileSync(path.resolve(file), path.join(HERE, "out/look.mp4"));
    const times = Array.from({ length: 24 }, (_, i) => 0.5 + (i * (LENGTH - 0.6)) / 24);
    await studio();
    console.log(JSON.parse(await run(`studio.look("/${own ? FILE : "out/look.mp4"}", ${JSON.stringify(times)}, 4, 480, "out/look.png")`, 4)));
  },
  async all() {
    for (const job of ["music", "shoot", "render", "join", "preview", "look"]) {
      console.log(`-- ${job}`);
      await jobs[job]();
      await page.close();
    }
  },
};

if (!jobs[mode]) {
  console.log(readFileSync(import.meta.filename, "utf8").split("\nimport")[0]);
  process.exit(mode ? 1 : 0);
}
try {
  await jobs[mode](...args);
} finally {
  await page?.close();
  server.close();
}
process.exit(0);
