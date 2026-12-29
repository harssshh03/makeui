// The notes. Every one is set off by something that happens on screen: film.js calls hear(beat, kind) and the kind picks the sound here.
// The instruments (bar, bell, kick, air...) live in ../music.mjs.
export function score(events, B, { bar, bell, kickd, boom, air, hat, snap, pad, bass, rise, rnd }) {
  // D major throughout, on the five notes that never clash
  const five = [62, 64, 66, 69, 71],
    n = (i) => five[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5),
    chords = [
      [50, 57, 62, 66],
      [49, 57, 61, 64],
      [47, 54, 62, 66],
      [43, 55, 59, 62],
    ],
    roots = [38, 33, 35, 31];
  const line = [2, 4, 5, 7, 6, 4, 5, 7, 10, 5, 7, 6, 9, 7, 5, 8, 10],
    at = (b) => b * B;
  const tune = (e) => {
    const t = e.t;
    if (e.kind === "hit") {
      const k = n(line[e.i]);
      bar(k + 12, t, 0.3, (e.i % 2 ? 1 : -1) * 0.18);
      bar(k, t, 0.17, 0, 0.5);
      if (e.deep) {
        [0, 2, 4, 5, 7].forEach((q, i) => bell(n(q + 5) + 12, t + 0.04 + i * 0.065, 0.075, i * 0.2 - 0.4, 1.2));
      }
      air(Math.max(0, t - 0.17), 0.17, 700, 2400, 0.022, { up: 0.8 });
    }
    if (e.kind === "splash") {
      boom(t, 0.62, 0.9);
      air(t, 0.9, 5200, 500, 0.12, { up: 0.04, q: 0.6, send: 0.6 });
      for (let i = 0; i < 26; i++)
        bar(
          n(3 + Math.floor(rnd() * 12)) + 12,
          t + 0.02 + (i / 26) ** 1.7 * 0.95,
          0.085 * (1 - i / 40),
          rnd() * 1.5 - 0.75,
          0.28,
          0.6,
        );
    }
    if (e.kind === "suck") {
      air(t, 0.36, 500, 5200, 0.13, { up: 0.92, q: 0.8 });
      [9, 7, 5, 4, 2].forEach((q, i) => bar(n(q) + 12, t + 0.06 + i * 0.05, 0.07, 0, 0.14));
    }
    if (e.kind === "word")
      for (let i = 0; i < 12; i++)
        bar(n(2 + (i % 5) + Math.floor(i / 4)) + 24, t + i * 0.03, 0.05, i / 8 - 0.7, 0.1, 0.3);
    if (e.kind === "dot") {
      bar(n(5) + 12, t, 0.26);
      bar(n(2) + 12, t, 0.16);
      bar(n(7) + 12, t + B * 1.16, 0.08);
    }
    if (e.kind === "jump") air(t, 0.38, 600, 3400, 0.075, { up: 0.45, p0: -0.3, p1: 0.4 });
    if (e.kind === "zoom") {
      air(t, 0.42, 260, 7200, 0.24, { up: 0.95, q: 0.7 });
      rise(t, 50, 74, 0.4);
    }
    if (e.kind === "dive") {
      boom(t, 0.75, 1.3);
      air(t, 1.2, 4200, 240, 0.2, { up: 0.12, q: 0.55, p0: -0.4, p1: 0.4, send: 0.5 });
      [14, 12, 10, 9, 7, 5, 4, 2].forEach((q, i) => bell(n(q), t + 0.1 + i * 0.125, 0.06, 0.5 - i / 7, 0.8));
    }
    if (e.kind === "road") {
      bar(n([5, 7, 8, 7, 9, 5][e.i]) + 12, t, 0.26, 0, 0.35);
      air(t + 0.02, 0.36, 900, 2600, 0.05, { up: 0.5, p0: e.i % 2 ? 0.8 : -0.8, p1: e.i % 2 ? -0.2 : 0.2 });
    }
    if (e.kind === "slab") {
      air(t - 0.15, 0.17, 380, 1500, 0.12, { up: 0.85, p0: e.i % 2 ? -0.8 : 0.8 });
      boom(t, 0.5, 0.35);
      snap(t, 0.12);
      [0, 2, 4].forEach((q) => bar(n(q + e.i * 2 + 2) + 12, t, 0.13, q / 5 - 0.4, 0.45));
    }
    if (e.kind === "night") {
      air(t + 0.05, 0.85, 6200, 220, 0.15, { up: 0.1, q: 0.6, send: 0.7 });
      [12, 10, 9, 7, 5].forEach((q, i) => bell(n(q) - 1 + 1, t + 0.1 + i * 0.09, 0.07, 0.6 - i * 0.3, 1.5));
    }
    if (e.kind === "dark") boom(t, 0.55, 1.5);
    if (e.kind === "grow") air(t, 0.32, 300, 2600, 0.1, { up: 0.85, send: 0.6 });
    if (e.kind === "form") {
      [
        [0, 4, 7],
        [2, 5, 8],
        [4, 7, 10],
        [5, 9, 12],
      ][e.i].forEach((q, i) => bell(n(q), t + i * 0.05, 0.12, i * 0.5 - 0.5, 1.4));
      boom(t, 0.34, 0.5);
    }
    if (e.kind === "type") bar(n(7 + e.i) + 12, t, 0.13, e.i * 0.3 - 0.3, 0.12);
    if (e.kind === "light") air(t - 0.3, 0.34, 700, 8200, 0.13, { up: 0.9 });
    if (e.kind === "quick") {
      bar(n(3 + e.i) + 12, t, 0.27, (e.i % 2 ? 1 : -1) * 0.3, 0.24);
      if (e.i % 2) snap(t, 0.09);
    }
    if (e.kind === "burst") {
      boom(t, 0.8, 1.2);
      air(t, 1.1, 7600, 900, 0.17, { up: 0.03, q: 0.5, send: 0.7 });
      for (let i = 0; i < 22; i++)
        bar(n(5 + Math.floor(rnd() * 11)) + 12, t + 0.03 + (i / 22) ** 1.5 * 1.3, 0.075, rnd() * 1.6 - 0.8, 0.3, 0.7);
    }
    if (e.kind === "letter") {
      const k = n([5, 7, 8, 9, 7, 10][e.i]);
      bar(k + 12, t, 0.32, e.i * 0.14 - 0.35, 0.5);
      bar(k, t, 0.17, 0, 0.5);
      if (e.i === 5) {
        [0, 2, 5, 7, 10].forEach((q, i) => bell(n(q) + 12, t + i * 0.04, 0.09, i * 0.25 - 0.5, 2.4));
        boom(t, 0.5, 0.9);
      }
    }
    if (e.kind === "rest") {
      bar(n(10) + 12, t, 0.12, 0.3, 0.6, 0.6);
      bell(n(12), t + 0.4, 0.06, 0.4, 2.2);
    }
  };
  events.forEach(tune);
  // the ground under it: pad, bass and a light beat, by chapter
  const bars = (from, to, o = {}) => {
    for (let b = from, i = o.start ?? 0; b < to; b += 4, i++) {
      const c = i % 4,
        len = Math.min(4, to - b);
      pad(chords[c], at(b), at(len), o.pad ?? 0.04, o.cut ?? 950);
      for (let k = 0; k < len; k++) {
        if (o.kick) kickd(at(b + k), o.kick);
        if (o.bass) {
          bass(roots[c], at(b + k), 0.3, o.bass);
          if (k % 2) bass(roots[c] + 12, at(b + k + 0.5), 0.16, o.bass * 0.6);
        }
        if (o.hat) {
          hat(at(b + k + 0.5), o.hat);
          if (o.busy) {
            hat(at(b + k + 0.25), o.hat * 0.5, 0.02, -0.3);
            hat(at(b + k + 0.75), o.hat * 0.5, 0.02, -0.3);
          }
        }
        if (o.snap && k % 2) snap(at(b + k), o.snap);
      }
    }
  };
  pad([50, 57, 62], 0, at(2), 0.03, 600, 0.5);
  pad(chords[3], at(2), at(3.4), 0.045, 1300, 0.05);
  pad(chords[0], at(6), at(4), 0.035, 900);
  bars(10, 29.6, { kick: 0.46, bass: 0.2, hat: 0.04, snap: 0.09 });
  pad(chords[1], at(30), at(3.6), 0.04, 1000);
  pad(chords[2], at(34), at(3), 0.05, 1500, 0.1);
  bars(37, 45, { kick: 0.5, bass: 0.23, hat: 0.045, busy: true, snap: 0.09, cut: 1500, start: 0 });
  pad([47, 54, 61, 66], at(45), at(2.6), 0.05, 1100, 0.05);
  pad([35, 47, 54, 62], at(47.6), at(3.6), 0.05, 520, 0.4);
  pad([43, 50, 59, 66], at(51.3), at(3), 0.055, 800, 0.1);
  pad([45, 52, 61, 64], at(54.3), at(3.1), 0.055, 1100, 0.1);
  for (let b = 51.3; b < 57; b += 1) kickd(at(b), 0.3, 40);
  bars(57.5, 62.4, { kick: 0.48, bass: 0.22, hat: 0.04, pad: 0.04, cut: 1700 });
  pad(chords[3], at(62.5), at(4.3), 0.055, 1900, 0.04);
  pad(chords[1], at(66.8), at(1.6), 0.03, 900);
  for (const [i, b] of [68.5, 69.5, 70.5].entries()) {
    kickd(at(b), 0.36);
    bass([31, 33, 35][i], at(b), 0.34, 0.2);
  }
  pad([38, 50, 57, 62, 66], at(71), at(6.4), 0.05, 1500, 0.03);
  bass(26 + 12, at(71), 1.4, 0.26);
}
