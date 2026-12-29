// The notes. Everything that happens on screen makes a sound: film.mjs hands over the moments as `events`, and `kind` picks the sound here.
// The instruments (bar, bell, kickd, air...) live in ../music.mjs.
export function score(events, B, { bar, bell, kickd, boom, air, hat, snap, pad, bass, rise, rnd }) {
  // D major throughout, on the five notes that never clash
  const five = [62, 64, 66, 69, 71];
  const n = (i) => five[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5);
  const at = (b) => b * B;
  // D, A, B minor, G
  const chords = [
    [50, 57, 62, 66],
    [49, 57, 61, 64],
    [47, 54, 62, 66],
    [43, 55, 59, 62],
  ];
  const roots = [38, 33, 35, 31];
  // The melody that the cuts play: one step up for every world.
  const CLIMB = [5, 7, 6, 8, 9, 7, 10, 9, 11, 10, 12, 14];
  const TUNE = [12, 10, 9, 12, 14, 10, 11, 7, 12, 9, 10, 14];

  /** Hard things that knock together: `of` short knocks, a little uneven. */
  const knocks = (t, of, pitch, v, d, apart = 0.028) => {
    for (let i = 0; i < of; i++) bar(pitch + Math.floor(rnd() * 5), t + i * apart * (0.7 + rnd() * 0.6), v * (1 - (i / of) * 0.6), rnd() * 1.4 - 0.7, d, 0.12);
  };

  // What each world is made of can be heard.
  const matter = {
    bricks: (t) => (knocks(t, 5, 84, 0.13, 0.04), snap(t, 0.1)),
    windows: (t) => (bar(98, t, 0.12, 0, 0.03, 0.05), bar(62, t + 0.01, 0.14, 0, 0.24, 0.3), bar(93, t + 0.09, 0.07, 0.3, 0.03, 0.05)),
    chocolate: (t) => (snap(t, 0.2), knocks(t + 0.015, 2, 66, 0.16, 0.05)),
    notes: (t) => [0, 0.05, 0.1].forEach((o, i) => air(t + o, 0.06, 3200 + i * 700, 6400, 0.15, { up: 0.2, q: 0.8, p0: i * 0.4 - 0.4 })),
    pads: (t) => (kickd(t, 0.3, 60), [9, 11, 13].forEach((q, i) => bell(n(q), t + i * 0.02, 0.05, i * 0.4 - 0.4, 0.4))),
    glaze: (t) => (bell(98, t, 0.06, 0.2, 0.5), bar(91, t, 0.12, -0.2, 0.12, 0.5)),
    discs: (t) => knocks(t, 9, 88, 0.09, 0.03, 0.02),
    paints: (t) => [0, 0.045, 0.1].forEach((o, i) => rise(t + o, 62 + i * 5, 81 + i * 5, 0.045, 0.2, 0.004)),
    chip: (t) => [24, 31, 28, 36].forEach((q, i) => bar(62 + q, t + i * 0.035, 0.07, i % 2 ? 0.5 : -0.5, 0.028, 0.08)),
    knit: (t) => (boom(t, 0.22, 0.2), air(t, 0.16, 900, 400, 0.16, { up: 0.1, q: 0.7 })),
    puzzle: (t) => (knocks(t, 3, 72, 0.17, 0.05, 0.05), snap(t + 0.05, 0.06)),
    letters: (t) => knocks(t, 4, 60, 0.22, 0.07, 0.045),
  };

  const sounds = {
    open: (t) => {
      boom(t, 0.75, 0.9);
      bar(n(5), t, 0.34, -0.2, 0.5);
      bar(n(10), t + 0.02, 0.24, 0.2, 0.5);
      bell(n(12), t, 0.1, 0, 0.9);
    },
    cut: (t, e) => {
      const k = TUNE[e.i % TUNE.length];
      bar(n(k) + 12, t, 0.26, (e.i % 2 ? 1 : -1) * 0.2, 0.4);
      bar(n(k + 2), t, 0.16, 0.25, 0.4);
      bar(n(k - 2), t, 0.16, -0.25, 0.4);
      air(t - 0.1, 0.26, 600, 5200, 0.1, { up: 0.4, p0: e.i % 2 ? -0.7 : 0.7, p1: 0 });
      boom(t, 0.34, 0.3);
    },
    type: (t, e) => bar(n(9 + (e.i % 4)) + 24, t, 0.05, (e.i % 5) * 0.2 - 0.4, 0.04, 0.1),
    change: (t, e) => (bar(n(9 + e.i * 2) + 12, t, 0.22, e.i * 0.3 - 0.3, 0.25), snap(t, 0.09)),
    home: (t) => {
      boom(t, 0.95, 1.7);
      air(t, 1.5, 7600, 700, 0.15, { up: 0.03, q: 0.5, send: 0.7 });
      [0, 2, 4, 7, 9].forEach((q, i) => bell(n(q + 5), t + i * 0.012, 0.1, i * 0.35 - 0.7, 2.6));
    },
    name: (t) => [5, 7, 8, 9, 10, 12].forEach((q, i) => bar(n(q) + 12, t + i * 0.06, 0.2, i * 0.2 - 0.5, 0.5)),
    word: (t, e) => bar(n([9, 10, 12, 14][e.i]) + 12, t, 0.24, e.i * 0.25 - 0.4, 0.55, 0.5),
  };

  for (const e of events) {
    if (e.world) {
      const k = CLIMB[e.i % CLIMB.length];
      matter[e.kind]?.(e.t);
      bar(n(k), e.t, 0.2, (e.i % 2 ? 1 : -1) * 0.3, 0.26);
      bar(n(k) + 12, e.t, 0.12, (e.i % 2 ? -1 : 1) * 0.3, 0.2);
    } else sounds[e.kind]?.(e.t, e);
  }

  // The worlds, beats 1 to 7: a kick on every beat, a bass that climbs, and air that rises into the drop.
  for (let b = 1; b < 7; b++) {
    kickd(at(b), 0.42);
    const note = [38, 38, 40, 42, 45, 47][b - 1];
    for (const h of [0, 0.5]) bass(note, at(b + h), 0.18, 0.2);
    hat(at(b + 0.5), 0.03 + b * 0.004, 0.04);
    if (b > 2) for (const h of [0.25, 0.75]) hat(at(b + h), 0.012 + b * 0.003, 0.02, -0.3);
  }
  pad([50, 57, 62, 64], at(1), at(3), 0.03, 900, 0.3);
  pad([45, 57, 61, 64], at(4), at(2.9), 0.04, 1700, 0.2);
  for (let b = 5; b < 6.9; b += 0.25) snap(at(b), 0.02 + 0.05 * (b - 5));
  rise(at(5), 50, 74, at(1.95));
  air(at(4), at(3), 400, 8200, 0.15, { up: 0.97, q: 0.7 });

  /** The band: chords of four beats, and what plays with them. */
  const bars = (from, to, { first = 0, thin = false } = {}) => {
    for (let b = from; b < to; b++) {
      const i = first + Math.floor((b - from) / 4);
      const [c, k] = [chords[i % 4], (b - from) % 4];
      if (k === 0) pad(c, at(b), at(Math.min(4, to - b)), 0.042, 1900, 0.05);
      kickd(at(b), thin ? 0.36 : 0.52);
      bass(roots[i % 4], at(b), 0.2, 0.23);
      bass(roots[i % 4] + (k % 2 ? 12 : 0), at(b + 0.5), 0.16, 0.18);
      if (k === 3) bass(roots[i % 4] + 7, at(b + 0.75), 0.1, 0.14);
      if (k % 2) snap(at(b), thin ? 0.08 : 0.14);
      // The off-beat, where the chord answers the kick.
      if (!thin) c.slice(1).forEach((m, j) => bar(m + 12, at(b + 0.5), 0.085, j * 0.4 - 0.4, 0.16, 0.35));
      hat(at(b + 0.5), 0.05, 0.05);
      for (const h of [0.25, 0.75]) hat(at(b + h), 0.022, 0.02, -0.3);
      [2, 1, 3, 2].forEach((q, j) => bar(c[q] + 12 + (j !== 2 && k % 2 === 0 ? 12 : 0), at(b + j * 0.25), j ? 0.036 : 0.05, j % 2 ? 0.45 : -0.45, 0.13, 0.2));
    }
  };
  bars(7, 15);
  // The command is typed: the band steps back so that the keys can be heard.
  bars(15, 17, { first: 2, thin: true });
  bars(17, 19, { first: 3 });
  bars(19, 23);
  for (let b = 21; b < 22.9; b += 0.25) snap(at(b), 0.02 + 0.05 * (b - 21));
  air(at(21), at(2), 400, 8200, 0.14, { up: 0.97, q: 0.7 });

  // Home.
  pad([43, 50, 59, 62, 66], at(23), at(2), 0.05, 1700, 0.02);
  bass(31, at(23), 0.9, 0.27);
  pad([38, 50, 57, 62, 66], at(25), at(3.6), 0.05, 1600, 0.05);
  bass(38, at(25), 1.5, 0.25);
}
