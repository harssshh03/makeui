// The timetable of the film, in seconds. The page, the 3D pictures and the music all read it here.
export const FPS = 60;
export const LENGTH = 16;
/** One beat of the music. */
export const B = 0.5;
/** The 3D worlds: when they start, how many frames each one stays, and their order. */
export const WORLDS_AT = 0.5;
export const WORLD_FRAMES = 15;
export const WORLDS = ["bricks", "windows", "chocolate", "notes", "pads", "glaze", "discs", "paints", "chip", "knit", "puzzle", "letters"];
export const AFTER = WORLDS_AT + (WORLDS.length * WORLD_FRAMES) / FPS;

/** Every scene of the page: when it starts, and what the tile looks like in it. */
export const CUTS = [
  { at: 0, name: "open", look: "white" },
  { at: 3.5, name: "wall", look: "violet" },
  { at: 4.5, name: "press", look: "white" },
  { at: 5, name: "market", look: "violet" },
  { at: 5.5, name: "dark", look: "violet" },
  { at: 6, name: "spring", look: "ink" },
  { at: 6.5, name: "week", look: "violet" },
  { at: 7, name: "voice", look: "white" },
  { at: 7.5, name: "command", look: "violet" },
  { at: 8.5, name: "yours", look: "violet" },
  { at: 9.5, name: "board", look: "violet" },
  { at: 9.75, name: "month", look: "violet" },
  { at: 10, name: "shop", look: "violet" },
  { at: 10.25, name: "inbox", look: "violet" },
  { at: 10.5, name: "zero", look: "violet" },
  { at: 11.5, name: "here", look: "ink" },
  { at: 12.5, name: "end", look: "violet" },
];
/** What the tile is changed to in "yours", a quarter of a second each. */
export const YOURS = [
  { look: "violet", r: 0.3 },
  { look: "coral", r: 0.5 },
  { look: "green", r: 0.1 },
  { look: "ink", r: 0.3 },
];
/** When the name comes out from behind the tile, and how far the tile moves for it, in pixels of a 1920 wide picture. */
export const NAME_AT = 13;
export const ASIDE = 404;

export const clamp = (n, from = 0, to = 1) => Math.min(to, Math.max(from, n));
export const out = (k) => 1 - (1 - clamp(k)) ** 4;
/** Goes past the mark, and back. */
export const spring = (u, speed = 17, hold = 11) => (u <= 0 ? 0 : 1 - Math.exp(-hold * u) * (Math.cos(speed * u) + (hold / speed) * Math.sin(speed * u)));
export const cutAt = (t) => CUTS.findLastIndex((cut) => cut.at <= t + 1e-6);
export const yoursAt = (u) => Math.min(YOURS.length - 1, Math.floor(u / 0.25 + 1e-6));
export const aside = (t) => ASIDE * out((t - NAME_AT) / 0.55);

/** How the tile stands at `t`: turned by x, y and z, how big, how round, and which look. */
export function pose(t) {
  const i = cutAt(t);
  const cut = CUTS[i];
  let u = t - cut.at;
  let { look } = cut;
  let r = 0.3;
  let turn = i % 2 ? 1 : -1;
  if (cut.name === "yours") {
    const k = yoursAt(u);
    ({ look, r } = YOURS[k]);
    u -= k * 0.25;
    turn = k % 2 ? -1 : 1;
  }
  const quick = ["board", "month", "shop", "inbox"].includes(cut.name);
  // Every cut knocks the tile round, and it swings back to the front.
  const left = 1 - spring(u + 0.02, 15, 9.5);
  // It never stands quite still, so the light keeps moving over it.
  const calm = clamp(u / 0.4);
  let x = left * -0.45 + calm * 0.075 * Math.sin(t * 2.3);
  let y = turn * left * (quick ? 0.75 : 1.15) + calm * 0.13 * Math.sin(t * 1.9 + 0.6);
  let z = turn * left * 0.16;
  let size = 1 + 0.3 * left;
  if (cut.name === "press") size = 1 - 0.2 * Math.exp(-9 * u) * Math.cos(14 * u);
  if (cut.name === "open") size = clamp(spring(u + 0.03, 13, 9), 0, 2);
  if (cut.name === "end") {
    // It leans into the way while it moves aside.
    const speed = (aside(t + 0.008) - aside(t - 0.008)) / 0.016 / ASIDE;
    y -= clamp(speed * 0.12, 0, 0.9);
    z += clamp(speed * 0.02, 0, 0.2);
  }
  return { x, y, z, size, look, r };
}
