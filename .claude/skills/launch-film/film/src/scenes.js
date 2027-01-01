// The two long 3D scenes. Each one takes the picture before it, printed on paper, and does something to it that a piece of the
// library does: the scissors of "cut-paste" cut it in two, and "paper-bin" throws it away. The logo is the one of the page, from tile.js.
import * as THREE from "three";
import { cast } from "/src/cast.js";
import { BIN, SNIP } from "/src/cuts.js";
import { tile } from "/src/tile.js";
import { between, clamp, ease, many, mat, mesh, VIOLET } from "/src/worlds.js";

const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (k) => clamp(k) ** 2 * (3 - 2 * clamp(k));
/** How big a picture of the page is, at the depth of the tile. */
const [PAGE_W, PAGE_H] = [2560 / 360, 4];
/** How far the camera is from the middle. What lies deeper has to be bigger to fill the picture. */
const FAR = 2 / Math.tan((13 * Math.PI) / 180);
const grown = (z) => (FAR - z) / FAR;

/** A picture of the page, from out/plates/. */
async function plate(name, more) {
  const answer = await fetch(`/out/plates/${name}.png`);
  if (!answer.ok) throw new Error(`There is no picture of "${name}". Run "node film.mjs plates" first.`);
  const image = await createImageBitmap(await answer.blob());
  const canvas = Object.assign(document.createElement("canvas"), { width: image.width, height: image.height });
  const pen = canvas.getContext("2d");
  pen.drawImage(image, 0, 0);
  more?.(pen, image.width, image.height);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
/** Printed paper: its own colours, with only a little light and shade on them. */
const printed = (map, more) => mat("#ffffff", { map, roughness: 0.92, ...more });

/* ---------- scissors ---------- */

/** The line they follow: level, and over the tile like over a hill. */
const HILL = [1.02, 1.3];
const way = (x) => HILL[0] * Math.exp(-((x / HILL[1]) ** 4));
/** Where the cut is after `t` seconds. They hurry in and out, and go on a bit with every snip. */
const SIDE = 4.3;
const cutAt = (t) => {
  const k = t / (SNIP.every * SNIP.times);
  const step = Math.sin(k * SNIP.times * Math.PI * 2) / (SNIP.times * Math.PI * 2);
  return lerp(-SIDE, SIDE, k - step * 0.75);
};
/** The other way round: when the cut comes to `x`. */
const whenAt = (x) => {
  let [a, b] = [-0.4, 1.5];
  for (let i = 0; i < 24; i++) {
    const m = (a + b) / 2;
    if (cutAt(m) < x) a = m;
    else b = m;
  }
  return a;
};

const BLADE = "M-15 5.2C-9 4-6 1.8-3 .2L-1-4.6C3-5.6 9-5.4 15-4.2 23-2.6 31-.6 36 .7 24 1.5 10 1.9 2 2.2L-8 7.6-15 8.6Z";
const BOW = "M-5.5 3C-8 2.3-11 2.6-14 4-17 1.8-23 1.2-28 3.6-34.5 6.8-36 13.4-31.5 16.6-27 19.8-18.5 18-14.5 13-12.5 10.5-9 9.2-5 7.2ZM-17 7C-14.5 9-17.5 12.4-21.5 14-25.5 15.5-29.6 14.9-29.8 12.2-30 9.6-26.5 7.2-23 6.3-20.5 5.7-18.4 5.9-17 7Z";
/** The scissors of the library, cast in steel and plastic. The blades cross at 0, and point along x. */
function scissors(scene) {
  const k = 1 / 21;
  const shape = (d, more) => cast((pen) => (pen.scale(k, -k), pen.fill(new Path2D(d), "evenodd")), { room: 3.9, px: 260, calm: 6, ...more });
  const [blade, bow] = [shape(BLADE, { tall: 0.05, side: 0.02, up: 0.012, steps: 4 }), shape(BOW, { tall: 0.17, side: 0.055, up: 0.06, steps: 8 })];
  const steel = mat("#dadde8", { metalness: 0.35, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.15 });
  const grip = mat("#ff6a45", { roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 });
  const all = new THREE.Group();
  const halves = [1, -1].map((side) => {
    const g = new THREE.Group();
    g.scale.y = side;
    // One blade runs over the paper, the other one under it.
    mesh(g, blade, steel, [0, 0, side * 0.035 + 0.025]);
    mesh(g, bow, grip, [0, 0, 0.1]);
    all.add(g);
    return g;
  });
  const screw = new THREE.CylinderGeometry(0.115, 0.125, 0.07, 40);
  screw.rotateX(Math.PI / 2);
  mesh(all, screw, steel, [0, 0, 0.085]);
  scene.add(all);
  return Object.assign(all, { open: (a) => halves.forEach((g, i) => (g.rotation.z = (i ? -1 : 1) * a)) });
}

const Z = -0.34;
function snip([pieces, market]) {
  return (scene) => {
    const logo = tile(scene);
    // Everything but the logo. It comes a little closer while the camera leans, so that no edge is ever seen.
    const page = new THREE.Group();
    scene.add(page);
    const [w, h] = [PAGE_W * grown(Z), PAGE_H * grown(Z)];
    // What is behind the paper, and already there: the next scene.
    const deep = -1.15;
    mesh(page, new THREE.PlaneGeometry(PAGE_W * grown(deep), PAGE_H * grown(deep)), printed(market, { roughness: 1 }), [0, 0, deep]).castShadow = false;
    mesh(page, new THREE.PlaneGeometry(26, 18), mat("#0e0e13", { roughness: 1 }), [0, 0, deep - 0.05]).castShadow = false;
    const [NX, NY] = [200, 30];
    const halves = [1, -1].map((side) => {
      const g = new THREE.BufferGeometry();
      const [flat, uv, index] = [[], [], []];
      for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
        const x = (i / NX - 0.5) * w;
        // Closer together at the cut, where it bends.
        const k = (j / NY) ** 1.6;
        const y = lerp(way(x), (side * h) / 2, k);
        flat.push({ x, y, far: Math.abs(y - way(x)), when: whenAt(x) });
        uv.push(x / w + 0.5, y / h + 0.5);
        if (i === NX || j === NY) continue;
        const [a, b, c, d] = [j * (NX + 1) + i, j * (NX + 1) + i + 1, (j + 1) * (NX + 1) + i, (j + 1) * (NX + 1) + i + 1];
        index.push(...(side > 0 ? [a, b, d, a, d, c] : [a, d, b, a, c, d]));
      }
      g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(flat.length * 3), 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(index);
      const group = new THREE.Group();
      mesh(group, g, printed(pieces, { side: THREE.FrontSide }));
      mesh(group, g, mat("#f1f1f6", { side: THREE.BackSide, roughness: 0.95 }));
      group.children.forEach((m) => (m.frustumCulled = false));
      page.add(group);
      return { side, g, flat, group };
    });
    const tool = scissors(page);
    const look = [0, 0];
    return {
      key: 2.6, keyAt: [-4, 6, 8], keyColor: "#fffaf4", spread: 1.1, sky: 1.35, skyColor: "#eef1ff", env: 0.55, room: ["#4a4d5a", "#ffffff", "#c9ceff"], from: look, to: look, near: 1, blur: 0.05, dark: 0.1,
      move(u) {
        const t = (u * SNIP.frames) / 60;
        logo.move(SNIP.at + t);
        // Flat like the page at both ends, and leaning in between, so that one sees how deep it is.
        const lean = smooth(t / 0.45) * (1 - smooth((t - 1) / 0.48));
        look[0] = -0.12 * lean;
        look[1] = -0.19 * lean;
        page.scale.setScalar(1 + 0.2 * lean);
        const x = cutAt(t);
        // The halves are let go after the last snip, and fall.
        const gone = Math.max(0, t - SNIP.part);
        for (const { side, g, flat, group } of halves) {
          const p = g.attributes.position;
          flat.forEach((q, i) => {
            const since = Math.max(0, t - q.when);
            const up = 1 - Math.exp(-since * 6.5);
            // The upper half curls up. The lower one hangs down, so that it never comes in front of the logo.
            const near = Math.exp(-q.far / 0.62);
            const roll = side > 0 ? up * near * 0.42 + gone * 1.5 * Math.exp(-q.far / 1.3) : -(up * near * 0.16 + Math.min(0.3, gone * 1.2) * Math.exp(-q.far / 1.3));
            p.setXYZ(i, q.x, q.y + side * up * 0.06 + roll * 0.35, Z + roll);
          });
          p.needsUpdate = true;
          g.computeVertexNormals();
          const fall = gone ** 2 * 11;
          group.position.set(side * gone * 0.35, side > 0 ? fall : -fall * 1.05, side > 0 ? gone * 0.5 : 0);
          group.rotation.set(side > 0 ? -gone * 0.5 : gone * 0.12, 0, side * gone * 0.22);
        }
        const ahead = 0.55;
        tool.position.set(x, way(x), Z + 0.02);
        tool.rotation.z = Math.atan2(way(x + ahead) - way(x - ahead * 1.6), ahead * 2.6);
        const beat = (t / SNIP.every) % 1;
        tool.open(t < SNIP.every * SNIP.times ? 0.04 + 0.25 * (0.5 + 0.5 * Math.cos(beat * Math.PI * 2)) : 0.29);
      },
    };
  };
}

/* ---------- the bin ---------- */

/** Crumples a sheet for real, like the piece does: threads that cannot stretch, and flat hands that close in from all sides.
 * Returns where every point is after each of `steps` steps. */
function crumple(W, H, NX, NY, R, steps) {
  const count = NX * NY;
  const [p, old] = [new Float32Array(count * 3), new Float32Array(count * 3)];
  const waves = Array.from({ length: 6 }, () => [between(0, 6.28), between(0.9, 2.6), between(0, 6.28), between(0.03, 0.075)]);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const [x, y, n] = [(i / (NX - 1) - 0.5) * W, (0.5 - j / (NY - 1)) * H, (j * NX + i) * 3];
    p.set([x, y, waves.reduce((z, [a, often, off, high]) => z + high * Math.sin((x * Math.cos(a) + y * Math.sin(a)) * often * 2 + off), 0)], n);
  }
  old.set(p);
  const [ends, rests, pulls] = [[], [], []];
  const tie = (a, b, k) => (ends.push(a * 3, b * 3), rests.push(Math.hypot(p[a * 3] - p[b * 3], p[a * 3 + 1] - p[b * 3 + 1])), pulls.push(k));
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const n = j * NX + i;
    if (i < NX - 1) tie(n, n + 1, 0.5);
    if (j < NY - 1) tie(n, n + NX, 0.5);
    if (i < NX - 1 && j < NY - 1) (tie(n, n + NX + 1, 0.4), tie(n + 1, n + NX, 0.4));
    // These keep it from folding sharper than paper does.
    if (i < NX - 2) tie(n, n + 2, 0.06);
    if (j < NY - 2) tie(n, n + 2 * NX, 0.06);
  }
  const [end, rest, pull] = [Int32Array.from(ends), Float64Array.from(rests), Float64Array.from(pulls)];
  const hands = Array.from({ length: 26 }, (_, k) => {
    const z = 1 - (2 * k + 1) / 26;
    const [flat, a] = [Math.sqrt(1 - z * z), k * 2.399963 + between(0, 0.7)];
    const n = [flat * Math.cos(a), flat * Math.sin(a), z];
    const to = R * between(0.84, 1.1);
    // In front and behind there is room from the start, or it would become a cushion and not a ball.
    return { n, far: Math.max(to, (Math.abs(n[0]) * W) / 2 + (Math.abs(n[1]) * H) / 2), to, late: between(0, 0.22) };
  });
  const films = [p.slice()];
  for (let s = 1; s <= steps * 2; s++) {
    for (let n = 0; n < p.length; n++) {
      const v = (p[n] - old[n]) * 0.8;
      old[n] = p[n];
      p[n] += v;
    }
    const k = s / (steps * 2);
    const walls = hands.map(({ n, far, to, late }) => [...n, lerp(far, to, smooth((k - late * (1 - k)) / 0.94))]);
    for (let round = 0; round < 9; round++) {
      for (let t = 0; t < rest.length; t++) {
        const a = end[t * 2];
        const b = end[t * 2 + 1];
        const dx = p[b] - p[a];
        const dy = p[b + 1] - p[a + 1];
        const dz = p[b + 2] - p[a + 2];
        const long = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
        const by = ((long - rest[t]) / long) * pull[t];
        p[a] += dx * by;
        p[a + 1] += dy * by;
        p[a + 2] += dz * by;
        p[b] -= dx * by;
        p[b + 1] -= dy * by;
        p[b + 2] -= dz * by;
      }
      if (round % 3 !== 2) continue;
      for (const [nx, ny, nz, far] of walls) for (let n = 0; n < p.length; n += 3) {
        const over = p[n] * nx + p[n + 1] * ny + p[n + 2] * nz - far;
        if (over <= 0) continue;
        p[n] -= nx * over;
        p[n + 1] -= ny * over;
        p[n + 2] -= nz * over;
      }
    }
    if (s % 2 === 0) films.push(p.slice());
  }
  // Squeezed like this it is a flat bowl with an open side. While it closes it gets its full depth, and two palms roll it into a ball:
  // the paper spreads evenly around it, until there is no open side left, and every point goes most of the way to a round skin.
  // What is left of the difference are the creases.
  const shape = (film) => {
    const [low, high, mean] = [[9, 9, 9], [-9, -9, -9], [0, 0, 0]];
    film.forEach((v, n) => {
      low[n % 3] = Math.min(low[n % 3], v);
      high[n % 3] = Math.max(high[n % 3], v);
      mean[n % 3] += v / count;
    });
    const middle = low.map((v, a) => (v + high[a]) / 2);
    const away = mean.map((v, a) => v - middle[a]);
    const long = Math.hypot(...away) || 1;
    return { middle, axis: away.map((v) => v / long) };
  };
  films.forEach((film, k) => { for (let n = 2; n < film.length; n += 3) film[n] *= 1 + 0.55 * smooth(k / steps); });
  // The side where most of the paper is, in the end.
  const { axis } = shape(films.at(-1));
  films.forEach((film, k) => {
    const palms = 0.9 * smooth((k / steps - 0.45) / 0.55);
    if (!palms) return;
    const { middle } = shape(film);
    const points = Array.from({ length: count }, (_, i) => {
      const d = [0, 1, 2].map((a) => film[i * 3 + a] - middle[a]);
      const r = Math.hypot(...d) || 1;
      const along = (d[0] * axis[0] + d[1] * axis[1] + d[2] * axis[2]) / r;
      return { i, r, along, aside: d.map((v, a) => v / r - along * axis[a]) };
    });
    const most = Math.max(...points.map((p) => p.r));
    points.sort((a, b) => b.along - a.along).forEach(({ i, r, aside }, rank) => {
      const up = 1 - (2 * (rank + 0.5)) / count;
      const out = Math.sqrt(1 - up * up) / (Math.hypot(...aside) || 1);
      const skin = R * (0.74 + (0.32 * r) / most);
      for (let a = 0; a < 3; a++) film[i * 3 + a] = lerp(film[i * 3 + a], skin * (axis[a] * up + aside[a] * out), palms);
    });
  });
  return films;
}
/** The squares of the mesh. Every other one is cut the other way, or the folds all lean to one side. */
const woven = (NX, NY) => {
  const [index, uv] = [[], []];
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const n = j * NX + i;
    uv.push(i / (NX - 1), 1 - j / (NY - 1));
    if (i === NX - 1 || j === NY - 1) continue;
    if ((i + j) % 2) index.push(n, n + NX, n + 1, n + 1, n + NX, n + NX + 1);
    else index.push(n, n + NX, n + NX + 1, n, n + NX + 1, n + 1);
  }
  return { index, uv };
};

/** The bin: the middle of its opening, how wide it is at the top and at the foot, and how high they are. */
const TUB = { z: -1.98, top: 0.9, foot: -1.72, wide: 1.42, slim: 1.1 };
const wideAt = (y) => lerp(TUB.slim, TUB.wide, (y - TUB.foot) / (TUB.top - TUB.foot));

function bin([command]) {
  return (scene) => {
    const logo = tile(scene);
    /* The room: a floor that turns into a wall. */
    const floor = [];
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * (Math.PI / 2);
      floor.push(new THREE.Vector2(-7.5 - 2.5 * Math.sin(a), TUB.foot - 0.06 + 2.5 * (1 - Math.cos(a))));
    }
    const line = [new THREE.Vector2(9, TUB.foot - 0.06), ...floor, new THREE.Vector2(-10, 12)];
    const shell = new THREE.BufferGeometry();
    const [at, index] = [[], []];
    line.forEach((p, i) => {
      at.push(-16, p.y, p.x, 16, p.y, p.x);
      if (i) index.push(i * 2 - 2, i * 2 - 1, i * 2 + 1, i * 2 - 2, i * 2 + 1, i * 2);
    });
    shell.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
    shell.setIndex(index);
    shell.computeVertexNormals();
    const ground = mesh(scene, shell, mat("#cfd0ff", { roughness: 1, side: THREE.DoubleSide }));
    ground.castShadow = false;

    /* The bin, made of wire. It turns around its foot. */
    const tub = new THREE.Group();
    const wire = mat("#ffffff", { roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.1 });
    const high = TUB.top - TUB.foot;
    const long = Math.hypot(high, TUB.wide - TUB.slim);
    const rod = new THREE.CylinderGeometry(0.021, 0.021, long, 10);
    const rods = many(tub, rod, wire, Array.from({ length: 44 }, () => ({ at: [0, 0, 0] })));
    const o = new THREE.Object3D();
    for (let i = 0; i < 44; i++) {
      const a = ((i + 0.5) / 44) * Math.PI * 2;
      const mid = (TUB.wide + TUB.slim) / 2;
      o.position.set(Math.cos(a) * mid, high / 2, Math.sin(a) * mid);
      o.up.set(0, 1, 0);
      o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.cos(a) * (TUB.wide - TUB.slim), high, Math.sin(a) * (TUB.wide - TUB.slim)).normalize());
      o.updateMatrix();
      rods.setMatrixAt(i, o.matrix);
    }
    const hoop = (y, thick) => {
      const g = new THREE.TorusGeometry(wideAt(y + TUB.foot), thick, 14, 120);
      g.rotateX(Math.PI / 2);
      mesh(tub, g, wire, [0, y, 0]);
    };
    for (let i = 1; i < 6; i++) hoop((high * i) / 6, 0.021);
    hoop(high, 0.056);
    hoop(0.02, 0.045);
    mesh(tub, new THREE.CylinderGeometry(TUB.slim, TUB.slim, 0.03, 80), wire, [0, 0, 0]);
    tub.position.set(0, TUB.foot, TUB.z);
    scene.add(tub);

    /* The sheet, and some that were thrown before it. */
    const [NX, NY, STEPS] = [97, 55, 44];
    const size = [PAGE_W * grown(Z), PAGE_H * grown(Z)];
    const R = 1.02;
    const films = crumple(...size, NX, NY, R, STEPS);
    const { index: faces, uv } = woven(NX, NY);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(films[0].slice(), 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(faces);
    const sheet = new THREE.Group();
    mesh(sheet, g, printed(command, { side: THREE.FrontSide, roughness: 0.85 }));
    mesh(sheet, g, mat("#f6f6fa", { side: THREE.BackSide, roughness: 0.95 }));
    sheet.children.forEach((m) => (m.frustumCulled = false));
    scene.add(sheet);
    const done = new THREE.BufferGeometry();
    done.setAttribute("position", new THREE.Float32BufferAttribute(films.at(-1).slice(), 3));
    done.setAttribute("uv", new THREE.Float32BufferAttribute(new Array(uv.length).fill(0), 2));
    done.setIndex(faces);
    done.computeVertexNormals();
    const SMALL = 0.54;
    const others = [[0.54, 0.48, 0.3, "#ffd23c"], [-0.3, 0.47, -0.42, "#ff8f6b"]].map(([x, y, z, color]) => {
      const m = mesh(tub, done, mat(color, { side: THREE.DoubleSide, roughness: 0.95 }), [x, y, z]);
      m.scale.setScalar(0.44 + between(0, 0.05));
      m.rotation.set(between(0, 6), between(0, 6), between(0, 6));
      return { m, y };
    });
    const now = new Float32Array(NX * NY * 3);
    const look = [0, 0];
    const turn = new THREE.Euler();
    const q = new THREE.Vector3();
    /* Where it is squeezed, where it is highest, and where it lies in the end. */
    const held = [1.72, 0.86, 0.3];
    const rest = [-0.52, TUB.foot + 0.86, TUB.z + 0.44];
    return {
      key: 2.5, keyAt: [-4, 6.5, 7], spread: 1.3, sky: 1.5, skyColor: "#eceeff", env: 0.5, room: ["#5a5c6c", "#ffffff", "#c9ceff"], from: look, to: look, near: 1, blur: 0.05, dark: 0.12, back: "#cfd0ff",
      move(u) {
        const t = (u * BIN.frames) / 60;
        logo.move(BIN.at + t);
        const lean = ease(t / 0.8);
        look[0] = -0.1 * lean;
        look[1] = 0.17 * lean;

        // The floor in front of the sheet would cover its foot. So it comes up only when the sheet lets go of the edge of the picture.
        ground.position.y = -0.6 * (1 - smooth(t / 0.11));

        /* How crumpled it is, and how big. It gets smaller the harder it is squeezed. */
        const c = 1 - (1 - clamp(t / BIN.ball)) ** 1.7;
        const f = c * (films.length - 1);
        const i = Math.min(films.length - 2, Math.floor(f));
        const [a, b] = [films[i], films[i + 1]];
        // The first picture is perfectly flat, like the page.
        const bend = smooth(c * 6);
        for (let n = 0; n < now.length; n++) now[n] = lerp(a[n], b[n], f - i) * (n % 3 === 2 ? bend : 1);
        const small = lerp(1.02, SMALL, smooth((c - 0.25) / 0.75));

        /* Its way: to the hand, up, over the rim, and down. Then it hops once. */
        const go = smooth(t / BIN.ball);
        let [x, y, z] = [lerp(0, held[0], go), lerp(0, held[1], go), lerp(Z, held[2], go)];
        // It is pulled back a little before it is thrown.
        const wind = Math.sin(clamp((t - BIN.ball * 0.75) / (BIN.up - BIN.ball * 0.75)) * Math.PI);
        x += 0.12 * wind;
        y -= 0.14 * wind;
        const fly = BIN.down - BIN.up;
        const k = clamp((t - BIN.up) / fly);
        if (k > 0) {
          x = lerp(held[0], rest[0], 1 - (1 - k) ** 1.5);
          z = lerp(held[2], rest[2], 1 - (1 - k) ** 1.9);
          // Thrown up, and pulled down: it starts at the hand and is at the bottom when k is 1.
          const rise = 3.5;
          y = held[1] + rise * k + (rest[1] - held[1] - rise) * k * k;
        }
        const since = t - BIN.down;
        if (since > 0) {
          const hop = since < 0.24 ? 0.3 * Math.sin((since / 0.24) * Math.PI) : since < 0.38 ? 0.07 * Math.sin(((since - 0.24) / 0.14) * Math.PI) : 0;
          [x, y, z] = [rest[0] + 0.06 * (1 - Math.exp(-since * 7)), rest[1] + hop, rest[2]];
        }
        const roll = Math.max(0, t - BIN.ball * 0.5);
        const spin = since > 0 ? (BIN.down - BIN.ball * 0.5) * 9 + 1.1 * (1 - Math.exp(-since * 6)) : roll * 9;
        turn.set(-spin * 0.55, spin * 0.28, spin * 0.9);
        for (let n = 0; n < now.length; n += 3) {
          q.set(now[n], now[n + 1], now[n + 2]).applyEuler(turn).multiplyScalar(small);
          // Nothing of it ever covers the logo while it is pulled away behind it.
          const behind = k > 0 || Math.max(Math.abs(q.x + x), Math.abs(q.y + y)) > 0.8 ? 9 : Z;
          g.attributes.position.setXYZ(n / 3, q.x + x, q.y + y, Math.min(behind, q.z + z));
        }
        g.attributes.position.needsUpdate = true;
        g.computeVertexNormals();

        /* The bin takes the hit: it is pressed down, and rocks. */
        const hit = Math.max(0, since);
        const shake = since > 0 ? Math.exp(-7 * hit) * Math.sin(24 * hit) : 0;
        tub.scale.set(1 + 0.03 * shake, 1 - 0.05 * shake, 1 + 0.03 * shake);
        tub.rotation.z = -0.035 * shake;
        for (const [i, one] of others.entries()) one.m.position.y = one.y + (since > 0 ? 0.16 * Math.exp(-6 * hit) * Math.abs(Math.sin(13 * hit + i * 0.4)) : 0);
      },
    };
  };
}

/** A dashed line, where the scissors will go. */
const dashes = (pen, w, h) => {
  const k = w / (PAGE_W * grown(Z));
  pen.strokeStyle = VIOLET;
  pen.lineWidth = 7;
  pen.lineCap = "round";
  pen.setLineDash([26, 24]);
  pen.beginPath();
  for (let x = -4; x <= 4; x += 0.02) pen.lineTo(w / 2 + x * k, h / 2 - way(x) * k);
  pen.stroke();
};

export const SCENES = {
  snip: { ready: async () => snip(await Promise.all([plate("pieces", dashes), plate("market")])) },
  bin: { ready: async () => bin(await Promise.all([plate("command")])) },
};
