// Photographs a world and sends the pictures to out/.
import { world } from "/src/lens.js";
import { WORLDS } from "/src/worlds.js";

/** `frames` pictures of one world, each the average of `n`. With `at` only the moments in it, for a quick look. */
export async function photograph(name, { frames = 15, n = 48, at, folder = "out/worlds" }) {
  const start = performance.now();
  const one = world(WORLDS[name]);
  const list = at ?? Array.from({ length: frames }, (_, i) => i / frames);
  for (const [i, u] of list.entries()) {
    // The shutter is open for 60% of a frame.
    const canvas = one.photo(u, n, 0.6 / frames);
    const file = await new Promise((done) => canvas.toBlob(done, "image/jpeg", 0.95));
    await fetch(`/save?f=${folder}/${name}-${String(i).padStart(2, "0")}.jpg`, { method: "POST", body: file });
  }
  one.close();
  return `${name}: ${list.length} pictures, ${((performance.now() - start) / 1000).toFixed(1)} s`;
}
