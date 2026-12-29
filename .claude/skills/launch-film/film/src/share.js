// The pictures people see when they share a link. The front page is the name in a model kit.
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

function logo(scene, x, y, wide, turn, high = 0) {
  const g = group(scene, x, y, turn);
  g.scale.setScalar(wide);
  g.position.z = 0.34 * wide - 0.04 + high;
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
/* ---------- the model kit ---------- */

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
/** Small parts, each drawn about 1.2 high. */
const path = (draw, wide = 0.1) => (pen) => {
  pen.lineJoin = pen.lineCap = "round";
  pen.lineWidth = wide;
  pen.beginPath();
  draw(pen);
};
const PARTS = {
  arrow: path((p) => {
    [[-0.36, 0.56], [-0.36, -0.4], [-0.12, -0.2], [0.06, -0.58], [0.24, -0.5], [0.08, -0.13], [0.4, -0.1]].forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
    p.closePath();
    p.fill();
    p.stroke();
  }, 0.12),
  heart: path((p) => {
    p.moveTo(0, -0.5);
    p.bezierCurveTo(-0.95, 0.1, -0.5, 0.75, 0, 0.3);
    p.bezierCurveTo(0.5, 0.75, 0.95, 0.1, 0, -0.5);
    p.fill();
    p.stroke();
  }),
  star: path((p) => {
    for (let i = 0; i < 10; i++) {
      const [a, q] = [Math.PI / 2 + (i * Math.PI) / 5, i % 2 ? 0.28 : 0.56];
      p.lineTo(Math.cos(a) * q, Math.sin(a) * q);
    }
    p.closePath();
    p.fill();
    p.stroke();
  }, 0.14),
  gear: path((p) => {
    for (let i = 0; i < 8; i++) {
      p.save();
      p.rotate((i * Math.PI) / 4);
      p.fillRect(-0.12, 0.3, 0.24, 0.3);
      p.restore();
    }
    p.arc(0, 0, 0.45, 0, 7);
    p.fill();
    p.globalCompositeOperation = "destination-out";
    p.beginPath();
    p.arc(0, 0, 0.19, 0, 7);
    p.fill();
  }),
  toggle: path((p) => {
    p.roundRect(-0.68, -0.38, 1.36, 0.76, 0.38);
    p.fill();
    p.globalCompositeOperation = "destination-out";
    p.beginPath();
    p.roundRect(-0.5, -0.2, 1, 0.4, 0.2);
    p.fill();
    p.globalCompositeOperation = "source-over";
    p.beginPath();
    p.arc(0.3, 0, 0.3, 0, 7);
    p.fill();
  }),
  search: path((p) => {
    p.arc(-0.1, 0.12, 0.34, 0, 7);
    p.moveTo(0.15, -0.13);
    p.lineTo(0.42, -0.42);
    p.stroke();
  }, 0.22),
  plus: path((p) => {
    p.moveTo(-0.38, 0);
    p.lineTo(0.38, 0);
    p.moveTo(0, -0.38);
    p.lineTo(0, 0.38);
    p.stroke();
  }, 0.28),
  tick: path((p) => {
    p.moveTo(-0.4, 0.02);
    p.lineTo(-0.1, -0.28);
    p.lineTo(0.42, 0.32);
    p.stroke();
  }, 0.26),
  bolt: path((p) => {
    [[0.12, 0.58], [-0.36, -0.08], [-0.04, -0.08], [-0.14, -0.58], [0.36, 0.12], [0.04, 0.12]].forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
    p.closePath();
    p.fill();
    p.stroke();
  }, 0.12),
  smile: path((p) => {
    p.arc(0, 0, 0.56, 0, 7);
    p.fill();
    p.globalCompositeOperation = "destination-out";
    p.beginPath();
    p.arc(0, -0.09, 0.28, Math.PI, 0);
    p.closePath();
    p.fill();
    for (const x of [-0.18, 0.18]) {
      p.beginPath();
      p.ellipse(x, 0.18, 0.06, 0.09, 0, 0, 7);
      p.fill();
    }
  }),
  bubble: path((p) => {
    p.roundRect(-0.66, -0.28, 1.32, 0.78, 0.3);
    p.moveTo(-0.4, -0.2);
    p.lineTo(-0.44, -0.6);
    p.lineTo(-0.04, -0.24);
    p.closePath();
    p.fill();
    p.globalCompositeOperation = "destination-out";
    for (const x of [-0.34, 0, 0.34]) {
      p.beginPath();
      p.arc(x, 0.11, 0.075, 0, 7);
      p.fill();
    }
  }),
  moon: path((p) => {
    p.arc(0, 0, 0.54, 0, 7);
    p.fill();
    p.globalCompositeOperation = "destination-out";
    p.beginPath();
    p.arc(0.26, 0.2, 0.42, 0, 7);
    p.fill();
  }),
  bell: path((p) => {
    p.moveTo(-0.46, -0.3);
    p.quadraticCurveTo(-0.3, -0.12, -0.3, 0.12);
    p.arc(0, 0.16, 0.3, Math.PI, 0, true);
    p.quadraticCurveTo(0.3, -0.12, 0.46, -0.3);
    p.closePath();
    p.fill();
    p.stroke();
    p.beginPath();
    p.arc(0, -0.5, 0.13, 0, 7);
    p.fill();
  }, 0.12),
  key: path((p) => {
    p.arc(-0.34, 0, 0.23, 0, 7);
    p.moveTo(-0.12, 0);
    p.lineTo(0.56, 0);
    p.lineTo(0.56, -0.24);
    p.moveTo(0.3, 0);
    p.lineTo(0.3, -0.2);
    p.stroke();
  }, 0.2),
};
/** Where a drawing reaches highest and lowest: every place there, as [x, y]. */
function ends(draw, room = 2.6, px = 100) {
  const n = Math.ceil(room * px);
  const pen = Object.assign(document.createElement("canvas"), { width: n, height: n }).getContext("2d");
  pen.setTransform(px, 0, 0, -px, n / 2, n / 2);
  draw(pen);
  const { data } = pen.getImageData(0, 0, n, n);
  const full = (x, y) => data[(y * n + x) * 4 + 3] > 127;
  const rows = Array.from({ length: n }, (_, y) => y).filter((y) => Array.from({ length: n }, (_, x) => x).some((x) => full(x, y)));
  return [rows[0], rows.at(-1)].map((edge, low) => {
    const y = edge + (low ? -7 : 7);
    const found = [];
    for (let x = 0, from = -1; x <= n; x++) {
      if (x < n && full(x, y)) from = from < 0 ? x : from;
      else if (from >= 0) {
        found.push([((from + x) / 2 - n / 2) / px, (n / 2 - y) / px]);
        from = -1;
      }
    }
    return found;
  });
}
/** A plastic frame with the name and many small parts in it. The tile has just been taken out. */
function kit(scene, { plastic, turn = -0.07 }) {
  const g = new THREE.Group();
  g.rotation.z = turn;
  g.position.z = 0.42;
  scene.add(g);
  const stuff = mat(plastic, { roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 1 });
  const lay = (geometry, x1, y1, x2, y2) => {
    const m = mesh(g, geometry, stuff, [(x1 + x2) / 2, (y1 + y2) / 2, -0.13]);
    m.rotation.z = Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2;
  };
  const bar = (...at) => lay(new THREE.CapsuleGeometry(0.085, Math.hypot(at[2] - at[0], at[3] - at[1]), 12, 36), ...at);
  /** The thin neck between the frame and a part. */
  const neck = (...at) => lay(new THREE.CylinderGeometry(0.034, 0.066, Math.hypot(at[2] - at[0], at[3] - at[1]), 24), ...at);
  const [ROW, FAR] = [1.25, 3.4];
  for (const y of [ROW, -ROW, FAR, -FAR]) bar(-9, y, 9, y);
  /** Casts a drawing at [x, y] and hangs it between two bars. */
  const hang = (draw, x, y, top, low, size) => {
    mesh(g, cast(draw, size), stuff, [x, y, 0]);
    const [above, below] = ends(draw, size.room);
    for (const [dx, dy] of above) neck(x + dx, top, x + dx, y + dy);
    for (const [dx, dy] of below) neck(x + dx, low, x + dx, y + dy);
  };
  let number = 0;
  const tag = (x, y) => {
    number++;
    mesh(g, cast((pen) => (pen.roundRect(-0.17, -0.12, 0.34, 0.24, 0.05), pen.fill()), { room: 0.5, tall: 0.1, side: 0.025, up: 0.025, px: 400 }), stuff, [x, y, -0.05]);
    mesh(g, cast(type(String(number), 0.21, -0.075, 0.006), { room: 0.5, tall: 0.05, side: 0.012, up: 0.012, steps: 5, px: 700 }), stuff, [x, y, -0.018]);
  };

  // The name. The tile was in the first place, and what is left of its necks is still there.
  const EM = 2.3;
  const slot = -3.3;
  for (const dx of [-0.4, 0.4]) for (const side of [1, -1]) neck(slot + dx, side * ROW, slot + dx, side * 0.98);
  tag(slot, -ROW + 0.18);
  let x = -2.08;
  for (const [c, wide] of [["a", 1.09], ["k", 1.18], ["e", 1.14], ["u", 1.09], ["i", 0.38]]) {
    hang(type(c, EM, -0.66, 0.035), x + wide / 2, 0, ROW, -ROW, { room: 2.4, tall: 0.32, side: 0.115, up: 0.115 });
    x += wide + 0.29;
  }
  // The parts above and below, with posts between them.
  const row = (names, side, from) => names.forEach((name, i) => {
    const at = from + i * 1.6;
    hang(PARTS[name], at, side * 2.24, side > 0 ? FAR : -ROW, side > 0 ? ROW : -FAR, { room: 1.9, tall: 0.28, side: 0.085, up: 0.085 });
    bar(at + 0.8, side * ROW, at + 0.8, side * FAR);
    tag(at + 0.5, side * (ROW + 0.18));
  });
  row(["bell", "bubble", "star", "arrow", "toggle", "heart", "smile", "key"], 1, -5.6);
  row(["plus", "gear", "tick", "bolt", "search", "moon", "bell", "star"], -1, -5.2);
}

/* ---------- the pictures ---------- */

const light = { key: 3.1, keyAt: [-6, 6.5, 6.5], keyColor: "#fff3e2", spread: 0.75, sky: 1.35, skyColor: "#e6eaff", env: 0.42, room: ["#5a5c68", "#ffffff", "#ffe9d6"], bloom: 0.02, dark: 0.1, near: 1, lift: 0.25, units: 7.7 };
const still = (more) => ({ ...light, to: more.from, ...more });

export const PICTURES = {
  /** The name in a model kit. The tile has just been taken out: take a piece, and it is yours. */
  home(scene) {
    table(scene, "#6a6ef4");
    kit(scene, { plastic: "#ffffff" });
    logo(scene, -3.05, 0.42, 1.62, 0.15, 0.95);
    return still({ from: [0.06, -0.3], blur: 0.045, units: 9.7, env: 0.7, key: 3.5, sky: 1.5, room: ["#6a6c78", "#ffffff", "#ffffff"] });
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
