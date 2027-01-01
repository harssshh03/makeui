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
    keys: (t) => (knocks(t, 2, 72, 0.22, 0.035, 0.06), snap(t, 0.13)),
    pool: (t) => (rise(t, 55, 80, 0.075, 0.24, 0.004), rise(t + 0.07, 62, 84, 0.05, 0.12, 0.004), air(t, 0.24, 2200, 700, 0.12, { up: 0.1, q: 0.6 })),
    sprinkles: (t) => knocks(t, 13, 96, 0.075, 0.02, 0.015),
    city: (t) => (boom(t, 0.24, 0.25), [0, 0.1].forEach((o) => (bar(76, t + o, 0.1, -0.5, 0.06), bar(80, t + o, 0.08, -0.5, 0.06)))),
    buttons: (t) => knocks(t, 7, 79, 0.14, 0.035, 0.024),
    grass: (t) => (air(t, 0.24, 2400, 5400, 0.14, { up: 0.3, q: 0.6, p0: -0.5, p1: 0.5 }), rise(t + 0.06, 96, 102, 0.04, 0.045, 0.004), rise(t + 0.13, 98, 104, 0.04, 0.04, 0.004)),
    pencils: (t) => (knocks(t, 9, 74, 0.15, 0.03, 0.02), snap(t, 0.07)),
    sand: (t) => air(t, 0.24, 5600, 2400, 0.19, { up: 0.55, q: 0.5, p0: -0.7, p1: 0.7 }),
    balls: (t) => (boom(t, 0.26, 0.2), [0, 0.055, 0.12].forEach((o, i) => rise(t + o, 50 + i * 5, 64 + i * 5, 0.055, 0.2, 0.004))),
    pins: (t) => { for (let i = 0; i < 9; i++) bar(84 + i * 2, t + i * 0.016, 0.055, i * 0.2 - 0.8, 0.05, 0.4); },
    cups: (t) => (bell(93, t, 0.07, -0.3, 0.35), bell(98, t + 0.07, 0.06, 0.3, 0.35), bar(86, t, 0.14, 0, 0.06, 0.3)),
    planes: (t) => [0, 0.06, 0.12].forEach((o, i) => air(t + o, 0.1, 1800 + i * 500, 4200, 0.17, { up: 0.35, q: 0.8, p0: -0.7 + i * 0.4, p1: 0 + i * 0.4 })),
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
    // A blade runs along the paper and shuts.
    snip: (t, e) => {
      const p = e.i / 4 - 0.9;
      air(t - 0.06, 0.08, 2400, 6800, 0.24, { up: 0.75, q: 0.9, p0: p, p1: p });
      bar(97 + (e.i % 2) * 3, t + 0.012, 0.09, p, 0.05, 0.2);
      hat(t + 0.012, 0.1, 0.02, p);
    },
    part: (t) => (air(t, 0.55, 3600, 600, 0.22, { up: 0.16, q: 0.6, p0: -0.3, p1: 0.3 }), rise(t, 74, 50, 0.4, 0.05, 0.02)),
    // Paper that is squeezed: many small cracks, first loud and wide apart, then close together.
    crunch: (t) => {
      for (let i = 0; i < 34; i++) {
        const k = i / 34;
        air(t + 0.44 * k ** 0.8 + rnd() * 0.02, 0.018 + rnd() * 0.035, 1500 + rnd() * 3200, 2600 + rnd() * 3600, 0.3 - 0.16 * k, { up: 0.12, q: 1.2, p0: k * 0.5 - 0.1 + rnd() * 0.2, p1: k * 0.5 });
      }
    },
    throw: (t) => (air(t, 0.46, 500, 2600, 0.15, { up: 0.3, q: 0.8, p0: 0.5, p1: 0 }), rise(t, 62, 86, 0.3, 0.05, 0.03)),
    bin: (t) => {
      boom(t, 0.5, 0.5);
      knocks(t, 4, 64, 0.2, 0.1, 0.04);
      // The wire rings a little, twice.
      for (const [o, v] of [[0, 1], [0.24, 0.45]]) [81, 88, 93].forEach((m, i) => bar(m, t + o + i * 0.006, 0.09 * v, i * 0.4 - 0.4, 0.3, 0.45));
    },
    hop: (t, e) => [-0.5, 0.5].forEach((p, i) => bar(n(10 + e.i + i * 2) + 12, t, 0.07, p, 0.06, 0.3)),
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
  // While the scissors run, the hats are quiet.
  [0, 1, 2, 3].forEach((chord, i) => bars(7 + i * 2, chord, { tune: true, hats: i === 1 ? 0.5 : 1.9 }));
  // The command: the drums stop so that the keys can be heard.
  crash(at(15), 0.06, 0.9);
  pad([55, 59, 62, 66, 69], at(15), at(1.95), 0.05, 1200, 0.03);
  low(31, at(15), 0.7, 0.2);
  for (let i = 0; i < 8; i++) hat(step(15, i), 0.03, 0.02, i % 2 ? -0.4 : 0.4);
  roll(16, 17, 0.17);
  air(at(16), at(0.98), 700, 8000, 0.16, { up: 0.97, q: 0.7 });
  // The bin: the band holds its breath while the paper flies, and comes back when it lands.
  kickd(at(17), 0.5);
  stab(CHORDS[3].notes, at(17), 0.3, 0.3, 5200);
  low(35, at(17), 0.5, 0.2);
  pad(CHORDS[3].notes, at(17), at(1.9), 0.05, 1300, 0.03);
  for (let i = 0; i < 8; i++) hat(step(17, i), 0.03 + i * 0.006, 0.02, i % 2 ? -0.4 : 0.4);
  roll(18, 18.9, 0.16);
  air(at(18), at(0.95), 700, 8000, 0.15, { up: 0.97, q: 0.7 });
  crash(at(19), 0.14, 0.9);
  kickd(at(19), 0.56);
  for (const s of [0, 2, 3]) {
    stab(CHORDS[1].notes, step(19, s), 0.2, 0.32, 5200 + s * 1200);
    low(33, step(19, s), 0.18, 0.2);
  }
  for (let i = 0; i < 4; i++) hat(step(19, i), i === 2 ? 0.17 : 0.07, i === 2 ? 0.08 : 0.025, i % 2 ? -0.35 : 0.35);
  // Full band. On the four fast screens the chord hits every time.
  crash(at(20), 0.16);
  bars(20, 0, { tune: true, up: 5 });
  bars(22, 3, { every: [0, 2, 4, 6], open: 9800, v: 0.38 });
  [10, 11, 12, 14].forEach((q, i) => lead(n(q), at(22 + i / 2), 0.19, 0.3, i * 0.2 - 0.3));
  // The dance: everything at once, hands on every beat, and a run-up to the name.
  crash(at(24), 0.22);
  boom(at(24), 0.45, 0.9);
  bars(24, 2, { tune: true, up: 5, hats: 2.3, claps: 0.3, v: 0.4, open: 9400 });
  clap(at(24), 0.2);
  for (const b of [24.5, 25.5]) clap(at(b), 0.12);
  [0, 1, 2, 3].forEach((s) => {
    stab(CHORDS[1].notes, step(26, s), 0.12, 0.28 + s * 0.03, 4200 + s * 1700);
    low(33, step(26, s), 0.11, 0.2);
  });
  for (const b of [26, 26.5]) kickd(at(b), 0.5);
  roll(25.5, 26.9, 0.22);
  rise(at(25), 57, 81, at(1.9), 0.08);
  air(at(24.5), at(2.45), 500, 9500, 0.18, { up: 0.985, q: 0.7 });
  [9, 11, 12, 14].forEach((q, i) => lead(n(q), at(26 + i / 4), 0.14, 0.2, i * 0.25 - 0.4));

  // Home.
  kickd(at(27), 0.6);
  stab(HOME.notes, at(27), 0.9, 0.42, 9000, { send: 0.5, fast: 3.2 });
  low(38, at(27), 0.8, 0.2);
  for (const [b, v] of [[28, 0.42], [29, 0.42]]) kickd(at(b), v);
  clap(at(28.5), 0.1);
  clap(at(29.5), 0.12);
  stab([55, 59, 62, 66, 69], at(28.5), 0.22, 0.24, 5600);
  low(31, at(28.5), 0.2, 0.17);
  stab([57, 61, 64, 69], at(29.5), 0.2, 0.25, 6400);
  low(33, at(29.5), 0.2, 0.17);
  for (let i = 0; i < 12; i++) hat(step(27, i), i % 4 === 2 ? 0.12 : 0.05, i % 4 === 2 ? 0.07 : 0.022, i % 2 ? -0.35 : 0.35);
  // The last word.
  kickd(at(30), 0.6);
  boom(at(30), 0.5, 1.8);
  crash(at(30), 0.15, 2.2);
  stab(HOME.notes, at(30), 0.5, 0.42, 9000, { send: 0.7, delay: 0.5, fast: 4 });
  pad([50, 57, 62, 66, 69], at(30), at(2.6), 0.05, 1700, 0.02);
  low(38, at(30), 1.1, 0.19);
  [10, 12, 14, 15].forEach((q, i) => bell(n(q), at(30) + i * 0.05, 0.08, i * 0.3 - 0.45, 2.2));
}
