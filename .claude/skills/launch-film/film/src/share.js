// The pictures people see when they share a link. The front page is a mouse pointer that comes out of a mouse hole.
// Every shelf has a thing of its own on the right, and room for words on the left.
import * as THREE from "three";
import { cast } from "/src/cast.js";
import { bumps, glyph, many, mat, mesh, repeat, round, shades, slab } from "/src/worlds.js";

const group = (scene, x, y = 0, turn = 0) => {
  const g = new THREE.Group();
  // A little into the table, so that no light gets under it.
  g.position.set(x, y, -0.035);
  g.rotation.z = turn;
  scene.add(g);
  return g;
};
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
const brick = (scene, wide, high, color, [x, y, z], turn = 0, P = 0.3) => {
  const g = group(scene, x, y, turn);
  g.position.z = z - 0.03;
  const plastic = mat(color, shiny);
  mesh(g, slab(wide * P - 0.008, high * P - 0.008, P * 1.2, P * 0.07, P * 0.045, 4), plastic, [0, 0, P * 1.2]);
  many(g, new THREE.CylinderGeometry(P * 0.3, P * 0.305, P * 0.22, 40), plastic, Array.from({ length: wide * high }, (_, i) => ({ at: [((i % wide) - (wide - 1) / 2) * P, (Math.floor(i / wide) - (high - 1) / 2) * P, P * 1.29], turn: [Math.PI / 2, 0, 0] })));
  return g;
};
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
/* ---------- the mouse hole ---------- */

await document.fonts.add(await new FontFace("Kit", "url(/font/geist-semibold.ttf)").load());
/** Letters for the pen, with their middle at 0 and standing on y = low. `fat` makes them wider all round. */
const type = (text, em, low = 0, fat = 0) => (pen) => {
  pen.save();
  pen.scale(em / 100, -em / 100);
  pen.font = "600 100px Kit";
  pen.lineJoin = pen.lineCap = "round";
  const m = pen.measureText(text);
  const x = (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2;
  pen.fillText(text, x, (-low / em) * 100);
  if (fat) {
    pen.lineWidth = (fat * 200) / em;
    pen.strokeText(text, x, (-low / em) * 100);
  }
  pen.restore();
};
/** A shape for the pen, with a line around it that makes its corners round. */
const path = (draw, wide = 0.1) => (pen) => {
  pen.lineJoin = pen.lineCap = "round";
  pen.lineWidth = wide;
  pen.beginPath();
  draw(pen);
};
/** The pointer everybody knows: dark, with a white rim. About 1.2 high before `size`, its top at z = 0. */
function pointer(scene, [x, y, z], turn, size) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.z = turn;
  g.scale.setScalar(size);
  scene.add(g);
  const shape = (wide) => path((p) => {
    [[-0.36, 0.56], [-0.36, -0.4], [-0.12, -0.2], [0.06, -0.58], [0.24, -0.5], [0.08, -0.13], [0.4, -0.1]].forEach(([a, b], i) => (i ? p.lineTo(a, b) : p.moveTo(a, b)));
    p.closePath();
    p.fill();
    p.stroke();
  }, wide);
  mesh(g, cast(shape(0.3), { room: 2, tall: 0.24, side: 0.07, up: 0.07, px: 420, calm: 120 }), mat("#ffffff", { roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 }), [0, 0, 0]);
  mesh(g, cast(shape(0.08), { room: 2, tall: 0.1, side: 0.06, up: 0.045, px: 420, calm: 120 }), mat("#17171f", { roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 }), [0, 0, 0.04]);
  return g;
}
const word = (scene, text, em, [x, y, z], material, more = {}) => mesh(scene, cast(type(text, em, -em * 0.27, more.fat ?? 0.03), { room: text.length * em * 0.66 + 0.6, tall: 0.3, side: 0.11, up: 0.11, px: 200, ...more }), material, [x, y, z]);

/** The front page: a mouse has come out of its hole, and it wants the tile. */
function hole(scene) {
  const FLOOR = -1.62;
  const [X, R, TOP] = [3.15, 0.82, -0.12];
  const arch = new THREE.Shape();
  [[-9, FLOOR], [X - R, FLOOR], [X - R, TOP]].forEach(([x, y], i) => (i ? arch.lineTo(x, y) : arch.moveTo(x, y)));
  arch.absarc(X, TOP, R, Math.PI, 0, true);
  [[X + R, FLOOR], [9, FLOOR], [9, 8], [-9, 8]].forEach(([x, y]) => arch.lineTo(x, y));
  mesh(scene, new THREE.ExtrudeGeometry(arch, { depth: 0.55, bevelEnabled: false, curveSegments: 80 }), mat("#f3f2f7", { roughness: 0.9 }), [0, 0, -0.55]);
  const white = mat("#ffffff", { roughness: 0.4, clearcoat: 0.4, clearcoatRoughness: 0.25 });
  // The skirting board stops at the hole.
  for (const [from, to] of [[-9, X - R], [X + R, 9]]) mesh(scene, slab(to - from, 0.5, 0.13, 0.05, 0.05, 8), white, [(from + to) / 2, FLOOR + 0.25, 0.13]);
  mesh(scene, new THREE.BoxGeometry(18, 1, 14), mat("#c9caf9", { roughness: 0.75 }), [0, FLOOR - 0.5, 4]);
  mesh(scene, new THREE.PlaneGeometry(9, 9), mat("#07060f", { roughness: 1, envMapIntensity: 0 }), [X, 0, -1.9]);
  word(scene, "makeui", 1.86, [-1.02, 0.95, 0.2], mat("#1b1a26", { roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.2 }), { side: 0.075, up: 0.075, tall: 0.24, px: 220, fat: 0.012, calm: 40 });
  // The tail, from the mouse back into the dark.
  const tail = new THREE.CatmullRomCurve3([[0.5, -1.2, 1.1], [0.72, -1.42, 1.14], [1.05, -1.56, 1.3], [1.5, -1.57, 1.5], [1.95, -1.57, 1.3], [2.2, -1.57, 0.8], [2.55, -1.57, 0.5], [2.98, -1.57, 0.75], [3.3, -1.57, 0.7], [3.35, -1.57, 0.1], [3.1, -1.57, -0.6], [3.2, -1.57, -1.3], [3.6, -1.57, -2.4]].map((p) => new THREE.Vector3(...p)));
  mesh(scene, new THREE.TubeGeometry(tail, 300, 0.05, 32), mat("#ff9db8", { roughness: 0.4, clearcoat: 0.6 }));
  pointer(scene, [-0.2, FLOOR + 0.84, 1.1], 0.6, 1.3);
  const g = new THREE.Group();
  g.position.set(-2.75, FLOOR + 0.6, 0.85);
  g.rotation.set(-0.06, 0.2, 0);
  scene.add(g);
  logo(g, 0, 0, 1.2, 0);
  return still({ from: [0.04, 0.24], blur: 0.04, units: 9.7, env: 0.5, key: 3.3, keyAt: [-5, 6, 8], sky: 1.5, lift: 0.35, room: ["#6a6c78", "#ffffff", "#ffffff"] });
}

/* ---------- the pictures ---------- */

const light = { key: 3.1, keyAt: [-6, 6.5, 6.5], keyColor: "#fff3e2", spread: 0.75, sky: 1.35, skyColor: "#e6eaff", env: 0.42, room: ["#5a5c68", "#ffffff", "#ffe9d6"], bloom: 0.02, dark: 0.1, near: 1, lift: 0.25, units: 7.7 };
const still = (more) => ({ ...light, to: more.from, ...more });

export const PICTURES = {
  /** A mouse that cannot resist. */
  home: hole,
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
