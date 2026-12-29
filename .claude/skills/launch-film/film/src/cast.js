// Anything you can draw with a pen, cast in plastic. The drawing is measured (how far is every point from the edge?), its corners are
// rounded, and it becomes a solid whose soft edge knows exactly which way it looks. So light runs over it without a break.
import * as THREE from "three";

const FAR = 1e12;
/** The distance to the nearest zero, squared, along one line. */
function line1(f, d, v, z, n, get, set) {
  for (let i = 0; i < n; i++) f[i] = get(i);
  v[0] = 0;
  z[0] = -FAR;
  z[1] = FAR;
  for (let q = 1, k = 0; q < n; q++) {
    let s;
    do {
      const r = v[k];
      s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2;
    } while (s <= z[k] && --k > -1);
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = FAR;
  }
  for (let q = 0, k = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    d[q] = f[v[k]] + (q - v[k]) ** 2;
  }
  for (let i = 0; i < n; i++) set(i, d[i]);
}
function spread(grid, w, h) {
  const n = Math.max(w, h);
  const [f, d, v, z] = [new Float64Array(n), new Float64Array(n), new Int32Array(n), new Float64Array(n + 1)];
  for (let x = 0; x < w; x++) line1(f, d, v, z, h, (i) => grid[i * w + x], (i, a) => (grid[i * w + x] = a));
  for (let y = 0; y < h; y++) line1(f, d, v, z, w, (i) => grid[y * w + i], (i, a) => (grid[y * w + i] = a));
}
/** From how much of each pixel is covered to how far it is from the edge: less than nothing is inside. */
function distance(cover, w, h) {
  const [out, inn] = [new Float64Array(w * h), new Float64Array(w * h)];
  for (let i = 0; i < cover.length; i++) {
    const a = cover[i];
    out[i] = a >= 1 ? 0 : a <= 0 ? FAR : Math.max(0, 0.5 - a) ** 2;
    inn[i] = a <= 0 ? 0 : a >= 1 ? FAR : Math.max(0, a - 0.5) ** 2;
  }
  spread(out, w, h);
  spread(inn, w, h);
  return out.map((a, i) => Math.sqrt(a) - Math.sqrt(inn[i]));
}

/** `draw(pen)` fills a shape around the middle, in units, with y going up. It becomes `tall` thick, with its top at z = 0.
 * `side` and `up` are how far the soft edge reaches in and down. No part of the drawing may be thinner than twice `side`.
 * `calm` is how often the outline is smoothed: more for long lines that are nearly level. */
export function cast(draw, { room = 2.6, tall = 0.26, side = 0.09, up = 0.09, steps = 12, px = 240, calm = 10 } = {}) {
  const n = Math.ceil(room * px);
  const canvas = Object.assign(document.createElement("canvas"), { width: n, height: n });
  const pen = canvas.getContext("2d", { willReadFrequently: true });
  pen.setTransform(px, 0, 0, -px, n / 2, n / 2);
  draw(pen);
  const data = pen.getImageData(0, 0, n, n).data;
  // Everything that is further in than `side`, and then `side` out again: that rounds every corner.
  const r = side * px;
  const first = distance(Float64Array.from({ length: n * n }, (_, i) => data[i * 4 + 3] / 255), n, n);
  // The same for the hollows between two strokes: out a little, and back in.
  const q = r * 0.6;
  const wide = distance(first.map((a) => Math.min(1, Math.max(0, 0.5 - (a - q)))), n, n);
  const core = distance(wide.map((a) => Math.min(1, Math.max(0, 0.5 - (a + q + r)))), n, n);
  const at = (x, y) => core[y * n + x];
  const value = (x, y) => {
    const [i, j] = [Math.floor(x), Math.floor(y)];
    const [u, v] = [x - i, y - j];
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
  };
  // The outline: where the distance to the core is exactly `side`.
  const next = new Map();
  const spot = new Map();
  for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) {
    const c = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]];
    const f = c.map(([a, b]) => at(a, b) - r);
    if (f.every((a) => a < 0) || f.every((a) => a >= 0)) continue;
    const edge = (k) => {
      const [a, b] = [k, (k + 1) % 4];
      const [p, q] = [c[a][1] * n + c[a][0], c[b][1] * n + c[b][0]];
      const key = Math.min(p, q) * 2 + (c[a][1] === c[b][1] ? 0 : 1);
      const t = f[a] / (f[a] - f[b]);
      spot.set(key, [c[a][0] + (c[b][0] - c[a][0]) * t, c[a][1] + (c[b][1] - c[a][1]) * t]);
      return key;
    };
    for (let k = 0; k < 4; k++) {
      if (!(f[k] < 0 && f[(k + 1) % 4] >= 0)) continue;
      let e = (k + 1) % 4;
      while (!(f[e] >= 0 && f[(e + 1) % 4] < 0)) e = (e + 1) % 4;
      next.set(edge(k), edge(e));
    }
  }
  const loops = [];
  while (next.size) {
    const loop = [];
    let key = next.keys().next().value;
    while (next.has(key)) {
      loop.push(spot.get(key));
      const to = next.get(key);
      next.delete(key);
      key = to;
    }
    if (loop.length < 12) continue;
    let points = loop.map(([x, y]) => {
      const [gx, gy] = [value(x + 1, y) - value(x - 1, y), value(x, y + 1) - value(x, y - 1)];
      const long = Math.hypot(gx, gy) || 1;
      return { x: (x - n / 2 + 0.5) / px, y: (n / 2 - y - 0.5) / px, nx: gx / long, ny: -gy / long };
    });
    // The grid leaves tiny steps. Each point moves to the middle of its neighbours a few times, and they are gone.
    for (let pass = 0; pass < calm; pass++) points = points.map((p, i) => {
      const [a, b] = [points.at(i - 1), points[(i + 1) % points.length]];
      return Object.fromEntries(["x", "y", "nx", "ny"].map((key) => [key, p[key] / 2 + (a[key] + b[key]) / 4]));
    });
    points = points.filter((_, i) => i % 2 === 0);
    for (const p of points) {
      const long = Math.hypot(p.nx, p.ny) || 1;
      p.nx /= long;
      p.ny /= long;
    }
    // Outwards is on the right of the way round.
    let turn = 0;
    points.forEach((p, i) => {
      const q = points[(i + 1) % points.length];
      turn += (q.x - p.x) * -p.ny + (q.y - p.y) * p.nx;
    });
    loops.push(turn > 0 ? points : points.reverse());
  }
  const [place, normal, index] = [[], [], []];
  const put = (x, y, z, nx, ny, nz) => {
    const long = Math.hypot(nx, ny, nz) || 1;
    place.push(x, y, z);
    normal.push(nx / long, ny / long, nz / long);
    return place.length / 3 - 1;
  };
  for (const loop of loops) {
    const rows = Array.from({ length: steps + 1 }, (_, i) => {
      const [s, c] = [Math.sin(((Math.PI / 2) * i) / steps), Math.cos(((Math.PI / 2) * i) / steps)];
      return loop.map(({ x, y, nx, ny }) => put(x - nx * side * (1 - s), y - ny * side * (1 - s), -up * (1 - c), (nx * s) / side, (ny * s) / side, c / up));
    });
    rows.push(loop.map(({ x, y, nx, ny }) => put(x, y, -tall, nx, ny, 0)));
    for (let j = 1; j < rows.length; j++) for (let i = 0; i < loop.length; i++) {
      const k = (i + 1) % loop.length;
      index.push(rows[j - 1][i], rows[j][i], rows[j][k], rows[j - 1][i], rows[j][k], rows[j - 1][k]);
    }
  }
  // The flat top, with its holes left open.
  // Its triangles are planned on a line halfway up the edge: on top, whole corners have shrunk to one point, and that confuses the planning.
  const inset = (k) => loops.map((loop) => loop.map(({ x, y, nx, ny }) => new THREE.Vector2(x - nx * side * k, y - ny * side * k)));
  const [plan, tops] = [inset(0.4), inset(1)];
  const whole = loops.map((loop) => THREE.ShapeUtils.area(loop) > 0);
  const within = (p, line) => {
    let is = false;
    for (let i = 0, j = line.length - 1; i < line.length; j = i++) if (line[i].y > p.y !== line[j].y > p.y && p.x < ((line[j].x - line[i].x) * (p.y - line[i].y)) / (line[j].y - line[i].y) + line[i].x) is = !is;
    return is;
  };
  tops.forEach((top, i) => {
    if (!whole[i]) return;
    const holes = loops.map((_, k) => k).filter((k) => !whole[k] && within(loops[k][0], loops[i]));
    const all = [top, ...holes.map((k) => tops[k])].flat().map((p) => put(p.x, p.y, 0, 0, 0, 1));
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(plan[i], holes.map((k) => plan[k]))) index.push(all[a], all[b], all[c]);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(place, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(new Array((place.length / 3) * 2).fill(0), 2));
  g.setIndex(index);
  return g;
}
