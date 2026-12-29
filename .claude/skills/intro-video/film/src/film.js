// The film as one function of time. pose(t) puts everything where it belongs at second t.
import {
  THREE,
  BEAT,
  TAU,
  C,
  clamp,
  lerp,
  span,
  smooth,
  inOut,
  outExpo,
  inExpo,
  outCubic,
  inCubic,
  outBack,
  spring,
  kick,
  rand,
  plastic,
  mesh,
  group,
  ball as orb,
  rbox,
  text,
  letters,
} from "./kit.js";
import { build, NAMES, plane } from "./pieces.js";
import { City } from "./city.js";
import { Ai } from "./ai.js";
/** How many pieces makeui has. The film says this number twice. */
const COUNT = 293;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  FOV = 30,
  DIST = (h) => h / 2 / Math.tan((FOV / 2) * (Math.PI / 180));
export const LENGTH = 32.4,
  UNIT = 1 / 120;

export function Film({ env, tex }) {
  const A = new THREE.Scene();
  A.environment = env;
  A.environmentIntensity = 0.88;
  const sun = new THREE.DirectionalLight("#ffffff", 1.0);
  sun.position.set(-3, 6, 7);
  A.add(sun, sun.target);
  const cam = new THREE.PerspectiveCamera(FOV, 16 / 9, 0.05, 400);
  const hud = new THREE.Scene(),
    hudCam = new THREE.OrthographicCamera(-960, 960, 540, -540, -10, 10);
  const events = [];
  const hear = (b, kind, o = {}) => events.push({ t: b * BEAT, kind, ...o });

  // ---- the ball
  const ballMat = new THREE.MeshPhysicalMaterial({
    color: "#5a60f0",
    roughness: 0.2,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
  });
  const makeBall = () => {
    const m = new THREE.Mesh(orb(1, 64), ballMat),
      g = new THREE.Group();
    g.add(m);
    g.put = (p, r, v, squash = 0) => {
      g.position.copy(p);
      const s = v ? v.length() : 0,
        k = Math.min(0.32, s * 0.011);
      g.quaternion.identity();
      if (squash) g.scale.set(r * (1 + squash * 0.55), r * (1 - squash), r * (1 + squash * 0.55));
      else {
        if (s > 0.5) g.quaternion.setFromUnitVectors(V(0, 1, 0), v.clone().normalize());
        g.scale.set(r * (1 - k * 0.45), r * (1 + k), r * (1 - k * 0.45));
      }
    };
    return g;
  };
  const hero = makeBall();
  A.add(hero);

  // ---- labels at the foot of the picture
  const labels = [];
  const label = (str, from, to, o = {}) => {
    const m = text(str, o.px ?? 44, {
      weight: o.weight ?? 540,
      color: o.color ?? "#1b1b20",
      track: -0.025,
      chip: o.chip,
    });
    m.position.y = o.y ?? -420;
    hud.add(m);
    labels.push({ m, from: from * BEAT, to: to * BEAT, y: o.y ?? -420, slow: o.slow ?? 0 });
  };
  const showLabels = (t) => {
    for (const l of labels) {
      const a = clamp((t - l.from) / (l.slow || 0.09)),
        z = clamp((l.to - t) / 0.07);
      l.m.visible = a > 0 && z > 0;
      l.m.material.opacity = smooth(a) * z;
      l.m.position.y = l.y - 16 * (1 - outCubic(a));
    }
  };

  // ---- 1. title and the steps down
  const T1 = V(0, 0, 0),
    touch = letters("Touch anything", 118, { unit: UNIT }),
    R0 = 0.24;
  A.add(touch);
  touch.position.copy(T1);
  const end1 = V(touch.width / 2 + 0.3, -0.13, 0);
  const STEP = V(2.62, -1.32, 0),
    R1 = 0.34;
  const order = [
    "Button",
    "Switch",
    "Checkbox",
    "Slider",
    "Calendar",
    "Rating",
    "Bar chart",
    "Reactions",
    "Activity rings",
    "Color picker",
    "Folder stack",
    "Keycap keyboard",
    "Toast",
    "Dialog",
    "Cart fly",
    "Now playing",
    "Glass magnifier",
  ];
  const flips = { Rating: "y", Reactions: "y", Checkbox: "x", "Folder stack": 0, "Now playing": "y" };
  const steps = order.map((name, i) => {
    const p = build(name),
      b = i < 9 ? 10 + i : 12 + i,
      big = p.inside ? 1.12 : 1;
    p.obj.scale.setScalar(big);
    const at = end1
      .clone()
      .add(V(2.5, -2.5))
      .addScaledVector(STEP, i)
      .add(V(i > 8 ? 1.5 : i === 8 ? 0.65 : 0, i > 8 ? -1.75 : i === 8 ? -0.95 : 0));
    if (i === 16) at.add(V(0.6, -0.7));
    A.add(p.obj);
    return {
      ...p,
      b,
      at,
      home: p.inside ? at.clone() : at.clone().add(V(0, -R1 - p.top * big, 0)),
      hold: i === 8 ? 2 : i === 16 ? 1.5 : 0,
    };
  });
  steps.forEach((s, i) => {
    label(s.name, s.b, i < 16 ? steps[i + 1].b : s.b + 1.6);
    hear(s.b, "hit", { i, name: s.name, deep: s.inside });
  });
  const lens = steps[16];

  // ---- 2. second title
  const stack = letters("Stack anything", 118, { unit: UNIT }),
    T2 = lens.at.clone().add(V(-0.6, -11, 0));
  stack.position.copy(T2);
  A.add(stack);
  const end2 = T2.clone().add(V(stack.width / 2 + 0.3, -0.13, 0));

  // Where the ball is, beat by beat, in the first white world.
  const hops = [{ a: 9, b: steps[0].b, from: end1, to: steps[0].at, h: 1.5 }];
  steps.forEach((s, i) => {
    const n = steps[i + 1];
    if (n) hops.push({ a: s.b + s.hold, b: n.b, from: s.at, to: n.at, h: s.hold ? 1.7 : 1.12 });
  });
  hops.push({ a: lens.b + lens.hold, b: 31, from: lens.at, to: end2, h: 2.2 });
  const seat = V(0, 0.35, 0);
  function ballAt(b, out = V()) {
    if (b < 0.9) return out.set(0, 0.5 + 0.02 * Math.sin(b * 3), 14.5);
    if (b < 2) {
      const u = (b - 0.9) / 1.1;
      return out.set(0, lerp(0.5, -1.95, u) + 5.2 * u * (1 - u), 14.5 * (1 - u) ** 1.6);
    }
    if (b < 5.5) {
      const u = clamp((b - 2) / 1.3);
      return out.set(0, lerp(-1.95, seat.y, outBack(u, 1.2)) + 0.05 * Math.sin((b - 3) * 2), 0);
    }
    if (b < 6.1) {
      const u = inOut((b - 5.5) / 0.6);
      return out.set(lerp(0, -touch.width / 2 - 0.5, u), lerp(seat.y, 0.75, u) + 0.35 * Math.sin(u * Math.PI), 0);
    }
    if (b < 7) {
      const u = (b - 6.1) / 0.9,
        k = smooth(u);
      return out.set(
        lerp(-touch.width / 2 - 0.5, end1.x, k),
        lerp(0.75, end1.y, inCubic(k)) + 0.55 * Math.sin(k * Math.PI),
        0,
      );
    }
    if (b < 9) return out.copy(end1).add(V(0, 0.42 * Math.abs(Math.sin((b - 7) * 2.7)) * Math.exp(-(b - 7) * 2.6), 0));
    for (const h of hops)
      if (b >= h.a && b < h.b) {
        const u = (b - h.a) / (h.b - h.a);
        out.lerpVectors(h.from, h.to, u);
        out.y += 4 * h.h * u * (1 - u);
        return out;
      }
    if (b < 31) {
      const s = [...steps].reverse().find((k) => b >= k.b);
      out.copy(s.at);
      if (s.inside) {
        const u = (b - s.b) * BEAT;
        out.z = 0.3 * spring(u, 2, 7);
        out.y += 0.14 * kick(u, 2.4, 6);
      }
      return out;
    }
    return out.copy(end2).add(V(0, 0.5 * Math.abs(Math.sin((b - 31) * 2.7)) * Math.exp(-(b - 31) * 2.6), 0));
  }
  // The camera is a slow follower. It is worked out once, so any moment can be asked for.
  const keys = [
    [0, V(0, 0, 0), 9],
    [8.9, V(0, 0, 0), 9],
    ...steps.flatMap((s) => {
      const p = s.at.clone().add(V(0.75, -0.85, 0));
      return s.hold
        ? [
            [s.b, s.at.clone().add(V(0.15, -0.1, 0)), 5.9],
            [s.b + s.hold - 0.3, s.at.clone().add(V(0.15, -0.1, 0)), 5.9],
          ]
        : [[s.b, p, 7.5]];
    }),
    [30.5, T2, 9],
    [60, T2, 9],
  ];
  const want = (b) => {
    let i = keys.findIndex((k) => k[0] > b);
    if (i < 1) i = i < 0 ? keys.length - 1 : 1;
    const [p, q] = [keys[i - 1], keys[i]],
      u = span(b, p[0], q[0]);
    return [lerp(p[1].x, q[1].x, u), lerp(p[1].y, q[1].y, u), lerp(p[2], q[2], u)];
  };
  const RATE = 240,
    track = [];
  {
    const p = [0, 0, 9],
      v = [0, 0, 0],
      k = 6.2;
    for (let n = 0; n < 34 * BEAT * RATE; n++) {
      const g = want((n / RATE + 2 / k) / BEAT);
      for (let a = 0; a < 3; a++) {
        const f = Math.exp(-k / RATE),
          d = p[a] - g[a],
          q = v[a] + k * d;
        p[a] = g[a] + (d + q / RATE) * f;
        v[a] = (v[a] - (k * q) / RATE) * f;
      }
      track.push([...p]);
    }
  }
  const view = (t) => {
    const x = clamp(t * RATE, 0, track.length - 2),
      i = Math.floor(x),
      f = x - i;
    return track[i].map((q, a) => lerp(q, track[i + 1][a], f));
  };

  // ---- opening: a floor that ripples, and everything that jumps out of it
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(160, 90),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { t: { value: -1 }, o: { value: 1 }, s: { value: V(0, 0, 0) } },
      vertexShader:
        "varying vec2 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}",
      fragmentShader: `varying vec2 p;uniform float t,o;uniform vec3 s;
      float wave(float r){float h=0.;for(int i=0;i<3;i++){float d=t-float(i)*.13;if(d<=0.)continue;float x=r-d*8.5;h+=exp(-x*x*.9)*cos(x*3.4)*exp(-d*1.5)*(1.-.25*float(i));}return h;}
      void main(){float r=length(p),e=.03;float g=(wave(r+e)-wave(r-e))/(2.*e);vec2 n=p/max(r,.001)*g;float l=dot(n,normalize(vec2(-.5,1.)));vec3 c=vec3(.955,.962,.992)+l*vec3(.30,.29,.25);
      float sh=exp(-dot((p-s.xy)*vec2(1.,1.4),(p-s.xy)*vec2(1.,1.4))/(.10+s.z*s.z*.5))*.34/(1.+s.z*1.6);c*=1.-sh*vec3(1.,.95,.6);
      float a=o*smoothstep(46.,8.,length(p*vec2(.8,1.)));gl_FragColor=vec4(c,a);}`,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2.25;
  floor.renderOrder = -5;
  A.add(floor);
  const rnd = rand(11),
    pool = Array.from({ length: 46 }, (_, i) => {
      const p = build(NAMES[(i * 7) % NAMES.length]);
      A.add(p.obj);
      p.act(1.2);
      const c = i % 9,
        r = Math.floor(i / 9);
      p.fly = V(
        (c - 4 + (r % 2) * 0.5 + (rnd() - 0.5) * 0.7) * 2.35,
        0.1 + r * 1.45 + (rnd() - 0.5) * 0.9,
        -9 + rnd() * 13,
      );
      p.fly.x *= 1 - p.fly.z / 26;
      p.spin = V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(9);
      p.size = 0.34 + rnd() * 0.24;
      p.lag = rnd() * 0.25;
      const y = 1 - (2 * (i + 0.5)) / 46,
        q = i * 2.39996;
      p.dir = V(Math.cos(q) * Math.sqrt(1 - y * y), y, Math.sin(q) * Math.sqrt(1 - y * y));
      return p;
    });
  hear(2, "splash");
  hear(4.7, "suck");
  hear(7, "dot");
  hear(6.1, "word");
  hear(9, "jump");
  hear(30.35, "word");
  hear(31, "dot");
  hear(33, "zoom");

  // ---- fast ones, the globe and the name
  const F0 = V(0, -90, 0),
    quick = [
      "Donut chart",
      "Wallet stack",
      "Voice recorder",
      "Ticket tear",
      "Password field",
      "Prize wheel",
      "Image compare",
      "Card stack",
      "Theme switcher",
      "Send button",
    ].map((n, i) => {
      const p = build(n);
      p.b = 57.5 + i * 0.5;
      A.add(p.obj);
      label(n === "Send button" ? "AI composer" : n, p.b, p.b + 0.5);
      hear(p.b, "quick", { i });
      return p;
    });
  label(`${COUNT} pieces`, 64.6, 66.6, { slow: 0.25, px: 46 });
  hear(62.5, "burst");
  hear(66.5, "suck");
  const EM = 3.15,
    name = letters("makeuı", EM / UNIT, { unit: UNIT, weight: 620, track: -0.05 });
  name.position.copy(F0);
  A.add(name);
  const tops = [0.265, 0.265, 0.47, 0.265, 0.265, 0.265],
    RB = 0.255,
    beats = [68.5, 69, 69.5, 70, 70.5, 71],
    land = name.list.map((l, i) => F0.clone().add(V(l.home + (i === 2 ? -0.24 * EM * 0.62 : 0), tops[i] * EM + RB, 0)));
  const dot = F0.clone().add(V(name.list[5].home, 0.435 * EM, 0)),
    start = F0.clone().add(V(-name.width / 2 - 1.9, 0.2, 0));
  beats.forEach((b, i) => hear(b, "letter", { i }));
  hear(72, "rest");
  label(`${COUNT} React pieces. Copy one, and it’s yours.`, 72.6, 99, {
    y: -262,
    px: 47,
    slow: 0.45,
    color: "#55555e",
    weight: 460,
  });
  label("makeui.xyz", 73.6, 99, { y: -352, px: 37, slow: 0.45, color: "#5c61ee", weight: 580 });
  function lastBall(b, out = V()) {
    if (b < 67.3) return out.copy(F0);
    if (b < 67.95) {
      const u = inOut((b - 67.3) / 0.65);
      return out.lerpVectors(F0, start, u).add(V(0, 0.9 * Math.sin(u * Math.PI), 0));
    }
    const pts = [start, ...land],
      bs = [67.95, ...beats];
    for (let i = 0; i < 6; i++)
      if (b < bs[i + 1]) {
        const u = (b - bs[i]) / (bs[i + 1] - bs[i]);
        out.lerpVectors(pts[i], pts[i + 1], u);
        out.y += 4 * 0.8 * u * (1 - u);
        return out;
      }
    const u = (b - 71) * BEAT;
    if (u < 0.34) {
      const q = u / 0.34;
      return out.copy(land[5]).add(V(0, 4 * 0.75 * q * (1 - q) + (dot.y - land[5].y) * q, 0));
    }
    return out.copy(dot).add(V(0, 0.13 * Math.abs(Math.sin((u - 0.34) * 15)) * Math.exp(-(u - 0.34) * 7), 0));
  }

  const city = City({ tex, ballMat, makeBall, env, label, hear }),
    ai = Ai({ env, makeBall, letters, UNIT, label, hear, DIST });
  hear(57.5, "light");

  function vel(f, b) {
    const e = 0.02,
      p = f(b - e),
      q = f(b + e);
    return q.sub(p).multiplyScalar(1 / (2 * e * BEAT));
  }
  /** Letters that spring up one after another. */
  function pop(g, b, from, gap, out = 1e9) {
    g.visible = b > from && b < out;
    g.list.forEach((m, i) => {
      const u = (b - from) * BEAT - i * gap,
        k = spring(u, 2.6, 8.5);
      m.visible = u > 0;
      m.position.set(m.home - (1 - k) * 0.5, (1 - k) * -0.95, 0);
      m.rotation.z = (1 - k) * -0.7;
      m.material.opacity = clamp(u / 0.08);
    });
  }

  function white(t) {
    const b = t / BEAT;
    A.visible = true;
    const early = b < 34.5;
    // everything is hidden first, then what is on is put in place
    touch.visible = stack.visible = name.visible = floor.visible = false;
    for (const p of pool) p.obj.visible = false;
    for (const s of steps) s.obj.visible = false;
    for (const q of quick) q.obj.visible = false;
    hero.visible = true;
    let look,
      h,
      r = 0.24,
      squash = 0,
      p,
      v;
    if (early) {
      [look, h] = ((q) => [V(q[0], q[1], 0), q[2]])(view(t));
      p = ballAt(b);
      v = vel(ballAt, b);
      if (b > 28.8 && b < 32) {
        const lim = h / 2 - 1.1,
          d = look.y - p.y;
        look.y = lerp(
          look.y,
          p.y + lim * Math.tanh(d / lim),
          smooth(span(b, 28.8, 29.5)) * (1 - smooth(span(b, 31.2, 32))),
        );
      } // the long drop: never lose the ball
      if (b < 6.4) {
        floor.visible = true;
        floor.material.uniforms.t.value = (b - 2) * BEAT;
        floor.material.uniforms.o.value = 1 - smooth(span(b, 5.2, 6.3));
        floor.material.uniforms.s.value.set(p.x, p.z, Math.max(0, p.y + 1.95));
        r = lerp(0.42, 0.34, span(b, 0.9, 2));
        r = lerp(r, 0.24, smooth(span(b, 5.6, 6.6)));
        r *= 1 + 0.55 * kick((b - 5.4) * BEAT, 3, 8);
        if (b > 2 && b < 2.35) squash = 0.35 * (1 - (b - 2) / 0.35);
        const outT = (b - 2) * BEAT;
        if (b > 2 && b < 5.6)
          for (const o of pool) {
            const u = outExpo(clamp((outT - o.lag * 0.12) / 1.0)),
              s = inExpo(span(b, 4.55 + o.lag * 0.9, 5.45)),
              from = V(0, -2.3, 0),
              pos = from
                .lerp(o.fly.clone().add(V(0, -0.9 * (1 - u) + 0.12 * Math.sin(outT * 2 + o.lag * 20), 0)), u)
                .lerp(p, s);
            o.obj.visible = outT > o.lag * 0.12;
            o.obj.position.copy(pos);
            const k = 1 - u,
              a = outT * 0.35;
            o.obj.rotation.set(
              o.spin.x * k + a * o.spin.x * 0.06,
              o.spin.y * k + a * o.spin.y * 0.12 + s * 4,
              o.spin.z * k + s * 3,
            );
            o.obj.scale.setScalar(Math.max(0.001, o.size * clamp(u * 1.6, 0.05, 1) * (1 - s * 0.9)));
          }
      }
      if (b > 6 && b < 11.5) {
        touch.visible = true;
        touch.list.forEach((m, i) => {
          const pass = 6.1 + 0.9 * (0.12 + 0.8 * (i / (touch.list.length - 1))),
            u = (b - pass) * BEAT,
            k = spring(u, 2.4, 8);
          m.visible = u > 0;
          m.position.set(m.home, (1 - k) * -0.7, 0);
          m.rotation.z = (1 - k) * 0.5;
          m.material.opacity = clamp(u / 0.07);
        });
      }
      if (b > 8.55 && b < 9) squash = 0.42 * smooth((b - 8.55) / 0.45);
      if (b > 8)
        for (const s of steps) {
          const ahead = s.b - b,
            u = -ahead * BEAT;
          if (ahead > 4.2 || ahead < -4.5 - s.hold) continue;
          const near = clamp(ahead / 3.4);
          s.obj.visible = true;
          s.obj.position.copy(s.home);
          s.obj.position.x += s.off ?? 0;
          s.obj.position.z = smooth(near) * 3.1 - Math.max(0, -ahead - s.hold) * 0.55;
          const tilt = inOut(clamp(ahead / 2.6));
          let rx = tilt * 0.55,
            ry = -tilt * 1.15 + 0.16,
            rz = tilt * 0.35;
          const f = flips[s.name];
          if (u > 0) {
            const e = outExpo(clamp(u / 1.05));
            if (f === "y") ry += TAU * e;
            if (f === "x") rx -= TAU * e;
            if (!f && !s.inside) rx += 0.5 * kick(u, 2.1, 4.2);
            if (s.inside) {
              ry += 0.35 * kick(u, 1.6, 3);
              rz += 0.1 * kick(u, 1.2, 3);
            }
            s.obj.position.y -= (s.inside ? 0.12 : 0.42) * kick(u, 1.9, 5);
          }
          rx += 0.09;
          s.obj.rotation.set(rx, ry - 0.12 * clamp(-ahead / 3), rz);
          s.act(u);
        }
      if (b >= 9 && b < 30) {
        r = lerp(0.24, R1, span(b, 9, 10));
        for (const s of steps) {
          const d = Math.abs(b - s.b);
          if (!s.inside && d < 0.13) squash = Math.max(squash, 0.38 * (1 - d / 0.13));
          if (s.inside && b >= s.b && b < s.b + s.hold)
            r =
              R1 *
              (1 +
                (s === lens ? 0.75 : 0.4) *
                  spring((b - s.b) * BEAT, 2.4, 7) *
                  (1 - inOut(span(b, s.b + s.hold - 0.5, s.b + s.hold))));
        }
      }
      if (b > 29.5) r = lerp(R1, 0.24, span(b, 29.5, 31));
      if (b > 30) pop(stack, b, 30.3, 0.02);
      if (b > 33) {
        const u = span(b, 33, 34),
          e = inCubic(u);
        look.lerp(end2, smooth(clamp(u * 1.5)));
        h = h * (0.05 / h) ** e;
        stack.list.forEach((m) => (m.material.opacity = 1 - smooth(span(u, 0.55, 0.85))));
      }
      const y = b < 6.4 ? 0.55 * (1 - smooth(span(b, 5.2, 6.4))) : 0;
      cam.position.set(look.x, look.y + y, DIST(h));
      cam.lookAt(look.x, look.y + y * 0.55, 0);
    } else {
      look = F0.clone();
      h = 9;
      p = lastBall(b);
      v = vel(lastBall, b);
      hero.visible = b > 62.5;
      r = RB;
      if (b < 62.5)
        for (const q of quick) {
          const u = (b - q.b) * BEAT;
          if (u < 0 || u >= 0.5 * BEAT) continue;
          const k = spring(u, 3.2, 13),
            z = inCubic(span(u, 0.14, 0.2));
          q.obj.visible = true;
          q.obj.position.copy(F0).add(V(0, 0.35, 0));
          q.obj.scale.setScalar(1.95 * lerp(0.55, 1, k));
          q.obj.rotation.set(0.1, (1 - k) * -1.9 + z * 0.9 + 0.18, (1 - k) * 0.25);
          q.act(u * 1.6);
        }
      if (b >= 62.5) {
        const out = (b - 62.5) * BEAT,
          R =
            b < 64.3
              ? lerp(0.2, 8.5, outExpo(clamp(out / 0.36))) * (1 - inOut(span(b, 63.1, 64.3))) +
                2.45 * inOut(span(b, 63.1, 64.3))
              : 2.45 * (1 - inCubic(span(b, 66.4, 67.25))),
          s = 0.33 * clamp(out / 0.2, 0.3, 1) * (1 + 0.5 * (1 - span(b, 63.1, 64.3))),
          spin = 3.4 * outCubic(clamp(out / 1.4)) + out * 0.55 + 2.5 * inCubic(span(b, 66.2, 67.3));
        if (b < 67.25)
          for (const o of pool) {
            const d = o.dir
              .clone()
              .applyAxisAngle(V(0, 1, 0), spin)
              .applyAxisAngle(V(1, 0, 0), 0.28);
            o.obj.visible = true;
            o.obj.position.copy(F0).addScaledVector(d, R);
            o.obj.quaternion.setFromUnitVectors(V(0, 0, 1), d);
            o.obj.rotateZ((1 - span(b, 62.5, 64.3)) * o.spin.z);
            o.obj.scale.setScalar(Math.max(0.001, s * (1 - 0.8 * inCubic(span(b, 66.6, 67.25)))));
          }
        r =
          b < 67.3
            ? lerp(0.05, 1.42, spring(out, 1.6, 5)) * (1 - span(b, 66.6, 67.3)) + 0.62 * span(b, 66.6, 67.3)
            : lerp(0.62, RB, smooth(span(b, 67.3, 67.9)));
        if (b > 67) r *= 1 + 0.3 * kick((b - 67.2) * BEAT, 3, 8);
        name.visible = b > 68.4;
        name.list.forEach((m, i) => {
          const u = (b - beats[i]) * BEAT,
            k = spring(u, 2.7, 8),
            n = kick(u, 3, 8);
          m.visible = u > -0.001;
          m.position.set(m.home, (1 - k) * -0.75 * (u < 0.5 ? 1 : 0), 0);
          m.scale.set(1 + n * 0.1, 1 - n * 0.16, 1);
          m.material.opacity = clamp(u / 0.05 + 0.25);
        });
        for (const q of beats) {
          const d = Math.abs(b - q);
          if (d < 0.09) squash = 0.34 * (1 - d / 0.09);
        }
        if (b > 66.8) {
          const e = smooth(span(b, 66.8, 68.2));
          look.y += e * -0.42;
        }
        h = 9 - 0.35 * smooth(span(b, 71, 80));
      }
      cam.position.set(look.x, look.y, DIST(h));
      cam.lookAt(look);
    }
    hero.put(p, r, v, squash);
    sun.position.set(look.x - 3, look.y + 6, 7);
    sun.target.position.copy(look);
    cam.near = 0.02;
    cam.fov = FOV;
    cam.updateProjectionMatrix();
    return { scene: A, cam, bg: 0, bloom: 0 };
  }
  const fast = [
    [1.9, 3],
    [4.7, 6.8],
    [9, 11],
    [29.5, 31],
    [33, 40.5],
    [46, 49],
    [57.4, 68],
  ];
  return {
    events,
    hud,
    hudCam,
    LENGTH,
    heavy: (t) => fast.some(([a, b]) => t / BEAT >= a && t / BEAT < b),
    pose(t) {
      const b = t / BEAT;
      showLabels(t);
      if (b >= 34 && b < 47.5) return city.pose(b);
      if (b >= 47.5 && b < 57.5) return ai.pose(b);
      return white(t);
    },
  };
}
