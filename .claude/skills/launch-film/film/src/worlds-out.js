// Photographs the worlds and the tile, and sends the pictures to out/.
import { FPS } from "/src/cuts.js";
import { world } from "/src/lens.js";
import { ROOM, tile } from "/src/tile.js";
import { PLACES } from "/src/places.js";
import { SCENES } from "/src/scenes.js";
import { again, WORLDS } from "/src/worlds.js";

const ALL = { ...WORLDS, ...PLACES, ...SCENES };

const send = async (canvas, file, type, quality) => {
  const blob = await new Promise((done) => canvas.toBlob(done, type, quality));
  await fetch(`/save?f=${file}`, { method: "POST", body: blob });
};
const since = (start) => `${((performance.now() - start) / 1000).toFixed(1)} s`;

/** `frames` pictures of one world, each the average of `n`. With `at` only the moments in it, for a quick look. */
export async function photograph(name, { frames = 15, n = 48, at, folder = "out/worlds" }) {
  const start = performance.now();
  again();
  // Some of them have to load a picture first.
  const make = await ALL[name].ready?.();
  const one = world(make ?? ALL[name]);
  const list = at ?? Array.from({ length: frames }, (_, i) => i / frames);
  // The shutter is open for 60% of a frame.
  for (const [i, u] of list.entries()) await send(one.photo(u, n, 0.6 / frames), `${folder}/${name}-${String(i).padStart(2, "0")}.jpg`, "image/jpeg", 0.97);
  one.close();
  return `${name}: ${list.length} pictures, ${since(start)}`;
}

/** The tile alone, for the frames in `list`. */
export async function tiles(list, n = 32) {
  const start = performance.now();
  const one = world(tile, ROOM);
  for (const frame of list) await send(one.photo(frame / FPS, n, 0.6 / FPS), `out/tiles/${String(frame).padStart(5, "0")}.webp`, "image/webp", 1);
  one.close();
  return `${list.length} tiles, ${since(start)}`;
}

/** One picture for links, drawn twice as big as it is saved. */
export async function share(name, n = 96) {
  const start = performance.now();
  const { PICTURES } = await import("/src/share.js");
  const one = world(PICTURES[name], 0, [2400, 1260]);
  const big = one.photo(1, n, 0);
  const small = Object.assign(document.createElement("canvas"), { width: 1200, height: 630 });
  const pen = small.getContext("2d");
  pen.imageSmoothingQuality = "high";
  pen.drawImage(big, 0, 0, 1200, 630);
  await send(small, `out/share/${name}.jpg`, "image/jpeg", 0.9);
  one.close();
  return `${name}: ${since(start)}`;
}
