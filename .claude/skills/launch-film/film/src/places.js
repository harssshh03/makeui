// The worlds of the second film. The same rules as in worlds.js: the tile is 1 wide, in the middle, with its top at z = 0,
// and every world fills the picture to its corners.
import * as THREE from "three";
import { cast } from "/src/cast.js";
import { VIOLET, around, between, bumps, chance, clamp, drawn, ease, land, many, mark, mat, mesh, pick, repeat, shades, slab, spring } from "/src/worlds.js";

/** Is this place on the tile, or closer to it than `room`? */
const under = (x, y, room = 0) => Math.max(Math.abs(x), Math.abs(y)) < 0.5 + room;
/** Something that was hit: down first, then up again and to rest. */
const knock = (u, speed = 9, hold = 5) => (u <= 0 ? 0 : Math.exp(-hold * u) * Math.sin(speed * u));
/** Points that keep their distance: `size()` gives each its own. */
const scatter = (w, h, tries, size, room = 0) => {
  const list = [];
  for (let i = 0; i < tries; i++) {
    const [x, y, r] = [between(-w, w), between(-h, h), size()];
    if (under(x, y, room + r)) continue;
    if (list.every((o) => (o.x - x) ** 2 + (o.y - y) ** 2 > (o.r + r) ** 2)) list.push({ x, y, r });
  }
  return list;
};

export const PLACES = {
  /** A keyboard. The tile is the key that is pressed. */
  keys(scene) {
    const P = 1.05;
    mesh(scene, slab(26, 16, 0.4, 0.1), mat("#26263a", { roughness: 0.6 }), [0, 0, -0.62]);
    const rows = { 4: "◐ ☼ ⌕ ♫ ☾ ◐ ☼ ⌕ ♫ ☾ ◐", 3: "F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11", 2: "1 2 3 4 5 6 7 8 9 0 -", 1: "Q W E R T Y U I O P [", 0: "A S D F G _ H J K L ;", "-1": "Z X C V B N M , . / ⇧", "-2": "⌃ ⌥ ⌘ ← ↑ ↓ → ⌘ ⌥ ⌃ ⏎", "-3": "7 8 9 4 5 6 1 2 3 0 ." };
    const shift = { 4: 0.1, 3: -0.4, 2: 0.45, 1: -0.28, 0: 0, "-1": 0.4, "-2": -0.2, "-3": 0.3 };
    const cap = slab(0.99, 0.99, 0.62, 0.17, 0.085, 7, -0.022);
    const looks = [["#f7f4ee", "#4b4b5e"], ["#d9d8e6", "#4b4b5e"], ["#ff8a63", "#ffffff"], ["#3a3a55", "#ffffff"]];
    const keys = [];
    for (let y = -3; y <= 4; y++) rows[y].split(" ").forEach((name, i) => {
      const x = i - 5;
      if (!x && !y) return;
      const [paper, ink] = looks[name.length > 1 || "⌃⌥⌘⇧".includes(name) ? 1 : "⏎→".includes(name) ? 2 : (x * 7 + y * 3 + 90) % 19 === 0 ? 3 : 0];
      const map = drawn(160, 160, (pen) => {
        pen.fillStyle = paper;
        pen.fillRect(0, 0, 160, 160);
        pen.fillStyle = ink;
        pen.font = `600 ${name.length > 1 ? 44 : 62}px Geist, sans-serif`;
        pen.textAlign = "center";
        pen.textBaseline = "middle";
        pen.fillText(name, 80, 84);
      });
      const px = (x + shift[y]) * P;
      keys.push({ px, far: Math.hypot(px, y * P), m: mesh(scene, cap, mat("#ffffff", { map, roughness: 0.52, clearcoat: 0.12, clearcoatRoughness: 0.4 }), [px, y * P, 0]), at: chance() });
    });
    const tile = mark(scene, { tile: { roughness: 0.32, clearcoat: 0.6 }, deep: 0.62, r: 0.24, edge: 0.08 });
    return {
      key: 2.7, spread: 1.8, env: 0.4, room: ["#3a3a46", "#ffffff", "#cfd3ff"], from: [0.46, -0.66], to: [0.36, -0.54], blur: 0.08,
      move(u) {
        tile.position.z = u < 0.22 ? -0.3 * ease(clamp(u + 0.12) / 0.3) : -0.3 * (1 - spring((u - 0.22) * 2.2));
        for (const k of keys) k.m.position.z = -0.2 * Math.max(0, knock((u - 0.1 - k.far * 0.12) * 2.4)) - (k.at > 0.86 ? 0.2 * clamp(1 - Math.abs(u - (k.at - 0.86) * 6) * 5) : 0);
      },
    };
  },

  /** A pool in the sun. The tile floats on it. */
  pool(scene) {
    const things = [
      { at: [-2.35, 1.0], r: 0.78 }, { at: [2.5, -1.02], r: 0.84 }, { at: [3.35, 1.75], r: 0.5 }, { at: [-3.1, -1.75], r: 0.5 },
    ];
    const uniforms = { t: { value: 0 }, u: { value: 0 }, spots: { value: things.map(({ at, r }) => new THREE.Vector3(at[0], at[1], r)) } };
    const water = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: "varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }",
      fragmentShader: `varying vec3 w; uniform float t, u; uniform vec3 spots[4];
      float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float high(vec2 p){
        float h = 0.;
        h += .050 * sin(dot(p, vec2(1.7, 1.1)) + t * 2.1) + .040 * sin(dot(p, vec2(-1.3, 2.3)) + t * 2.6);
        h += .022 * sin(dot(p, vec2(4.1, -2.7)) + t * 3.9 + sin(p.x * 2.)) + .016 * sin(dot(p, vec2(3.3, 5.9)) - t * 4.6 + sin(p.y * 3.));
        vec2 q = abs(p) - .3; float r = length(max(q, 0.)) - .2;
        float ring = r - u * 2.6; h += .075 * sin(ring * 9.) * exp(-ring * ring * 5.) * (1. - u * .5);
        return h; }
      float light(vec2 p){
        vec2 q = p * 2.3 - 250.; vec2 i = q; float c = 1.; float k = t * .9 + 23.;
        for (int n = 0; n < 5; n++) { float s = k * (1. - 3.5 / float(n + 1)); i = q + vec2(cos(s - i.x) + sin(s + i.y), sin(s - i.y) + cos(s + i.x)); c += 1. / length(vec2(q.x / (sin(i.x + s) / .005), q.y / (cos(i.y + s) / .005))); }
        return pow(abs(1.17 - pow(c / 5., 1.4)), 8.); }
      void main(){
        vec2 p = w.xy; float e = .02;
        vec2 g = vec2(high(p + vec2(e, 0.)) - high(p - vec2(e, 0.)), high(p + vec2(0., e)) - high(p - vec2(0., e))) / (2. * e);
        vec3 look = normalize(w - cameraPosition);
        vec2 q = p + look.xy * .9 - g * .42;
        vec2 cell = q / .4; vec2 id = floor(cell); vec2 f = abs(fract(cell) - .5);
        float line = smoothstep(.455, .485, max(f.x, f.y));
        vec3 floor3 = mix(vec3(.004, .27, .44), vec3(.012, .37, .53), hash(id)); floor3 = mix(floor3, vec3(.10, .58, .70), line * .8);
        vec2 s = q - vec2(.42, -.52); vec2 a = abs(s) - .24; float shade = 1. - smoothstep(-.12, .22, length(max(a, 0.)) - .26);
        for (int i = 0; i < 4; i++) { float d = length(q - vec2(.42, -.52) - spots[i].xy); shade = max(shade, (1. - smoothstep(spots[i].z - .08, spots[i].z + .16, d)) * (i < 2 ? smoothstep(spots[i].z * .38, spots[i].z * .62, d) : 1.)); }
        float c = clamp(light(q) * 1.25 - .05, 0., 1.5);
        vec3 color = floor3 * (1. - .5 * shade) + vec3(.42, .86, .88) * c * .75 * (1. - .85 * shade);
        vec3 n = normalize(vec3(-g * 1.5, 1.)); vec3 r = reflect(look, n);
        float f0 = .03 + .97 * pow(1. - max(0., dot(-look, n)), 5.);
        color = mix(color, vec3(.70, .90, 1.), clamp(f0, 0., .4));
        color += vec3(1., .97, .9) * 1.0 * smoothstep(.993, .9995, dot(r, normalize(vec3(-.42, .55, .9))));
        gl_FragColor = vec4(color, 1.); }`,
    });
    const top = mesh(scene, new THREE.PlaneGeometry(26, 18), water, [0, 0, -0.16]);
    top.castShadow = top.receiveShadow = false;
    const vinyl = { roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 };
    const stripes = (a, b, n) => repeat(drawn(256, 8, (pen) => [0, 1].forEach((i) => ((pen.fillStyle = i ? a : b), pen.fillRect(i * 128, 0, 128, 8)))), n, 1);
    const hoop = (colors, n, { at, r }) => mesh(scene, new THREE.TorusGeometry(r * 0.72, r * 0.3, 28, 90), mat("#ffffff", { map: stripes(...colors, n), ...vinyl }), [...at, 0]);
    const ball = (list, { at, r }) => mesh(scene, new THREE.SphereGeometry(r, 64, 40), mat("#ffffff", { map: drawn(384, 8, (pen) => list.forEach((c, i) => ((pen.fillStyle = c), pen.fillRect((i * 384) / list.length, 0, 384 / list.length + 1, 8)))), ...vinyl }), [...at, r * 0.35]);
    const all = [hoop(["#ff6f4e", "#ffffff"], 5, things[0]), hoop(["#ffd23c", "#ffffff"], 6, things[1]), ball(["#ffffff", "#ff6f4e", "#ffffff", VIOLET, "#ffffff", "#ffd23c"], things[2]), ball(["#ffffff", VIOLET, "#ffffff", "#ff8fb8"], things[3])];
    all[2].rotation.set(0.7, 0.4, 0.2);
    all[3].rotation.set(0.9, -0.5, 0.6);
    const tile = mark(scene, { tile: { ...vinyl, roughness: 0.26 }, ink: { ...vinyl }, deep: 0.36, r: 0.3, edge: 0.15, soft: 0.02, drop: 1.1 });
    return {
      key: 3, keyAt: [-4, 5, 8], spread: 0.7, sky: 1.5, skyColor: "#d6f3ff", env: 0.55, room: ["#6fb6cc", "#ffffff", "#bfeaff"], from: [-0.36, -0.52], to: [-0.28, -0.42], blur: 0.07, dark: 0.16,
      move(u) {
        uniforms.t.value = 3 + u * 0.9;
        uniforms.u.value = clamp(u);
        tile.fall(u);
        tile.rotation.set(0.05 * Math.sin(u * 4), 0.06 * Math.cos(u * 3.4), 0.05 * u);
        all.forEach((m, i) => {
          m.position.x = things[i].at[0] * (1 + u * 0.035);
          m.position.y = things[i].at[1] * (1 + u * 0.035);
          m.position.z = (i > 1 ? things[i].r * 0.35 : 0) + 0.05 * Math.sin(u * 5 + i * 2);
          m.rotation.z += 0;
        });
      },
    };
  },

  /** Icing, and it rains sprinkles. */
  sprinkles(scene) {
    const sweet = repeat(bumps(512, 3, 0.35), 3, 2);
    mesh(scene, new THREE.PlaneGeometry(26, 18), mat("#ff86b4", { roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06, bumpMap: sweet, bumpScale: 9, envMapIntensity: 1.1 }), [0, 0, -0.16]);
    const colors = ["#ffffff", "#ffd23c", "#38c6f4", VIOLET, "#43d6a4", "#ff5a3c", "#ffffff", "#ffd23c"];
    const list = scatter(6.6, 4.4, 9000, () => 0.115, 0.03).map(({ x, y }) => ({ x, y, turn: between(0, Math.PI), color: pick(colors), late: between(0, 0.34), tilt: between(-0.16, 0.16) }));
    const one = new THREE.CapsuleGeometry(0.046, 0.19, 6, 16);
    const all = many(scene, one, mat("#ffffff", { roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.1 }), list.map((s) => ({ at: [s.x, s.y, -0.11], turn: [0, 0, s.turn], color: s.color })));
    const tile = mark(scene, { tile: { roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05 }, ink: { roughness: 0.2, clearcoat: 1 }, deep: 0.3, r: 0.3, edge: 0.09, soft: 0.02, tall: 0.055 });
    return {
      key: 2.6, sky: 1.5, env: 0.6, room: ["#6e4a58", "#ffffff", "#ffd9ea"], from: [0.34, -0.5], to: [0.26, -0.4], blur: 0.08,
      move(u) {
        tile.fall(u);
        list.forEach((s, i) => {
          const k = clamp((u - s.late + 0.3) / 0.3);
          const z = -0.11 + (1 - k * k) * 3.4;
          all.put(i, { at: [s.x, s.y, z], turn: [(1 - k) * 5 + s.tilt, (1 - k) * 4, s.turn + (1 - k) * 3] });
        });
        all.fresh();
      },
    };
  },

  /** A small town in the morning, cut out of card. The tile is a roof. */
  city(scene) {
    const P = 1.62;
    const G = -1.05;
    mesh(scene, new THREE.PlaneGeometry(28, 20), mat("#6d7190", { roughness: 0.9 }), [0, 0, G]);
    const kerb = many(scene, slab(1.24, 1.24, 0.1, 0.12, 0.02), mat("#e9e6f2", { roughness: 0.8 }), around(5, 3, (x, y) => ({ at: [x * P, y * P, G + 0.07] })));
    kerb.castShadow = false;
    mesh(scene, slab(1.24, 1.24, 0.1, 0.12, 0.02), mat("#e9e6f2", { roughness: 0.8 }), [0, 0, G + 0.07]);
    const front = drawn(128, 128, (pen) => {
      pen.fillStyle = "#ffffff";
      pen.fillRect(0, 0, 128, 128);
      pen.fillStyle = "#8f96c9";
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) pen.fillRect(8 + x * 32, 8 + y * 32, 16, 19);
    });
    const paint = ["#ffffff", "#ffffff", "#f7efe2", "#ffc9b4", "#ff8f6b", "#c9ccff", "#a4a8fb", "#ffe1a1", "#dff3ea"];
    const box = new THREE.BoxGeometry(1, 1, 1);
    const house = (x, y, w, d, h, color) => {
      const side = (n) => mat(color, { roughness: 0.75, map: Object.assign(repeat(front.clone(), Math.max(0.5, Math.round(n * 3) / 2), Math.max(0.5, Math.round(h * 3) / 2)), { needsUpdate: true }) });
      const top = mat(color, { roughness: 0.8 });
      const m = mesh(scene, box, [side(d), side(d), side(w), side(w), top, top], [x, y, G + 0.07 + h / 2]);
      // The windows stand upright on every side.
      m.scale.set(w, d, h);
      mesh(scene, slab(w + 0.03, d + 0.03, 0.05, 0.015, 0.012), top, [x, y, G + 0.09 + h]);
      if (chance() > 0.4) mesh(scene, box, mat("#cfd0e2"), [x + w * 0.18, y + d * 0.16, G + 0.12 + h]).scale.set(0.12, 0.1, 0.1);
      return m;
    };
    const trees = [];
    around(5, 3, (x, y) => {
      const [cx, cy] = [x * P, y * P];
      // In front of the tile they stay low, so that nothing hides it.
      const most = Math.abs(x) <= 1 && y < 0 && y > -2 ? 0.62 : y < 0 ? 0.95 : 1.5;
      const kind = Math.floor(chance() * 4);
      const h = () => between(0.32, most);
      if (kind === 0) house(cx, cy, 1.0, 1.0, h(), pick(paint));
      else if (kind === 1) for (const s of [-1, 1]) house(cx + s * 0.27, cy, 0.48, 1.0, h(), pick(paint));
      else if (kind === 2) for (const s of [-1, 1]) for (const v of [-1, 1]) house(cx + s * 0.27, cy + v * 0.27, 0.46, 0.46, h(), pick(paint));
      else {
        house(cx, cy + 0.25, 1.0, 0.5, h(), pick(paint));
        for (let i = 0; i < 4; i++) trees.push({ at: [cx - 0.42 + i * 0.28, cy - 0.32, G + 0.24], size: [1, 1, 1.15].map((n) => n * between(0.85, 1.15)), color: pick(["#3fbf8f", "#2fa87b", "#6fd3a5"]) });
      }
    });
    many(scene, new THREE.IcosahedronGeometry(0.13, 3), mat("#ffffff", { roughness: 0.9 }), trees);
    const dash = [];
    for (let i = -5; i <= 4; i++) for (let k = -26; k < 26; k++) dash.push({ at: [(i + 0.5) * P, k * 0.3, G + 0.004], size: [0.02, 0.13, 0.01] });
    for (let i = -3; i <= 2; i++) for (let k = -40; k < 40; k++) dash.push({ at: [k * 0.3, (i + 0.5) * P, G + 0.004], size: [0.13, 0.02, 0.01] });
    many(scene, box, mat("#d5d7ea"), dash).castShadow = false;
    const cars = Array.from({ length: 34 }, (_, i) => ({ along: i % 2, lane: i % 2 ? pick([-3, -2, -1, 0, 1, 2]) : pick([-4, -3, -2, -1, 0, 1, 2, 3]), side: pick([-1, 1]), at: between(-7, 7), fast: between(0.7, 1.2), color: pick(["#ffffff", "#ff6a45", "#ffd23c", VIOLET, "#23263a", "#38c6f4"]) }));
    const body = many(scene, slab(0.25, 0.125, 0.07, 0.035, 0.02), mat("#ffffff", { roughness: 0.3, clearcoat: 1 }), cars.map((c) => ({ at: [0, 0, 0], color: c.color })));
    const roof = many(scene, slab(0.13, 0.105, 0.05, 0.03, 0.018), mat("#ffffff", { roughness: 0.3, clearcoat: 1 }), cars.map((c) => ({ at: [0, 0, 0], color: c.color })));
    const tile = mark(scene, { tile: { roughness: 0.34 }, deep: 0.98, r: 0.26, edge: 0.05, tall: 0.07 });
    return {
      key: 3.3, keyAt: [-6, 3.4, 6], keyColor: "#ffe9cf", spread: 0.7, sky: 1.35, skyColor: "#cfd9ff", env: 0.28, from: [0.5, -0.66], to: [0.36, -0.54], blur: 0.1, dark: 0.2,
      move(u) {
        tile.fall(u);
        cars.forEach((c, i) => {
          const go = c.at + c.side * c.fast * u * 1.1;
          const off = (c.lane + 0.5) * P + (c.along ? -c.side : c.side) * 0.085;
          const [x, y] = c.along ? [go, off] : [off, go];
          const turn = [0, 0, c.along ? 0 : Math.PI / 2];
          body.put(i, { at: [x, y, G + 0.1], turn });
          roof.put(i, { at: [x, y, G + 0.145], turn });
        });
        body.fresh();
        roof.fresh();
      },
    };
  },

  /** A box of buttons, the kind you sew on. */
  buttons(scene) {
    const jeans = repeat(drawn(256, 256, (pen) => {
      pen.fillStyle = "#2b4a86";
      pen.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 5200; i++) {
        const [x, y] = [Math.floor(chance() * 64) * 4, Math.floor(chance() * 64) * 4];
        pen.strokeStyle = pick(["#6f93cf", "#3d62a6", "#1f3768", "#9db9e6"]);
        pen.lineWidth = 1.4;
        pen.beginPath();
        pen.moveTo(x, y);
        pen.lineTo(x + 4, y + 7);
        pen.stroke();
      }
    }), 12, 8);
    mesh(scene, new THREE.PlaneGeometry(26, 18), mat("#ffffff", { map: jeans, bumpMap: jeans, bumpScale: 2.5, roughness: 0.95 }), [0, 0, -0.36]);
    const plate = cast((pen) => {
      pen.beginPath();
      pen.arc(0, 0, 0.5, 0, 7);
      for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        pen.moveTo(x * 0.105 + 0.058, y * 0.105);
        pen.arc(x * 0.105, y * 0.105, 0.058, 0, 7);
      }
      pen.fill("evenodd");
    }, { room: 1.3, tall: 0.12, side: 0.028, up: 0.028, steps: 5, px: 200 });
    const rim = new THREE.TorusGeometry(0.42, 0.062, 14, 56);
    const gloss = mat("#ffffff", { roughness: 0.26, clearcoat: 0.9, clearcoatRoughness: 0.08 });
    const colors = ["#ffffff", "#f7e8cf", "#ff6a45", "#ffd23c", "#ff8fb8", "#43c6a0", "#38b6f4", VIOLET, "#8a4b2b", "#23263a", "#ffffff"];
    const list = [];
    for (const [z, tries, sizes] of [[-0.3, 1500, [0.3, 0.5]], [-0.17, 420, [0.24, 0.42]]]) for (const { x, y, r } of scatter(6.4, 4.3, tries, () => between(...sizes), z < -0.2 ? -0.22 : 0.02)) list.push({ x, y, z, r: r * 2, turn: between(0, 3), color: pick(colors), tilt: z > -0.2 ? [between(-0.22, 0.22), between(-0.22, 0.22)] : [between(-0.05, 0.05), between(-0.05, 0.05)] });
    const parts = [plate, rim].map((g) => many(scene, g, gloss, list.map((b) => ({ at: [b.x, b.y, b.z], color: b.color }))));
    const yarn = new THREE.CapsuleGeometry(0.02, 0.19, 4, 8);
    const sewn = list.filter((b) => b.z < -0.2);
    many(scene, yarn, mat("#ffffff", { roughness: 0.9 }), sewn.flatMap((b) => [-1, 1].map((s) => ({ at: [b.x + Math.cos(b.turn) * 0, b.y, b.z + 0.012], turn: [0, 0, b.turn + (s * Math.PI) / 4], size: [b.r, b.r, b.r], color: "#ffffff" }))));
    const tile = mark(scene, { tile: { roughness: 0.2, clearcoat: 1 }, ink: { roughness: 0.3, clearcoat: 0.6 }, deep: 0.26, r: 0.3, edge: 0.07, soft: 0.02 });
    return {
      key: 2.7, spread: 1.6, sky: 1.4, env: 0.5, from: [-0.44, -0.54], to: [-0.34, -0.44], blur: 0.08,
      move(u) {
        tile.fall(u);
        list.forEach((b, i) => {
          const up = b.z > -0.2 ? Math.max(0, knock(u * 1.6 - Math.hypot(b.x, b.y) * 0.1, 7, 3)) * 0.5 : 0;
          for (const [k, part] of parts.entries()) part.put(i, { at: [b.x, b.y, b.z + up + k * 0.012], turn: [b.tilt[0] + up * 0.8, b.tilt[1] - up * 0.6, b.turn], size: [b.r, b.r, b.r] });
        });
        for (const part of parts) part.fresh();
      },
    };
  },

  /** A lawn with daisies, and some wind. */
  grass(scene) {
    mesh(scene, new THREE.PlaneGeometry(26, 18), mat("#1f5a22", { roughness: 1 }), [0, 0, -0.5]);
    const blade = new THREE.PlaneGeometry(0.036, 0.56, 1, 5);
    blade.translate(0, 0.28, 0);
    blade.rotateX(Math.PI / 2);
    const [p, n] = [blade.attributes.position, blade.attributes.normal];
    for (let i = 0; i < p.count; i++) {
      const k = clamp(p.getZ(i) / 0.56);
      p.setX(i, p.getX(i) * (1 - k ** 2.2 * 0.92));
      p.setY(i, 0.2 * k * k);
      p.setZ(i, p.getZ(i) * (1 - 0.12 * k));
      // Every blade takes the light of the whole lawn, so that it looks soft.
      n.setXYZ(i, 0, 0.35, 0.94);
    }
    const list = [];
    while (list.length < 34000) {
      const [x, y] = [between(-6, 6), between(-4, 4.4)];
      if (under(x, y, -0.03)) continue;
      const shade = 0.5 + 0.5 * Math.sin(x * 1.3 + Math.sin(y * 1.7) * 1.4) * Math.cos(y * 1.1);
      const near = clamp((Math.max(Math.abs(x), Math.abs(y)) - 0.5) / 0.3);
      list.push({ x, y, turn: between(0, 6.28), high: between(0.72, 1.12) * (0.72 + 0.28 * near), color: new THREE.Color().setHSL(0.27 + shade * 0.045 + between(-0.012, 0.012), 0.62, 0.27 + shade * 0.1 + between(-0.035, 0.05)) });
    }
    const lawn = many(scene, blade, mat("#ffffff", { roughness: 0.62, side: THREE.DoubleSide }), list.map((b) => ({ at: [b.x, b.y, -0.5], color: b.color })));
    const heads = scatter(5.6, 3.6, 900, () => 0.27, 0.05).map((f) => ({ ...f, z: between(-0.02, 0.1), size: between(0.8, 1.15), turn: between(0, 6) }));
    const petal = new THREE.SphereGeometry(0.1, 14, 10);
    petal.scale(1, 0.4, 0.16);
    petal.translate(0.13, 0, 0);
    const LEAVES = 13;
    const petals = many(scene, petal, mat("#ffffff", { roughness: 0.7 }), heads.flatMap((f) => Array.from({ length: LEAVES }, () => ({ at: [f.x, f.y, f.z] }))));
    const hearts = many(scene, new THREE.SphereGeometry(0.062, 20, 14), mat("#ffc21f", { roughness: 0.8 }), heads.map((f) => ({ at: [f.x, f.y, f.z] })));
    const tile = mark(scene, { deep: 0.42, r: 0.3, edge: 0.06, drop: 1.1 });
    return {
      key: 3.2, keyAt: [-6, 5, 6.5], keyColor: "#fff2d2", spread: 0.9, sky: 1.35, skyColor: "#d9ecff", env: 0.3, from: [0.34, -0.62], to: [0.26, -0.5], blur: 0.1, dark: 0.22,
      move(u) {
        tile.fall(u);
        const wind = (x, y) => 0.2 * Math.sin(x * 1.4 + y * 0.5 - u * 4.2) + 0.07 * Math.sin(x * 4.3 - y * 3 - u * 7);
        list.forEach((b, i) => lawn.put(i, { at: [b.x, b.y, -0.5], turn: [0.1 * wind(b.y, b.x), wind(b.x, b.y), b.turn], size: [1, 1, b.high] }));
        lawn.fresh();
        heads.forEach((f, i) => {
          const w = wind(f.x, f.y);
          for (let k = 0; k < LEAVES; k++) petals.put(i * LEAVES + k, { at: [f.x + w * 0.4, f.y, f.z], turn: [0, w * 0.5 - 0.1, f.turn + (k / LEAVES) * Math.PI * 2], size: [f.size, f.size, f.size] });
          hearts.put(i, { at: [f.x + w * 0.4, f.y, f.z + 0.012], size: [f.size, f.size, f.size * 0.6] });
        });
        petals.fresh();
        hearts.fresh();
      },
    };
  },

  /** Pencils, all sharpened, standing in a crowd. */
  pencils(scene) {
    const P = 0.37;
    const colors = ["#f4412f", "#ff8a1f", "#ffc51f", "#ffe36b", "#8fd14f", "#18a06a", "#19b9c9", "#2f8df4", "#1d3fa8", VIOLET, "#a45be0", "#ff6fae", "#ffb3c9", "#7a4a2a", "#20202a", "#fff6e6"];
    const up = (g) => (g.rotateX(Math.PI / 2), g);
    const body = up(new THREE.CylinderGeometry(0.176, 0.176, 3, 6).toNonIndexed());
    body.computeVertexNormals();
    body.translate(0, 0, -1.5 - 0.33);
    const wood = up(new THREE.CylinderGeometry(0.066, 0.172, 0.23, 32, 1, true));
    wood.translate(0, 0, -0.33 + 0.115);
    const lead = up(new THREE.CylinderGeometry(0.014, 0.066, 0.105, 24));
    lead.translate(0, 0, -0.1 + 0.0525);
    const list = [];
    for (let y = -14; y <= 24; y++) for (let x = -21; x <= 26; x++) {
      const [px, py] = [(x + (y & 1 ? 0.5 : 0)) * P, y * P * 0.866];
      if (under(px, py, 0.1)) continue;
      list.push({ x: px, y: py, z: -0.02 + between(-0.34, 0.1), turn: between(-0.25, 0.25), color: colors[Math.floor(clamp((Math.sin(px * 0.9 + py * 0.5) + Math.sin(py * 1.3 - px * 0.4) + 2) / 4 + between(-0.16, 0.16), 0, 0.999) * colors.length)] });
    }
    const parts = [
      many(scene, body, mat("#ffffff", { roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.12 }), list.map((q) => ({ at: [q.x, q.y, q.z], color: q.color }))),
      many(scene, wood, mat("#f3cf9f", { roughness: 0.85, bumpMap: repeat(bumps(256, 20, 0.6), 3, 1), bumpScale: 0.5 }), list.map((q) => ({ at: [q.x, q.y, q.z] }))),
      many(scene, lead, mat("#ffffff", { roughness: 0.5 }), list.map((q) => ({ at: [q.x, q.y, q.z], color: q.color }))),
    ];
    const tile = mark(scene, { deep: 0.9, r: 0.28, edge: 0.05 });
    return {
      key: 2.7, spread: 1.5, sky: 1.5, env: 0.4, from: [-0.42, -0.74], to: [-0.32, -0.62], blur: 0.1,
      move(u) {
        tile.fall(u);
        list.forEach((q, i) => {
          const z = q.z + 0.34 * knock(u * 1.9 - Math.hypot(q.x, q.y) * 0.3, 8, 3.4) - 0.04;
          for (const part of parts) part.put(i, { at: [q.x, q.y, z], turn: [0, 0, q.turn] });
        });
        for (const part of parts) part.fresh();
      },
    };
  },

  /** A garden of sand. The rake goes round the tile. */
  sand(scene) {
    const stones = [[-2.15, 0.95, 0.44, 0.34, 0.2], [-1.62, 1.22, 0.2, 0.16, -0.4], [2.35, -0.9, 0.5, 0.36, -0.5], [2.9, 1.35, 0.26, 0.22, 0.6], [-2.75, -1.35, 0.26, 0.2, 0.3]];
    const uniforms = { u: { value: 0 } };
    const grain = repeat(bumps(512, 90, 0.9), 14, 10);
    const ground = new THREE.PlaneGeometry(15, 10, 900, 600);
    // How far a place is from the tile, or from a stone: the grooves follow that.
    const [p, far] = [ground.attributes.position, new Float32Array(901 * 601)];
    for (let i = 0; i < p.count; i++) {
      const [x, y] = [p.getX(i), p.getY(i)];
      const [a, b] = [Math.max(0, Math.abs(x) - 0.2), Math.max(0, Math.abs(y) - 0.2)];
      let d = Math.hypot(a, b) - 0.3;
      let who = d < 1.18 ? 1 : 0;
      for (const [sx, sy, w, h] of stones) {
        const s = Math.hypot((x - sx) / w, (y - sy) / h) * Math.min(w, h) - Math.min(w, h);
        if (s < 0.46 && s < d) [d, who] = [s, 1];
      }
      far[i] = who ? d : 100 + y + 0.16 * Math.sin(x * 0.9);
    }
    ground.setAttribute("far", new THREE.BufferAttribute(far, 1));
    const material = mat("#ecd2a4", { roughness: 1, bumpMap: grain, bumpScale: 1.1 });
    const before = material.onBeforeCompile;
    material.onBeforeCompile = (shader) => {
      before(shader);
      shader.uniforms.u = uniforms.u;
      const wave = "attribute float far; uniform float u; float groove(float f){ float k = f > 50. ? 1. : smoothstep(0., .12, u * 2.6 + .12 - f); float s = sin(f * 6.2831 / .118); return .034 * (s > 0. ? s : s * .55) * k; }";
      shader.vertexShader = shader.vertexShader.replace("#include <common>", `#include <common>\n${wave}`).replace("#include <begin_vertex>", "vec3 transformed = position; transformed.z += groove(far);");
      // The slope is worked out for every pixel from the shape itself, so the grooves are crisp.
      shader.fragmentShader = shader.fragmentShader.replace("#include <normal_fragment_begin>", "float faceDirection = 1.; vec3 normal = -normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); if (normal.z < 0.) normal = -normal; vec3 nonPerturbedNormal = normal;");
    };
    material.customProgramCacheKey = () => "sand";
    const plate = mesh(scene, ground, material, [0, 0, -0.2]);
    plate.castShadow = false;
    const pebble = mat("#4a4a58", { roughness: 0.55, bumpMap: repeat(bumps(256, 14, 0.7), 2), bumpScale: 0.9, clearcoat: 0.25, clearcoatRoughness: 0.4 });
    for (const [x, y, w, h, turn] of stones) {
      const s = mesh(scene, new THREE.SphereGeometry(1, 64, 40), pebble, [x, y, -0.2]);
      s.scale.set(w, h, 0.24);
      s.rotation.z = turn;
    }
    const tile = mark(scene, { deep: 0.34, r: 0.3, edge: 0.06, drop: 1 });
    return {
      key: 3.6, keyAt: [-8, 4.5, 3.4], keyColor: "#ffe7c2", spread: 0.8, sky: 1.05, skyColor: "#e6e9ff", env: 0.22, from: [0.3, -0.46], to: [0.22, -0.36], blur: 0.06, dark: 0.26,
      move: (u) => (tile.fall(u), (uniforms.u.value = clamp(u))),
    };
  },

  /** A pit full of balls. The tile has jumped in. */
  balls(scene) {
    const colors = ["#ffffff", "#ffd23c", "#ff5f8d", VIOLET, "#38c6f4", "#ff7a45", "#8f93ff"];
    const list = [];
    for (const [z, off] of [[-0.86, 0.31], [-0.36, 0]]) for (let y = -9; y <= 9; y++) for (let x = -13; x <= 13; x++) {
      const [px, py] = [(x + (y & 1 ? 0.5 : 0)) * 0.64 + off + between(-0.05, 0.05), y * 0.555 + off * 0.6 + between(-0.05, 0.05)];
      if (z > -0.5 && under(px, py, 0.17)) continue;
      list.push({ x: px, y: py, z: z + between(-0.09, 0.09), color: pick(colors), at: between(0, 0.16) });
    }
    const all = many(scene, new THREE.SphereGeometry(0.325, 40, 26), mat("#ffffff", { roughness: 0.34, clearcoat: 0.55, clearcoatRoughness: 0.16 }), list.map((b) => ({ at: [b.x, b.y, b.z], color: b.color })));
    mesh(scene, new THREE.PlaneGeometry(26, 18), mat("#39265e"), [0, 0, -1.4]);
    const tile = mark(scene, { tile: { roughness: 0.28 }, deep: 0.5, r: 0.3, edge: 0.08, drop: 1.3 });
    return {
      key: 2.6, spread: 2.2, sky: 1.6, env: 0.42, from: [0.44, -0.5], to: [0.34, -0.4], blur: 0.11,
      move(u) {
        tile.fall(u);
        tile.rotation.set(0.12 * (1 - spring(u * 1.4)), -0.14 * (1 - spring(u * 1.4)), 0.05 * (1 - u));
        list.forEach((b, i) => {
          const d = Math.hypot(b.x, b.y);
          const up = Math.max(0, knock(u * 2.1 - d * 0.2 - b.at, 6.4, 1.9)) * 1.25 * Math.exp(-d * 0.18);
          all.put(i, { at: [b.x * (1 + up * 0.04), b.y * (1 + up * 0.04), b.z + up] });
        });
        all.fresh();
      },
    };
  },

  /** A toy made of steel pins. Something runs through under them. */
  pins(scene) {
    const P = 0.104;
    const pin = new THREE.CylinderGeometry(0.043, 0.043, 1.5, 14, 1, true);
    pin.rotateX(Math.PI / 2);
    pin.translate(0, 0, -0.75);
    const head = new THREE.SphereGeometry(0.043, 14, 7, 0, 6.2832, 0, Math.PI / 2);
    head.rotateX(Math.PI / 2);
    const list = [];
    for (let y = -28; y <= 46; y++) for (let x = -46; x <= 58; x++) {
      const [px, py] = [(x + (y & 1 ? 0.5 : 0)) * P, y * P * 0.866];
      if (!under(px, py, 0.04)) list.push({ x: px, y: py, d: Math.hypot(px, py) });
    }
    const steel = mat("#dfe3f2", { metalness: 1, roughness: 0.24, envMapIntensity: 1.25 });
    const parts = [pin, head].map((g) => many(scene, g, steel, list.map((q) => ({ at: [q.x, q.y, 0] }))));
    mesh(scene, new THREE.PlaneGeometry(26, 18), mat("#101018", { roughness: 0.7 }), [0, 0, -0.62]);
    const tile = mark(scene, { deep: 0.7, r: 0.27, edge: 0.06, drop: 0.8 });
    return {
      key: 2.8, keyAt: [-6, 5, 5], spread: 1.4, sky: 1.6, env: 1, room: ["#2a2b38", "#ffffff", "#8f95ff"], from: [-0.34, -0.62], to: [-0.25, -0.5], blur: 0.09, dark: 0.3,
      move(u) {
        tile.fall(u);
        list.forEach((q, i) => {
          const wave = Math.sin(q.d * 3.1 - u * 7.5) * Math.exp(-(((q.d - 0.7 - u * 2.6) / 1.5) ** 2)) * 0.34 + 0.07 * Math.sin(q.x * 1.6 + u * 3) * Math.cos(q.y * 1.9 - u * 2);
          for (const part of parts) part.put(i, { at: [q.x, q.y, -0.2 + wave] });
        });
        for (const part of parts) part.fresh();
      },
    };
  },

  /** Breakfast for everybody. */
  cups(scene) {
    const P = [1.5, 1.42];
    mesh(scene, slab(26, 18, 0.4, 0.1), mat("#f6b48f", { roughness: 0.55, clearcoat: 0.2 }), [0, 0, -0.62]);
    const turned = (points, n = 64) => {
      const g = new THREE.LatheGeometry(points.map(([r, z]) => new THREE.Vector2(r, z)), n);
      g.rotateX(Math.PI / 2);
      return g;
    };
    const curve = (list) => new THREE.SplineCurve(list.map(([a, b]) => new THREE.Vector2(a, b))).getPoints(40).map((v) => [Math.max(0, v.x), v.y]);
    const cup = turned(curve([[0.0, -0.5], [0.24, -0.5], [0.36, -0.36], [0.44, -0.12], [0.462, 0.0], [0.445, 0.022], [0.425, 0.0], [0.4, -0.12], [0.32, -0.34], [0.0, -0.4]]));
    const plate = turned(curve([[0.0, -0.58], [0.36, -0.58], [0.6, -0.52], [0.655, -0.485], [0.64, -0.47], [0.58, -0.495], [0.36, -0.54], [0.0, -0.54]]));
    const ear = new THREE.TorusGeometry(0.15, 0.042, 14, 40);
    ear.rotateX(Math.PI / 2);
    ear.scale(1, 1, 1.05);
    const drink = (a, b, kind) => drawn(320, 320, (pen) => {
      const g = pen.createRadialGradient(160, 160, 40, 160, 160, 160);
      g.addColorStop(0, a);
      g.addColorStop(0.82, a);
      g.addColorStop(1, b);
      pen.fillStyle = g;
      pen.fillRect(0, 0, 320, 320);
      pen.strokeStyle = pen.fillStyle = "#fff6e8";
      pen.lineCap = "round";
      // A tulip: three hearts, one behind the other.
      if (kind === 1) for (const [y, w] of [[88, 92], [140, 78], [196, 54]]) {
        pen.beginPath();
        pen.moveTo(160, y + w * 0.62);
        pen.bezierCurveTo(160 - w * 1.5, y + w * 0.1, 160 - w * 0.9, y - w * 0.62, 160, y - w * 0.1);
        pen.bezierCurveTo(160 + w * 0.9, y - w * 0.62, 160 + w * 1.5, y + w * 0.1, 160, y + w * 0.62);
        pen.fill();
        pen.save();
        pen.globalCompositeOperation = "source-atop";
        pen.strokeStyle = a;
        pen.lineWidth = 9;
        pen.stroke();
        pen.restore();
      }
      if (kind === 2) {
        pen.beginPath();
        pen.moveTo(160, 236);
        pen.bezierCurveTo(30, 150, 74, 62, 160, 122);
        pen.bezierCurveTo(246, 62, 290, 150, 160, 236);
        pen.fill();
      }
      if (kind === 3) for (let k = 0; k < 3; k++) {
        pen.lineWidth = 15;
        pen.beginPath();
        for (let i = 0; i < 60; i++) {
          const [f, r] = [i * 0.09 + k * 2.09, 12 + i * 1.9];
          pen[i ? "lineTo" : "moveTo"](160 + Math.cos(f) * r, 160 + Math.sin(f) * r);
        }
        pen.stroke();
      }
    });
    const drinks = [drink("#b9723c", "#6d3717", 1), drink("#2a1710", "#150a06", 0), drink("#9cc65a", "#5f8f2c", 2), drink("#c98a55", "#86502a", 3), drink("#e2608a", "#a8325c", 1), drink("#d9873c", "#a4561d", 0)];
    const china = ["#ffffff", "#ffffff", "#c9ccff", "#ffe3a3", "#bfead8", "#ff8f6b"];
    const list = around(5, 3, (x, y) => ({ x: (x + (y & 1 ? 0.5 : 0)) * P[0] * (y ? 1 : 1.03), y: y * P[1], color: pick(china), drink: pick([0, 1, 2, 3, 4, 5, 0, 3]), turn: between(-0.8, 0.8) }));
    const glaze = mat("#ffffff", { roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06, side: THREE.DoubleSide });
    const parts = [cup, plate, ear].map((g) => many(scene, g, glaze, list.map((c) => ({ at: [c.x, c.y, 0], color: c.color }))));
    const round = new THREE.CircleGeometry(0.408, 56);
    const wet = list.map((c) => mesh(scene, round, mat("#ffffff", { map: drinks[c.drink], roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.04 }), [c.x, c.y, -0.09]));
    mesh(scene, plate, mat("#ffffff", { roughness: 0.22, clearcoat: 1, side: THREE.DoubleSide }), [0, 0, 0]).scale.set(1.1, 1.1, 1);
    const tile = mark(scene, { deep: 0.5, r: 0.3, edge: 0.07, drop: 0.9 });
    return {
      key: 2.8, spread: 1.7, sky: 1.4, env: 0.5, room: ["#5a4a44", "#ffffff", "#ffe2cf"], from: [0.36, -0.5], to: [0.28, -0.4], blur: 0.08,
      move(u) {
        tile.fall(u);
        list.forEach((c, i) => {
          const d = Math.hypot(c.x, c.y);
          const up = Math.max(0, knock(u * 2 - d * 0.16, 7, 3.4)) * 0.3;
          const turn = c.turn + (1 - spring(u * 1.2 + 0.05)) * (i % 2 ? 0.9 : -0.9);
          parts[0].put(i, { at: [c.x, c.y, up], turn: [0, 0, turn] });
          parts[1].put(i, { at: [c.x, c.y, up * 0.3] });
          parts[2].put(i, { at: [c.x + Math.cos(turn) * 0.5, c.y + Math.sin(turn) * 0.5, up - 0.2], turn: [0, 0, turn] });
          wet[i].position.z = up - 0.09;
          wet[i].rotation.z = turn - 0.3;
        });
        for (const part of parts) part.fresh();
      },
    };
  },

  /** Paper planes, all going the same way. */
  planes(scene) {
    const sky = drawn(16, 512, (pen) => {
      const g = pen.createLinearGradient(0, 0, 0, 512);
      g.addColorStop(0, "#5f9dff");
      g.addColorStop(1, "#b9deff");
      pen.fillStyle = g;
      pen.fillRect(0, 0, 16, 512);
    });
    mesh(scene, new THREE.PlaneGeometry(26, 17), new THREE.MeshBasicMaterial({ map: sky }), [0, 0, -3.6]);
    const puffs = [];
    for (const [cx, cy] of [[-3.6, 2.2], [3.4, 0.9], [-1.2, -2.6], [4.8, -2.4], [0.9, 3.1], [-5.4, -0.8]]) for (let i = 0; i < 9; i++) puffs.push({ at: [cx + between(-1, 1), cy + between(-0.24, 0.24), -3 + between(-0.2, 0.2)], size: [1, 0.8, 0.7].map((n) => n * between(0.3, 0.62)) });
    const clouds = many(scene, new THREE.SphereGeometry(1, 28, 20), mat("#ffffff", { roughness: 1 }), puffs);
    clouds.castShadow = clouds.receiveShadow = false;
    // The same plane as on the site: two wings with a crease in each, and the fold between them. It flies along x.
    const at = [];
    const face = (...list) => list.forEach(([x, y, z]) => at.push(x, y, z));
    for (const s of [-1, 1]) {
      face([0.62, 0, 0], [-0.42, s * 0.44, 0.1], [-0.36, s * 0.2, 0.07]);
      face([0.62, 0, 0], [-0.36, s * 0.2, 0.07], [-0.3, s * 0.045, 0.02]);
      face([0.62, 0, 0], [-0.3, s * 0.045, 0.02], [-0.3, 0, -0.2]);
    }
    const dart = new THREE.BufferGeometry();
    dart.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
    dart.setAttribute("uv", new THREE.Float32BufferAttribute(new Array((at.length / 3) * 2).fill(0), 2));
    dart.computeVertexNormals();
    const way = 0.62;
    const list = [];
    for (let i = 0; i < 1500 && list.length < 84; i++) {
      const one = { x: between(-7.5, 6), y: between(-4.6, 4.2), z: between(-2.2, 0.75), size: between(0.7, 1.05), color: pick(["#ffffff", "#ffffff", "#ffffff", "#d9dbff", "#a4a8fb", "#ff9d74"]), roll: between(0, 6), fast: between(0.85, 1.2) };
      if (Math.hypot(one.x + 0.9, one.y + 0.6) < 1.5 && one.z > -0.8) continue;
      if (list.every((o) => (o.x - one.x) ** 2 + (o.y - one.y) ** 2 + (o.z - one.z) ** 2 * 0.4 > 0.95)) list.push(one);
    }
    const all = many(scene, dart, mat("#ffffff", { roughness: 0.85, side: THREE.DoubleSide }), list.map((q) => ({ at: [q.x, q.y, q.z], color: q.color })));
    const tile = mark(scene, { deep: 0.3, r: 0.3, edge: 0.07, drop: 1.2 });
    return {
      key: 3, keyAt: [-5, 6, 7], spread: 1.2, sky: 1.7, skyColor: "#dcebff", env: 0.34, from: [-0.3, -0.42], to: [-0.2, -0.32], blur: 0.14, dark: 0.12,
      move(u) {
        tile.fall(u);
        tile.rotation.set(0.05, 0.1 * Math.sin(u * 3), 0.06 * (1 - u));
        list.forEach((q, i) => {
          const go = (u - 0.4) * 1.9 * q.fast;
          const roll = 0.32 * Math.sin(u * 5 + q.roll);
          all.put(i, { at: [q.x + Math.cos(way) * go, q.y + Math.sin(way) * go, q.z + 0.06 * Math.sin(u * 6 + q.roll)], turn: [roll, 0, way + roll * 0.25], size: [q.size, q.size, q.size] });
        });
        all.fresh();
      },
    };
  },
};
