// The one command for the film. Run it inside this folder, after `npm install`:
//
//   node film.mjs sheet 1.3,5.4,18.4        stills at those seconds            -> out/sheet.png
//   node film.mjs sheet all                 the whole film as small stills     -> out/sheet.png
//   node film.mjs music                     the soundtrack, with measurements  -> out/music.wav
//   node film.mjs render [first] [last]     the picture, in parts of 4 seconds -> out/parts/
//   node film.mjs join [file.mp4]           parts + soundtrack                 -> out/makeui-intro.mp4
//   node film.mjs look <file.mp4>           stills and facts from a finished file
//   node film.mjs all                       music, render, join and look, in that order
//   node film.mjs capture [name...]         new pictures of the real screens, from the site on localhost:3000
import http from "node:http";
import { mkdirSync, readFileSync, readdirSync, writeFileSync, copyFileSync } from "node:fs";
import path from "node:path";
import { chrome, sleep } from "./chrome.mjs";
import { music } from "./music.mjs";

const HERE = import.meta.dirname;
const FPS = 60;
const PART = 240; // frames
const FILE = "out/makeui-intro.mp4";
const [mode, ...args] = process.argv.slice(2);
const types = {
  html: "text/html",
  js: "text/javascript",
  mjs: "text/javascript",
  json: "application/json",
  jpg: "image/jpeg",
  woff2: "font/woff2",
  wav: "audio/wav",
  mp4: "video/mp4",
};
mkdirSync(path.join(HERE, "out/parts"), { recursive: true });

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
    const body =
      name === "assets/screens.json"
        ? JSON.stringify(readdirSync(path.join(HERE, "assets/screens")).map((f) => f.replace(/\.jpg$/, "")))
        : readFileSync(inside(name, "."));
    response.setHeader("content-type", types[name.split(".").at(-1)] ?? "application/octet-stream");
    response.end(body);
  } catch {
    response.statusCode = 404;
    response.end();
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));

let page;
/** Opens the film in a fresh Chrome, drawn at the given width. */
async function open(width = 1920) {
  page = await chrome();
  await page.send("Page.navigate", { url: `http://127.0.0.1:${server.address().port}/src/index.html?w=${width}` });
  for (let i = 0; i < 600; i++) {
    await sleep(100);
    if (await page.ev("!!window.ready").catch(() => false)) return;
    if (page.log.some((line) => line.startsWith("EXCEPTION"))) break;
  }
  throw new Error(`The film did not load. ${page.log.join("\n")}`);
}
const run = (code, minutes) =>
  Promise.race([
    page.ev(code),
    sleep(minutes * 60000).then(async () => {
      throw new Error(`Took longer than ${minutes} minutes, at frame ${await page.ev("window.at").catch(() => "?")}`);
    }),
  ]);
const encoder = (call, minutes) => run(`encoder().then((e) => e.${call})`, minutes);
const facts = async () => JSON.parse(await page.ev("JSON.stringify({ events: film.events, LENGTH: film.LENGTH })"));
const partsOf = (seconds) => {
  const frames = Math.round(seconds * FPS);
  return Array.from({ length: Math.ceil(frames / PART) }, (_, i) => ({
    file: `out/parts/${String(i).padStart(2, "0")}.mp4`,
    from: i * PART,
    to: Math.min(frames, (i + 1) * PART),
  }));
};

const jobs = {
  async sheet(which = "all") {
    const all = which === "all";
    await open(all ? 800 : 1600);
    const { LENGTH } = await facts();
    const times = all ? Array.from({ length: 80 }, (_, i) => 0.2 + (i * LENGTH) / 80) : which.split(",").map(Number);
    console.log(await run(`sheet(${JSON.stringify(times)}, ${all ? 8 : 2}, ${all ? 236 : 760}, ${all ? 4 : 8})`, 3));
  },
  async music() {
    await open(320);
    const { wav, report } = music(await facts());
    writeFileSync(path.join(HERE, "out/music.wav"), wav);
    console.log(report);
  },
  async render(first = 0, last = 99) {
    await open(320);
    const parts = partsOf((await facts()).LENGTH);
    await page.close();
    for (const [i, part] of parts.entries()) {
      if (i < +first || i > +last) continue;
      // A fresh Chrome for each part keeps memory low. One more try if a part fails.
      for (let attempt = 1; ; attempt++) {
        try {
          await open();
          console.log(
            `part ${i} of ${parts.length - 1}`,
            await encoder(`part('${part.file}', ${part.from}, ${part.to})`, 25),
          );
          break;
        } catch (error) {
          console.log(`part ${i} failed: ${error.message}`);
          if (attempt === 2) throw error;
        } finally {
          await page.close();
        }
      }
    }
  },
  async join(file = FILE) {
    await open(320);
    const { LENGTH } = await facts();
    console.log(
      await encoder(
        `join(${JSON.stringify(partsOf(LENGTH).map((p) => p.file))}.map((f) => '/' + f), '/out/music.wav', '${FILE}', ${LENGTH})`,
        4,
      ),
    );
    if (file !== FILE) copyFileSync(path.join(HERE, FILE), path.resolve(file));
  },
  async look(file = path.join(HERE, FILE)) {
    if (path.resolve(file) !== path.join(HERE, FILE)) copyFileSync(path.resolve(file), path.join(HERE, "out/look.mp4"));
    const name = path.resolve(file) === path.join(HERE, FILE) ? FILE : "out/look.mp4";
    await open(320);
    const { LENGTH } = await facts();
    const times = Array.from({ length: 24 }, (_, i) => 0.5 + (i * (LENGTH - 0.6)) / 24);
    console.log(JSON.parse(await encoder(`look('/${name}', ${JSON.stringify(times)}, 4, 480, 'out/look.png')`, 4)));
  },
  async all() {
    for (const job of ["music", "render", "join", "look"]) {
      console.log(`-- ${job}`);
      await jobs[job]();
      await page.close();
    }
  },
  /** l-<name>.jpg is the light picture, d-<name>.jpg the dark one. */
  async capture(...names) {
    const folder = path.join(HERE, "assets/screens");
    const wanted = names.length ? names : [...new Set(readdirSync(folder).map((f) => f.slice(2, -4)))];
    page = await chrome("1500,1100");
    await page.send("Emulation.setDeviceMetricsOverride", {
      width: 1500,
      height: 1100,
      deviceScaleFactor: 1.25,
      mobile: false,
    });
    for (const [prefix, value] of [
      ["l", "light"],
      ["d", "dark"],
    ]) {
      await page.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value }] });
      for (const name of wanted) {
        await page.send("Page.navigate", { url: `http://localhost:3000/components/${name}` });
        let box;
        for (let i = 0; i < 80 && !box; i++) {
          await sleep(120);
          box = await page
            .ev(
              `(() => {
                const tray = document.querySelector(".rounded-3xl.bg-tray");
                if (!tray || document.readyState !== "complete" || tray.querySelector("[data-demo-wait]")) return null;
                const b = (tray.querySelector("[data-slot]") || tray.firstElementChild)?.getBoundingClientRect();
                return b && { x: b.x + scrollX, y: b.y + scrollY, width: b.width, height: b.height, scale: 1 };
              })()`,
            )
            .catch(() => null);
        }
        if (!box) {
          console.log(name, value, "was not ready, skipped");
          continue;
        }
        await sleep(1700); // let it finish moving in
        const shot = await page.send("Page.captureScreenshot", {
          format: "jpeg",
          quality: 92,
          captureBeyondViewport: true,
          clip: box,
        });
        writeFileSync(path.join(folder, `${prefix}-${name}.jpg`), Buffer.from(shot.data, "base64"));
        console.log(name, value, `${Math.round(box.width)}x${Math.round(box.height)}`);
      }
    }
  },
};

let code = 0;
try {
  if (!Object.hasOwn(jobs, mode ?? "")) throw new Error(`Say what to do: ${Object.keys(jobs).join(", ")}`);
  await jobs[mode](...args);
} catch (error) {
  console.error(error.message);
  code = 1;
}
for (const line of new Set(page?.log)) console.log(line);
await page?.close();
process.exit(code);
