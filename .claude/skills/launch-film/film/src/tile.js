// The logo as a real object: a glossy tile with a raised letter. It is photographed on its own for every frame of the page,
// with nothing behind it, so it stays the same thing from the first picture to the last.
import * as THREE from "three";
import { pose } from "/src/cuts.js";
import { glyph, mat, mesh, shades, slab } from "/src/worlds.js";

/** How many pixels wide the pictures are. The page has to know it too. */
export const ROOM = 880;
const LOOKS = {
  violet: { body: ["#a7aafc", "#5c61ec"], ink: ["#ffffff", "#f1f1ff"] },
  white: { body: ["#ffffff", "#e3e3f4"], ink: ["#8488f6", "#595eea"] },
  ink: { body: ["#4a4a58", "#101015"], ink: ["#ffffff", "#ececf4"] },
  coral: { body: ["#ff9d74", "#ee4a2a"], ink: ["#ffffff", "#fff1ea"] },
  green: { body: ["#43d6a4", "#0a8a67"], ink: ["#ffffff", "#eafff6"] },
};

export function tile(scene) {
  const made = {};
  const get = (look, r) => (made[`${look} ${r}`] ??= (() => {
    const { body, ink } = LOOKS[look];
    const g = new THREE.Group();
    const gloss = { clearcoat: 1, clearcoatRoughness: 0.09, roughness: 0.38 };
    mesh(g, slab(1, 1, 0.3, r, 0.075, 18, 0.02), mat("#ffffff", { map: shades(...body), ...gloss }), [0, 0, 0.1]);
    const letter = glyph(g, mat("#ffffff", { map: shades(...ink), emissive: ink[0], emissiveIntensity: look === "white" ? 0 : 0.13, ...gloss }), 0.104, 0.06, 1, [0.042, 0.034]);
    // The picture of the letter's colour covers the letter, not the whole tile.
    const { geometry } = letter.children[0];
    const [p, uv] = [geometry.attributes.position, geometry.attributes.uv];
    for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5, p.getY(i) / 0.49 + 0.5);
    scene.add(g);
    return g;
  })());
  let old;
  return {
    key: 2.3, keyAt: [-4, 7, 7], keyColor: "#ffffff", spread: 1.4, sky: 1.9, skyColor: "#f4f5ff", env: 0.88, room: ["#50535f", "#ffffff", "#c9ceff"], bloom: 0, dark: 0, blur: 0, light: 1, from: [0, 0], to: [0, 0], near: 1,
    move(t) {
      const p = pose(t);
      const now = get(p.look, p.r);
      if (old) old.visible = false;
      now.visible = true;
      old = now;
      now.rotation.set(p.x, p.y, p.z);
      now.scale.setScalar(Math.max(0.001, p.size));
    },
  };
}
