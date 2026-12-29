import { THREE, setIcons, clamp } from "./kit.js";
import { Film } from "./film.js";
const q = new URLSearchParams(location.search),
  W = +(q.get("w") || 1920),
  H = Math.round((W * 9) / 16),
  FPS = 60,
  canvas = document.getElementById("c");
const say = (m) => console.log(m);
const font = new FontFace("GeistFilm", "url(/assets/geist-sans.woff2)", { weight: "100 900" });
document.fonts.add(await font.load());
setIcons(await fetch("/assets/icons.json").then((r) => r.json()));
const R = new THREE.WebGLRenderer({
  canvas,
  antialias: false,
  preserveDrawingBuffer: true,
  powerPreference: "high-performance",
});
R.setPixelRatio(1);
R.setSize(W, H, false);
R.autoClear = false;
R.info.autoReset = false;
// a room of white light with soft boxes, so everything looks like clean plastic
function room() {
  const s = new THREE.Scene(),
    g = new THREE.Mesh(
      new THREE.SphereGeometry(30, 32, 24),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        vertexShader:
          "varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader:
          "varying vec3 p;void main(){float y=p.y;vec3 c=mix(vec3(.30,.33,.50),vec3(.80,.83,.95),smoothstep(-.75,.05,y));c=mix(c,vec3(1.12),smoothstep(.0,.85,y));gl_FragColor=vec4(c,1.);}",
      }),
    );
  s.add(g);
  const box = (w, h, x, y, z, k) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  box(9, 5, -8, 11, 9, 7);
  box(3, 9, 13, 5, 6, 3.4);
  box(12, 1.6, 2, 13, -6, 4);
  box(5, 5, 4, -12, 6, 0.9);
  return s;
}
const pm = new THREE.PMREMGenerator(R),
  env = pm.fromScene(room(), 0.012).texture;
const tl = new THREE.TextureLoader(),
  tex = {},
  names = await fetch("/assets/screens.json").then((r) => r.json());
await Promise.all(
  names.map(async (n) => {
    const t = await tl.loadAsync("/assets/screens/" + n + ".jpg");
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    tex[n] = t;
  }),
);
const film = Film({ env, tex });
const HF = { type: THREE.HalfFloatType, format: THREE.RGBAFormat },
  shot = new THREE.WebGLRenderTarget(W, H, { ...HF, samples: 4 }),
  sum = new THREE.WebGLRenderTarget(W, H, { ...HF, depthBuffer: false }),
  b1 = new THREE.WebGLRenderTarget(W >> 2, H >> 2, { ...HF, depthBuffer: false }),
  b2 = b1.clone();
const flatCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
  quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)),
  qs = new THREE.Scene();
qs.add(quad);
quad.frustumCulled = false;
const pass = (frag, uniforms, o = {}) =>
  new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms,
    vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: "varying vec2 u;" + frag,
    ...o,
  });
const back = pass(
  `uniform float kind,night,halo,t;vec3 lin(vec3 c){return pow(c,vec3(2.2));}
  void main(){vec2 p=(u-.5)*vec2(1.7778,1.);float r=length(p-vec2(0.,.03));vec3 c;
  if(kind<.5)c=mix(vec3(1.),lin(vec3(.905,.925,.985)),smoothstep(.28,1.08,r));
  else if(kind<1.5)c=mix(mix(vec3(.93,.95,1.),lin(vec3(.80,.86,.985)),smoothstep(.45,1.,u.y)),mix(vec3(.006,.006,.012),vec3(.012,.013,.035),u.y),night);
  else{c=mix(vec3(.0030,.0031,.0066),vec3(.0014,.0014,.002),smoothstep(.0,1.,r));float a=atan(p.y,p.x)+t*.5;vec3 k=.5+.5*cos(a+vec3(0.,2.2,4.1));c+=k*vec3(.045,.03,.075)*halo*.75*exp(-r*r*7.);}
  gl_FragColor=vec4(c,1.);}`,
  { kind: { value: 0 }, night: { value: 0 }, halo: { value: 0 }, t: { value: 0 } },
);
const add = pass(
  "uniform sampler2D a;uniform float k;void main(){gl_FragColor=min(texture2D(a,u),vec4(6.))*k;}",
  { a: { value: shot.texture }, k: { value: 1 } },
  {
    transparent: true,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
    blendEquation: THREE.AddEquation,
  },
);
const blur = pass(
  "uniform sampler2D a;uniform vec2 d;uniform float lo;void main(){vec3 c=vec3(0.);float s=0.;for(int i=-14;i<=14;i++){float x=float(i),k=exp(-x*x/70.);vec3 q=texture2D(a,u+d*x*1.6).rgb;c+=max(q-lo,0.)*k;s+=k;}gl_FragColor=vec4(c/s,1.);}",
  { a: { value: null }, d: { value: new THREE.Vector2() }, lo: { value: 0 } },
);
const last = pass(
  `uniform sampler2D a,g;uniform float k,flash,seed;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+seed)*43758.5453);}
  void main(){vec3 c=texture2D(a,u).rgb+texture2D(g,u).rgb*k*3.;c=mix(c,vec3(1.),flash);vec3 x=max(c-.86,0.);c=mix(c,.86+.14*(1.-exp(-x/.14)),step(1.02,c));c=clamp(c,0.,1.);
  c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c+(h(gl_FragCoord.xy)-.5)/255.*1.4,1.);}`,
  { a: { value: sum.texture }, g: { value: b1.texture }, k: { value: 0 }, flash: { value: 0 }, seed: { value: 0 } },
);
const run = (m, to) => {
  quad.material = m;
  R.setRenderTarget(to);
  R.render(qs, flatCam);
};
function draw(t, n) {
  R.setRenderTarget(sum);
  R.setClearColor(0, 0);
  R.clear(true, false, false);
  let bloom = 0,
    flash = 0;
  const open = 0.62 / FPS;
  for (let i = 0; i < n; i++) {
    const at = clamp(t + ((i + 0.5) / n - 0.5) * open, 0, film.LENGTH),
      p = film.pose(at),
      k = back.uniforms;
    k.kind.value = p.bg;
    k.night.value = p.night ?? 0;
    k.halo.value = p.halo ?? 0;
    k.t.value = p.t ?? 0;
    bloom += p.bloom / n;
    flash += (p.flash ?? 0) / n;
    R.setRenderTarget(shot);
    R.clear(true, true, false);
    run(back, shot);
    R.render(p.scene, p.cam);
    R.clearDepth();
    R.render(film.hud, film.hudCam);
    add.uniforms.k.value = 1 / n;
    run(add, sum);
  }
  if (bloom > 0.001) {
    const w = blur.uniforms;
    w.lo.value = 0.12;
    w.a.value = sum.texture;
    w.d.value.set(4 / W, 0);
    run(blur, b2);
    w.lo.value = 0;
    w.a.value = b2.texture;
    w.d.value.set(0, 4 / H);
    run(blur, b1);
    w.a.value = b1.texture;
    w.d.value.set(9 / W, 0);
    run(blur, b2);
    w.a.value = b2.texture;
    w.d.value.set(0, 9 / H);
    run(blur, b1);
  }
  last.uniforms.k.value = bloom;
  last.uniforms.flash.value = flash;
  last.uniforms.seed.value = (t * 60) % 97;
  run(last, null);
}
window.film = film;
window.draw = draw;
window.canvas = canvas;
/** Contact sheet of chosen moments. */
window.sheet = async (times, cols, w, n = 4) => {
  const h = Math.round((w * 9) / 16),
    c = document.createElement("canvas"),
    x = c.getContext("2d");
  c.width = cols * (w + 4);
  c.height = Math.ceil(times.length / cols) * (h + 17);
  x.fillStyle = "#444";
  x.fillRect(0, 0, c.width, c.height);
  x.font = "12px sans-serif";
  x.imageSmoothingQuality = "high";
  const t0 = performance.now();
  times.forEach((t, i) => {
    draw(t, n);
    const X = (i % cols) * (w + 4),
      Y = Math.floor(i / cols) * (h + 17);
    x.fillStyle = "#fff";
    x.fillText(t.toFixed(2) + "s  beat " + (t / 0.4).toFixed(1), X + 3, Y + 12);
    x.drawImage(canvas, X, Y + 16, w, h);
  });
  await fetch("/save?f=out/sheet.png", { method: "POST", body: await new Promise((r) => c.toBlob(r, "image/png")) });
  return times.length + " pictures, " + ((performance.now() - t0) / times.length).toFixed(0) + " ms each";
};
window.ready = true;
say("ready " + R.info.memory.geometries + " shapes " + R.info.memory.textures + " textures");
window.encoder = () => import("./encode.js");
