// Shapes, materials and small maths for the film.
import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
export { THREE };
export const BEAT = 0.4,
  TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  lerp = (a, b, t) => a + (b - a) * t;
export const span = (t, a, b) => clamp((t - a) / (b - a));
export const smooth = (t) => t * t * (3 - 2 * t),
  inOut = (t) => t * t * t * (t * (t * 6 - 15) + 10);
export const outExpo = (t) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t)),
  inExpo = (t) => (t <= 0 ? 0 : 2 ** (10 * t - 10)),
  outCubic = (t) => 1 - (1 - t) ** 3,
  inCubic = (t) => t ** 3;
export const outBack = (t, s = 1.7) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2;
/** Settles on 1. f is bounces a second, d how fast they die. */
export const spring = (t, f = 3, d = 7) => (t <= 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(TAU * f * t));
/** Starts at 0, kicks out, comes back to 0. */
export const kick = (t, f = 3, d = 7) => (t <= 0 ? 0 : Math.exp(-d * t) * Math.sin(TAU * f * t));
export const rand = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const C = {
  indigo: "#666bf2",
  deep: "#4246d6",
  sun: "#ffc52e",
  coral: "#ff5a48",
  mint: "#18b184",
  sky: "#5cb8ff",
  pink: "#f560a8",
  ink: "#1b1b20",
  white: "#ffffff",
  cloud: "#dfe3f3",
  violet: "#9a5cf5",
};

const mats = new Map();
export function plastic(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (!mats.has(key))
    mats.set(
      key,
      new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.36,
        clearcoat: 0.55,
        clearcoatRoughness: 0.22,
        metalness: 0,
        ...o,
      }),
    );
  return mats.get(key);
}
export const mesh = (g, m, x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(g, typeof m === "string" ? plastic(m) : m);
  o.position.set(x, y, z);
  return o;
};
export const group = (...k) => {
  const g = new THREE.Group();
  g.add(...k);
  return g;
};
export const rbox = (w, h, d, r = 0.12, s = 5) =>
  new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
export const ball = (r, s = 48) => new THREE.SphereGeometry(r, s, Math.ceil(s * 0.7));
/** A flat shape blown up into a soft solid, centred on nought. */
export function puff(shapes, depth, bevel, seg = 6, curve = 20) {
  const g = new THREE.ExtrudeGeometry(shapes, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel * 0.55,
    bevelSegments: seg,
    curveSegments: curve,
  });
  g.translate(0, 0, -depth / 2);
  return toCreasedNormals(g, 0.75);
}
export function rrect(w, h, r) {
  const s = new THREE.Shape(),
    x = -w / 2,
    y = -h / 2;
  r = Math.min(r, w / 2, h / 2);
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
export let ICONS = {};
export const setIcons = (i) => (ICONS = i);
const loader = new SVGLoader(),
  iconGeo = new Map();
export function icon(name, { weight = "fill", size = 2, depth = 0.3, bevel = 0.09 } = {}) {
  const key = [name, weight, size, depth, bevel].join();
  if (!iconGeo.has(key)) {
    const svg = loader.parse(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">${ICONS[name][weight].map((d) => `<path d="${d}"/>`).join("")}</svg>`,
      ),
      k = size / 208;
    const shapes = svg.paths
      .flatMap((p) => SVGLoader.createShapes(p))
      .map((s) => {
        const f = (p) => p.getPoints(14).map((v) => new THREE.Vector2((v.x - 128) * k, (128 - v.y) * k));
        const n = new THREE.Shape(f(s));
        n.holes = s.holes.map((h) => new THREE.Path(f(h)));
        return n;
      });
    iconGeo.set(key, puff(shapes, depth, bevel, 6, 1));
  }
  return iconGeo.get(key);
}
/** A round tube along part of a circle, with round ends. Set how much of it shows with .to(0..1). */
export function arc(R, r, color, seg = 96) {
  class Way extends THREE.Curve {
    getPoint(u, v = new THREE.Vector3()) {
      const a = Math.PI / 2 - u * TAU;
      return v.set(Math.cos(a) * R, Math.sin(a) * R, 0);
    }
  }
  const g = new THREE.TubeGeometry(new Way(), seg, r, 18, false),
    m = typeof color === "string" ? plastic(color) : color,
    t = new THREE.Mesh(g, m),
    a = mesh(ball(r, 18), m, 0, R, 0),
    b = mesh(ball(r, 18), m);
  const o = group(t, a, b);
  o.to = (u) => {
    u = clamp(u, 0.001, 1);
    g.setDrawRange(0, Math.round(seg * u) * 18 * 6);
    const q = Math.PI / 2 - (Math.round(seg * u) / seg) * TAU;
    b.position.set(Math.cos(q) * R, Math.sin(q) * R, 0);
  };
  o.to(1);
  return o;
}
// ---- words
const FONT = '"GeistFilm"',
  pens = document.createElement("canvas").getContext("2d");
export function textTexture(str, px, { weight = 560, color = "#1b1b20", track = -0.04, pad = 0.35, chip } = {}) {
  const c = document.createElement("canvas"),
    x = c.getContext("2d"),
    k = 2,
    f = `${weight} ${px * k}px ${FONT}`;
  pens.font = f;
  pens.letterSpacing = `${track * px * k}px`;
  const w = pens.measureText(str).width,
    p = px * k * (chip ? 0.62 : pad);
  c.width = Math.ceil(w + p * 2);
  c.height = Math.ceil(px * k * 1.5);
  x.font = f;
  x.letterSpacing = pens.letterSpacing;
  x.textBaseline = "alphabetic";
  if (chip) {
    x.fillStyle = chip;
    x.beginPath();
    x.roundRect(1, 1, c.width - 2, c.height - 2, c.height);
    x.fill();
  }
  x.fillStyle = color;
  x.fillText(str, p, px * k * 1.08);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return { t, w: c.width / k, h: c.height / k, adv: w / k, pad: p / k };
}
/** Text on a sheet. `unit` is world units for one pixel, the origin is the middle of the line of small letters. */
export function text(str, px, o = {}) {
  const { t, w, h } = textTexture(str, px, o),
    u = o.unit ?? 1;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w * u, h * u),
    new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }),
  );
  m.geometry.translate(0, (1.08 - 0.75 - 0.27) * px * u, 0);
  m.renderOrder = 5;
  return m;
}
/** A line of single letters, each its own sheet, so they can jump. */
export function letters(str, px, o = {}) {
  const track = o.track ?? -0.045,
    u = o.unit ?? 1,
    wt = o.weight ?? 560,
    g = new THREE.Group();
  pens.font = `${wt} ${px * 2}px ${FONT}`;
  pens.letterSpacing = `${track * px * 2}px`;
  const at = (n) => pens.measureText(str.slice(0, n)).width / 2,
    total = at(str.length);
  g.list = [];
  [...str].forEach((ch, i) => {
    if (ch === " ") return;
    const m = text(ch, px, { ...o, track, weight: wt }),
      a = at(i),
      b = at(i + 1);
    m.home = ((a + b) / 2 - total / 2) * u;
    m.left = (a - total / 2) * u;
    m.right = (b - total / 2) * u;
    m.position.x = m.home;
    g.list.push(m);
    g.add(m);
  });
  g.width = total * u;
  return g;
}
