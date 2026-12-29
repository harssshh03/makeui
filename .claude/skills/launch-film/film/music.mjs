// Works out the soundtrack sample by sample and returns it as a WAV file, with measurements, since a script cannot listen.
import { score } from "./src/score.js";
const BEAT = 0.5;
export function music({ events, LENGTH }) {
  const SR = 48000,
    L = Math.ceil(SR * LENGTH),
    T0 = performance.now();
  const pair = () => [new Float32Array(L), new Float32Array(L)],
    dry = pair(),
    duckBus = pair(),
    wet = pair(),
    duck = new Float32Array(L).fill(1),
    TAU = Math.PI * 2;
  const bad = [];
  let sd = 7;
  const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  /** Adds a voice: f(seconds since its start) -> sample, only for as long as it sounds. */
  const voice = (t, len, f, { p = 0, send = 0, bus = dry, p1 = p } = {}) => {
    const s = Math.round(t * SR),
      n = Math.min(L - s, Math.ceil(len * SR));
    let a = 0,
      b = 0;
    for (let i = Math.max(0, -s), first = true; i < n; i++) {
      const u = i / SR,
        v = f(u, i);
      if (!(Math.abs(v) < 4)) {
        bad.push([
          +t.toFixed(3),
          len,
          +u.toFixed(4),
          new Error().stack
            .split("\n")
            .slice(2, 5)
            .map((x) => x.trim())
            .join(" < "),
        ]);
        return;
      }
      if (first || (p1 !== p && i % 64 === 0)) {
        first = false;
        const q = p + (p1 - p) * (i / n);
        a = Math.cos(((q + 1) * Math.PI) / 4) * 1.414;
        b = Math.sin(((q + 1) * Math.PI) / 4) * 1.414;
      }
      bus[0][s + i] += v * a;
      bus[1][s + i] += v * b;
      if (send) {
        wet[0][s + i] += v * a * send;
        wet[1][s + i] += v * b * send;
      }
    }
  };
  const env = (u, a, peak, d) => (u < a ? (peak * u) / a : peak * Math.exp((-(u - a) / d) * Math.log(peak / 1e-4)));
  const bar = (m, t, v = 0.3, p = 0, d = 0.42, send = 0.28) => {
    const w = TAU * hz(m);
    voice(
      t,
      d + 0.05,
      (u) =>
        Math.sin(w * u) * env(u, 0.003, v, d) +
        Math.sin(w * 3.98 * u) * env(u, 0.002, v * 0.3, d * 0.22) +
        (u < 0.05 ? Math.sin(w * 9.1 * u) * env(u, 0.001, v * 0.2, 0.03) : 0),
      { p, send },
    );
  };
  const bell = (m, t, v = 0.16, p = 0, d = 1.6) => {
    const w = TAU * hz(m);
    voice(
      t,
      d + 0.05,
      (u) => Math.sin(w * u + Math.sin(w * 3.01 * u) * 1.1 * Math.exp(-u * (9 / d))) * env(u, 0.004, v, d),
      { p, send: 0.7 },
    );
  };
  const sweep = (f0, f1, k) => {
    let ph = 0;
    return (u) => ((ph += (TAU * (f1 + (f0 - f1) * Math.exp(-u * k))) / SR), Math.sin(ph));
  };
  const kickd = (t, v = 0.55, f = 46) => {
    const o = sweep(130, f, 34);
    voice(t, 0.28, (u) => o(u) * env(u, 0.003, v, 0.24));
    const s = Math.round(t * SR);
    for (let i = 0; i < 0.26 * SR && s + i < L; i++) duck[s + i] = Math.min(duck[s + i], 0.5 + 0.5 * (i / (0.26 * SR)));
  };
  const boom = (t, v = 0.7, d = 1.1) => {
    const o = sweep(100, 37, 9);
    voice(t, d, (u) => o(u) * env(u, 0.004, v, d), { send: 0.15 });
  };
  /** Filtered noise that slides from one pitch to another. */
  const noise = (t, len, f0, f1, amp, o = {}, q = 1.1, mode = "band") => {
    let i1 = 0,
      i2 = 0,
      a1 = 0,
      a2 = 0,
      a3 = 0,
      k = 1 / q;
    voice(
      t,
      len,
      (u, n) => {
        if (n % 16 === 0 || !a1) {
          const g = Math.tan((Math.PI * Math.min(15000, f0 * (f1 / f0) ** (u / len))) / SR);
          a1 = 1 / (1 + g * (g + k));
          a2 = g * a1;
          a3 = g * a2;
        }
        const x = rnd() * 2 - 1,
          v3 = x - i2,
          v1 = a1 * i1 + a2 * v3,
          v2 = i2 + a2 * i1 + a3 * v3;
        i1 = 2 * v1 - i1;
        i2 = 2 * v2 - i2;
        return (mode === "band" ? v1 * k : x - k * v1 - v2) * amp(u);
      },
      o,
    );
  };
  const air = (t, len, f0, f1, v, { q = 1.1, up = 0.5, p0 = 0, p1 = 0, send = 0.2 } = {}) =>
    noise(
      Math.max(0, t),
      len,
      f0,
      f1,
      (u) => {
        const k = u / len;
        return 2.2 * v * (k < up ? (k / up) ** 2 : ((1 - k) / (1 - up)) ** 2);
      },
      { p: p0, p1, send },
      q,
    );
  const hat = (t, v = 0.05, d = 0.035, p = 0.2) =>
    noise(t, d + 0.02, 7800, 7800, (u) => env(u, 0.001, v, d), { p }, 0.9, "high");
  const snap = (t, v = 0.16) => {
    for (const [o, k] of [
      [0, 1],
      [0.011, 0.6],
    ])
      noise(t + o, 0.11, 1900, 1900, (u) => env(u, 0.001, v * k * 1.8, 0.09), { send: 0.3 }, 1.3);
  };
  const pad = (notes, t, len, v = 0.045, cut = 950, atk = 0.25) => {
    for (const [side, det] of [
      [-0.55, -6],
      [0.55, 6],
    ]) {
      const fs = notes.map((m, i) => (hz(m) * 2 ** ((det + i) / 1200)) / SR),
        ph = notes.map(() => rnd());
      let a = 0,
        b = 0,
        c = 0;
      voice(
        t,
        len + 0.35,
        (u, n) => {
          let s = 0;
          for (let i = 0; i < fs.length; i++) {
            ph[i] += fs[i];
            if (ph[i] >= 1) ph[i]--;
            s += ph[i] * 2 - 1;
          }
          if (n % 64 === 0) c = 1 - Math.exp((-TAU * cut * (0.6 + 0.4 * Math.min(1, u / (len * 0.5)))) / SR);
          a += c * (s - a);
          b += c * (a - b);
          return b * v * Math.min(1, u / atk) * Math.min(1, Math.max(0, (len + 0.35 - u) / 0.45));
        },
        { p: side, send: 0.45, bus: duckBus },
      );
    }
  };
  const bass = (m, t, len = 0.3, v = 0.26) => {
    const f = hz(m) / SR;
    let ph = 0,
      a = 0;
    voice(
      t,
      len + 0.04,
      (u) => {
        ph += f;
        const tri = 1 - 4 * Math.abs((ph % 1) - 0.5),
          c = 1 - Math.exp((-TAU * (180 + 800 * Math.exp(-u * 12))) / SR);
        a += c * (tri - a);
        return (a + 0.7 * Math.sin(TAU * ph)) * env(u, 0.006, v, len);
      },
      { bus: duckBus },
    );
  };
  /** A sine that climbs from one note to another, for the zoom. */
  const rise = (t, from, to, len, v = 0.09, atk = 0.34) => {
    let ph = 0;
    voice(t, len + 0.02, (u) => {
      ph += (TAU * hz(from) * 2 ** (((to - from) / 12) * (u / len))) / SR;
      return Math.sin(ph) * v * Math.min(1, u / atk) * Math.min(1, (len + 0.02 - u) / 0.05);
    });
  };
  score(events, BEAT, { bar, bell, kickd, boom, air, hat, snap, pad, bass, rise, rnd });
  if (bad.length) throw new Error("These voices broke: " + JSON.stringify(bad.slice(0, 4)));
  // a soft room: eight crossed delays that lose their brightness
  const room = pair(),
    D = [1557, 1867, 2203, 2591, 2957, 3343, 3761, 4177].map((n) => ({ b: new Float32Array(n), i: 0, lp: 0 })),
    pre = Math.round(0.014 * SR);
  for (let i = 0; i < L; i++) {
    const l = i < pre ? 0 : wet[0][i - pre],
      r = i < pre ? 0 : wet[1][i - pre];
    let sum = 0;
    const o = D.map((d) => {
      const v = d.b[d.i];
      d.lp += 0.42 * (v - d.lp);
      sum += d.lp;
      return d.lp;
    });
    D.forEach((d, k) => {
      d.b[d.i] = (o[k] - sum / 4) * 0.86 + (k % 2 ? r : l) * 0.5;
      d.i = (d.i + 1) % d.b.length;
    });
    room[0][i] = o[0] - o[2] + o[4] - o[6];
    room[1][i] = o[1] - o[3] + o[5] - o[7];
  }
  const mix = pair();
  for (let c = 0; c < 2; c++) {
    let hp = 0;
    for (let i = 0; i < L; i++) {
      const v = dry[c][i] + duckBus[c][i] * duck[i] + room[c][i] * 0.42;
      hp += 0.0032 * (v - hp);
      mix[c][i] = v - hp;
    }
  }
  // glue: gentle compression, then a limiter that looks 4 ms ahead
  let peak = 0;
  {
    let e = 0;
    for (let i = 0; i < L; i++) {
      const a = Math.max(Math.abs(mix[0][i]), Math.abs(mix[1][i]));
      peak = Math.max(peak, a);
      e += (a > e ? 0.006 : 0.00012) * (a - e);
      const g = e > 0.3 ? (0.3 / e) ** 0.55 : 1;
      mix[0][i] *= g * 1.5;
      mix[1][i] *= g * 1.5;
    }
  }
  {
    const W = 192,
      top = 0.84,
      need = new Float32Array(L);
    for (let i = 0; i < L; i++) need[i] = Math.min(1, top / Math.max(1e-6, Math.abs(mix[0][i]), Math.abs(mix[1][i])));
    let g = 1;
    const q = [];
    for (let i = 0; i < L; i++) {
      const j = Math.min(L - 1, i + W);
      while (q.length && need[q.at(-1)] >= need[j]) q.pop();
      q.push(j);
      while (q[0] < i) q.shift();
      const w = need[q[0]];
      g += (w < g ? 0.03 : 0.0004) * (w - g);
      const k = Math.min(g, need[i]);
      mix[0][i] *= k;
      mix[1][i] *= k;
    }
  }
  const F = Math.round(1.3 * SR);
  for (let i = 0; i < F; i++) for (const c of mix) c[L - 1 - i] *= (i / F) ** 1.2;
  const buf = Buffer.alloc(44 + L * 4);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + L * 4, 4);
  buf.write("WAVEfmt ", 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(L * 4, 40);
  for (let i = 0; i < L; i++) {
    buf.writeInt16LE(Math.round(mix[0][i] * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(mix[1][i] * 32767), 46 + i * 4);
  }
  return { wav: buf, report: measure({ left: mix[0], right: mix[1], SR, peak }, events) };
}
/** What it measures like, since a script cannot listen. */
function measure({ left: d, right: e, SR, peak }, events) {
  const rms = [],
    hop = SR / 2;
  let clip = 0,
    side = 0,
    all = 0;
  for (let i = 0; i < d.length; i++) {
    if (Math.abs(d[i]) > 0.99) clip++;
    side += (d[i] - e[i]) ** 2;
    all += (d[i] + e[i]) ** 2;
  }
  for (let i = 0; i + hop <= d.length; i += hop) {
    let s = 0;
    for (let k = i; k < i + hop; k++) s += d[k] * d[k];
    rms.push(Math.round(10 * Math.log10(s / hop + 1e-9)));
  }
  const jump = (t) => {
    const w = Math.round(SR * 0.03),
      i = Math.round(t * SR),
      p = (a) => {
        let s = 0;
        for (let k = a; k < a + w; k++) s += ((d[k] ?? 0) - (d[k - 1] ?? 0)) ** 2;
        return Math.sqrt(s / w);
      };
    return p(i) / (p(Math.max(0, i - w)) + 1e-5);
  };
  const hits = events.filter((v) => v.world || ["open", "cut", "home", "word"].includes(v.kind)),
    good = hits.filter((v) => jump(v.t) > 1.25).length;
  let wide = [0, 0, 0],
    lp = 0,
    mp = 0;
  for (let i = 0; i < d.length; i++) {
    lp += 0.026 * (d[i] - lp);
    mp += 0.32 * (d[i] - mp);
    wide[0] += lp * lp;
    wide[1] += (mp - lp) ** 2;
    wide[2] += (d[i] - mp) ** 2;
  }
  const sum = wide.reduce((a, b) => a + b);
  return {
    peakBefore: +peak.toFixed(2),
    clip,
    loud: rms.join(" "),
    stereo: +(side / all).toFixed(2),
    "low/mid/high %": wide.map((v) => Math.round((v / sum) * 100)).join("/"),
    onBeat: good + " of " + hits.length,
  };
}
