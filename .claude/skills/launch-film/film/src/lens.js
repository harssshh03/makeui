// The camera. Every frame is the average of many quick pictures. Each one has the light, the lens and the moment a little
// different, and that gives soft shadows, soft edges, depth and motion blur without any tricks.
import * as THREE from "three";

export const [W, H] = [2560, 1440];
/** The tile is one unit wide, always in the middle, and this many pixels on screen. */
export const TILE = 360;

const canvas = document.createElement("canvas");
const gl = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
gl.setPixelRatio(1);
gl.shadowMap.enabled = true;
gl.shadowMap.type = THREE.PCFShadowMap;
gl.getContext().getExtension("EXT_float_blend");

const target = (w, h, type, depth) => new THREE.WebGLRenderTarget(w, h, { type, depthBuffer: !!depth, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
let one, sum, glow;

const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
quad.frustumCulled = false;
const vertexShader = "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }";
const pass = (fragmentShader, uniforms, more) => new THREE.ShaderMaterial({ vertexShader, fragmentShader: `varying vec2 v; ${fragmentShader}`, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...more });
const add = pass("uniform sampler2D a; uniform float k; void main(){ vec4 c = texture2D(a, v); if (any(isnan(c)) || any(isinf(c))) c = vec4(0., 0., 0., 1.); gl_FragColor = vec4(min(c.rgb, vec3(40.)), c.a) * k; }", { a: { value: null }, k: { value: 1 } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation });
const soft = pass("uniform sampler2D a; uniform vec2 d; uniform float cut; void main(){ vec3 s = vec3(0.); float n = 0.; for (int i = -6; i <= 6; i++){ float w = exp(-float(i * i) / 14.); vec3 c = texture2D(a, v + d * float(i)).rgb; s += max(c - cut, 0.) * w; n += w; } gl_FragColor = vec4(s / n, 1.); }", { a: { value: null }, d: { value: new THREE.Vector2() }, cut: { value: 0 } });
const print = pass(
  `uniform sampler2D a, g0, g1, g2, g3; uniform float bloom, dark, seed, light; uniform vec2 size;
  vec3 neutral(vec3 c){ float s = .8 - .04, d = .15; float x = min(c.r, min(c.g, c.b)); float o = x < .08 ? x - 6.25 * x * x : .04; c -= o; float p = max(c.r, max(c.g, c.b)); if (p < s) return c; float q = 1. - s; float n = 1. - q * q / (p + q - s); c *= n / p; float g = 1. - 1. / (d * (p - n) + 1.); return mix(c, vec3(n), g); }
  float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
  void main(){ vec4 all = texture2D(a, v); vec3 c = all.rgb / max(all.a, .0001) + bloom * (texture2D(g0, v).rgb * .35 + texture2D(g1, v).rgb * .3 + texture2D(g2, v).rgb * .25 + texture2D(g3, v).rgb * .2);
    vec2 q = (v - .5) * vec2(1.78, 1.); c *= light * (1. - dark * smoothstep(.35, 1.15, length(q)));
    c = neutral(c); c = mix(c * 12.92, 1.055 * pow(max(c, vec3(0.)), vec3(1. / 2.4)) - .055, step(vec3(.0031308), c));
    gl_FragColor = vec4(c + (hash(floor(v * size)) - .5) * .008, 1.) * all.a; }`,
  { size: { value: new THREE.Vector2() }, a: { value: null }, g0: { value: null }, g1: { value: null }, g2: { value: null }, g3: { value: null }, bloom: { value: 0 }, dark: { value: 0.25 }, seed: { value: 0 }, light: { value: 1 } },
);
/** The film in the camera: how many pixels it has. */
function load(w, h) {
  if (sum?.width === w && sum.height === h) return;
  for (const t of [one, sum, ...(glow ?? []).flat()]) t?.dispose();
  one = target(w, h, THREE.HalfFloatType, true);
  sum = target(w, h, THREE.FloatType);
  glow = [4, 8, 16, 32].map((k) => [0, 1].map(() => target(Math.ceil(w / k), Math.ceil(h / k), THREE.HalfFloatType)));
  gl.setSize(w, h, false);
  add.uniforms.a.value = one.texture;
  print.uniforms.a.value = sum.texture;
  print.uniforms.size.value.set(w, h);
  glow.forEach(([a], i) => (print.uniforms[`g${i}`].value = a.texture));
}
function draw(material, into) {
  quad.material = material;
  gl.setRenderTarget(into);
  gl.render(quad, flat);
}

/** Evenly spread numbers between 0 and 1. */
const halton = (i, base) => {
  let [f, r] = [1, 0];
  for (; i > 0; i = Math.floor(i / base)) r += (f /= base) * (i % base);
  return r;
};

/** What shiny things see around them: a dark room with three bright windows. */
function room([wall, big, side]) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(wall);
  const panel = (color, power, w, h, at) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(...at);
    m.lookAt(0, 0, 0);
    scene.add(m);
  };
  panel(big, 7, 9, 5, [-5, 9, 9]);
  panel(big, 3, 3, 9, [11, 2, 6]);
  panel(side, 3.5, 8, 3, [-3, -11, 7]);
  const make = new THREE.PMREMGenerator(gl);
  const map = make.fromScene(scene, 0.02).texture;
  make.dispose();
  return map;
}

const camera = new THREE.PerspectiveCamera(26, W / H, 0.5, 60);
const FAR = H / TILE / 2 / Math.tan((13 * Math.PI) / 180);

/** One world, ready to be photographed. `build(scene)` fills it and returns what it needs. With `cut` it is a square of that many pixels, with nothing behind it.
 * With `size` it is [width, height] in pixels, and `units` of the world fit into its width. */
export function world(build, cut, size = cut ? [cut, cut] : [W, H]) {
  const [w, h] = size;
  load(w, h);
  camera.aspect = w / h;
  const scene = new THREE.Scene();
  const set = { back: "#000", key: 2.6, keyAt: [-4, 6, 8], keyColor: "#fff4e6", spread: 1.6, sky: 1.5, skyColor: "#dfe8ff", env: 0.5, room: ["#22242a", "#ffffff", "#b9c4ff"], bloom: 0.05, dark: 0.25, blur: 0.06, light: 1, from: [0.3, -0.42], to: [0.22, -0.34], near: 1.12, lift: 1, move: () => {}, ...build(scene) };
  camera.fov = (Math.atan(set.units ? (set.units * h) / w / 2 / FAR : (h / H) * Math.tan((13 * Math.PI) / 180)) * 360) / Math.PI;
  scene.background = cut ? null : new THREE.Color(set.back);
  scene.environment = room(set.room);
  scene.environmentIntensity = set.env;
  const lamp = (color, size) => {
    const light = new THREE.DirectionalLight(color, 1);
    light.castShadow = true;
    light.shadow.mapSize.set(size, size);
    // The shadow has a fixed number of pixels, so it only covers what is in the picture.
    const [x, y] = cut ? [1.1, 1.1] : [7, 5.5];
    Object.assign(light.shadow.camera, { left: -x, right: x, top: y, bottom: -y, near: cut ? 16 : 1, far: cut ? 20 : 40 });
    light.shadow.normalBias = (cut ? 0.004 : 0.02) * set.lift;
    light.shadow.bias = -0.0006 * set.lift;
    scene.add(light, light.target);
    return light;
  };
  const [key, sky] = [lamp(set.keyColor, 2048), lamp(set.skyColor, 1024)];

  /** The moment `u` (0 is the cut, 1 is the next cut), as an average of `n` pictures. `open` is how long the shutter is open. */
  function photo(u, n, open) {
    gl.setRenderTarget(sum);
    gl.setClearColor(0, 0);
    gl.clear();
    add.uniforms.k.value = 1 / n;
    for (let i = 0; i < n; i++) {
      const h = [2, 3, 5, 7, 11, 13, 17].map((b, k) => (halton(i + 1, b) + k * 0.37) % 1);
      const at = u + ((i + 0.5) / n) * open;
      set.move(at);
      // A quick push in that settles.
      const k = 1 - (1 - Math.min(1, Math.max(0, at))) ** 3;
      const [x, y] = [0, 1].map((a) => set.from[a] + (set.to[a] - set.from[a]) * k);
      const far = FAR * (set.near + (1 - set.near) * k);
      const spin = 2 * Math.PI * h[0];
      const wide = set.blur * Math.sqrt(h[1]);
      camera.position.set(Math.sin(x) * far, Math.sin(y) * far, Math.cos(x) * Math.cos(y) * far);
      camera.up.set(0, 1, 0);
      camera.lookAt(0, 0, 0);
      // A point on the lens; the middle of the tile stays sharp.
      camera.position.add(new THREE.Vector3(Math.cos(spin) * wide, Math.sin(spin) * wide, 0).applyQuaternion(camera.quaternion));
      camera.lookAt(0, 0, 0);
      camera.setViewOffset(...size, h[2] - 0.5, h[3] - 0.5, ...size);
      const turn = 2 * Math.PI * h[4];
      const off = set.spread * Math.sqrt(h[5]);
      key.position.set(set.keyAt[0] + Math.cos(turn) * off, set.keyAt[1] + Math.sin(turn) * off, set.keyAt[2]).normalize().multiplyScalar(18);
      key.intensity = set.key;
      const [a, r] = [2 * Math.PI * h[6], Math.sqrt((i + 0.5) / n) * 0.96];
      sky.position.set(Math.cos(a) * r, Math.sin(a) * r, Math.sqrt(1 - r * r)).multiplyScalar(18);
      sky.intensity = set.sky / Math.sqrt(1 - r * r) ** 0.5;
      gl.setRenderTarget(one);
      gl.setClearColor(0, cut ? 0 : 1);
      gl.render(scene, camera);
      gl.autoClear = false;
      draw(add, sum);
      gl.autoClear = true;
    }
    let from = sum;
    for (const [a, b] of glow) {
      soft.uniforms.cut.value = from === sum ? 0.9 : 0;
      soft.uniforms.a.value = from.texture;
      soft.uniforms.d.value.set(1 / a.width, 0);
      draw(soft, b);
      soft.uniforms.cut.value = 0;
      soft.uniforms.a.value = b.texture;
      soft.uniforms.d.value.set(0, 1 / a.height);
      draw(soft, a);
      from = a;
    }
    Object.assign(print.uniforms.bloom, { value: set.bloom });
    print.uniforms.dark.value = set.dark;
    print.uniforms.light.value = set.light;
    print.uniforms.seed.value = u * 7;
    draw(print, null);
    return canvas;
  }
  const close = () => scene.traverse((o) => {
    o.geometry?.dispose();
    for (const m of [o.material].flat().filter(Boolean)) {
      for (const v of Object.values(m)) if (v?.isTexture) v.dispose();
      m.dispose();
    }
  });
  return { photo, close };
}
