// "Ask anything": the dark chapter. The ball turns into the AI pieces.
import {
  THREE,
  BEAT,
  TAU,
  clamp,
  lerp,
  span,
  smooth,
  inOut,
  inCubic,
  outCubic,
  outBack,
  spring,
  kick,
  ball as orb,
  icon,
  mesh,
  group,
} from "./kit.js";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export function Ai({ env, makeBall, letters, UNIT, label, hear, DIST }) {
  const S = new THREE.Scene();
  S.environment = env;
  S.environmentIntensity = 0.75;
  const cam = new THREE.PerspectiveCamera(30, 16 / 9, 0.02, 200);
  const key = new THREE.DirectionalLight("#ffffff", 1.4);
  key.position.set(-3, 5, 6);
  S.add(key);
  const title = letters("Ask anything", 118, { unit: UNIT, color: "#ffffff" });
  S.add(title);
  const end = V(title.width / 2 + 0.3, -0.13, 0),
    hero = makeBall();
  S.add(hero);
  const u = { t: { value: 0 }, amp: { value: 0 }, mid: { value: V() }, tone: { value: 1 } };
  const glass = (amp = false) =>
    new THREE.ShaderMaterial({
      uniforms: amp ? u : { ...u, amp: { value: 0 } },
      vertexShader: `uniform float t,amp;varying vec3 n,w,o;
    float f(vec3 p){return sin(p.x*1.9+t*2.6)*sin(p.y*1.7-t*2.1)*.6+sin(p.z*2.2+p.x*1.3+t*3.1)*.36+sin(p.y*2.6-p.z*1.5+t*3.6)*.2;}
    void main(){vec3 p=position,m=normal;if(amp>0.){vec3 d=normalize(p),a=normalize(cross(d,vec3(.13,1.,.21))),b=cross(d,a);float e=.02,R=length(p);vec3 q=d*(R+amp*f(d)),qa=normalize(d+a*e),qb=normalize(d+b*e);qa*=R+amp*f(qa);qb*=R+amp*f(qb);p=q;m=normalize(cross(qa-q,qb-q));}
      n=normalize(mat3(modelMatrix)*m);vec4 k=modelMatrix*vec4(p,1.);w=k.xyz;o=mat3(modelMatrix)*p;gl_Position=projectionMatrix*viewMatrix*k;}`,
      fragmentShader: `uniform float t,tone;uniform vec3 mid;varying vec3 n,w,o;
    vec3 pal(float a){a=fract(a)*5.;vec3 c0=vec3(.13,.15,.95),c1=vec3(.42,.12,.95),c2=vec3(.98,.13,.45),c3=vec3(1.,.36,.10),c4=vec3(.08,.52,1.);float f=smoothstep(0.,1.,fract(a));int i=int(a);return i==0?mix(c0,c1,f):i==1?mix(c1,c2,f):i==2?mix(c2,c3,f):i==3?mix(c3,c4,f):mix(c4,c0,f);}
    void main(){vec3 N=normalize(n),E=normalize(cameraPosition-w),d=w-mid;float a=.17*(d.x*cos(t*.55)+d.y*sin(t*.55))+.07*d.z;vec3 c=pal(a+N.y*.05+N.x*.05+.22+t*.075);float f=pow(1.-max(dot(N,E),0.),2.4),l=max(dot(N,normalize(vec3(-.45,.8,.6))),0.);
      vec3 r=reflect(-E,N);float s=pow(max(dot(r,normalize(vec3(-.4,.75,.55))),0.),60.)*1.6+pow(max(dot(r,normalize(vec3(.7,.2,.6))),0.),24.)*.22;
      gl_FragColor=vec4((c*(.34+.75*l)+c*f*1.5+vec3(.5,.55,.8)*f*.28+s)*tone,1.);}`,
    });
  const g1 = glass(),
    orbs = Array.from({ length: 4 }, () => {
      const m = new THREE.Mesh(orb(0.6, 48), g1);
      S.add(m);
      return m;
    }),
    core = new THREE.Mesh(orb(1, 64), g1);
  S.add(core);
  const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.32, 0.4, 260, 36, 2, 3), g1);
  S.add(knot);
  const voice = new THREE.Mesh(new THREE.IcosahedronGeometry(1.75, 48), glass(true));
  S.add(voice);
  const bubble = group(new THREE.Mesh(icon("ChatCircle", { size: 3.9, depth: 0.7, bevel: 0.32 }), g1));
  const dots = [-0.82, 0, 0.82].map((x) =>
    mesh(orb(0.27, 32), new THREE.MeshBasicMaterial({ color: "#ffffff" }), x, 0.02, 0.78),
  );
  bubble.add(...dots);
  S.add(bubble);
  const O = { color: "#ffffff" };
  label("Agent handoffs", 51.3, 52.8, O);
  label("AI workflow", 52.8, 54.3, O);
  label("Voice orb", 54.3, 56, O);
  label("AI chat", 56, 57.4, O);
  hear(47.6, "dark");
  hear(47.7, "word");
  hear(48.5, "dot");
  hear(50.6, "grow");
  [51.3, 52.8, 54.3, 56].forEach((b, i) => hear(b, "form", { i }));
  [56.3, 56.6, 56.9].forEach((b, i) => hear(b, "type", { i }));
  const show = (o, k) => {
    o.visible = k > 0.002;
    if (o.visible) o.scale.setScalar(k);
  };
  return {
    pose(b) {
      const s = (q) => (b - q) * BEAT;
      u.t.value = b * BEAT;
      title.visible = b < 51.2;
      title.list.forEach((m, i) => {
        const w = s(47.7) - i * 0.028,
          k = spring(w, 2.5, 8.5),
          out = smooth(span(b, 50.5 + (title.list.length - i) * 0.03, 50.95 + (title.list.length - i) * 0.03));
        m.visible = w > 0;
        m.position.set(m.home + out * (end.x - m.home) * 0.35, (1 - k) * 0.95, 0);
        m.rotation.z = (1 - k) * 0.7;
        m.material.opacity = clamp(w / 0.08) * (1 - out);
      });
      let r = 0.24,
        p = end.clone(),
        sq = 0,
        vel = null;
      if (b < 48.5) {
        const k = outCubic(span(b, 47.5, 48.5));
        p.lerpVectors(V(0, 0, DIST(9) - 0.27), end, k);
        p.y += 0.5 * Math.sin(Math.PI * k);
      } else if (b < 50.6) p.y += 0.42 * Math.abs(Math.sin((b - 48.5) * 2.7)) * Math.exp(-(b - 48.5) * 2.6);
      if (b > 50.2 && b < 50.6) sq = 0.4 * smooth((b - 50.2) / 0.4);
      const g = inOut(span(b, 50.6, 51.3));
      if (b > 50.6) {
        p.lerp(V(0, 0.3, 0), g);
        r = lerp(0.24, 1.0, g);
        vel = V(-1, 0.1, 0).multiplyScalar(40 * Math.sin(Math.PI * g));
      }
      hero.visible = b < 51.02;
      if (hero.visible) hero.put(p, r, vel, sq);
      const mid = V(0, 0.3, 0);
      u.mid.value.copy(mid);
      show(core, b >= 51.02 && b < 51.45 ? r * (1 - inOut(span(b, 51.2, 51.45)) * 0.4) : 0);
      core.position.copy(p);
      const o = outBack(span(b, 51.25, 51.9), 1.4) * (1 - inOut(span(b, 52.45, 52.85)));
      orbs.forEach((m, i) => {
        const a = (i / 4) * TAU + s(51.25) * 3.6 + 0.6;
        show(m, b > 51.25 && b < 52.85 ? lerp(0.9, 1, o) * (1 + 0.1 * Math.sin(s(51) * 9 + i * 1.6)) : 0);
        m.position.copy(mid).add(V(Math.cos(a) * 1.55 * o, Math.sin(a) * 1.55 * o, Math.sin(a + 1) * 0.5 * o));
      });
      const life = (a, z) => spring(s(a), 2.2, 8) * (1 - inCubic(span(b, z - 0.25, z)));
      show(knot, b > 52.75 && b < 54.3 ? life(52.75, 54.3) : 0);
      knot.position.copy(mid);
      knot.rotation.set(
        0.35 + 0.3 * Math.sin(s(52.75) * 3),
        0.45 * Math.sin(s(52.75) * 2.4) - (1 - outCubic(span(b, 52.75, 53.8))) * 2.4,
        s(52.75) * 1.5,
      );
      show(voice, b > 54.25 && b < 56 ? life(54.25, 56) : 0);
      voice.position.copy(mid);
      u.amp.value =
        0.16 + 0.2 * Math.abs(Math.sin(s(54.3) * TAU * 1.25)) + 0.1 * Math.abs(Math.sin(s(54.3) * TAU * 2.5));
      voice.rotation.y = s(54) * 0.8;
      show(bubble, b > 55.95 ? spring(s(55.95), 2.4, 8) * (1 + 0.6 * inCubic(span(b, 57.1, 57.5))) : 0);
      bubble.position.copy(mid);
      bubble.rotation.set(0.12, 0.35 - s(55.95) * 0.7 - (1 - spring(s(55.95), 1.6, 7)) * 1.8, -0.06);
      dots.forEach((d, i) =>
        d.scale.setScalar(1 + 0.55 * Math.max(0, Math.sin((s(56.2) - i * 0.11) * TAU * 1.7)) ** 2),
      );
      const push = b < 50.6 ? 9 : lerp(9, 8.1, smooth(span(b, 51, 57)));
      cam.position.set(0, 0, DIST(push));
      cam.lookAt(0, 0, 0);
      cam.updateProjectionMatrix();
      return {
        scene: S,
        cam,
        bg: 2,
        halo: smooth(span(b, 51, 52)),
        t: b * BEAT,
        bloom: 0.1 + 0.32 * smooth(span(b, 51, 51.8)),
        flash: inCubic(span(b, 57.15, 57.5)),
      };
    },
  };
}
