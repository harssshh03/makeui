// The pictures people see when they share a link. The front page is the name, laid out on a table in things.
// Every shelf has a thing of its own on the right, and room for words on the left.
import * as THREE from "three";
import { Font } from "three/addons/loaders/FontLoader.js";
import { TTFLoader } from "three/addons/loaders/TTFLoader.js";
import { between, bumps, drawn, glyph, many, mat, mesh, pick, repeat, round, shades, slab } from "/src/worlds.js";

const font = new Font(await new TTFLoader().loadAsync("/font/geist-semibold.ttf"));
const SIZE = 2;

/** The shape of a letter, standing on y = 0 with its middle at x = 0, and a test for what lies in it. */
function letter(c) {
  const shapes = font.generateShapes(c, SIZE);
  const parts = shapes.map((s) => s.extractPoints(20));
  const xs = parts.flatMap(({ shape }) => shape.map((p) => p.x));
  const shift = (Math.min(...xs) + Math.max(...xs)) / 2;
  const within = (line, x, y) => {
    let is = false;
    for (let i = 0, j = line.length - 1; i < line.length; j = i++) {
      const [a, b] = [line[i], line[j]];
      if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) is = !is;
    }
    return is;
  };
  const one = (x, y) => parts.some(({ shape, holes }) => within(shape, x + shift, y) && !holes.some((hole) => within(hole, x + shift, y)));
  /** Is the point in the letter, with `room` around it? Less than nothing lets it stand out over the edge. */
  const inside = (x, y, room = 0) => {
    const ring = Array.from({ length: 16 }, (_, i) => one(x + Math.cos((i * Math.PI) / 8) * Math.abs(room), y + Math.sin((i * Math.PI) / 8) * Math.abs(room)));
    return room < 0 ? one(x, y) || ring.some(Boolean) : one(x, y) && ring.every(Boolean);
  };
  /** The letter as a block. `fat` makes it wider all round, `edge` is how soft its edge is. The top is at `top`. */
  const block = (deep, fat, edge, top) => {
    const g = new THREE.ExtrudeGeometry(shapes, { depth: Math.max(0.01, deep - 2 * edge), bevelEnabled: true, bevelThickness: edge, bevelSize: edge, bevelOffset: fat - edge, bevelSegments: 10, curveSegments: 24 });
    g.translate(-shift, 0, top - deep + edge);
    return round(g);
  };
  return { inside, block };
}
const group = (scene, x, y = 0, turn = 0) => {
  const g = new THREE.Group();
  // A little into the table, so that no light gets under it.
  g.position.set(x, y, -0.035);
  g.rotation.z = turn;
  scene.add(g);
  return g;
};
const tube = (scene, points, r, material, closed) => mesh(scene, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), closed, "catmullrom", 0.5), points.length * 14, r, 10, closed), material);
const table = (scene, color) => mesh(scene, new THREE.PlaneGeometry(60, 40), mat(color, { roughness: 0.9, bumpMap: repeat(bumps(512, 90, 0.9), 14), bumpScale: 0.25 }), [0, 0, 0]);
const shiny = { roughness: 0.32, clearcoat: 0.4, clearcoatRoughness: 0.15, envMapIntensity: 0.7 };

/* ---------- the things ---------- */

function logo(scene, x, y, wide, turn) {
  const g = group(scene, x, y, turn);
  g.scale.setScalar(wide);
  g.position.z = 0.34 * wide - 0.04;
  mesh(g, slab(1, 1, 0.34, 0.3, 0.06, 12), mat("#ffffff", { map: shades("#a7aafc", "#5c61ec"), roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.05 }));
  glyph(g, mat("#ffffff", { roughness: 0.3, clearcoat: 0.6 }), -0.004, 0.07, 1, 0.018);
}
/** Knitted, with the end of the wool still on it. */
function wool(scene, x, y, turn) {
  const g = group(scene, x, y, turn);
  g.scale.setScalar(0.93);
  const { inside, block } = letter("a");
  const [px, py] = [0.083, 0.073];
  const yarn = repeat(drawn(128, 128, (pen) => {
    pen.fillStyle = "#555";
    pen.fillRect(0, 0, 128, 128);
    pen.lineWidth = 9;
    for (let i = -8; i < 16; i++) {
      pen.strokeStyle = i % 2 ? "#eee" : "#888";
      pen.beginPath();
      pen.moveTo(i * 16, 0);
      pen.lineTo(i * 16 + 90, 128);
      pen.stroke();
    }
  }, false), 2, 1.4);
  const soft = (color) => mat(color, { roughness: 0.95, bumpMap: yarn, bumpScale: 3, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color("#8a8a94") });
  mesh(g, block(0.2, 0.01, 0.08, 0.2), soft("#e9dcc6"));
  const rows = ["#f3ead9", "#f3ead9", "#f0563a", "#f0563a", "#f3ead9", "#f3ead9", "#f3ead9", "#1d2a5b", "#f3ead9", "#f3ead9", "#f3ead9", "#f0563a", "#f0563a", "#f3ead9", "#f3ead9"];
  const list = [];
  for (let j = -2; j < 18; j++) for (let i = -9; i <= 9; i++) {
    const [u, v] = [i * px, 0.02 + j * py];
    if (!inside(u, v, -0.026)) continue;
    for (const side of [-1, 1]) list.push({ at: [u + side * 0.02, v, 0.235 + between(-0.004, 0.004)], turn: [0.16, 0, side * -0.44 + between(-0.05, 0.05)], color: new THREE.Color(rows[(j + 15) % 15]).multiplyScalar(between(0.92, 1.05)) });
  }
  many(g, new THREE.CapsuleGeometry(0.028, 0.062, 4, 10), soft("#ffffff"), list);
  tube(g, [[0.42, 0.1, 0.2], [0.56, -0.02, 0.06], [0.5, -0.3, 0.035], [0.1, -0.42, 0.035], [-0.22, -0.62, 0.035], [0.02, -0.86, 0.05], [0.26, -0.66, 0.09], [0.0, -0.5, 0.035], [-0.5, -0.56, 0.035], [-0.95, -0.86, 0.035]], 0.026, soft("#f3ead9"));
}
const brick = (scene, wide, high, color, [x, y, z], turn = 0, P = 0.3) => {
  const g = group(scene, x, y, turn);
  g.position.z = z - 0.03;
  const plastic = mat(color, shiny);
  mesh(g, slab(wide * P - 0.008, high * P - 0.008, P * 1.2, P * 0.07, P * 0.045, 4), plastic, [0, 0, P * 1.2]);
  many(g, new THREE.CylinderGeometry(P * 0.3, P * 0.305, P * 0.22, 40), plastic, Array.from({ length: wide * high }, (_, i) => ({ at: [((i % wide) - (wide - 1) / 2) * P, (Math.floor(i / wide) - (high - 1) / 2) * P, P * 1.29], turn: [Math.PI / 2, 0, 0] })));
  return g;
};
/** The plastic that hurts when you step on it. */
function toy(scene, x, y, turn) {
  const g = group(scene, x, y, turn);
  const { inside, block } = letter("k");
  const plastic = mat("#17b183", shiny);
  mesh(g, block(0.3, 0.035, 0.022, 0.3), plastic);
  const P = 0.158;
  const studs = [];
  for (let j = 0; j < 12; j++) for (let i = -4; i <= 4; i++) {
    const at = [-0.342 + (i + 0) * P, 0.075 + j * P, 0.32];
    if (inside(at[0], at[1], 0.032)) studs.push({ at, turn: [Math.PI / 2, 0, 0] });
  }
  many(g, new THREE.CylinderGeometry(0.054, 0.055, 0.06, 36), plastic, studs);
}
/** Dough, icing and too many sprinkles. */
function sweet(scene, x, y, turn) {
  const g = group(scene, x, y, turn);
  const { inside, block } = letter("e");
  mesh(g, block(0.3, 0.06, 0.13, 0.3), mat("#d9964f", { roughness: 0.75, bumpMap: repeat(bumps(512, 12, 0.7), 1), bumpScale: 0.7 }));
  mesh(g, block(0.16, 0.03, 0.07, 0.355), mat("#ff8dbb", { roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06 }));
  const colors = ["#ffffff", "#ffd23f", "#6c70f1", "#2fc6a0", "#ff5a3c", "#3fa7f5"];
  const some = [];
  for (let i = 0; i < 4000 && some.length < 74; i++) {
    const [u, v] = [between(-0.7, 0.7), between(-0.1, 1.2)];
    if (inside(u, v, 0.045) && some.every((s) => Math.hypot(s.at[0] - u, s.at[1] - v) > 0.082)) some.push({ at: [u, v, 0.362], turn: [0, 0, between(0, 3.14)], color: pick(colors) });
  }
  const loose = Array.from({ length: 11 }, () => ({ at: [between(-0.7, 0.9), between(-0.95, -0.2), 0.016], turn: [0, 0, between(0, 3.14)], color: pick(colors) }));
  many(g, new THREE.CapsuleGeometry(0.016, 0.056, 4, 10), mat("#ffffff", { roughness: 0.3, clearcoat: 0.6 }), [...some, ...loose]);
}
/** A magnet, and what it has caught. */
function magnet(scene, x, y, turn, tall = 1.1, paint = "#ee3b2c") {
  const g = group(scene, x, y, turn);
  const [R, r, tip] = [0.52, 0.215, 0.26];
  const arch = (from, to, bend) => {
    const s = new THREE.Shape();
    if (bend) {
      s.moveTo(-R, to);
      s.lineTo(-R, R);
      s.absarc(0, R, R, Math.PI, 0, false);
      s.lineTo(R, to);
      s.lineTo(r, to);
      s.lineTo(r, R);
      s.absarc(0, R, r, 0, Math.PI, true);
      s.lineTo(-r, to);
    }
    return s;
  };
  const cast = (shape) => {
    const e = 0.035;
    const made = new THREE.ExtrudeGeometry(shape, { depth: 0.32 - 2 * e, bevelEnabled: true, bevelThickness: e, bevelSize: e, bevelOffset: -e, bevelSegments: 8, curveSegments: 60 });
    made.translate(0, 0, e);
    return round(made);
  };
  mesh(g, cast(arch(0, tall - tip, true)), mat(paint, { roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.06 }));
  const steel = mat("#f3f4f8", { metalness: 0.7, roughness: 0.34, envMapIntensity: 1.5 });
  for (const side of [-1, 1]) mesh(g, slab(R - r, tip, 0.32, 0.035, 0.03, 6), steel, [(side * (R + r)) / 2, tall - tip / 2, 0.32]);
  return g;
}
function clip(scene, x, y, turn, size = 1, z = 0.02) {
  const g = group(scene, x, y, turn);
  g.position.z = z;
  g.scale.setScalar(size);
  const path = [[0.055, -0.1], [0.055, 0.12], [0.035, 0.17], [0, 0.185], [-0.035, 0.17], [-0.055, 0.12], [-0.055, -0.14], [-0.03, -0.19], [0.015, -0.205], [0.06, -0.19], [0.085, -0.14], [0.085, 0.16], [0.06, 0.215], [0.015, 0.235], [-0.05, 0.225], [-0.085, 0.16], [-0.085, -0.06]];
  tube(g, path.map(([a, b]) => [a, b, 0]), 0.0115, mat("#c9ced9", { metalness: 1, roughness: 0.2, envMapIntensity: 1.6 }));
}
/** A pencil with a pin for its dot. */
function pencil(scene, x, y, turn) {
  const g = group(scene, x, y, turn);
  const [R, long] = [0.155, 0.62];
  const stick = (r1, r2, h, sides, at, material) => {
    const m = mesh(g, new THREE.CylinderGeometry(r1, r2, h, sides, 1, false, sides === 6 ? Math.PI / 6 : 0), material, [0, at + h / 2, R * 0.9]);
    return m;
  };
  const flat = (color, more) => mat(color, { flatShading: true, roughness: 0.35, clearcoat: 0.7, clearcoatRoughness: 0.12, ...more });
  stick(0.045, 0.006, 0.09, 40, 0, mat("#2b2b33", { roughness: 0.45 }));
  stick(R * 0.94, 0.045, 0.24, 40, 0.09, mat("#ecc794", { roughness: 0.7 }));
  stick(R, R, long - 0.2, 6, 0.33, flat("#ffbf1f"));
  stick(R * 0.98, R * 0.98, 0.15, 48, long + 0.13, mat("#dfe2ea", { metalness: 1, roughness: 0.25, envMapIntensity: 1.4 }));
  for (const k of [0.03, 0.075, 0.12]) mesh(g, new THREE.TorusGeometry(R * 0.985, 0.008, 8, 48), mat("#c4c8d2", { metalness: 1, roughness: 0.25 }), [0, long + 0.13 + k, R * 0.9]).rotation.x = Math.PI / 2;
  stick(R * 0.86, R * 0.92, 0.16, 48, long + 0.28, mat("#ff8f9d", { roughness: 0.85 }));
  const pin = mat("#6c70f1", { roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05 });
  const turned = [[0, 0], [0.165, 0], [0.17, 0.015], [0.165, 0.035], [0.1, 0.055], [0.08, 0.09], [0.078, 0.22], [0.1, 0.27], [0.15, 0.29], [0.158, 0.31], [0.15, 0.335], [0, 0.34]].map(([a, b]) => new THREE.Vector2(a, b));
  const dot = mesh(scene, new THREE.LatheGeometry(new THREE.SplineCurve(turned).getPoints(90), 64), pin, [x + 0.03, y + 1.45, -0.02]);
  dot.rotation.x = Math.PI / 2;
}

/* ---------- the pictures ---------- */

const light = { key: 3.1, keyAt: [-6, 6.5, 6.5], keyColor: "#fff3e2", spread: 0.75, sky: 1.35, skyColor: "#e6eaff", env: 0.42, room: ["#5a5c68", "#ffffff", "#ffe9d6"], bloom: 0.02, dark: 0.1, near: 1, lift: 0.25, units: 7.7 };
const still = (more) => ({ ...light, to: more.from, ...more });

export const PICTURES = {
  home(scene) {
    table(scene, "#c3c6fb");
    const y = -0.4;
    logo(scene, -3.42, y + 0.55, 1.24, 0.07);
    wool(scene, -1.93, y, 0.03);
    toy(scene, -0.36, y, -0.04);
    sweet(scene, 1.3, y, 0.05);
    magnet(scene, 2.73, y - 0.02, -0.06);
    pencil(scene, 3.74, y - 0.02, -0.04);
    for (const [a, b, c] of [[2.48, 1.04, 0.5], [3.16, 1.02, -0.35], [3.24, 1.36, 1.2], [2.6, 1.44, -0.7], [2.9, 1.68, 0.2]]) clip(scene, a, b, c);
    brick(scene, 2, 2, "#ffcf33", [-0.45, -1.42, 0], 0.5, 0.19);
    brick(scene, 2, 1, "#3f9bf0", [0.2, -1.16, 0], -0.3, 0.19);
    brick(scene, 1, 1, "#f4533a", [0.12, -1.6, 0], 0.2, 0.19);
    return still({ from: [0.08, -0.46], blur: 0.05, units: 9.15 });
  },
  /** One piece. */
  component(scene) {
    table(scene, "#b9bcfb");
    brick(scene, 2, 4, "#6c70f1", [1.95, -0.28, 0], -0.62, 0.64);
    return still({ from: [0.2, -0.62], blur: 0.06 });
  },
  /** A few pieces that hold together. */
  block(scene) {
    table(scene, "#ffc3ab");
    const P = 0.42;
    const g = group(scene, 1.95, -0.5, 0.42);
    const up = P * 1.2;
    brick(g, 4, 2, "#f4533a", [0, -P, 0.03], 0, P);
    brick(g, 2, 2, "#ffffff", [-P, P, 0.03], 0, P);
    brick(g, 2, 2, "#ffcf33", [P, P, 0.03], 0, P);
    brick(g, 2, 4, "#6c70f1", [-P, 0, up + 0.06], 0, P);
    brick(g, 2, 2, "#17b183", [P, -P, up + 0.06], 0, P);
    brick(g, 2, 2, "#ff8fb8", [-P, P, 2 * up + 0.09], 0, P);
    return still({ from: [0.2, -0.66], blur: 0.06 });
  },
  /** A whole screen, built stud by stud. */
  screen(scene) {
    table(scene, "#a9e3cd");
    const P = 0.27;
    const g = group(scene, 1.95, -0.05, 0.16);
    const put = (wide, high, color, col, row) => brick(g, wide, high, color, [(col + wide / 2 - 5) * P, (4 - row - high / 2) * P, 0.03], 0, P);
    put(10, 1, "#22222b", 0, 0);
    put(2, 7, "#6c70f1", 0, 1);
    put(8, 7, "#ffffff", 2, 1);
    const top = (wide, high, color, col, row) => brick(g, wide, high, color, [(col + wide / 2 - 5) * P, (4 - row - high / 2) * P, P * 1.2 + 0.03], 0, P);
    top(1, 1, "#ff5f57", 0, 0);
    top(1, 1, "#febc2e", 1, 0);
    top(1, 1, "#28c840", 2, 0);
    top(3, 2, "#ff8fb8", 3, 2);
    top(3, 2, "#ffcf33", 6, 2);
    top(1, 1, "#3f9bf0", 3, 6);
    top(1, 2, "#3f9bf0", 5, 5);
    top(1, 3, "#3f9bf0", 7, 4);
    return still({ from: [0.2, -0.6], blur: 0.06 });
  },
  /** Something that pulls the pieces in by itself. */
  ai(scene) {
    table(scene, "#33316e");
    const g = magnet(scene, 2.1, -1.35, 0.1, 1.25);
    g.scale.setScalar(1.5);
    brick(scene, 2, 1, "#ffcf33", [1.32, 0.72, 0.05], 0.35, 0.3);
    brick(scene, 2, 2, "#17b183", [2.4, 0.86, 0.05], -0.25, 0.3);
    brick(scene, 1, 1, "#ff8fb8", [1.86, 0.98, 0], 0.7, 0.3);
    brick(scene, 1, 2, "#6c70f1", [1.05, 1.24, 0], -0.5, 0.3);
    brick(scene, 1, 1, "#ffffff", [2.98, 1.3, 0], 0.3, 0.3);
    brick(scene, 1, 1, "#3f9bf0", [1.95, 1.5, 0], 0.2, 0.3);
    return still({ from: [0.16, -0.5], blur: 0.06, key: 3.6, sky: 1.7 });
  },
};
