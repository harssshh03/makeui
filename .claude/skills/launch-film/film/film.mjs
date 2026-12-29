// The one command for the film. Run it inside this folder, after `npm install`:
//
//   node film.mjs stage                     puts the film into the site, as the page /film (needs `npm run dev`)
//   node film.mjs sheet 1.3,5.4,18.4        stills at those seconds             -> out/sheet.png
//   node film.mjs sheet all                 the whole film as small stills      -> out/sheet.png
//   node film.mjs worlds all|a,b [quick]    the 3D pictures of the first half   -> out/worlds/
//   node film.mjs music                     the soundtrack, with measurements   -> out/music.wav
//   node film.mjs shoot [from] [to]         every frame between those seconds   -> out/frames/
//   node film.mjs strip 5.8 6.4 0.05 [w]    frames that are already shot, in a row -> out/sheet.png
//   node film.mjs render                    the frames as video                 -> out/parts/
//   node film.mjs join [file.mp4]           video + soundtrack                  -> out/makeui-film.mp4
//   node film.mjs look <file.mp4>           stills and facts from a finished file
//   node film.mjs all                       music, shoot, render, join and look, in that order
//   node film.mjs strike                    takes the page out of the site again
import http from "node:http";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chrome, sleep } from "./chrome.mjs";
import { music } from "./music.mjs";

const HERE = import.meta.dirname;
const SITE = process.env.SITE ?? "http://localhost:3000";
const APP = path.join(HERE, "../../../../src/app/film");
const PART = 480; // frames
const FILE = "out/makeui-film.mp4";
const FPS = 60;
/** The worlds in the order of the film, and how many frames each one is on screen. */
const WORLD_FRAMES = Object.fromEntries(["bricks", "windows", "chocolate", "notes", "pads", "glaze", "discs", "paints", "chip", "knit", "puzzle", "letters"].map((name) => [name, 15]));
const WORLDS_AT = 0.5;
/** The picture of the 3D world at frame n, or nothing when the page itself is the picture. */
function worldAt(n) {
  let first = Math.round(WORLDS_AT * FPS);
  for (const [name, frames] of Object.entries(WORLD_FRAMES)) {
    if (n >= first && n < first + frames) return `out/worlds/${name}-${String(n - first).padStart(2, "0")}.jpg`;
    first += frames;
  }
}
const [mode, ...args] = process.argv.slice(2);
const types = { html: "text/html", js: "text/javascript", mjs: "text/javascript", json: "application/json", jpg: "image/jpeg", png: "image/png", wav: "audio/wav", mp4: "video/mp4", woff2: "font/woff2" };
mkdirSync(path.join(HERE, "out/parts"), { recursive: true });
mkdirSync(path.join(HERE, "out/frames"), { recursive: true });
mkdirSync(path.join(HERE, "out/worlds"), { recursive: true });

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
    response.setHeader("content-type", types[url.pathname.split(".").at(-1)] ?? "application/octet-stream");
    response.end(body);
  } catch {
    response.statusCode = 404;
    response.end();
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));

let page;
const frame = (n) => `out/frames/${String(n).padStart(5, "0")}.jpg`;
const still = (at) => `out/frames/still-${at}.jpg`;

/** The site with the film in it, standing still at the first moment. */
async function set() {
  page = await chrome("1920,1080");
  await page.send("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
  await page.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "light" }, { name: "prefers-reduced-motion", value: "no-preference" }] });
  await page.send("Emulation.setFocusEmulationEnabled", { enabled: true });
  await page.send("Page.addScriptToEvaluateOnNewDocument", { source: readFileSync(path.join(HERE, "src/clock.js"), "utf8") });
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
  let t = WORLDS_AT;
  for (const [i, [name, frames]] of Object.entries(WORLD_FRAMES).entries()) {
    all.events.push({ t, kind: name, i, world: true });
    t += frames / FPS;
  }
  return all;
}

/** Plays the film from its start and calls `at(n)` on every frame. */
async function play(last, at) {
  for (let n = 0; n <= last; n++) {
    const t = n / FPS;
    await page.ev(`clock.step(${n ? 1000 / FPS : 0}, () => film.draw(${t})).then(() => 1)`);
    await at(n);
  }
}
async function shot(name, n) {
  const world = worldAt(n);
  if (world) return copyFileSync(path.join(HERE, world), path.join(HERE, name));
  const { data } = await page.send("Page.captureScreenshot", { format: "jpeg", quality: 96, optimizeForSpeed: true });
  writeFileSync(path.join(HERE, name), Buffer.from(data, "base64"));
}

/** The page that turns pictures into video. */
async function studio() {
  page = await chrome();
  await page.send("Page.navigate", { url: `http://127.0.0.1:${server.address().port}/src/index.html` });
  for (let i = 0; i < 100; i++) {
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
    const names = which === "all" ? Object.keys(WORLD_FRAMES) : which.split(",");
    await studio();
    for (const name of names) {
      const how = quick ? { at: quick === "quick" ? [0.75] : quick.split("/").map(Number), n: 20, frames: WORLD_FRAMES[name] ?? 15, folder: "out/quick" } : { frames: WORLD_FRAMES[name], n: 32 };
      console.log(await run(`studio.photograph("${name}", ${JSON.stringify(how)})`, 6));
      for (const line of new Set(page.log.splice(0))) console.log("  ", line.slice(0, 400));
    }
    if (!quick) return;
    const moments = quick === "quick" ? [0] : quick.split("/").map((_, i) => i);
    const list = names.flatMap((name) => moments.map((i) => ({ file: `/out/quick/${name}-0${i}.jpg`, name })));
    console.log(await run(`studio.sheet(${JSON.stringify(list)}, 3, 640, "out/sheet.png")`, 1));
  },
  stage() {
    mkdirSync(APP, { recursive: true });
    copyFileSync(path.join(HERE, "src/film.tsx"), path.join(APP, "page.tsx"));
    console.log(`${SITE}/film`);
  },
  strike() {
    rmSync(path.join(APP, "page.tsx"), { force: true });
    if (existsSync(APP) && !readdirSync(APP).length) rmSync(APP, { recursive: true });
  },
  async sheet(which = "all", tile) {
    await set();
    const { LENGTH } = await facts();
    const all = which === "all";
    const times = all ? Array.from({ length: 48 }, (_, i) => 0.17 + (i * (LENGTH - 0.2)) / 47.5) : which.split(",").map(Number);
    const wanted = new Map(times.map((t) => [Math.round(t * FPS), t]));
    await play(Math.max(...wanted.keys()), async (n) => wanted.has(n) && shot(still(n), n));
    for (const line of new Set(page.log)) console.log(line.slice(0, 300));
    await page.close();
    await studio();
    const list = JSON.stringify([...wanted.keys()].map((n) => ({ file: `/${still(n)}`, name: `${(n / FPS).toFixed(2)} s, beat ${(n / FPS / 0.5).toFixed(1)}` })));
    console.log(await run(`studio.sheet(${list}, ${all ? 8 : 3}, ${tile ?? (all ? 236 : 620)}, "out/sheet.png")`, 2));
    for (const n of wanted.keys()) rmSync(path.join(HERE, still(n)));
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
      if (n >= first) await shot(frame(n), n);
      if (n % 120 === 0) console.log(`frame ${n} of ${last}, ${Math.round((Date.now() - start) / 1000)} s`);
    });
    for (const line of new Set(page.log)) console.log(line.slice(0, 300));
  },
  async strip(from, to, by = 0.05, tile = 300) {
    const list = [];
    for (let t = +from; t <= +to + 1e-6; t += +by) list.push({ file: `/${frame(Math.round(t * FPS))}`, name: `${t.toFixed(2)} s, beat ${(t / 0.5).toFixed(1)}` });
    await studio();
    console.log(await run(`studio.sheet(${JSON.stringify(list)}, ${Math.floor(1860 / (+tile + 4))}, ${tile}, "out/sheet.png")`, 2));
  },
  async render() {
    const frames = Math.round(saved().LENGTH * FPS);
    await studio();
    for (let i = 0; i * PART < frames; i++)
      console.log(await run(`studio.part("out/parts/${String(i).padStart(2, "0")}.mp4", ${i * PART}, ${Math.min(frames, (i + 1) * PART)})`, 10));
  },
  async join(file) {
    const { LENGTH } = saved();
    const parts = Array.from({ length: Math.ceil((LENGTH * FPS) / PART) }, (_, i) => `/out/parts/${String(i).padStart(2, "0")}.mp4`);
    await studio();
    console.log(await run(`studio.join(${JSON.stringify(parts)}, "/out/music.wav", "${FILE}", ${LENGTH})`, 4));
    if (file) copyFileSync(path.join(HERE, FILE), path.resolve(file));
  },
  async look(file = path.join(HERE, FILE)) {
    const own = path.resolve(file) === path.join(HERE, FILE);
    if (!own) copyFileSync(path.resolve(file), path.join(HERE, "out/look.mp4"));
    const { LENGTH } = saved();
    const times = Array.from({ length: 24 }, (_, i) => 0.5 + (i * (LENGTH - 0.6)) / 24);
    await studio();
    console.log(JSON.parse(await run(`studio.look("/${own ? FILE : "out/look.mp4"}", ${JSON.stringify(times)}, 4, 480, "out/look.png")`, 4)));
  },
  async all() {
    for (const job of ["music", "shoot", "render", "join", "look"]) {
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
