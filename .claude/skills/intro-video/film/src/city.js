// "Stack anything": a dive into a city made of the real screens, a ride down its main street, and a page stacked up from real blocks.
import {
  THREE,
  BEAT,
  clamp,
  lerp,
  span,
  smooth,
  inOut,
  inCubic,
  outCubic,
  outBack,
  kick,
  spring,
  rand,
  rbox,
} from "./kit.js";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const HEAD = `uniform float night,fogK;uniform vec3 mid;varying vec3 w;varying vec3 vn;
  float dark(){return 1.-smoothstep(night-5.,night,distance(w,mid));}
  float edge(){float d=distance(w,mid);return smoothstep(night-9.,night-1.,d)*(1.-smoothstep(night-1.,night+.5,d))*step(.1,night);}
  vec3 air(vec3 c){float d=distance(w,cameraPosition)*fogK,n=dark();return mix(c+edge()*vec3(.10,.11,.5),mix(vec3(.86,.89,.985),vec3(.006,.006,.012),n),1.-exp(-d*d));}`;
const VERT = (
  extra = "",
  body = "",
) => `varying vec3 w;varying vec3 vn;varying vec2 u;${extra}void main(){mat4 m=modelMatrix;
  #ifdef USE_INSTANCING
  m=modelMatrix*instanceMatrix;
  #endif
  vec4 p=m*vec4(position,1.);w=p.xyz;vn=normalize(mat3(m)*normal);u=uv;${body}gl_Position=projectionMatrix*viewMatrix*p;}`;

export function City({ tex, ballMat, makeBall, env, label, hear }) {
  const S = new THREE.Scene();
  S.environment = env;
  const cam = new THREE.PerspectiveCamera(50, 16 / 9, 0.05, 900);
  const shared = { night: { value: 0 }, mid: { value: V() }, fogK: { value: 0.003 } };
  const body = new THREE.ShaderMaterial({
    uniforms: shared,
    vertexShader: VERT(
      "varying vec3 tint;",
      `tint=vec3(1.);
    #ifdef USE_INSTANCING_COLOR
    tint=instanceColor;
    #endif
    `,
    ),
    fragmentShader: `varying vec3 tint;${HEAD}void main(){vec3 n=normalize(vn);float l=.62+.38*max(n.y,0.)+.24*max(n.z,0.)+.06*n.x;l*=mix(.74,1.,smoothstep(0.,8.,w.y));vec3 c=tint*mix(vec3(.56,.60,.86),vec3(1.),clamp(l,0.,1.));float q=dark();float grey=step(.93,min(tint.r,min(tint.g,tint.b)));c=mix(c,mix(tint*.36,vec3(.022,.022,.03),grey)*(.6+.6*l),q);gl_FragColor=vec4(air(c),1.);}`,
  });
  const panel = (l, d, ar = 1, dim = 1.25, rad = 0.035) =>
    new THREE.ShaderMaterial({
      transparent: true,
      uniforms: { ...shared, a: { value: tex[l] }, b: { value: tex[d] }, ar: { value: ar } },
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      vertexShader: VERT(),
      fragmentShader: `uniform sampler2D a,b;uniform float ar;varying vec2 u;${HEAD}
    void main(){vec2 q=abs((u-.5)*vec2(ar,1.))-vec2(ar,1.)*.5+${rad.toFixed(3)};float r=length(max(q,0.))-${rad.toFixed(3)};float k=1.-smoothstep(-.004,.004,r);if(k<.02)discard;vec3 c=mix(texture2D(a,u).rgb,texture2D(b,u).rgb*${dim.toFixed(2)},dark());float s=.93+.07*max(vn.z,vn.y);gl_FragColor=vec4(air(c*s),k);}`,
    });

  const R = 0.55,
    Z0 = 88,
    ZT = -48;
  const run = (b) => {
      const s = span(b, 36.2, 42);
      return lerp(Z0, ZT, lerp(s, smooth(s), 0.85));
    },
    weave = (z) => 1.5 * Math.sin((z - ZT) * 0.075) * clamp((z - ZT) / 20) * clamp((Z0 + 6 - z) / 20);
  const street = ["inbox-triage", "kanban-board", "market-terminal", "week-calendar", "metrics-dashboard"],
    names = ["Inbox triage", "Kanban board", "Week calendar", "Metrics dashboard"],
    signs = [
      ["inbox-triage", -1, 60],
      ["kanban-board", 1, 33],
      ["week-calendar", -1, 6],
      ["metrics-dashboard", 1, -17],
      ["product-listing", 1, 72],
      ["support-conversation", -1, 46],
      ["gantt-timeline", 1, 19],
    ];
  const screens = [
    ...street,
    "month-calendar",
    "product-listing",
    "project-board",
    "support-conversation",
    "team-directory",
    "gantt-timeline",
    "invoice-studio",
    "help-center",
    "docs-site",
    "crm-contacts",
  ];
  const passes = (z) => {
    let b = 36;
    while (run(b) > z && b < 42) b += 0.01;
    return b;
  };
  const day = { chip: "#ffffff" },
    dusk = { chip: "#26262e", color: "#ffffff" };
  names.forEach((n, i) => label(n, i ? passes(signs[i - 1][2]) : 36.6, i < 3 ? passes(signs[i][2]) : 41.9, day));
  [0, 1, 2, 3, 4].forEach((i) => hear(37 + i, "road", { i }));
  const near = (z) => {
    let i = 0;
    for (let k = 0; k < 5; k++)
      if (run(37 + k) - 9 < z) {
        i = k;
        break;
      }
    return i;
  };

  const rnd = rand(5),
    boxes = [],
    sheets = new Map(
      screens.flatMap((s) => [
        [s, []],
        [s + "*", []],
      ]),
    );
  const W = 7.2,
    GAP = 1.3,
    PITCH = 8.6,
    accents = ["#666bf2", "#ffc52e", "#ff6a5a", "#38c19a", "#6fc3ff", "#f47ab8"];
  const sheet = (s, x, y, z, ry, rx, w, h) => {
    const m = new THREE.Matrix4().compose(
      V(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0, "YXZ")),
      V(w, h, 1),
    );
    sheets.get(s + (rnd() < 0.27 ? "*" : "")).push(m);
  };
  for (let row = 0; row < 38; row++) {
    const z = 150 - row * PITCH;
    for (let side = -1; side <= 1; side += 2)
      for (let k = 0; k < 12; k++) {
        const x = side * (6.6 + W / 2 + k * (W + GAP));
        const plaza = z < -5 && z > -84;
        if (plaza && Math.abs(x) < 30) continue;
        if (z < -84 && z > -84 - PITCH) {
          /* the row behind the page */
        }
        const first = plaza ? Math.abs(x) < 30 + W + GAP : k === 0,
          h = first ? 10 + rnd() * 11 : 3 + rnd() * (z < -84 ? 16 : 11),
          pick = screens[Math.floor(rnd() * screens.length)],
          bright = rnd() < (first ? 0.2 : 0.17);
        boxes.push({ x, z, h, c: bright ? accents[Math.floor(rnd() * 6)] : "#ffffff" });
        if (!bright) sheet(pick, x, h + 0.03, z, 0, -Math.PI / 2, W - 0.5, W - 0.5);
        const face = (nx) => {
          let y = h - 0.3 - (W - 0.6) / 2;
          for (let n = 0; n < 3 && y > (n ? 1.4 : -9); n++, y -= W - 0.2) {
            const s =
              first && !plaza
                ? n === 0
                  ? street[near(z)]
                  : screens[Math.floor(rnd() * screens.length)]
                : screens[Math.floor(rnd() * screens.length)];
            const size = W - 0.6;
            if (y - size / 2 < 0.05) {
              if (n) break;
            }
            if (nx)
              sheet(
                s,
                x - side * (W / 2 + 0.02),
                Math.max(size / 2 + 0.2, y),
                z,
                side > 0 ? -Math.PI / 2 : Math.PI / 2,
                0,
                size,
                size,
              );
            else sheet(s, x, Math.max(size / 2 + 0.2, y), z + W / 2 + 0.02, 0, 0, size, size);
          }
        };
        if (first && !bright) face(true);
        if ((k < 3 || z < -80) && !bright) face(false);
      }
  }
  const box = new THREE.InstancedMesh(rbox(1, 1, 1, 0.035, 2), body, boxes.length),
    M = new THREE.Matrix4();
  boxes.forEach((b, i) => {
    box.setMatrixAt(i, M.compose(V(b.x, b.h / 2, b.z), new THREE.Quaternion(), V(W, b.h, W)));
    box.setColorAt(i, new THREE.Color(b.c));
  });
  box.frustumCulled = false;
  S.add(box);
  const quad = new THREE.PlaneGeometry(1, 1);
  for (const [s, list] of sheets) {
    const m = new THREE.InstancedMesh(
      quad,
      s.endsWith("*") ? panel("d-" + s.slice(0, -1), "l-" + s.slice(0, -1), 1, 0.42) : panel("l-" + s, "d-" + s),
      list.length,
    );
    list.forEach((q, i) => m.setMatrixAt(i, q));
    m.frustumCulled = false;
    m.renderOrder = 1;
    S.add(m);
  }

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(900, 900),
    new THREE.ShaderMaterial({
      uniforms: { ...shared, at: { value: V() } },
      vertexShader: VERT(),
      fragmentShader: `uniform vec3 at;${HEAD}
    float way(float z){return 1.5*sin((z+48.)*.075)*clamp((z+48.)/20.,0.,1.)*clamp((94.-z)/20.,0.,1.);}
    void main(){float q=dark();vec3 c=mix(vec3(.80,.83,.93),vec3(.010,.010,.015),q);float road=1.-smoothstep(5.8,5.95,abs(w.x));if(w.z<-3.)road=max(road,1.-smoothstep(27.4,27.6,max(abs(w.x),abs(w.z+39.)-16.6)));c=mix(c,mix(vec3(.955,.962,.99),vec3(.022,.022,.032),q),road);
      float x=abs(w.x-way(w.z)),on=step(-48.,w.z)*step(w.z,170.);vec3 brand=vec3(.135,.148,.87);float dash=1.-smoothstep(-.02,.03,length(vec2(x,max(0.,abs(fract(w.z/3.2)-.5)*3.2-.62)))-.17);float line=1.-smoothstep(.42,.47,x);float gone=smoothstep(at.z-.1,at.z+.1,w.z);c=mix(c,brand,on*mix(dash*.85,line,gone));
      float d=length(w.xz-at.xz);c*=1.-.45*exp(-d*d/(.35+at.y*at.y*.4))/(1.+at.y*.8);gl_FragColor=vec4(air(c),1.);}`,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  S.add(floor);

  // the page
  for (const [s, side, z] of signs) {
    const g = new THREE.Group(),
      b = new THREE.Mesh(rbox(6.9, 6.9, 0.5, 0.24, 5), body),
      p = new THREE.Mesh(quad, panel("l-" + s, "d-" + s));
    p.scale.set(6.4, 6.4, 1);
    p.position.z = 0.27;
    p.renderOrder = 2;
    g.add(b, p);
    g.position.set(side * 6.5, 4.6, z);
    g.rotation.y = -side * 0.62;
    S.add(g);
  }
  const WIDE = 7.7,
    K = WIDE / 658,
    blocks = [
      ["footer", 338, "Footer", 42.8],
      ["pricing", 595, "Pricing", 43.6],
      ["hero-section", 718, "Hero section", 44.4],
      ["header", 66, "Header", 45],
    ];
  let y = 0;
  const slabs = blocks.map(([s, px, name, b], i) => {
    const h = px * K,
      g = new THREE.Group(),
      m = new THREE.Mesh(rbox(WIDE + 0.7, h + 0.5, 1.1, 0.3, 5), body),
      p = new THREE.Mesh(quad, panel("l-" + s, "d-" + s, WIDE / h, 1.25, i === 3 ? 0.4 : 0.035));
    p.scale.set(WIDE, h, 1);
    p.position.z = 0.57;
    p.renderOrder = 2;
    g.add(m, p);
    g.renderOrder = 1;
    S.add(g);
    const o = { g, y: y + (h + 0.5) / 2, top: y + h + 0.5, b, side: i % 2 ? 1 : -1 };
    y = o.top + 0.12;
    label(name, b, blocks[i + 1]?.[3] ?? b + 0.7, i < 3 ? day : dusk);
    hear(b, "slab", { i });
    return o;
  });
  label("Light and dark", 45.75, 46.9, dusk);
  hear(45, "night");
  hear(34, "dive");
  hear(46.3, "jump");
  hear(42, "road", { i: 5 });
  const hero = makeBall();
  S.add(hero);
  const topY = slabs.at(-1).top;

  // slow parts of the ride camera: how far behind, how high, where it looks, how wide
  const goals = (b) =>
    b < 41.2
      ? [8.6, 2.9, 1.9, 56]
      : b < 42.6
        ? [17, 4.2, 3.2, 46]
        : b < 43.3
          ? [20, 6, 4.6, 45]
          : b < 44.1
            ? [27, 10, 8, 42]
            : b < 44.7
              ? [36, 13, 11, 40]
              : [38.5, 12.6, 11.9, 40];
  const RATE = 240,
    from = 36.5,
    track = [];
  {
    const p = [8.6, 2.9, 1.9, 56],
      v = [0, 0, 0, 0],
      k = 8;
    for (let n = 0; n < 12 * BEAT * RATE; n++) {
      const g = goals(from + n / RATE / BEAT + 0.95);
      for (let a = 0; a < 4; a++) {
        const d = p[a] - g[a],
          q = v[a] + k * d,
          f = Math.exp(-k / RATE);
        p[a] = g[a] + (d + q / RATE) * f;
        v[a] = (v[a] - (k * q) / RATE) * f;
      }
      track.push([...p]);
    }
  }
  const slow = (b) => {
    const x = clamp((b - from) * BEAT * RATE, 0, track.length - 2),
      i = Math.floor(x);
    return track[i].map((q, a) => lerp(q, track[i + 1][a], x - i));
  };

  const TOP = 128,
    camY = (b) => {
      const u = span(b, 34, 37);
      return 2.9 * (TOP / 2.9) ** (1 - inOut(clamp(u * 1.04)));
    };
  function ballAt(b) {
    const u = span(b, 34, 37);
    if (b < 37)
      return V(0, Math.max(R, camY(b) * (1 - (R * 1.12) / TOP) * (1 - smooth(u)) ** 1.25), run(b)).setX(weave(run(b)));
    if (b < 42) {
      const f = b - Math.floor(b),
        z = run(b);
      return V(weave(z), R + 1.15 * 4 * f * (1 - f) * (b < 41 ? 1 : 0.6), z);
    }
    const stops = [[42, R], ...slabs.map((s) => [s.b, s.top + R])];
    for (let i = 0; i < stops.length - 1; i++)
      if (b < stops[i + 1][0]) {
        const [a, p] = stops[i],
          [c, q] = stops[i + 1],
          k = (b - a) / (c - a);
        return V(0, lerp(p, q, k) + (4 * 1.6 + (q - p) * 1.1) * k * (1 - k), ZT);
      }
    if (b < 46.3) {
      const k = (b - 45) * BEAT;
      return V(0, topY + R + 0.9 * Math.abs(Math.sin(k * 9)) * Math.exp(-k * 5.5), ZT);
    }
    const k = span(b, 46.3, 47.5),
      c = camAt(47.5),
      e = k ** 1.9,
      end = c.p.clone().add(
        c.q
          .clone()
          .sub(c.p)
          .normalize()
          .multiplyScalar(R * 1.1),
      );
    return V(0, topY + R, ZT)
      .lerp(end, e)
      .add(V(0, 5 * k * (1 - k), 0));
  }
  function camAt(b) {
    if (b < 37) {
      const u = span(b, 34, 37),
        g = ballAt(b),
        D = Math.max(0.03, 8.6 * inOut(clamp(u * 1.05)) + 26 * u * (1 - u) ** 2),
        y = camY(b),
        k = smooth(span(u, 0.6, 1));
      return { p: V(g.x * 0.6, y, g.z + D), q: V(g.x * 0.7, lerp(g.y, 1.9, k), g.z), fov: lerp(50, 56, u) };
    }
    const [D, h, l, fov] = slow(b),
      z = run(Math.min(b, 42)),
      k = 1 - span(b, 41, 42.4);
    return {
      p: V(weave(z + D) * 0.75 * k, h, z + D),
      q: V(weave(z) * 0.7 * k, l, z),
      fov,
      roll: k * Math.cos((z - ZT) * 0.075) * 0.05 * clamp(span(b, 36.6, 37.6)),
    };
  }
  return {
    pose(b) {
      const p = ballAt(b),
        e = 0.012,
        v = ballAt(b + e)
          .sub(ballAt(b - e))
          .multiplyScalar(1 / (2 * e * BEAT));
      if (b < 34.3 || b > 47) v.multiplyScalar(0);
      let sq = 0;
      for (const c of [37, 38, 39, 40, 41, 42, ...slabs.map((s) => s.b)]) {
        const d = Math.abs(b - c);
        if (d < 0.1) sq = 0.34 * (1 - d / 0.1);
      }
      if (b > 45.95 && b < 46.3) sq = 0.4 * smooth((b - 45.95) / 0.35);
      hero.put(p, R, v.multiplyScalar(0.35), sq);
      const c = camAt(b);
      cam.position.copy(c.p);
      cam.up.set(0, 1, 0);
      cam.fov = c.fov;
      cam.near = 0.03;
      cam.lookAt(c.q);
      if (c.roll) cam.rotateZ(c.roll);
      cam.updateProjectionMatrix();
      slabs.forEach((s) => {
        const u = (b - s.b) * BEAT,
          k = clamp((u + 0.34) / 0.26);
        s.g.visible = k > 0;
        s.g.position.set(
          s.side * 40 * (1 - outBack(k, 0.7)),
          s.y - 0.16 * Math.exp(-Math.max(0, u) * 9) * (u > 0 ? 1 : 0),
          ZT,
        );
        s.g.rotation.y = s.side * -0.5 * (1 - outCubic(k));
      });
      floor.material.uniforms.at.value.set(p.x, Math.max(0, p.y - R), p.z);
      if (b >= 42.6) floor.material.uniforms.at.value.y = 60;
      shared.mid.value.set(0, topY, ZT);
      const n = span(b, 45, 46.9);
      shared.night.value = 330 * (n * 0.25 + 0.75 * n * n) * (b > 45 ? 1 : 0);
      shared.fogK.value =
        b < 37 ? lerp(0.0016, 0.0088, inOut(span(b, 34.6, 37))) : lerp(0.0088, 0.0062, span(b, 41.5, 44));
      return { scene: S, cam, bg: 1, night: smooth(span(shared.night.value, 60, 190)), bloom: 0 };
    },
  };
}
