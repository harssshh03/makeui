// The worlds of the first half. In each of them the tile is made of what is around it. Units: the tile is 1 wide, its top is at z = 0.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const VIOLET = "#6c70f1";
const M = [[8.5, 23], [8.5, 15.5], [16, 15.5], [16, 23], [23.5, 15.5], [23.5, 23]];

/* ---------- small helpers ---------- */

let seed = 1;
const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const between = (a, b) => a + (b - a) * chance();
const pick = (list) => list[Math.floor(chance() * list.length)];
const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
/** Falls into place, goes a little too deep and comes back. */
const land = (u) => (u >= 1 ? 0 : Math.exp(-7 * u) * Math.cos(11 * u));
const spring = (u) => (u <= 0 ? 0 : 1 - Math.exp(-7 * u) * Math.cos(11 * u));
const ease = (u) => (clamp(u) < 0.5 ? 4 * clamp(u) ** 3 : 1 - (-2 * clamp(u) + 2) ** 3 / 2);

const mat = (color, more = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, ...more });
const mesh = (scene, geometry, material, [x, y, z] = [0, 0, 0]) => {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  scene.add(m);
  return m;
};
/** Many of the same thing. `list` has { at, turn, size, color }. */
const many = (scene, geometry, material, list) => {
  const m = new THREE.InstancedMesh(geometry, material, list.length);
  const o = new THREE.Object3D();
  o.rotation.order = "ZXY";
  const put = (i, { at, turn = [0, 0, 0], size = [1, 1, 1] }) => {
    o.position.set(...at);
    o.rotation.set(...turn);
    o.scale.set(...size);
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
  };
  const color = new THREE.Color();
  list.forEach((one, i) => {
    put(i, one);
    if (one.color) m.setColorAt(i, color.set(one.color));
  });
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  scene.add(m);
  m.put = put;
  m.fresh = () => (m.instanceMatrix.needsUpdate = true);
  return m;
};
/** A flat block with round corners and a soft edge. Its top is at z = 0. */
const slab = (w, h, deep, r, edge = 0.04, steps = 5) => {
  const [a, b] = [w / 2 - edge, h / 2 - edge];
  const c = Math.max(0.001, r - edge);
  const s = new THREE.Shape();
  s.moveTo(-a + c, -b);
  s.lineTo(a - c, -b).absarc(a - c, -b + c, c, -Math.PI / 2, 0);
  s.lineTo(a, b - c).absarc(a - c, b - c, c, 0, Math.PI / 2);
  s.lineTo(-a + c, b).absarc(-a + c, b - c, c, Math.PI / 2, Math.PI);
  s.lineTo(-a, -b + c).absarc(-a + c, -b + c, c, Math.PI, Math.PI * 1.5);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, deep - 2 * edge), bevelEnabled: true, bevelThickness: edge, bevelSize: edge, bevelSegments: steps, curveSegments: 14 });
  g.translate(0, 0, -deep + edge);
  // The picture on top covers it once.
  const [p, uv] = [g.attributes.position, g.attributes.uv];
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
};
/** The letter as a soft raised line. `wide` is 1 for the whole tile. */
const letter = (scene, material, z = 0, high = 0.5, wide = 1) => {
  const group = new THREE.Group();
  const k = (n) => ((n - 16) / 30) * wide;
  const t = (1.7 / 30) * wide;
  const line = (points) => {
    const path = new THREE.CurvePath();
    const [[x0, y0], [, y1], [x1], [, y2]] = points;
    const v = (x, y) => new THREE.Vector3(k(x), -k(y) + 0.045 * wide, 0);
    path.add(new THREE.LineCurve3(v(x0, y0), v(x0, y1)));
    const r = (x1 - x0) / 2;
    path.add(new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => v(x0 + r - r * Math.cos((i / 12) * Math.PI), y1 - r * Math.sin((i / 12) * Math.PI)))));
    path.add(new THREE.LineCurve3(v(x1, y1), v(x1, y2)));
    const tube = new THREE.Mesh(new THREE.TubeGeometry(path, 60, t, 14), material);
    const ends = [v(x0, y0), v(x1, y2)].map((at) => {
      const ball = new THREE.Mesh(new THREE.SphereGeometry(t, 18, 14), material);
      ball.position.copy(at);
      return ball;
    });
    group.add(tube, ...ends);
  };
  line([M[0], M[1], M[2], M[3]]);
  line([M[3], M[2], M[4], M[5]]);
  group.traverse((o) => (o.castShadow = o.receiveShadow = true));
  group.scale.z = high;
  group.position.z = z;
  scene.add(group);
  return group;
};
/** A picture drawn with a pen. */
const drawn = (w, h, draw, color = true) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
};
/** The letter on a square of `w` pixels. */
const write = (x, w, ink, wide = 1) => {
  const k = (w / 30) * wide;
  x.save();
  x.translate(w / 2, w / 2 - w * 0.045 * wide);
  x.scale(k, k);
  x.translate(-16, -16);
  x.lineWidth = 3.4;
  x.lineCap = x.lineJoin = "round";
  x.strokeStyle = ink;
  x.stroke(new Path2D("M8.5 23V15.5a3.75 3.75 0 0 1 7.5 0V23M16 15.5a3.75 3.75 0 0 1 7.5 0V23"));
  x.restore();
};
/** Soft bumps that repeat without a seam. */
const bumps = (size, cells, rough = 0.5, more = (n) => n) => {
  const layer = (n) => {
    const g = Array.from({ length: n * n }, chance);
    const s = (t) => t * t * (3 - 2 * t);
    return (x, y) => {
      const [fx, fy] = [x * n, y * n];
      const [i, j] = [Math.floor(fx), Math.floor(fy)];
      const [u, v] = [s(fx - i), s(fy - j)];
      const at = (a, b) => g[((b + n) % n) * n + ((a + n) % n)];
      return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
    };
  };
  const layers = [1, 2, 4, 8].map((k) => layer(cells * k));
  return drawn(size, size, (x) => {
    const d = x.createImageData(size, size);
    for (let j = 0; j < size; j++)
      for (let i = 0; i < size; i++) {
        let [v, a, all] = [0, 1, 0];
        for (const l of layers) {
          v += l(i / size, j / size) * a;
          all += a;
          a *= rough;
        }
        d.data.set([0, 0, 0].fill(clamp(more(v / all, i / size, j / size)) * 255), (j * size + i) * 4);
        d.data[(j * size + i) * 4 + 3] = 255;
      }
    x.putImageData(d, 0, 0);
  }, false);
};
const repeat = (t, x, y = x) => {
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(x, y);
  return t;
};
/** Every place of a grid except the middle one. */
const around = (w, h, call) => {
  const list = [];
  for (let y = -h; y <= h; y++) for (let x = -w; x <= w; x++) if (x || y) list.push(call(x, y));
  return list.filter(Boolean);
};
/** The tile and its letter, which fall in from above. */
const mark = (scene, { tile = {}, ink = {}, deep = 0.4, r = 0.28, edge = 0.05, high = 0.45, size = 1, drop = 0.9 } = {}) => {
  const g = new THREE.Group();
  mesh(g, slab(size, size, deep, r * size, edge), mat(VIOLET, { roughness: 0.3, clearcoat: 0.5, ...tile }));
  if (ink) letter(g, mat("#ffffff", { roughness: 0.35, ...ink }), 0, high, size);
  scene.add(g);
  return Object.assign(g, { fall: (u) => (g.position.z = Math.max(-0.12, drop * land(Math.max(0, u) * 1.5))) });
};

/* ---------- the worlds ---------- */

export const WORLDS = {
  /** Toy bricks. The tile is a smooth plate of two by two. */
  bricks(scene) {
    const P = 0.5;
    const [w, h] = [20, 14];
    const used = new Set();
    const key = (x, y) => `${x},${y}`;
    const paint = ["#ffc928", "#f4533a", "#3f9bf0", "#25b58a", "#ffffff", "#ff8fb8", "#ffc928", "#f4533a", "#3f9bf0"];
    const plastic = mat("#ffffff", { roughness: 0.22, clearcoat: 0.6, clearcoatRoughness: 0.12 });
    const studs = [];
    const sizes = [[2, 4], [4, 2], [2, 2], [2, 3], [3, 2], [1, 2], [2, 1], [1, 1]];
    const blocks = {};
    for (const x of [-1, 0]) for (const y of [-1, 0]) used.add(key(x, y));
    for (let y = -h; y < h; y++)
      for (let x = -w; x < w; x++) {
        if (used.has(key(x, y))) continue;
        const free = sizes.filter(([a, b]) => Array.from({ length: a * b }, (_, i) => key(x + (i % a), y + Math.floor(i / a))).every((c) => !used.has(c)));
        const [a, b] = free[Math.min(free.length - 1, Math.floor(chance() ** 1.6 * free.length))];
        for (let i = 0; i < a * b; i++) used.add(key(x + (i % a), y + Math.floor(i / a)));
        const z = pick([-0.62, -0.42, -0.42, -0.22, -0.22, -0.02]);
        const color = pick(paint);
        (blocks[`${a} ${b}`] ??= []).push({ at: [(x + a / 2) * P, (y + b / 2) * P, z], color });
        for (let i = 0; i < a * b; i++) studs.push({ at: [(x + (i % a) + 0.5) * P, (y + Math.floor(i / a) + 0.5) * P, z + 0.05], turn: [Math.PI / 2, 0, 0], color });
      }
    for (const [size, list] of Object.entries(blocks)) {
      const [a, b] = size.split(" ").map(Number);
      many(scene, slab(a * P - 0.015, b * P - 0.015, 0.8, 0.035, 0.022, 3), plastic, list);
    }
    many(scene, new THREE.CylinderGeometry(0.15, 0.152, 0.11, 28), plastic, studs);
    const tile = mark(scene, { tile: { roughness: 0.4, clearcoat: 0.25, clearcoatRoughness: 0.2, envMapIntensity: 0.5 }, r: 0.2, deep: 0.6, high: 0.5 });
    return { from: [0.42, -0.56], to: [0.32, -0.46], move: tile.fall, blur: 0.09 };
  },

  /** A house at night. One room is ours. */
  windows(scene) {
    const rooms = Array.from({ length: 9 }, (_, i) =>
      drawn(256, 256, (x) => {
        const warm = pick([["#ffd18a", "#f08a3c"], ["#ffe3b0", "#f2a654"], ["#ffc07a", "#c9602c"], ["#cfe4ff", "#6f9be8"]]);
        const g = x.createLinearGradient(0, 0, 0, 256);
        g.addColorStop(0, warm[0]);
        g.addColorStop(1, warm[1]);
        x.fillStyle = g;
        x.fillRect(0, 0, 256, 256);
        x.fillStyle = "rgb(60 25 10 / .55)";
        if (i % 3 === 0) {
          x.fillRect(26, 150, 90, 106);
          x.beginPath();
          x.arc(70, 128, 24, 0, 7);
          x.fill();
        }
        if (i % 3 === 1) {
          x.fillRect(150, 90, 8, 166);
          x.beginPath();
          x.moveTo(120, 92);
          x.lineTo(188, 92);
          x.lineTo(172, 46);
          x.lineTo(136, 46);
          x.fill();
          x.fillRect(20, 200, 110, 60);
        }
        if (i % 3 === 2) for (let s = 0; s < 3; s++) {
          x.fillRect(20, 70 + s * 62, 216, 7);
          for (let b = 0; b < 9; b++) if (chance() > 0.25) x.fillRect(26 + b * 23, 70 + s * 62 - 20 - chance() * 22, 14 + chance() * 6, 44);
        }
        if (i > 5) {
          x.fillStyle = "rgb(255 245 225 / .55)";
          for (let s = 0; s < 12; s++) x.fillRect(0, s * 13, 256, 9);
        }
      }),
    );
    const P = [1.42, 1.5];
    const wall = mat("#23263a", { roughness: 0.75, bumpMap: repeat(bumps(512, 24, 0.7), 6), bumpScale: 0.6 });
    const frame = mat("#3a3f5c", { roughness: 0.4 });
    const lit = (map, power) => new THREE.MeshBasicMaterial({ map, color: new THREE.Color(1, 1, 1).multiplyScalar(power) });
    const dark = mat("#0c1022", { roughness: 0.05, clearcoat: 1, envMapIntensity: 1.6 });
    // The wall is made of the bars between the windows, so that the rooms lie deep in it.
    for (let x = -6; x <= 5; x++) mesh(scene, slab(P[0] - 1, 14, 0.5, 0.01, 0.02), wall, [(x + 0.5) * P[0], 0, 0]);
    for (let y = -4; y <= 3; y++) mesh(scene, slab(18, P[1] - 1, 0.5, 0.01, 0.02), wall, [0, (y + 0.5) * P[1], 0.03]);
    const lights = [];
    around(5, 3, (x, y) => {
      const at = [x * P[0], y * P[1], -0.34];
      const on = chance() > 0.36;
      const m = mesh(scene, new THREE.PlaneGeometry(1.02, 1.02), on ? lit(pick(rooms), between(0.7, 1.5)) : dark, at);
      m.castShadow = false;
      if (on) lights.push({ m, at: between(-0.5, 0.6) });
      for (const s of [-0.5, 0, 0.5]) mesh(scene, new THREE.BoxGeometry(0.035, 1, 0.05), frame, [at[0] + s, at[1], -0.24]);
      mesh(scene, new THREE.BoxGeometry(1, 0.035, 0.05), frame, [at[0], at[1] + 0.12, -0.24]);
      mesh(scene, slab(1.16, 0.1, 0.16, 0.02, 0.015), frame, [at[0], at[1] - 0.53, 0.14]);
    });
    const ours = mesh(scene, slab(1, 1, 0.1, 0.12, 0.02), new THREE.MeshBasicMaterial({ color: new THREE.Color(VIOLET).multiplyScalar(2.1) }), [0, 0, -0.12]);
    const ink = letter(scene, new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 4, 4.4) }), -0.1, 0.4);
    const lamp = new THREE.PointLight("#8a8dff", 0, 6, 1.6);
    lamp.position.z = 0.8;
    scene.add(lamp);
    return {
      key: 0.5, keyColor: "#8fa4ff", sky: 0.55, skyColor: "#7288e0", env: 0.5, room: ["#0b1026", "#7f92ff", "#ff9a5c"], bloom: 0.42, dark: 0.45, blur: 0.08, from: [-0.5, -0.4], to: [-0.38, -0.3],
      move(u) {
        const k = u < 0.12 ? 0.05 : u < 0.2 ? 1.2 : u < 0.26 ? 0.4 : 1;
        ours.material.color.set(VIOLET).multiplyScalar(2.1 * k);
        ink.children[0].material.color.setScalar(4 * k);
        lamp.intensity = 7 * k;
        for (const { m, at } of lights) m.visible = u > at;
      },
    };
  },

  /** A bar of chocolate, with one violet piece in it. */
  chocolate(scene) {
    const skin = () => ({ roughness: 0.34, roughnessMap: null, clearcoat: 0.35, clearcoatRoughness: 0.35, bumpMap: repeat(bumps(512, 6, 0.55), 1), bumpScale: 0.5, sheen: 0.4, sheenColor: new THREE.Color("#a8643c") });
    const brown = mat("#4b2210", skin());
    const P = 1.13;
    mesh(scene, slab(22, 14, 0.4, 0.1), brown, [0, 0, -0.34]);
    many(scene, slab(1.08, 1.08, 0.42, 0.16, 0.15, 8), brown, around(6, 4, (x, y) => ({ at: [x * P, y * P, 0] })));
    // Each piece carries the shape of a tile.
    many(scene, slab(0.56, 0.56, 0.05, 0.16, 0.024, 4), brown, around(6, 4, (x, y) => ({ at: [x * P, y * P, 0.028] })));
    const crumb = new THREE.DodecahedronGeometry(1, 0);
    many(scene, crumb, brown, Array.from({ length: 70 }, () => {
      const s = between(0.012, 0.05);
      const [x, y] = [between(-5, 5), between(-2.6, 2.6)];
      return { at: [x, y, 0.02 + s * 0.6], turn: [chance() * 6, chance() * 6, 0], size: [s, s * between(0.6, 1.4), s] };
    }).filter(({ at }) => Math.hypot(at[0], at[1]) > 0.8));
    const tile = mark(scene, { tile: { ...skin(), color: "#6a62ec", roughness: 0.28, clearcoat: 0.6, sheenColor: new THREE.Color("#b9b4ff") }, ink: { color: "#fff6ea", roughness: 0.4, clearcoat: 0.3 }, r: 0.16, edge: 0.14, size: 1.08, high: 0.6 });
    return { key: 3, keyAt: [-7, 5, 5], spread: 1.2, sky: 1.4, env: 0.55, room: ["#2a1a12", "#fff0dc", "#ffb27a"], from: [0.42, -0.66], to: [0.34, -0.56], move: tile.fall, blur: 0.1, dark: 0.35, light: 1.1 };
  },

  /** A wall full of ideas. Ours is the violet note. */
  notes(scene) {
    const sheet = (bend, twist) => {
      const g = new THREE.PlaneGeometry(1, 1, 18, 18);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const [x, y] = [p.getX(i), p.getY(i)];
        const k = Math.max(0, 0.36 - y);
        p.setXYZ(i, x, y + k * k * bend * 0.12, k * k * bend * (0.34 + twist * x * 0.5) + 0.008);
      }
      g.computeVertexNormals();
      return g;
    };
    const paper = (color, ink, sketch) =>
      drawn(384, 384, (x, w) => {
        x.fillStyle = color;
        x.fillRect(0, 0, w, w);
        const shade = x.createLinearGradient(0, 0, 0, w);
        shade.addColorStop(0, "rgb(0 0 0 / .07)");
        shade.addColorStop(0.2, "rgb(0 0 0 / 0)");
        x.fillStyle = shade;
        x.fillRect(0, 0, w, w);
        x.strokeStyle = x.fillStyle = ink;
        x.lineWidth = 9;
        x.lineCap = x.lineJoin = "round";
        sketch(x);
      });
    const box = (x, ...r) => (x.beginPath(), x.roundRect(...r), x.stroke());
    const line = (x, ...p) => (x.beginPath(), p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))), x.stroke());
    const SKETCH = [
      (x) => (box(x, 70, 80, 244, 200, 22), line(x, [70, 134], [314, 134]), line(x, [104, 180], [240, 180]), line(x, [104, 222], [190, 222])),
      (x) => (box(x, 74, 130, 236, 116, 58), x.beginPath(), x.arc(252, 188, 38, 0, 7), x.fill()),
      (x) => (line(x, [70, 290], [130, 200], [190, 236], [310, 96]), line(x, [262, 92], [312, 94], [308, 144])),
      (x) => (box(x, 64, 156, 256, 78, 39), x.font = "700 52px Geist", x.fillText("Save", 134, 212)),
      (x) => (x.font = "700 84px Geist", x.fillText("Aa", 76, 176), line(x, [80, 226], [300, 226]), line(x, [80, 268], [220, 268])),
      (x) => (box(x, 74, 78, 104, 104, 20), box(x, 206, 78, 104, 104, 20), box(x, 74, 210, 104, 104, 20), x.beginPath(), x.roundRect(206, 210, 104, 104, 20), x.fill()),
      (x) => (x.beginPath(), x.arc(192, 192, 96, 0, 7), x.stroke(), line(x, [148, 196], [180, 228], [240, 160])),
      (x) => (x.font = "700 60px Geist", x.fillText("ship", 84, 150), x.fillText("it", 84, 214), line(x, [170, 214], [300, 214]), line(x, [264, 180], [302, 214], [264, 248])),
      (x) => [120, 192, 264].forEach((y, i) => (line(x, [70, y], [314, y]), x.beginPath(), x.arc([130, 250, 180][i], y, 20, 0, 7), x.fill())),
      (x) => (box(x, 128, 60, 128, 262, 30), line(x, [160, 110], [224, 110]), line(x, [160, 150], [224, 150]), line(x, [172, 292], [212, 292])),
    ];
    const colors = ["#ff9fc0", "#9cd2ff", "#a6e8c6", "#ffb58c", "#fbf7ee", "#ffe08a", "#cfd0ff"];
    mesh(scene, new THREE.PlaneGeometry(24, 16), mat("#f1efe9", { roughness: 0.9, bumpMap: repeat(bumps(512, 20, 0.7), 5), bumpScale: 0.5 }), [0, 0, -0.03]);
    const looks = SKETCH.flatMap((sketch, i) => [0, 1].map((n) => mat("#ffffff", { map: paper(colors[(i + n * 3) % colors.length], "#26263a", sketch), roughness: 0.85, side: THREE.DoubleSide })));
    let layer = 0;
    around(7, 5, (x, y) => {
      const one = mesh(scene, sheet(between(0.35, 1), between(-1, 1)), looks[(x * 7 + y * 11 + 200) % looks.length], [x * 1.06 + between(-0.05, 0.05) + (y % 2 ? 0.12 : 0), y * 1.05 + between(-0.05, 0.05), 0.004 * (layer++ % 9)]);
      one.rotation.z = between(-0.1, 0.1);
    });
    const ours = mesh(scene, sheet(0.9, 0.5), mat("#ffffff", { roughness: 0.8, side: THREE.DoubleSide, map: paper(VIOLET, "#fff", (x) => write(x, 384, "#ffffff", 1.02)) }));
    ours.scale.setScalar(1.1);
    return { key: 2.5, keyAt: [-6, 7, 6], spread: 1.1, sky: 1.5, env: 0.25, from: [0.34, -0.34], to: [0.26, -0.26], dark: 0.2, light: 1.02, move: (u) => {
      const k = land(Math.max(0, u) * 1.5);
      ours.position.z = 0.03 + Math.max(-0.02, k) * 0.9;
      ours.rotation.set(k * 0.5, 0, -0.05 + k * 0.4);
    } };
  },

  /** A drum machine that plays. */
  pads(scene) {
    const P = 1.16;
    const hues = ["#ff5a3c", "#ff9a2e", "#ff4f8b", "#2fd6a0", "#33a7ff", "#a66bff"];
    mesh(scene, slab(24, 16, 1, 0.1), mat("#17171c", { roughness: 0.5, bumpMap: repeat(bumps(512, 60, 0.9), 8), bumpScale: 0.25 }), [0, 0, -0.17]);
    many(scene, slab(1.04, 1.04, 0.2, 0.2, 0.03), mat("#08080a", { roughness: 0.6 }), around(6, 4, (x, y) => ({ at: [x * P, y * P, -0.13] })));
    // Light comes through the rubber, most of it in the middle.
    const shine = drawn(128, 128, (x) => {
      const g = x.createRadialGradient(64, 64, 6, 64, 64, 84);
      g.addColorStop(0, "#fff");
      g.addColorStop(0.55, "#9a9a9a");
      g.addColorStop(1, "#3a3a3a");
      x.fillStyle = g;
      x.fillRect(0, 0, 128, 128);
    });
    const pads = around(5, 3, (x, y) => {
      const hue = hues[(x * 2 + y * 3 + 60) % hues.length];
      const m = mesh(scene, slab(0.92, 0.92, 0.3, 0.17, 0.05), mat("#3a3a42", { roughness: 0.55, emissive: hue, emissiveMap: shine, emissiveIntensity: 0 }), [x * P, y * P, 0]);
      m.material.color.set(hue).lerp(new THREE.Color("#2a2a30"), 0.72);
      return { m, x, y, on: chance() > 0.45, at: (Math.abs(x) + Math.abs(y)) * 0.07 };
    });
    const tile = mark(scene, { tile: { roughness: 0.5, clearcoat: 0, emissive: VIOLET, emissiveMap: shine, emissiveIntensity: 1 }, ink: { emissive: "#ffffff", emissiveIntensity: 2 }, r: 0.17, size: 1, high: 0.3, drop: 0.35 });
    const lamp = new THREE.PointLight("#7d80ff", 0, 5, 1.8);
    lamp.position.z = 0.7;
    scene.add(lamp);
    return {
      key: 0.8, keyAt: [-6, 8, 5], keyColor: "#cfd8ff", sky: 0.6, skyColor: "#aab4ff", env: 0.45, room: ["#101018", "#cdd6ff", "#ff8f6a"], bloom: 0.3, dark: 0.4, blur: 0.12, from: [-0.6, -0.62], to: [-0.5, -0.52],
      move(u) {
        tile.fall(u);
        const hit = Math.exp(-3 * Math.max(0, u - 0.1));
        tile.children[0].material.emissiveIntensity = 0.7 + 2 * hit;
        lamp.intensity = 3 + 14 * hit;
        // The beat runs outwards.
        for (const { m, on, at } of pads) {
          const s = u - at;
          m.material.emissiveIntensity = (on ? 0.35 : 0.06) + (s > 0 ? 2.1 * Math.exp(-5 * s) * (on ? 1 : 0.4) : 0);
          m.position.z = s > 0 && on ? -0.09 * Math.exp(-6 * s) : 0;
        }
      },
    };
  },

  /** Hand-made wall tiles. No two have the same colour or lie quite flat. */
  glaze(scene) {
    const P = 1.045;
    mesh(scene, new THREE.PlaneGeometry(24, 16), mat("#e9e2d2", { roughness: 0.95, bumpMap: repeat(bumps(512, 40, 0.9), 6), bumpScale: 1 }), [0, 0, -0.07]);
    const wave = repeat(bumps(512, 3, 0.4), 1);
    const glazed = mat("#ffffff", { roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.03, bumpMap: wave, bumpScale: 2.2, envMapIntensity: 1.5 });
    const tones = ["#0e7f74", "#0a6e68", "#11907f", "#0c5f61", "#189b86", "#0b746f", "#2aa991"];
    for (let kind = 0; kind < 4; kind++)
      many(scene, slab(between(0.985, 1.005), between(0.985, 1.005), 0.2, 0.035, 0.03, 4), glazed, around(6, 4, (x, y) => ((x * 3 + y * 5 + 80) % 4 === kind ? { at: [x * P, y * P, between(-0.025, 0.02)], turn: [between(-0.035, 0.035), between(-0.035, 0.035), (Math.PI / 2) * Math.floor(chance() * 4) + between(-0.012, 0.012)], color: pick(tones) } : null)));
    const tile = mark(scene, { tile: { roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03, bumpMap: wave, bumpScale: 1.4, envMapIntensity: 1.3 }, ink: { roughness: 0.1, clearcoat: 1 }, r: 0.05, edge: 0.035, deep: 0.25, high: 0.35 });
    return { key: 2.2, sky: 1.3, env: 0.8, room: ["#3c4a48", "#ffffff", "#ffe7c4"], from: [0.6, -0.5], to: [0.42, -0.42], blur: 0.05, move: tile.fall };
  },

  /** A board of small discs that turn over. */
  discs(scene) {
    const P = 0.131;
    const [w, h] = [56, 32];
    mesh(scene, new THREE.PlaneGeometry(24, 16), mat("#0b0b0d", { roughness: 0.7 }), [0, 0, -0.1]);
    const disc = new THREE.CylinderGeometry(0.058, 0.058, 0.007, 20);
    disc.rotateX(Math.PI / 2);
    const shade = (x, y) => {
      const [a, b] = [Math.abs(x), Math.abs(y)];
      if (a > 5.5 || b > 5.5 || (a > 4.5 && b > 4.5)) return null;
      return ["..........." , "...........", "...........", "..XXX.XXX..", "..XXXXXXX..", "..XX.X.XX..", "..XX.X.XX..", "..XX.X.XX..", "..XX.X.XX..", "...........", "..........."][5 - y]?.[x + 5] === "X" ? "#ffffff" : VIOLET;
    };
    const front = [];
    for (let y = -h; y <= h; y++) for (let x = -w; x <= w; x++) front.push({ x, y, at: [x * P, y * P, 0], ours: shade(x, y), color: shade(x, y) ?? "#ff6a45" });
    const face = mat("#ffffff", { roughness: 0.5, clearcoat: 0.2 });
    const lit = many(scene, disc, face, front);
    const back = many(scene, disc, mat("#1d1d21", { roughness: 0.45 }), front.map((f) => ({ at: f.at })));
    const ring = new THREE.TorusGeometry(0.062, 0.004, 6, 24);
    many(scene, ring, mat("#26262b"), front.map((f) => ({ at: [f.at[0], f.at[1], -0.03] })));
    return {
      key: 2.8, spread: 0.8, sky: 1.2, env: 0.35, from: [0.32, -0.44], to: [0.24, -0.36], blur: 0.05,
      move(u) {
        front.forEach((f, i) => {
          const far = Math.hypot(f.x, f.y);
          // Ours turn first, then a wave runs out over the board.
          const start = f.ours ? far * 0.012 - 0.2 : -0.02 + (far - 6) * 0.017;
          const wave = f.ours ? 1 : Math.sin(far * 0.62 - 1.2) > 0.05 ? 1 : 0;
          const a = Math.PI * (1 - wave * ease((u - start) / 0.28));
          const n = [Math.sin(a) * 0.004, 0, Math.cos(a) * 0.004];
          lit.put(i, { at: [f.at[0] + n[0], f.at[1], n[2]], turn: [0, a, 0] });
          back.put(i, { at: [f.at[0] - n[0], f.at[1], -n[2]], turn: [0, a, 0] });
        });
        lit.fresh();
        back.fresh();
      },
    };
  },

  /** A box of paints, still wet. */
  paints(scene) {
    const P = 1.22;
    mesh(scene, slab(26, 18, 0.5, 0.1), mat("#f3f1ec", { roughness: 0.35, clearcoat: 0.5 }), [0, 0, -0.12]);
    many(scene, slab(1.16, 1.16, 0.3, 0.26, 0.05), mat("#ffffff", { roughness: 0.25, clearcoat: 0.8 }), around(6, 4, (x, y) => ({ at: [x * P, y * P, 0.02] })));
    const wet = [0, 1, 2].map(() => {
      const g = slab(0.98, 0.98, 0.12, 0.2, 0.045, 5);
      return g;
    });
    const swirl = repeat(bumps(512, 3, 0.45, (n, x, y) => 0.5 + 0.5 * Math.sin((Math.hypot(x - 0.5, y - 0.5) * 9 + n * 5 + Math.atan2(y - 0.5, x - 0.5)) * 2)), 1);
    const colors = ["#f0402f", "#ff7a1f", "#ffb400", "#ff5d95", "#d81e5b", "#0fa37f", "#53c26b", "#1573e6", "#3cb4f2", "#0b3f8f", "#7a3b1d", "#f7a98a", "#15151a", "#9adfc4"];
    wet.forEach((g, kind) => many(scene, g, mat("#ffffff", { roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05, bumpMap: swirl, bumpScale: 2.6, envMapIntensity: 1.3 }), around(6, 4, (x, y) => ((x + y * 2 + 60) % 3 === kind ? { at: [x * P, y * P, 0.055], turn: [0, 0, (Math.PI / 2) * Math.floor(chance() * 4)], color: colors[(x * 5 + y * 3 + 140) % colors.length] } : null))));
    mesh(scene, slab(1.16, 1.16, 0.3, 0.26, 0.05), mat("#ffffff", { roughness: 0.25, clearcoat: 0.8 }), [0, 0, 0.02]);
    const tile = mark(scene, { tile: { roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.04, bumpMap: swirl, bumpScale: 1.1 }, ink: { roughness: 0.2, clearcoat: 1 }, deep: 0.14, r: 0.2, size: 0.98, high: 0.45 });
    return { key: 2.4, sky: 1.5, env: 0.55, room: ["#4a4a50", "#ffffff", "#ffe6d0"], from: [-0.5, -0.56], to: [-0.4, -0.46], blur: 0.09, move: (u) => (tile.fall(u), (tile.position.z += 0.07)) };
  },

  /** A circuit board. The tile is the chip that everything runs to. */
  chip(scene) {
    const size = 3072;
    const [wide, high] = [18, 10.5];
    const px = size / wide;
    const paths = [];
    // Lines leave the chip on all four sides and turn off at 45 degrees.
    for (let side = 0; side < 4; side++)
      for (let i = 0; i < 13; i++) {
        const o = (i - 6) * 0.085;
        const bend = 0.95 + Math.abs(i - 6) * 0.075;
        const spread = Math.sign(o) * (0.25 + Math.abs(i - 6) * 0.17) || 0.12;
        const end = between(2.6, 9);
        const turn = ([x, y]) => [[x, y], [-y, x], [-x, -y], [y, -x]][side];
        paths.push([[0.5, o], [bend, o], [bend + Math.abs(spread), o + spread], [end, o + spread]].map(turn));
      }
    const trace = (x, color, width, from = 0, to = 1) => {
      x.strokeStyle = color;
      x.lineWidth = width;
      x.lineJoin = x.lineCap = "round";
      for (const p of paths) {
        x.beginPath();
        const long = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1]));
        const all = long.reduce((a, b) => a + b, 0);
        let d = 0;
        let begun = false;
        long.forEach((l, i) => {
          const [a, b] = [clamp((from * all - d) / l), clamp((to * all - d) / l)];
          if (b > a) {
            const at = (k) => [(p[i][0] + (p[i + 1][0] - p[i][0]) * k + wide / 2) * px, (high / 2 - p[i][1] - (p[i + 1][1] - p[i][1]) * k) * px];
            if (!begun) x.moveTo(...at(a));
            begun = true;
            x.lineTo(...at(b));
          }
          d += l;
        });
        x.stroke();
      }
    };
    const dots = (x, color, r) => {
      x.fillStyle = color;
      for (const p of paths) {
        const [a, b] = p.at(-1);
        x.beginPath();
        x.arc((a + wide / 2) * px, (high / 2 - b) * px, r, 0, 7);
        x.fill();
      }
    };
    const [tw, th] = [size, Math.round(size * (high / wide))];
    const look = drawn(tw, th, (x) => {
      x.fillStyle = "#052c26";
      x.fillRect(0, 0, tw, th);
      trace(x, "#125a48", 15);
      trace(x, "#23906f", 8);
      dots(x, "#e7b65a", 12);
      dots(x, "#0a3b30", 5);
      x.fillStyle = "rgb(235 245 240 / .8)";
      x.font = "600 22px Geist Mono, monospace";
      for (let i = 0; i < 70; i++) x.fillText(`${pick(["R", "C", "U", "L"])}${Math.floor(between(1, 99))}`, chance() * tw, chance() * th);
    });
    const relief = drawn(tw, th, (x) => {
      x.fillStyle = "#444";
      x.fillRect(0, 0, tw, th);
      trace(x, "#999", 10);
      dots(x, "#fff", 11);
    }, false);
    const pulseCanvas = document.createElement("canvas");
    pulseCanvas.width = tw / 2;
    pulseCanvas.height = Math.round(th / 2);
    const pulse = new THREE.CanvasTexture(pulseCanvas);
    pulse.colorSpace = THREE.SRGBColorSpace;
    const board = mesh(scene, new THREE.PlaneGeometry(wide, high), mat("#ffffff", { map: look, bumpMap: relief, bumpScale: 2, roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.35, envMapIntensity: 0.6, emissive: "#ffffff", emissiveMap: pulse, emissiveIntensity: 3 }), [0, 0, -0.24]);
    board.castShadow = false;
    const gold = mat("#f2c066", { metalness: 1, roughness: 0.25, envMapIntensity: 1.6 });
    const pins = [];
    for (let side = 0; side < 4; side++) for (let i = 0; i < 13; i++) {
      const o = (i - 6) * 0.07;
      const [x, y] = [[0.55, o], [-o, 0.55], [-0.55, -o], [o, -0.55]][side];
      pins.push({ at: [x, y, -0.2], size: side % 2 ? [0.036, 0.16, 0.05] : [0.16, 0.036, 0.05] });
    }
    many(scene, new RoundedBoxGeometry(1, 1, 1, 2, 0.12), gold, pins);
    const free = (x, y) => Math.abs(x) > 1.35 || Math.abs(y) > 1.35;
    const spots = [];
    for (let i = 0; i < 2500 && spots.length < 130; i++) {
      const [x, y] = [Math.round(between(-7.5, 7.5) * 4) / 4, Math.round(between(-4.5, 4.5) * 4) / 4];
      if (free(x, y) && spots.every((s) => Math.hypot(s[0] - x, s[1] - y) > 0.62)) spots.push([x, y]);
    }
    const lie = (list, geometry, material, z) => list.length && many(scene, geometry, material, list.map(([x, y], i) => ({ at: [x, y, z], turn: [0, 0, i % 2 ? Math.PI / 2 : 0] })));
    lie(spots.filter((_, i) => i % 5 < 2), slab(0.3, 0.15, 0.1, 0.02, 0.015), mat("#c9a27a", { roughness: 0.5 }), -0.13);
    lie(spots.filter((_, i) => i % 5 < 2), slab(0.38, 0.13, 0.07, 0.02, 0.015), mat("#dfe3ea", { metalness: 1, roughness: 0.3 }), -0.16);
    lie(spots.filter((_, i) => i % 5 === 2), slab(0.5, 0.4, 0.14, 0.03, 0.02), mat("#141416", { roughness: 0.45 }), -0.1);
    lie(spots.filter((_, i) => i % 5 === 3), new THREE.CylinderGeometry(0.17, 0.17, 0.34, 30).rotateX(Math.PI / 2), mat("#cfd5de", { metalness: 1, roughness: 0.22 }), -0.07);
    lie(spots.filter((_, i) => i % 5 === 4), slab(0.24, 0.24, 0.12, 0.03, 0.02), mat("#e8e4da", { roughness: 0.4 }), -0.12);
    const tile = mark(scene, { tile: { roughness: 0.4, clearcoat: 0.4 }, deep: 0.22, r: 0.12, edge: 0.025, high: 0.18, drop: 0.7 });
    const pen = pulseCanvas.getContext("2d");
    let old = -1;
    return {
      key: 2.4, sky: 1.2, env: 0.55, room: ["#1d2b2a", "#eafff6", "#9fb4ff"], bloom: 0.22, dark: 0.4, blur: 0.12, from: [0.46, -0.6], to: [0.34, -0.5],
      move(u) {
        tile.fall(u);
        // Drawn once for every sixth of a frame is enough.
        const step = Math.floor(u * 120);
        if (step === old) return;
        old = step;
        pen.setTransform(1, 0, 0, 1, 0, 0);
        pen.fillStyle = "#000";
        pen.fillRect(0, 0, pulseCanvas.width, pulseCanvas.height);
        pen.setTransform(0.5, 0, 0, 0.5, 0, 0);
        const head = clamp((u - 0.12) / 0.75) * 1.3;
        trace(pen, "#2b2f9a", 12, Math.max(0, head - 0.55), Math.min(1, head));
        trace(pen, "#9da0ff", 7, Math.max(0, head - 0.22), Math.min(1, head));
        pulse.needsUpdate = true;
      },
    };
  },

  /** A jumper. The tile is knitted in. */
  knit(scene) {
    const [px, py] = [0.112, 0.098];
    const [w, h] = [56, 34];
    const yarn = repeat(drawn(128, 128, (x) => {
      x.fillStyle = "#555";
      x.fillRect(0, 0, 128, 128);
      x.lineWidth = 9;
      for (let i = -8; i < 16; i++) {
        x.strokeStyle = i % 2 ? "#eee" : "#888";
        x.beginPath();
        x.moveTo(i * 16, 0);
        x.lineTo(i * 16 + 90, 128);
        x.stroke();
      }
    }, false), 2, 1.4);
    const leg = new THREE.CapsuleGeometry(0.036, 0.082, 4, 10);
    const wool = mat("#ffffff", { roughness: 0.95, bumpMap: yarn, bumpScale: 3, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color("#8a8a94") });
    const cream = "#f3ead9";
    const letterRows = ["...XX.XX...", "..XXXXXXX..", "..XX.X.XX..", "..XX.X.XX..", "..XX.X.XX..", "..XX.X.XX.."];
    const tone = (x, y) => {
      const [a, b] = [Math.abs(x), Math.abs(y)];
      // Ten rows high and nine wide is a square, because a stitch is wider than high.
      if (a <= 4 && b <= 5 && !(a === 4 && b === 5)) return letterRows[2 - y + 1]?.[x + 5] === "X" ? "#ffffff" : VIOLET;
      if (a <= 6 && b <= 7) return cream;
      const row = ((y % 26) + 26) % 26;
      const col = ((x % 12) + 12) % 12;
      if (row === 9 || row === 17) return "#1d2a5b";
      if (row > 9 && row < 17) {
        const d = Math.abs(row - 13);
        return Math.abs(col - 6) + d <= 3 ? (Math.abs(col - 6) + d <= 1 ? cream : "#f0563a") : (col + row) % 6 === 0 ? cream : "#1d2a5b";
      }
      if (row === 6 || row === 20) return x % 2 ? "#f0563a" : cream;
      if ((row === 3 || row === 23) && col % 4 === 0) return "#0f8f74";
      if ((row === 0) && col % 6 === 3) return VIOLET;
      return cream;
    };
    const list = [];
    const places = [];
    for (let y = -h; y <= h; y++) for (let x = -w; x <= w; x++) for (const side of [-1, 1]) {
      const color = new THREE.Color(tone(x, y)).multiplyScalar(between(0.9, 1.06));
      const one = { at: [x * px + side * 0.027 + between(-0.003, 0.003), y * py, 0], turn: [0.16, 0, side * -0.44 + between(-0.04, 0.04)], color };
      places.push(one);
      list.push(one);
    }
    const all = many(scene, leg, wool, list);
    mesh(scene, new THREE.PlaneGeometry(24, 16), mat("#8d8474", { roughness: 1 }), [0, 0, -0.32]);
    return {
      key: 3, keyAt: [-7, 6, 5], spread: 1, sky: 1.35, env: 0.2, from: [-0.36, -0.44], to: [-0.28, -0.34], blur: 0.07, dark: 0.32, light: 1.08,
      move(u) {
        // The cloth moves as if something landed on it.
        places.forEach((one, i) => {
          const far = Math.hypot(one.at[0], one.at[1]);
          const s = u * 1.4 - far * 0.13;
          const z = 0.09 * Math.sin(one.at[0] * 0.9 + 0.6) * Math.cos(one.at[1] * 0.8) + (s > 0 ? -0.13 * Math.exp(-5 * s) * Math.sin(s * 13) * Math.exp(-far * 0.35) : 0);
          all.put(i, { ...one, at: [one.at[0], one.at[1], z] });
        });
        all.fresh();
      },
    };
  },

  /** A puzzle that solves itself, row by row. */
  puzzle(scene) {
    const colors = ["#f4412f", "#ff8a1f", "#ffd02e", "#1fa968", "#1f73e8", "#ffffff"];
    const body = new RoundedBoxGeometry(0.985, 0.985, 0.985, 4, 0.09);
    const black = mat("#0e0e11", { roughness: 0.3, clearcoat: 0.6 });
    const sticker = slab(0.86, 0.86, 0.03, 0.17, 0.012, 3);
    const skin = mat("#ffffff", { roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08 });
    const rows = [];
    for (let y = -5; y <= 5; y++) {
      const row = new THREE.Group();
      row.position.set(0, y, -0.5);
      many(row, body, black, Array.from({ length: 17 }, (_, i) => ({ at: [i - 8, 0, 0] })));
      const faces = [];
      for (let i = -8; i <= 8; i++) for (let side = 0; side < 4; side++) {
        if (!y && !i && !side) continue;
        const a = (side * Math.PI) / 2;
        faces.push({ at: [i, Math.sin(-a) * 0.507 * -1, Math.cos(a) * 0.507], turn: [-a, 0, 0], color: pick(colors) });
      }
      many(row, sticker, skin, faces);
      scene.add(row);
      rows.push({ row, y, way: y % 2 ? 1 : -1, at: 0.04 + Math.abs(y) * 0.1 });
    }
    const g = new THREE.Group();
    mesh(g, slab(0.88, 0.88, 0.03, 0.17, 0.012, 3), mat(VIOLET, { roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 }), [0, 0, 0.012]);
    letter(g, mat("#ffffff", { roughness: 0.2 }), 0.012, 0.25, 0.92);
    scene.add(g);
    return { key: 2.5, sky: 1.4, env: 0.6, room: ["#2c2c34", "#ffffff", "#c9d2ff"], from: [0.44, -0.5], to: [0.32, -0.4], blur: 0.1, dark: 0.3, move: (u) => {
      for (const { row, y, way, at } of rows) if (y) row.rotation.x = way * (Math.PI / 2) * spring((u - at) / 0.75);
    } };
  },

  /** Wooden letters on a board. The m in "make" is ours. */
  letters(scene) {
    const P = 1.06;
    mesh(scene, new THREE.PlaneGeometry(24, 16), mat("#1c4f8f", { roughness: 0.95, bumpMap: repeat(bumps(512, 60, 0.9), 7), bumpScale: 0.8, sheen: 0.6, sheenColor: new THREE.Color("#5f94d8") }), [0, 0, -0.26]);
    many(scene, slab(0.98, 0.98, 0.03, 0.08, 0.008, 2), mat("#ffffff", { roughness: 0.95 }), around(7, 4, (x, y) => ({ at: [x * P, y * P, -0.235], color: (x * y) % 3 === 0 && (x + y) % 2 === 0 ? "#e8745a" : (x + y) % 4 === 0 ? "#8cc3ee" : "#2a62a6" })));
    const put = {};
    const word = (text, x, y, dx, dy) => [...text].forEach((c, i) => (put[`${x + dx * i},${y + dy * i}`] = c));
    word("make", 0, 0, 1, 0);
    word("form", 0, 3, 0, -1);
    word("studio", -5, 2, 1, 0);
    word("tabs", -4, 2, 0, -1);
    word("app", 1, 0, 0, -1);
    word("ship", -2, -2, 1, 0);
    word("edit", 3, 0, 0, -1);
    word("grid", 2, 2, 1, 0);
    word("icon", 4, 2, 0, -1);
    delete put["4,2"];
    word("grid", 2, 2, 1, 0);
    for (const k of ["4,1", "4,0", "4,-1"]) delete put[k];
    delete put["0,0"];
    const wood = (c) =>
      drawn(256, 256, (x) => {
        x.fillStyle = pick(["#e9c795", "#e2bb84", "#efd1a4"]);
        x.fillRect(0, 0, 256, 256);
        const lean = between(-0.15, 0.15);
        const start = between(0, 99);
        for (let i = 0; i < 70; i++) {
          x.strokeStyle = `rgb(120 70 25 / ${between(0.05, 0.22)})`;
          x.lineWidth = between(0.6, 3.4);
          x.beginPath();
          for (let y = -10; y <= 266; y += 16) x.lineTo(i * 4.2 + Math.sin(y * 0.014 + i * 0.09 + start) * 9 + y * lean - 10, y);
          x.stroke();
        }
        x.fillStyle = "#33190a";
        x.font = "700 172px Geist";
        x.textAlign = "center";
        x.fillText(c, 128, 128 + (/[gpqy]/.test(c) ? 32 : /[aemnosruxcvwz]/.test(c) ? 48 : 60));
        x.font = "600 34px Geist";
        x.fillText(String({ a: 1, e: 1, i: 1, o: 1, s: 1, t: 1, r: 1, d: 2, m: 3, p: 3, b: 3, f: 4, h: 4, u: 1, k: 5, g: 2 }[c] ?? 1), 220, 232);
      });
    const cut = slab(1, 1, 0.24, 0.12, 0.035, 5);
    for (const [k, c] of Object.entries(put)) {
      const [x, y] = k.split(",").map(Number);
      const m = mesh(scene, cut, mat("#ffffff", { map: wood(c), roughness: 0.45, clearcoat: 0.25, clearcoatRoughness: 0.4 }), [x * P + between(-0.012, 0.012), y * P + between(-0.012, 0.012), 0]);
      m.rotation.z = between(-0.025, 0.025);
    }
    const tile = mark(scene, { tile: { roughness: 0.25, clearcoat: 0.8 }, deep: 0.24, r: 0.12, edge: 0.035, high: 0.12 });
    return { key: 2.7, keyAt: [-6, 6, 7], spread: 1.3, sky: 1.35, env: 0.35, room: ["#2b2a30", "#fff3df", "#c9d6ff"], from: [-0.46, -0.62], to: [-0.36, -0.52], blur: 0.1, move: tile.fall };
  },
};
