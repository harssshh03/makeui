// Every makeui piece that appears, as a small 3D thing. act(u): seconds since the ball hit it (below 0: not yet).
import {
  THREE,
  C,
  plastic,
  mesh,
  group,
  rbox,
  ball,
  puff,
  rrect,
  icon,
  arc,
  text,
  clamp,
  lerp,
  spring,
  kick,
  outCubic,
  smooth,
  TAU,
} from "./kit.js";
const col = (h) => new THREE.Color(h);
const flat = (w, h, r, d = 0.2, b = 0.07) => puff(rrect(w, h, r), d, b, 5, 16);
const make = {
  Button() {
    const cap = group(mesh(flat(2.5, 1.02, 0.51, 0.34, 0.14), C.indigo)),
      label = text("Click me", 40, { color: "#ffffff", unit: 0.0092, weight: 600 });
    label.position.z = 0.335;
    cap.add(label);
    const base = mesh(flat(2.78, 1.3, 0.65, 0.16, 0.07), C.cloud, 0, 0, -0.3);
    return {
      obj: group(base, cap),
      top: 0.6,
      act: (u) => {
        cap.position.z = -0.24 * Math.exp(-Math.max(0, u) * 9) * (u > 0 ? 1 : 0) + 0.06 * kick(u, 3, 6);
      },
    };
  },
  Switch() {
    const day = col("#7ccaff"),
      night = col("#2a3160"),
      m = plastic("#7ccaff").clone(),
      sun = plastic(C.sun).clone();
    const track = mesh(flat(2.5, 1.24, 0.62, 0.3, 0.13), m),
      knob = group(mesh(ball(0.5), sun));
    knob.scale.z = 0.62;
    const crater = [
      [0.12, 0.2, 0.11],
      [-0.18, 0.02, 0.15],
      [0.14, -0.2, 0.08],
    ].map(([x, y, r]) => mesh(ball(r, 20), "#c9c4b0", x, y, 0.42));
    knob.add(...crater);
    const cloud = group(
      mesh(ball(0.26, 24), C.white, 0, 0, 0),
      mesh(ball(0.2, 24), C.white, 0.26, -0.05, 0),
      mesh(ball(0.19, 24), C.white, -0.25, -0.06, 0),
    );
    cloud.position.set(0.55, -0.12, 0.26);
    cloud.scale.z = 0.5;
    const stars = group(
      ...[
        [-0.75, 0.2],
        [-0.4, -0.2],
        [-0.15, 0.26],
        [-0.85, -0.18],
        [-0.5, 0.05],
      ].map(([x, y], i) => mesh(ball(i % 2 ? 0.035 : 0.05, 10), C.white, x, y, 0.28)),
    );
    return {
      obj: group(track, knob, cloud, stars),
      top: 0.66,
      act: (u) => {
        const k = u < 0 ? 0 : spring(u, 2.2, 8),
          q = clamp(k);
        knob.position.set(lerp(-0.62, 0.62, k), 0, 0.2);
        knob.rotation.z = -k * 2.4;
        m.color.lerpColors(day, night, q);
        sun.color.lerpColors(col(C.sun), col("#f0ead6"), q);
        crater.forEach((c) => c.scale.setScalar(Math.max(0.001, q)));
        cloud.scale.set(1 - q || 0.001, 1 - q || 0.001, 0.5);
        stars.children.forEach((s) => s.scale.setScalar(Math.max(0.001, q)));
      },
    };
  },
  Checkbox() {
    const tick = mesh(icon("Check", { weight: "bold", size: 1.45, depth: 0.14, bevel: 0.05 }), C.white, 0, 0, 0.32);
    return {
      obj: group(mesh(flat(1.7, 1.7, 0.5, 0.34, 0.15), C.indigo), tick),
      top: 0.88,
      act: (u) => {
        const k = Math.max(0.001, u < 0 ? 0 : spring(u - 0.03, 2.6, 8));
        tick.scale.setScalar(k);
        tick.rotation.z = (1 - k) * -0.9;
      },
    };
  },
  Slider() {
    const knob = mesh(ball(0.5), C.white),
      fill = mesh(new THREE.CapsuleGeometry(0.25, 1, 10, 24), C.coral),
      rail = mesh(new THREE.CapsuleGeometry(0.235, 2.5, 10, 24), "#a3abd8");
    rail.rotation.z = fill.rotation.z = Math.PI / 2;
    fill.position.z = 0.02;
    return {
      obj: group(rail, fill, knob),
      top: 0.5,
      off: 0.3,
      act: (u) => {
        const x = lerp(-0.3, 0.8, u < 0 ? 0 : spring(u, 1.8, 6));
        knob.position.set(x, 0, 0.12);
        const l = x + 1.25;
        fill.scale.y = Math.max(0.01, l / 1.5);
        fill.position.x = -1.25 + l / 2;
      },
    };
  },
  Calendar() {
    const page = group(
        mesh(flat(1.75, 1.8, 0.36, 0.3, 0.12), C.white),
        mesh(flat(1.77, 0.56, 0.24, 0.33, 0.12), C.coral, 0, 0.62, 0.005),
      ),
      n1 = text("16", 100, { unit: 0.0092, weight: 650 }),
      n2 = text("17", 100, { unit: 0.0092, weight: 650, color: C.indigo });
    for (const n of [n1, n2]) {
      n.position.set(0, -0.22, 0.31);
      page.add(n);
    }
    const rings = [-0.42, 0.42].map((x) => {
      const r = mesh(new THREE.CapsuleGeometry(0.075, 0.28, 8, 16), C.ink, x, 0.92, 0.1);
      return r;
    });
    return {
      obj: group(page, ...rings),
      top: 1.05,
      act: (u) => {
        const k = u < 0 ? 0 : spring(u - 0.1, 2.2, 8);
        n1.scale.y = Math.max(0.001, 1 - clamp(k * 1.6));
        n2.scale.y = Math.max(0.001, k < 0.4 ? 0 : k);
        n1.visible = k < 0.6;
      },
    };
  },
  Rating() {
    const s = mesh(icon("Star", { size: 2.05, depth: 0.3, bevel: 0.17 }), C.sun);
    return {
      obj: group(s),
      top: 0.95,
      act: (u) => {
        s.scale.setScalar(1 + 0.22 * kick(u, 2.6, 6));
      },
    };
  },
  "Bar chart"() {
    const hs = [0.75, 1.25, 0.95, 1.7],
      cs = [C.sky, C.indigo, C.pink, C.sun],
      bars = hs.map((h, i) => {
        const b = mesh(rbox(0.42, 1, 0.42, 0.13), cs[i], -0.84 + i * 0.56, 0, 0);
        return b;
      }),
      foot = mesh(rbox(2.5, 0.2, 0.66, 0.09), C.cloud, 0, -0.9, 0);
    return {
      obj: group(foot, ...bars),
      top: 0.95,
      act: (u) =>
        bars.forEach((b, i) => {
          const h =
            hs[i] * (1 + 0.55 * kick(u - i * 0.045, 2.4, 5)) +
            (u > 0 ? 0.25 * smooth(clamp(u * 3)) * [1, -0.6, 1.6, 0][i] : 0);
          b.scale.y = Math.max(0.1, h);
          b.position.y = -0.8 + h / 2;
        }),
    };
  },
  Reactions() {
    const s = mesh(icon("Heart", { size: 2.05, depth: 0.32, bevel: 0.19 }), C.pink);
    return {
      obj: group(s),
      top: 0.72,
      act: (u) => {
        s.scale.setScalar(1 + 0.25 * kick(u, 2.8, 5));
      },
    };
  },
  "Activity rings"() {
    const spec = [
        [1.62, 0.2, C.indigo, 0.88],
        [1.17, 0.2, C.coral, 0.72],
        [0.74, 0.19, C.mint, 0.93],
      ],
      rings = spec.map(([R, r, c]) => arc(R, r, c)),
      back = spec.map(([R, r, c], i) => {
        const m = mesh(
          new THREE.TorusGeometry(R, r * 0.86, 14, 90),
          new THREE.MeshPhysicalMaterial({ color: col(c).lerp(col("#ffffff"), 0.78), roughness: 0.5 }),
        );
        m.position.z = -0.05;
        return m;
      });
    return {
      obj: group(...back, ...rings),
      top: 0,
      inside: true,
      act: (u) =>
        rings.forEach((r, i) => r.to(lerp(0.12, spec[i][3], u < 0 ? 0 : outCubic(clamp((u - i * 0.07) / 0.75))))),
    };
  },
  "Color picker"() {
    const n = 12,
      g = new THREE.Group();
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * TAU + 0.03,
        a1 = ((i + 1) / n) * TAU - 0.03,
        s = new THREE.Shape();
      s.absarc(0, 0, 1.05, a0, a1, false);
      s.absarc(0, 0, 0.52, a1, a0, true);
      g.add(mesh(puff(s, 0.26, 0.08, 4, 10), "#" + new THREE.Color().setHSL(i / n, 0.86, 0.6).getHexString()));
    }
    const pip = mesh(ball(0.2, 28), C.white, 0, 0, 0.3);
    return {
      obj: group(g, pip),
      top: 1.06,
      act: (u) => {
        const k = u < 0 ? 0 : spring(u, 1.4, 5);
        g.rotation.z = -k * 2.2;
        const a = 1.2 - k * 3.4;
        pip.position.set(Math.cos(a) * 0.79, Math.sin(a) * 0.79, 0.27);
      },
    };
  },
  "Folder stack"() {
    const back = mesh(flat(2.1, 1.5, 0.26, 0.12, 0.05), "#e59f12", 0, 0.02, -0.22),
      tab = mesh(flat(0.9, 0.5, 0.18, 0.12, 0.05), "#e59f12", -0.58, 0.7, -0.22),
      papers = [C.white, "#cfe6ff"].map((c, i) => mesh(flat(1.7, 1.25, 0.14, 0.03, 0.02), c, 0, 0.2, -0.05 - i * 0.07)),
      front = mesh(flat(2.14, 1.3, 0.28, 0.16, 0.07), C.sun, 0, -0.12, 0.12);
    return {
      obj: group(back, tab, ...papers, front),
      top: 0.85,
      act: (u) => {
        const k = u < 0 ? 0 : spring(u, 2, 6);
        papers.forEach((p, i) => {
          p.position.y = 0.2 + k * (0.42 - i * -0.14);
          p.rotation.z = k * (i ? 0.13 : -0.08);
        });
        front.rotation.x = k * 0.3;
      },
    };
  },
  "Keycap keyboard"() {
    const g = new THREE.CylinderGeometry(0.98, 1.34, 0.95, 4, 1);
    g.rotateY(Math.PI / 4);
    const base = mesh(rbox(1.95, 1.95, 0.42, 0.2), "#2b2b33", 0, 0, -0.4),
      cap = group(
        mesh(rbox(1.78, 1.78, 0.62, 0.26, 7), C.ink),
        mesh(rbox(1.42, 1.42, 0.16, 0.07), "#2e2e37", 0, 0.03, 0.29),
      ),
      sign = mesh(icon("Command", { weight: "bold", size: 0.86, depth: 0.03, bevel: 0.015 }), C.white, 0, 0.03, 0.4);
    cap.add(sign);
    return {
      obj: group(base, cap),
      top: 0.92,
      act: (u) => {
        cap.position.z = u > 0 ? -0.3 * Math.exp(-u * 10) + 0.05 * kick(u, 3.4, 7) : 0;
      },
    };
  },
  Toast() {
    const bell = group(mesh(icon("Bell", { size: 1.95, depth: 0.34, bevel: 0.18 }), C.sun)),
      dot = mesh(ball(0.27, 28), C.coral, 0.58, 0.62, 0.3);
    return {
      obj: group(bell, dot),
      top: 0.98,
      act: (u) => {
        bell.rotation.z = 0.5 * kick(u, 3, 3.6);
        dot.scale.setScalar(Math.max(0.001, u < 0 ? 0 : spring(u - 0.08, 3, 7)));
      },
    };
  },
  Dialog() {
    const yes = mesh(flat(0.78, 0.4, 0.2, 0.1, 0.05), C.indigo, 0.48, -0.46, 0.2),
      no = mesh(flat(0.78, 0.4, 0.2, 0.1, 0.05), C.cloud, -0.4, -0.46, 0.2),
      a = mesh(rbox(1.2, 0.15, 0.06, 0.03), C.ink, -0.2, 0.42, 0.24),
      b = mesh(rbox(1.6, 0.11, 0.05, 0.025), "#c3c7d6", 0, 0.14, 0.24),
      c = mesh(rbox(1.1, 0.11, 0.05, 0.025), "#c3c7d6", -0.25, -0.06, 0.24);
    return {
      obj: group(mesh(flat(2.25, 1.62, 0.34, 0.3, 0.12), C.white), a, b, c, yes, no),
      top: 0.85,
      act: (u) => {
        yes.scale.setScalar(1 + 0.3 * kick(u, 3, 6));
      },
    };
  },
  "Cart fly"() {
    const cart = mesh(icon("ShoppingCartSimple", { size: 2, depth: 0.3, bevel: 0.1 }), C.mint),
      box = mesh(rbox(0.62, 0.62, 0.44, 0.13), C.coral, 0.12, 0.7, 0);
    return {
      obj: group(cart, box),
      top: 1.05,
      act: (u) => {
        cart.rotation.z = -0.2 * kick(u, 2.2, 4);
        box.position.y = 0.72 + (u > 0 ? 0.7 * Math.abs(Math.sin(u * 9)) * Math.exp(-u * 4.5) : 0);
        box.rotation.z = u > 0 ? 0.6 * kick(u, 2, 4) : 0;
      },
    };
  },
  "Now playing"() {
    const s = mesh(icon("MusicNotesSimple", { size: 2, depth: 0.3, bevel: 0.13 }), C.violet);
    return {
      obj: group(s),
      top: 0.95,
      act: (u) => {
        s.rotation.z = 0.35 * kick(u, 2.2, 3.5);
        s.scale.y = 1 + 0.18 * kick(u, 4.4, 5);
      },
    };
  },
  "Glass magnifier"() {
    const rim = mesh(new THREE.TorusGeometry(1.1, 0.19, 24, 100), C.ink),
      grip = mesh(new THREE.CapsuleGeometry(0.2, 0.95, 12, 28), C.indigo, 1.36, -1.36, 0),
      glass = mesh(
        new THREE.SphereGeometry(1.02, 48, 24),
        new THREE.MeshPhysicalMaterial({
          color: "#dff0ff",
          transparent: true,
          opacity: 0.28,
          roughness: 0.05,
          clearcoat: 1,
          depthWrite: false,
        }),
      );
    grip.rotation.z = Math.PI / 4;
    glass.scale.z = 0.22;
    glass.renderOrder = 2;
    return { obj: group(rim, grip, glass), top: 0, inside: true, act: () => {} };
  },
  // ---- quick ones
  "Donut chart"() {
    const g = new THREE.Group();
    [
      [0, 0.44, C.indigo],
      [0.44, 0.7, C.sun],
      [0.7, 0.87, C.coral],
      [0.87, 1, C.mint],
    ].forEach(([a, b, c]) => {
      const s = new THREE.Shape(),
        p = 0.035;
      s.absarc(0, 0, 1.05, a * TAU + p, b * TAU - p, false);
      s.absarc(0, 0, 0.56, b * TAU - p * 1.6, a * TAU + p * 1.6, true);
      g.add(mesh(puff(s, 0.3, 0.1, 5, 40), c));
    });
    return {
      obj: group(g),
      top: 1,
      act: (u) => {
        g.rotation.z = -u * 1.4;
      },
    };
  },
  "Wallet stack"() {
    const card = (c, y, z) => {
      const g = group(
        mesh(flat(2.2, 1.4, 0.2, 0.08, 0.04), c),
        mesh(rbox(0.36, 0.28, 0.05, 0.04), C.sun, -0.72, 0.16, 0.09),
        mesh(rbox(0.7, 0.1, 0.03, 0.02), C.white, -0.55, -0.42, 0.08),
      );
      g.position.set(0, y, z);
      return g;
    };
    const a = card(C.coral, 0.42, -0.22),
      b = card(C.sky, 0.12, -0.04),
      c = card(C.indigo, -0.2, 0.16);
    return {
      obj: group(a, b, c),
      top: 1,
      act: (u) => {
        const k = spring(u, 2, 6);
        a.position.y = 0.42 * k + 0.08;
        a.rotation.z = 0.12 * k;
        b.rotation.z = -0.03 * k;
        c.rotation.z = -0.1 * k;
      },
    };
  },
  "Voice recorder"() {
    const s = mesh(icon("Microphone", { size: 2.1, depth: 0.3, bevel: 0.13 }), C.coral);
    return {
      obj: group(s),
      top: 1,
      act: (u) => {
        s.scale.setScalar(1 + 0.12 * kick(u, 3, 4));
      },
    };
  },
  "Ticket tear"() {
    const s = mesh(icon("Ticket", { size: 2.2, depth: 0.2, bevel: 0.08 }), C.sun);
    return {
      obj: group(s),
      top: 0.8,
      act: (u) => {
        s.rotation.z = -0.3 + 0.2 * kick(u, 2, 4);
      },
    };
  },
  "Password field"() {
    const s = mesh(flat(1.75, 1.35, 0.36, 0.4, 0.15), C.mint, 0, -0.3, 0),
      bow = mesh(new THREE.TorusGeometry(0.5, 0.13, 20, 48, Math.PI), C.ink, 0, 0.42, 0),
      legs = [-0.5, 0.5].map((x) => mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.4, 20), C.ink, x, 0.25, 0)),
      dots = [-0.36, 0, 0.36].map((x) => mesh(ball(0.12, 20), C.white, x, -0.3, 0.36));
    return {
      obj: group(s, bow, ...legs, ...dots),
      top: 1,
      act: (u) => dots.forEach((d, i) => d.scale.setScalar(Math.max(0.001, spring(u - i * 0.04, 3, 9)))),
    };
  },
  "Prize wheel"() {
    const g = new THREE.Group(),
      cs = [C.indigo, C.sun, C.coral, C.sky, C.pink, C.sun, C.mint, C.violet];
    cs.forEach((c, i) => {
      const s = new THREE.Shape(),
        a = (i / 8) * TAU + 0.02,
        b = ((i + 1) / 8) * TAU - 0.02;
      s.moveTo(Math.cos((a + b) / 2) * 0.12, Math.sin((a + b) / 2) * 0.12);
      s.lineTo(Math.cos(a) * 1.02, Math.sin(a) * 1.02);
      s.absarc(0, 0, 1.02, a, b, false);
      g.add(mesh(puff(s, 0.18, 0.05, 4, 10), c));
    });
    const hub = mesh(ball(0.22, 28), C.white, 0, 0, 0.12),
      pin = mesh(new THREE.ConeGeometry(0.17, 0.4, 24), C.ink, 0, 1.12, 0.14);
    pin.rotation.z = Math.PI;
    return {
      obj: group(g, hub, pin),
      top: 1.1,
      act: (u) => {
        g.rotation.z = -outCubic(clamp(u / 0.9)) * 5;
      },
    };
  },
  "Image compare"() {
    const clip = flat(1.9, 1.5, 0.2, 0.04, 0.02),
      hill = new THREE.Shape();
    hill.moveTo(-0.95, -0.7);
    hill.lineTo(-0.95, -0.25);
    hill.bezierCurveTo(-0.5, 0.25, -0.2, 0.2, 0.15, -0.15);
    hill.bezierCurveTo(0.45, -0.35, 0.7, 0, 0.95, 0.05);
    hill.lineTo(0.95, -0.7);
    const sun = mesh(ball(0.22, 28), C.sun, 0.42, 0.35, 0.2);
    return {
      obj: group(
        mesh(flat(2.25, 1.85, 0.32, 0.22, 0.09), C.white),
        mesh(clip, "#a9d8ff", 0, 0, 0.17),
        mesh(puff(hill, 0.05, 0.03, 3, 20), C.indigo, 0, 0, 0.22),
        sun,
      ),
      top: 0.95,
      act: (u) => {
        sun.position.y = lerp(-0.2, 0.38, spring(u, 1.8, 7));
      },
    };
  },
  "Card stack"() {
    const c = [C.pink, C.sun, C.indigo].map((k, i) =>
      mesh(flat(1.45, 1.95, 0.26, 0.09, 0.05), k, 0, 0, -0.18 + i * 0.18),
    );
    return {
      obj: group(...c),
      top: 1,
      act: (u) => {
        const k = spring(u, 2, 6);
        c.forEach((m, i) => {
          m.rotation.z = (1 - i) * 0.24 * k;
          m.position.x = (i - 1) * 0.2 * k;
        });
      },
    };
  },
  "Theme switcher"() {
    const s = mesh(icon("Moon", { size: 2, depth: 0.32, bevel: 0.17 }), "#f3c94a");
    return {
      obj: group(s),
      top: 0.9,
      act: (u) => {
        s.rotation.z = -0.4 + 0.5 * spring(u, 1.8, 6);
      },
    };
  },
  "Send button"() {
    return { obj: group(plane({ wings: ["#7d88ff", "#5b66f2", "#3d46c4", "#343cae"] })), top: 0.6, act: () => {} };
  },
};
/** The paper plane of the site, folded for real. Points along +x. */
export function plane(o = {}) {
  const w = o.wings ?? ["#ffffff", "#dfe6f7", "#aeb8f5", "#8f9af0"];
  const face = (p, c) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p.flat(), 3));
    g.computeVertexNormals();
    return new THREE.Mesh(
      g,
      o.mat ?? new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.55, side: THREE.DoubleSide }),
    );
  };
  const N = [1.25, 0, 0],
    K = [-0.8, -0.42, 0],
    T = [-0.8, 0, 0],
    L = [-1.05, 0.16, 0.95],
    R = [-1.05, 0.16, -0.95],
    l = [-0.82, 0.02, 0.13],
    r = [-0.82, 0.02, -0.13];
  const g = group(face([N, l, L], w[0]), face([N, R, r], w[1]), face([N, K, l], w[2]), face([N, r, K], w[3]));
  g.rotation.set(o.wings ? 1.05 : 0.85, -0.25, o.wings ? 0.42 : 0.2);
  return group(g);
}
export const NAMES = Object.keys(make);
export function build(name) {
  const p = make[name]();
  p.name = name;
  p.act(-1);
  return p;
}
