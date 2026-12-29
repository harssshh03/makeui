// The notes. Everything that happens on screen makes a sound: film.mjs hands over the moments as `events`, and `kind` picks the sound here.
// The instruments (kickd, stab, lead, low...) live in ../music.mjs. One bar here is two beats, one second.
export function score(events, B, { bar, bell, kickd, clap, crash, boom, air, hat, snap, pad, stab, low, lead, rise, rnd }) {
  // D major, on the five notes that never clash
  const five = [62, 64, 66, 69, 71];
  const n = (i) => five[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5);
  const at = (b) => b * B;
  /** The sixteenths between the eighths come a little late. That is the swing. */
  const step = (b, i) => at(b + i / 4) + (i % 2 ? 0.013 : 0);
  // G, A, F sharp minor, B minor: it keeps wanting to go home and only gets there at the name.
  const CHORDS = [
    { root: 31, notes: [55, 59, 62, 66, 69] },
    { root: 33, notes: [57, 61, 64, 66, 71] },
    { root: 30, notes: [54, 57, 61, 64, 69] },
    { root: 35, notes: [59, 62, 66, 69] },
  ];
  const HOME = { root: 26, notes: [50, 57, 62, 66, 69, 76] };
  // The tune, one row for each chord: [beat, step of the scale]
  const TUNE = [
    [[0, 9], [0.75, 8], [1.5, 7]],
    [[0, 6], [0.75, 7], [1.5, 8]],
    [[0, 8], [0.75, 7], [1.5, 6]],
    [[0, 5], [0.5, 6], [1, 7], [1.5, 8]],
  ];
  // What the worlds play: up and up until the drop.
  const CLIMB = [5, 7, 6, 8, 7, 9, 8, 10, 9, 11, 12, 14];

  /* ---------- what is on screen ---------- */

  /** Hard things that knock together: `of` short knocks, a little uneven. */
  const knocks = (t, of, pitch, v, d, apart = 0.028) => {
    for (let i = 0; i < of; i++) bar(pitch + Math.floor(rnd() * 5), t + i * apart * (0.7 + rnd() * 0.6), v * (1 - (i / of) * 0.6), rnd() * 1.4 - 0.7, d, 0.12);
  };
  // What each world is made of can be heard.
  const matter = {
    bricks: (t) => (knocks(t, 5, 84, 0.16, 0.04), snap(t, 0.12)),
    windows: (t) => (bar(98, t, 0.14, 0, 0.03, 0.05), bar(62, t + 0.01, 0.16, 0, 0.24, 0.3), bar(93, t + 0.09, 0.09, 0.3, 0.03, 0.05)),
    chocolate: (t) => (snap(t, 0.24), knocks(t + 0.015, 2, 66, 0.18, 0.05)),
    notes: (t) => [0, 0.05, 0.1].forEach((o, i) => air(t + o, 0.06, 3200 + i * 700, 6400, 0.18, { up: 0.2, q: 0.8, p0: i * 0.4 - 0.4 })),
    pads: (t) => (boom(t, 0.3, 0.3), [9, 11, 13].forEach((q, i) => bell(n(q), t + i * 0.02, 0.06, i * 0.4 - 0.4, 0.4))),
    glaze: (t) => (bell(98, t, 0.08, 0.2, 0.5), bar(91, t, 0.15, -0.2, 0.12, 0.5)),
    discs: (t) => knocks(t, 9, 88, 0.11, 0.03, 0.02),
    paints: (t) => [0, 0.045, 0.1].forEach((o, i) => rise(t + o, 62 + i * 5, 81 + i * 5, 0.045, 0.22, 0.004)),
    chip: (t) => [24, 31, 28, 36].forEach((q, i) => bar(62 + q, t + i * 0.035, 0.09, i % 2 ? 0.5 : -0.5, 0.028, 0.08)),
    knit: (t) => (boom(t, 0.26, 0.2), air(t, 0.16, 900, 400, 0.2, { up: 0.1, q: 0.7 })),
    puzzle: (t) => (knocks(t, 3, 72, 0.2, 0.05, 0.05), snap(t + 0.05, 0.08)),
    letters: (t) => knocks(t, 4, 60, 0.26, 0.07, 0.045),
  };
  const sounds = {
    open: (t) => {
      boom(t, 0.6, 0.8);
      stab([50, 57, 62, 66, 69], t, 0.4, 0.36, 6500, { delay: 0.35 });
      lead(n(10), t, 0.2, 0.5);
    },
    cut: (t, e) => {
      air(t - 0.11, 0.24, 700, 6000, 0.13, { up: 0.46, p0: e.i % 2 ? -0.8 : 0.8, p1: 0 });
      bell(n(10 + (e.i % 5)) + 12, t, 0.05, e.i % 2 ? 0.4 : -0.4, 0.5);
    },
    type: (t, e) => bar(n(9 + (e.i % 4)) + 24, t, 0.07, (e.i % 5) * 0.2 - 0.4, 0.035, 0.1),
    done: (t, e) => (bell(n(12 + e.i * 2) + 12, t, 0.09, 0.3, 0.6), bar(n(12 + e.i * 2) + 12, t, 0.12, 0.3, 0.2, 0.4)),
    change: (t, e) => (snap(t, 0.14), bar(n(9 + e.i * 2) + 12, t, 0.2, e.i * 0.3 - 0.3, 0.2, 0.3, 0.2)),
    end: (t) => {
      boom(t, 0.65, 1.6);
      crash(t, 0.22, 2.4);
      air(t, 1.4, 7600, 700, 0.14, { up: 0.03, q: 0.5, send: 0.7 });
    },
    name: (t) => [5, 7, 8, 9, 10, 12].forEach((q, i) => lead(n(q), t + i * 0.0625, 0.15, 0.3, i * 0.2 - 0.5)),
    word: (t, e) => lead(n([9, 10, 12, 14][e.i]), t, 0.17, 0.4, e.i * 0.25 - 0.4),
  };
  for (const e of events) {
    if (e.world) {
      matter[e.kind]?.(e.t);
      lead(n(CLIMB[e.i % CLIMB.length]), e.t, 0.13, 0.22, (e.i % 2 ? 1 : -1) * 0.3);
    } else sounds[e.kind]?.(e.t, e);
  }

  /* ---------- the band ---------- */

  const RIFF = [0, 3, 6];
  /** One bar of the band with one chord. */
  const bars = (b, chord, { kick = 0.56, open = 8200, tune, up = 0, v = 0.36, hats = 1.9, claps = 0.24, every } = {}) => {
    const { root, notes } = CHORDS[chord];
    if (kick) for (const k of [0, 1]) kickd(at(b + k), kick);
    if (claps) clap(at(b + 1), claps);
    for (const i of every ?? RIFF) {
      stab(notes, step(b, i), i === 6 ? 0.2 : 0.27, v, open);
      low(root, step(b, i), 0.2, 0.2);
    }
    low(root + 12, step(b, 7), 0.08, 0.13);
    pad(notes.slice(0, 4), at(b), at(2), 0.026, 1500, 0.04);
    if (hats) for (let i = 0; i < 8; i++) {
      if (i % 4 === 2) hat(step(b, i), 0.1 * hats, 0.09, 0.15);
      else hat(step(b, i), (i % 2 ? 0.032 : 0.052) * hats, 0.025, i % 4 === 1 ? -0.35 : 0.35);
    }
    if (tune) for (const [o, q] of TUNE[chord]) lead(n(q + up), at(b + o), 0.17, 0.32, 0.12);
  };
  /** A drum roll that gets louder and, in its second half, twice as fast. */
  const roll = (from, to, v = 0.2) => {
    for (let b = from; b < to - 1e-6; b += b < (from + to) / 2 ? 0.25 : 0.125) clap(at(b), v * (0.25 + (0.75 * (b - from)) / (to - from)));
  };

  // The worlds, beats 1 to 7. The filter opens from bar to bar, and the last half beat is empty.
  [0, 1, 3].forEach((chord, i) => {
    const b = 1 + i * 2;
    const { root, notes } = CHORDS[chord];
    for (const k of [0, 1]) if (b + k < 6.4) kickd(at(b + k), 0.42);
    for (const s of RIFF) if (b + s / 4 < 6.4) {
      stab(notes, step(b, s), 0.24, 0.15 + i * 0.05, 900 + i * 1900);
      low(root, step(b, s), 0.18, 0.13 + i * 0.02);
    }
    for (let s = 0; s < 8; s++) if (b + s / 4 < 6.5) hat(step(b, s), (0.035 + i * 0.022) * (s % 4 === 2 ? 2 : 1), s % 4 === 2 ? 0.07 : 0.025, s % 2 ? -0.3 : 0.3);
    if (i === 1) clap(at(b + 1), 0.14);
  });
  roll(5, 6.5, 0.2);
  rise(at(4.5), 50, 74, at(2.3), 0.08);
  air(at(3.5), at(3.45), 400, 9000, 0.2, { up: 0.985, q: 0.7 });

  // The drop: the product.
  crash(at(7), 0.24);
  boom(at(7), 0.55, 1);
  [0, 1, 2, 3].forEach((chord, i) => bars(7 + i * 2, chord, { tune: true }));
  // The command: the drums stop so that the keys can be heard.
  crash(at(15), 0.06, 0.9);
  pad([55, 59, 62, 66, 69], at(15), at(1.95), 0.05, 1200, 0.03);
  low(31, at(15), 0.7, 0.2);
  for (let i = 0; i < 8; i++) hat(step(15, i), 0.03, 0.02, i % 2 ? -0.4 : 0.4);
  roll(16, 17, 0.17);
  air(at(16), at(0.98), 700, 8000, 0.16, { up: 0.97, q: 0.7 });
  // Back in, and on the four fast screens the chord hits every time.
  crash(at(17), 0.2);
  boom(at(17), 0.4, 0.8);
  bars(17, 1, { tune: true, up: 5 });
  bars(19, 3, { every: [0, 2, 4, 6], open: 9800, v: 0.38 });
  [10, 11, 12, 14].forEach((q, i) => lead(n(q), at(19 + i / 2), 0.19, 0.3, i * 0.2 - 0.3));
  // Zero: nearly nothing, only a heartbeat.
  boom(at(21), 0.5, 1.2);
  pad([55, 59, 62, 66], at(21), at(2), 0.055, 620, 0.05);
  for (const b of [21, 21.75, 22, 22.75]) kickd(at(b), b % 1 ? 0.24 : 0.36, 42);
  for (const [o, q] of [[0.5, 9], [1, 8], [1.5, 7]]) lead(n(q), at(21 + o), 0.1, 0.4, 0.2);
  // Here: everything comes back at once and runs up to the name.
  crash(at(23), 0.15, 1);
  [0, 2, 3, 4, 6].forEach((s) => {
    stab(CHORDS[1].notes, step(23, s), 0.2, 0.24 + s * 0.015, 2200 + s * 1100);
    low(33, step(23, s), 0.17, 0.18);
  });
  for (const b of [23, 23.5, 24]) kickd(at(b), 0.46);
  roll(23.5, 24.75, 0.22);
  rise(at(23), 57, 81, at(1.9), 0.08);
  air(at(23), at(1.95), 500, 9500, 0.2, { up: 0.985, q: 0.7 });
  [7, 8, 9, 11, 12].forEach((q, i) => lead(n(q), at(23 + i * 0.375), 0.14, 0.22, i * 0.2 - 0.4));

  // Home.
  kickd(at(25), 0.6);
  stab(HOME.notes, at(25), 0.9, 0.42, 9000, { send: 0.5, fast: 3.2 });
  low(38, at(25), 0.8, 0.2);
  for (const [b, v] of [[26, 0.42], [27, 0.42]]) kickd(at(b), v);
  clap(at(26.5), 0.1);
  clap(at(27.5), 0.12);
  stab([55, 59, 62, 66, 69], at(26.5), 0.22, 0.24, 5600);
  low(31, at(26.5), 0.2, 0.17);
  stab([57, 61, 64, 69], at(27.5), 0.2, 0.25, 6400);
  low(33, at(27.5), 0.2, 0.17);
  for (let i = 0; i < 12; i++) hat(step(25, i), i % 4 === 2 ? 0.12 : 0.05, i % 4 === 2 ? 0.07 : 0.022, i % 2 ? -0.35 : 0.35);
  // The last word.
  kickd(at(28), 0.6);
  boom(at(28), 0.5, 1.8);
  crash(at(28), 0.15, 2.2);
  stab(HOME.notes, at(28), 0.5, 0.42, 9000, { send: 0.7, delay: 0.5, fast: 4 });
  pad([50, 57, 62, 66, 69], at(28), at(2.6), 0.05, 1700, 0.02);
  low(38, at(28), 1.1, 0.19);
  [10, 12, 14, 15].forEach((q, i) => bell(n(q), at(28) + i * 0.05, 0.08, i * 0.3 - 0.45, 2.2));
}
