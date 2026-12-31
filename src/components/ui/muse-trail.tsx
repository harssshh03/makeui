"use client";

import * as React from "react";
import { useInView, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

/** What the muse does once it is there. */
export type MuseDoing = "wave" | "listen" | "work" | "cheer" | "rest";

export interface MuseStop {
  id: string;
  label: string;
  /** A quiet second line. */
  note?: string;
  /** What the muse does at this stop. */
  doing?: MuseDoing;
}

export interface MuseTrailProps {
  /** The stops, from the top down. */
  stops: MuseStop[];
  /** Where the muse should be: 0 is the first stop. 1.5 is half way between the second and the third, for a page that scrolls. */
  value: number;
  /** Called when somebody presses a stop. */
  onValueChange?: (value: number) => void;
  /** Colour of its fur, written like `#a7a3f2`. */
  color?: string;
  /** Walks on to the next stop by itself, until somebody touches the trail. */
  peek?: boolean;
  /** What the list is called, for people who cannot see it. */
  label?: string;
  /** Classes for the outer box, such as its width. */
  className?: string;
}

/** Height of a stop, where the first one is, the middle of the path, and how far it swings to the sides. */
const [ROW, TOP, X, SWAY] = [84, 78, 52, 20];
/** The square the muse is drawn in, and how far up in it the ground is. */
const [BOX, GROUND] = [112, 0.115];
/** Length of a step in pixels, how far left and right of the path a foot comes down, and the room around a stop. */
const [STEP, WIDE, ROOM] = [8.5, 3.6, 14];

type Mark = { at: number; x: number; y: number; turn: number };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const f = (n: number) => n.toFixed(1);

/** Straight down at every stop, and a swing in between, to the left and to the right in turn. */
function trail(stops: number) {
  let d = `M${X} ${TOP}`;
  for (let i = 0; i < stops - 1; i++) {
    const y = TOP + i * ROW;
    const x = X + (i % 2 ? -SWAY : SWAY);
    d += `C${x} ${f(y + ROW * 0.36)} ${x} ${f(y + ROW * 0.64)} ${X} ${y + ROW}`;
  }
  return d;
}

const VERTEX = "#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
/*
 * The muse is a few soft solids. A ray looks for them, and inside the last bit before the skin it goes through the fur:
 * hairs are long streaks of noise that hang down a little, thin at the tip and dense at the root.
 * The loops ask for `steps` and `zero` instead of plain numbers: otherwise the graphics card writes out every round of them
 * beforehand, and that takes seconds. For the same reason the colours are worked out once, after the loop.
 */
const FRAGMENT = `#version 300 es
precision highp float;precision highp int;
out vec4 ink;uniform int steps,zero;
uniform vec2 size,look;uniform vec3 fur;uniform float time,yaw,roll,stride,going,wave,listen,work,cheer,blink,hop,squash;
const float H=.085;
vec3 handL,handR,footL,footR;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float hash(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-4);}
float limb(vec3 p,vec3 a,vec3 b,float r,float s){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(r,s,h);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float body(vec3 p){
 float d=ell(p-vec3(0,-.24,0),vec3(.50,.56,.45));
 d=smin(d,ell(p-vec3(0,.36,0),vec3(.47,.43,.42)),.34);
 d=smin(d,min(ell(p-footL,vec3(.14,.11,.19)),ell(p-footR,vec3(.14,.11,.19))),.06);
 d=smin(d,min(limb(p,vec3(-.38,-.04,.05),handL,.11,.085),limb(p,vec3(.38,-.04,.05),handR,.11,.085)),.07);
 return smin(d,min(limb(p,vec3(-.01,.76,0),vec3(.03,.90,.02),.062,.050),limb(p,vec3(.03,.90,.02),vec3(.125,.945,.04),.050,.036)),.10);
}
/* What it wears and works on. The second number says what it is made of. */
vec2 things(vec3 p){
 vec2 d=vec2(9.,0.);
 if(listen>.02){
  float s=mix(.55,1.,listen);vec3 q=(p-vec3(0,.36+(1.-listen)*.55,0))/s;
  float band=max(length(vec2(length(q.xy*vec2(1.,1.13))-.565,q.z))-.038,-q.y);
  vec3 c=vec3(abs(q.x)-.555,q.y+.02,q.z);vec2 k=abs(vec2(length(c.yz),c.x))-vec2(.165,.075)+.035;
  float cup=min(max(k.x,k.y),0.)+length(max(k,0.))-.035;
  d=vec2(band*s,1.);if(cup*s<d.x)d=vec2(cup*s,2.);
 }
 if(work>.02){
  float s=max(work,.05);vec3 q=(p-vec3(0,-.52,.70))/s;
  float base=box(q,vec3(.33,.018,.20),.014);
  vec3 r=q-vec3(0,.01,.20);r.yz=rot(.28)*r.yz;float lid=box(r-vec3(0,.21,0),vec3(.33,.21,.014),.012);
  if(base*s<d.x)d=vec2(base*s,3.);if(lid*s<d.x)d=vec2(lid*s,4.);
 }
 return d;
}
vec3 corner(int i){return vec3(((i+3)>>1)&1,(i>>1)&1,i&1)*2.-1.;}
vec3 normal(vec3 p){vec3 n=vec3(0);for(int i=zero;i<4;i++){vec3 e=corner(i);n+=e*body(p+e*.012);}return normalize(n);}
vec3 edge(vec3 p){vec3 n=vec3(0);for(int i=zero;i<4;i++){vec3 e=corner(i);n+=e*things(p+e*.004).x;}return normalize(n);}
vec3 turned(vec3 v){v.yz=rot(-.20)*v.yz;v.xy=rot(roll)*v.xy;v.xz=rot(-yaw)*v.xz;return v;}
float dots(vec2 p,float r,float soft){return smoothstep(r+soft,r-soft,length(p));}

vec3 face(vec3 p,vec3 n,vec3 L){
 vec2 a=p.xy-vec2(look.x*.055,.36+look.y*.04);
 vec3 c=vec3(1.,.905,.80)*(.80+.24*max(0.,dot(n,L)));
 vec2 s=vec2(abs(a.x),a.y);
 c=mix(c,vec3(1.,.55,.50),.55*exp(-dot(s-vec2(.255,-.085),s-vec2(.255,-.085))*170.));
 vec2 e=s-vec2(.175,.025);float shut=mix(1.,.10,blink);
 float eye=smoothstep(.066,.050,length(e/vec2(1.,shut)));
 c=mix(c,vec3(.10,.08,.13),eye);
 vec2 g=a-vec2(sign(a.x)*.175-.018,.050);c=mix(c,vec3(1.),dots(g,.017,.008)*(1.-blink));
 float open=max(cheer,wave*.55);
 float smile=smoothstep(.022,.008,abs(a.y+.105-a.x*a.x*7.))*smoothstep(.070,.055,abs(a.x));
 float mouth=smoothstep(1.12,.88,length((a+vec2(0.,.078))/vec2(.078,.020+.075*open)))*smoothstep(-.070,-.084,a.y);
 c=mix(c,vec3(.24,.13,.17),smile*.9*(1.-smoothstep(.3,.6,open)));
 return mix(c,vec3(.55,.18,.24),mouth*smoothstep(.3,.6,open));
}

vec3 shiny(vec3 p,vec3 d,vec3 L,float what){
 vec3 m=edge(p);float l=.62+.42*max(0.,dot(m,L))+.5*pow(max(0.,dot(reflect(d,m),L)),22.);
 vec3 c=what<1.5?vec3(.93,.93,.97):what<2.5?fur*vec3(.50,.46,.66)+.04:what<3.5?vec3(.74,.75,.80):vec3(.84,.85,.90);
 return min(c*l,1.);
}

void main(){
 vec2 u=vec2((gl_FragCoord.x/size.x-.5)*3.1,(gl_FragCoord.y/size.y-${GROUND})*3.1-.93);
 float sw=sin(stride),lift=cos(stride);
 footL=vec3(-.21,-.80+max(0.,lift)*.13*going,.09+sw*.19*going+work*.20);
 footR=vec3(.21,-.80+max(0.,-lift)*.13*going,.09-sw*.19*going+work*.20);
 handL=vec3(-.58,-.40,.10-sw*.20*going);handR=vec3(.58,-.40,.10+sw*.20*going);
 float tap=time*17.;
 handL=mix(handL,vec3(-.17,-.43+max(0.,sin(tap))*.07,.62),work);handR=mix(handR,vec3(.17,-.43+max(0.,-sin(tap*.93))*.07,.62),work);
 handR=mix(handR,vec3(.84+sin(time*9.)*.12,.40,.14),wave);
 vec3 high=vec3(.70,.60+sin(time*10.)*.04,.10);
 handL=mix(handL,high*vec3(-1,1,1),cheer);handR=mix(handR,high,cheer);

 vec3 o=vec3(u,2.6),d=vec3(0,0,-1),L=normalize(vec3(-.45,.72,.60));
 // The shadow on the ground, which gets smaller while it is in the air.
 vec2 g=vec2(u.x,(u.y+.93)*3.6);float shade=.34*exp(-dot(g,g)*5.6)*(1.-min(.75,hop*2.2));
 o.y-=hop-.09;
 o.y=(o.y+.93)/(1.-squash)-.93;o.x*=1.+squash*-.5;
 o.y+=.12;o=turned(o);o.y-=.12;d=turned(d);L=turned(L);
 // Where the ray ends on something smooth, brushes its edge, or meets the face, and how much of that shows.
 vec4 acc=vec4(0.),hit=vec4(0),brush=vec4(0),skin=vec4(0);float t=.9,what=0.,near=0.,px=3.1/size.x,past=9.,rim=0.;vec3 n=vec3(0,0,1);bool within=false;
 for(int i=0;i<steps;i++){
  vec3 p=o+d*t;if(t>4.4||acc.a>.985)break;
  float b=body(p)-H*.55;vec2 h=things(p);
  if(h.x<px*.25){hit=vec4(p,1.-acc.a);what=h.y;acc.a=1.;break;}
  if(h.x<px*1.25&&h.x<past){past=h.x;brush.xyz=p;near=h.y;}
  else if(past<9.&&h.x>past&&brush.w==0.){brush.w=(1.-acc.a)*(1.25-past/px);acc.a+=brush.w;past=9.;}
  if(b<0.){
   if(!within){n=normal(p);within=true;}
   float e=clamp(-b/H,0.,1.);
   // The hair starts further up than where it ends.
   vec3 root=p-n*(H-b)*.4;root.y+=(1.-e)*.075;
   float hair=noise(root*vec3(38.,15.,38.))*.7+noise(root*vec3(71.,24.,71.))*.3;
   vec2 k=abs(vec2(p.x/.375,(p.y-.36)/.262));float oval=pow(k.x,2.7)+pow(k.y,2.7);
   bool bare=p.z>.12&&oval<1.+(hair-.5)*.34;
   if(bare&&e>.42){skin=vec4(p,1.-acc.a);rim=oval;acc.a=1.;break;}
   float l=.60+.46*max(0.,.25+.75*dot(n,L));l*=.80+.20*smoothstep(-1.,.35,p.y);
   vec3 c=mix(fur*vec3(.66,.63,.80),mix(fur,vec3(1.),.42),smoothstep(1.,.05,e)*.80+hair*.16)*l;
   c+=pow(1.-abs(dot(n,d)),3.)*.14;
   float a=bare?0.:e>.97?1.:smoothstep(1.-e-.10,1.-e+.24,hair*.92+.06)*.62;
   acc+=(1.-acc.a)*vec4(min(c,1.),1.)*a;
   t+=min(.012,h.x+.002);
  }else{within=false;t+=max(min(b,h.x)*.85,px*.3);}
 }
 if(hit.w>0.)acc.rgb+=shiny(hit.xyz,d,L,what)*hit.w;
 if(brush.w>0.)acc.rgb+=shiny(brush.xyz,d,L,near)*brush.w;
 if(skin.w>0.)acc.rgb+=face(skin.xyz,n,L)*mix(.80,1.,smoothstep(1.02,.72,rim))*skin.w;
 acc+=(1.-acc.a)*vec4(vec3(.03,.03,.07)*shade,shade);
 ink=acc;
}`;

const NAMES = ["size", "look", "fur", "time", "yaw", "roll", "stride", "going", "wave", "listen", "work", "cheer", "blink", "hop", "squash"] as const;
type Pose = Record<Exclude<(typeof NAMES)[number], "size" | "look" | "fur">, number> & { look: [number, number] };

/** Gets the drawing ready. `draw` answers no for as long as the graphics card is not done with that. */
function painter(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const at: Partial<Record<string, WebGLUniformLocation | null>> = {};
  let program: WebGLProgram;
  let state: "busy" | "ready" | "broken" = "busy";
  let side: { COMPLETION_STATUS_KHR: number } | null;
  const start = () => {
    state = "busy";
    side = gl.getExtension("KHR_parallel_shader_compile");
    program = gl.createProgram();
    for (const [kind, code] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(kind)!;
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    gl.flush();
  };
  const ready = () => {
    if (state !== "busy") return state === "ready";
    // Asking for the result too early would hold up the page.
    if (gl.isContextLost() || (side && !gl.getProgramParameter(program, side.COMPLETION_STATUS_KHR))) return false;
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      state = "broken";
      return false;
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    for (const name of [...NAMES, "steps", "zero"]) at[name] = gl.getUniformLocation(program, name);
    gl.uniform1i(at.steps!, 96);
    gl.uniform1i(at.zero!, 0);
    state = "ready";
    return true;
  };
  // A device that runs out of room takes the drawing away, and gives it back later.
  canvas.addEventListener("webglcontextlost", (e) => (e.preventDefault(), (state = "busy")));
  canvas.addEventListener("webglcontextrestored", start);
  canvas.width = canvas.height = BOX * 2;
  start();
  return {
    broken: () => state === "broken",
    draw: (pose: Pose, fur: number[]) => {
      if (!ready()) return false;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(at.size!, canvas.width, canvas.height);
      gl.uniform3f(at.fur!, fur[0]!, fur[1]!, fur[2]!);
      gl.uniform2f(at.look!, ...pose.look);
      for (const name of NAMES) if (name !== "size" && name !== "fur" && name !== "look") gl.uniform1f(at[name]!, pose[name]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return true;
    },
  };
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/**
 * A trail with a muse on it: a small, soft creature that walks from stop to stop and leaves its footprints on the way.
 * At every stop it does something else. It looks at your pointer, and jumps when you press it.
 */
export function MuseTrail({ stops, value, onValueChange, color = "#a7a3f2", peek = false, label = "Steps", className }: MuseTrailProps) {
  const reduced = useReducedMotion() ?? false;
  const root = React.useRef<HTMLDivElement>(null);
  const line = React.useRef<SVGPathElement>(null);
  const ahead = React.useRef<SVGGElement>(null);
  const prints = React.useRef<SVGGElement>(null);
  const muse = React.useRef<HTMLDivElement>(null);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const seen = useInView(root, { margin: "80px 0px" });
  const [touched, setTouched] = React.useState(false);
  const [marks, setMarks] = React.useState<{ steps: Mark[]; dots: Mark[] }>({ steps: [], dots: [] });
  const goal = React.useRef(value);
  const list = React.useRef(stops);
  const wake = React.useRef<() => void>(() => undefined);
  const jump = React.useRef(-1e6);
  const pointer = React.useRef<{ x: number; y: number } | null>(null);
  /** It keeps its place on the trail, also while it is out of view. */
  const place = React.useRef<number | null>(null);
  /** The first drawing takes a moment. Nothing starts before the muse can be seen. */
  const [out, setOut] = React.useState(false);
  const last = stops.length - 1;
  const here = clamp(Math.round(value), 0, last);

  React.useEffect(() => {
    goal.current = value;
    list.current = stops;
    wake.current();
  }, [value, stops]);

  // Where the feet come down, on one side of the path and then on the other, and the dots in the middle. Never on a stop.
  React.useLayoutEffect(() => {
    const path = line.current;
    if (!path) return;
    const each = path.getTotalLength() / Math.max(1, stops.length - 1);
    const along = (gap: number, wide: number) => {
      const count = Math.round((each - ROOM * 2) / gap);
      return Array.from({ length: Math.max(0, stops.length - 1) * (count + 1) }, (_, i): Mark => {
        const at = Math.floor(i / (count + 1)) * each + ROOM + ((i % (count + 1)) / count) * (each - ROOM * 2);
        const [a, b] = [path.getPointAtLength(at - 1), path.getPointAtLength(at + 1)];
        const turn = Math.atan2(b.y - a.y, b.x - a.x);
        const side = i % 2 ? wide : -wide;
        return { at, x: (a.x + b.x) / 2 - Math.sin(turn) * side, y: (a.y + b.y) / 2 + Math.cos(turn) * side, turn: (turn * 180) / Math.PI };
      });
    };
    setMarks({ steps: along(STEP, WIDE), dots: along(8, 0) });
  }, [stops.length]);

  const paint = React.useRef<ReturnType<typeof painter>>(undefined);
  React.useEffect(() => {
    const [path, el, box] = [line.current, muse.current, canvas.current];
    if (!path || !el || !box || !seen) return;
    if (paint.current === undefined) paint.current = painter(box);
    const painting = paint.current;
    const fur = rgb(color);
    const long = path.getTotalLength();
    // All stretches between two stops are equally long, because they are the same curve turned over.
    const each = long / Math.max(1, list.current.length - 1);
    const wanted = () => clamp(goal.current, 0, list.current.length - 1) * each;
    let s = place.current ?? wanted();
    let speed = 0;
    let frame = 0;
    let before = performance.now();
    let skipped = false;
    let blinkAt = before + 1600;
    let arrived = before;
    let met = false;
    const pose: Pose = { time: 0, yaw: 0.35, roll: 0, stride: 0, going: 0, wave: 0, listen: 0, work: 0, cheer: 0, blink: 0, hop: 0, squash: 0, look: [0, 0] };
    const near = (now: number, to: number, rate: number, dt: number) => (reduced ? to : now + (to - now) * (1 - Math.exp(-rate * dt)));

    const put = () => {
      place.current = s;
      const p = path.getPointAtLength(s);
      el.style.transform = `translate(${f(p.x - BOX / 2)}px, ${f(p.y - BOX * (1 - GROUND))}px)`;
      // A dot turns into a footprint when a foot has been there.
      const show = (group: SVGGElement | null, behind: boolean) => {
        for (const mark of group?.children ?? []) {
          const on = String(Number(mark.getAttribute("data-at")) < s - 3 === behind);
          if (mark.getAttribute("data-on") !== on) mark.setAttribute("data-on", on);
        }
      };
      show(prints.current, true);
      show(ahead.current, false);
    };
    const tick = (now: number) => {
      frame = 0;
      const dt = Math.min(0.04, (now - before) / 1000);
      const to = wanted();
      if (reduced) s = to;
      const far = to - s;
      const moving = Math.abs(far) > 0.4 || Math.abs(speed) > 4;
      // Standing still it only breathes, and that needs half as many pictures.
      if (!moving && pose.going < 0.02 && !skipped && jump.current < now - 900) {
        skipped = true;
        frame = requestAnimationFrame(tick);
        return;
      }
      skipped = false;
      before = now;
      if (!reduced) {
        // It walks, and hurries when it is far behind.
        const most = 78 + Math.max(0, Math.abs(far) - each) * 1.6;
        speed += (clamp(far * 5, -most, most) - speed) * (1 - Math.exp(-dt * 8));
        s = clamp(s + speed * dt, 0, long);
        if (!moving) [s, speed] = [to, 0];
      }
      const going = clamp(Math.abs(speed) / 45, 0, 1);
      if (going > 0.3) arrived = now;
      pose.time = reduced ? 0.4 : (now / 1000) % 600;
      pose.going = near(pose.going, going, 14, dt);
      pose.stride += (Math.abs(speed) * dt * Math.PI) / STEP / 1.35;

      // It looks where it goes. On the way back up you see it from behind.
      const [a, b] = [path.getPointAtLength(Math.max(0, s - 2)), path.getPointAtLength(Math.min(long, s + 2))];
      const aside = Math.atan2(b.x - a.x, b.y - a.y);
      const doing = list.current[Math.round(goal.current)]?.doing ?? "rest";
      const there = going < 0.25 && Math.abs(far) < 6 && Math.abs(goal.current - Math.round(goal.current)) < 0.02;
      const face = there ? (doing === "work" ? 0.62 : 0.3) : speed < -6 ? Math.PI - aside * 0.9 : aside * 1.1;
      pose.yaw = near(pose.yaw, face, 7.5, dt);
      const on = (what: MuseDoing) => (there && doing === what ? 1 : 0);
      pose.wave = near(pose.wave, on("wave") && (reduced || now - arrived < 2600) ? 1 : 0, 9, dt);
      pose.listen = near(pose.listen, on("listen"), 11, dt);
      pose.work = near(pose.work, on("work"), 10, dt);
      pose.cheer = near(pose.cheer, on("cheer") && (reduced || now - arrived < 3200) ? 1 : 0, 10, dt);

      // The waddle, the beat of the music, and small jumps for joy.
      const t = (now - arrived) / 1000;
      const beat = Math.sin(now / 190);
      pose.roll = Math.sin(pose.stride) * 0.10 * pose.going + (reduced ? 0 : beat * 0.075 * pose.listen);
      const leap = Math.max(0, now - jump.current) / 1000;
      const joy = pose.cheer * Math.abs(Math.sin(t * 6.4)) * 0.26 * Math.exp(-t * 0.55);
      const start = leap < 0.62 ? Math.sin((leap / 0.62) * Math.PI) * 0.42 : 0;
      pose.hop = reduced ? 0 : Math.abs(Math.sin(pose.stride)) * 0.05 * pose.going + joy + start;
      const landing = leap >= 0.62 ? Math.exp(-(leap - 0.62) * 9) * Math.cos((leap - 0.62) * 22) * 0.13 : 0;
      pose.squash = reduced ? 0 : Math.sin(now / 620) * 0.012 + (leap < 4 ? landing : 0) + Math.abs(beat) * 0.03 * pose.listen;

      // It blinks now and then, and its eyes follow you.
      if (now > blinkAt + 170) blinkAt = now + 1500 + ((now * 7) % 2600);
      pose.blink = reduced ? 0 : clamp(1 - Math.abs(now - blinkAt - 80) / 80, 0, 1);
      let [lx, ly] = [0, 0];
      if (there && pointer.current) {
        const r = box.getBoundingClientRect();
        lx = clamp((pointer.current.x - r.left - r.width / 2) / 140, -1, 1);
        ly = clamp((r.top + r.height * 0.45 - pointer.current.y) / 140, -1, 1);
        pose.yaw += (lx * 0.35 * (1 - pose.work) * dt) / 0.13;
      } else if (doing === "work" && there) ly = -0.9;
      pose.look = [near(pose.look[0], lx, 9, dt), near(pose.look[1], ly, 9, dt)];
      put();
      const drawn = !painting || painting.draw(pose, fur) || painting.broken();
      if (!drawn) arrived = now;
      else if (!met) {
        met = true;
        setOut(true);
      }
      if (!reduced || !drawn) frame = requestAnimationFrame(tick);
    };
    const go = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    wake.current = go;
    go();
    const follow = (e: PointerEvent) => (pointer.current = e.pointerType === "mouse" ? { x: e.clientX, y: e.clientY } : null);
    window.addEventListener("pointermove", follow, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      wake.current = () => undefined;
      window.removeEventListener("pointermove", follow);
    };
  }, [seen, color, reduced, stops.length, marks]);

  React.useEffect(() => {
    if (!peek || touched || !seen || !out || reduced || !onValueChange) return;
    const timer = setTimeout(() => onValueChange(here === last ? 0 : here + 1), here === last ? 4200 : 3700);
    return () => clearTimeout(timer);
  }, [peek, touched, seen, out, reduced, onValueChange, here, last]);

  const height = TOP + last * ROW + 34;
  const mark = "opacity-0 transition-opacity duration-200 data-[on=true]:opacity-100 motion-reduce:transition-none";
  const d = trail(stops.length);

  return (
    <div ref={root} data-slot="muse-trail" onPointerDownCapture={() => setTouched(true)} onFocusCapture={() => setTouched(true)} className={cn("relative w-full max-w-sm select-none", className)} style={{ height }}>
      <svg width={X * 2} height={height} fill="none" aria-hidden="true" className="absolute top-0 left-0 overflow-visible">
        <path ref={line} d={d} />
        {/* Dots on the way ahead, footprints on the way behind. */}
        <g ref={ahead} className="fill-line-strong">
          {marks.dots.map((p, i) => (
            <circle key={i} data-at={f(p.at)} data-on="false" cx={f(p.x)} cy={f(p.y)} r="1.25" className={mark} />
          ))}
        </g>
        <g ref={prints} className="fill-brand/55">
          {marks.steps.map((p, i) => (
            <ellipse key={i} data-at={f(p.at)} data-on="false" cx={f(p.x)} cy={f(p.y)} rx="2.6" ry="1.75" transform={`rotate(${f(p.turn)} ${f(p.x)} ${f(p.y)})`} className={mark} />
          ))}
        </g>
        {stops.map((stop, i) => (
          <ellipse key={stop.id} cx={X} cy={TOP + i * ROW} rx="7.5" ry="4.3" className={cn("transition-[fill] duration-300", i <= here ? "fill-brand" : "fill-line-strong")} />
        ))}
      </svg>

      <ol aria-label={label} className="absolute inset-0 m-0 list-none p-0">
        {stops.map((stop, i) => (
          <li key={stop.id} style={{ top: TOP + i * ROW - 47 }} className="absolute right-0 left-25 flex h-15 items-center">
            <button
              type="button"
              aria-current={i === here ? "step" : undefined}
              onClick={() => onValueChange?.(i)}
              className="group/stop w-full cursor-pointer rounded-xl border-0 bg-transparent px-3 py-2 text-left outline-none transition-colors duration-150 [-webkit-tap-highlight-color:transparent] hover:bg-accent focus-visible:bg-accent"
            >
              <span className={cn("block truncate text-[15px] leading-tight font-medium transition-colors duration-300", i === here ? "text-fg" : "text-muted-foreground group-hover/stop:text-fg")}>{stop.label}</span>
              {stop.note ? <span className={cn("mt-1 block truncate text-[13px] leading-tight transition-colors duration-300", i === here ? "text-body" : "text-muted-foreground")}>{stop.note}</span> : null}
            </button>
          </li>
        ))}
      </ol>

      <div
        ref={muse}
        aria-hidden="true"
        style={{ width: BOX, height: BOX, transform: `translate(${X - BOX / 2}px, ${f(TOP + here * ROW - BOX * (1 - GROUND))}px)` }}
        className="pointer-events-none absolute top-0 left-0 z-10"
      >
        <canvas ref={canvas} className="block size-full" />
        {/* Only the muse itself can be pressed, not the empty room around it. */}
        <button
          type="button"
          tabIndex={-1}
          onClick={() => (jump.current = performance.now())}
          className="pointer-events-auto absolute inset-x-[26%] top-[10%] bottom-[14%] cursor-pointer border-0 bg-transparent p-0 outline-none [-webkit-tap-highlight-color:transparent]"
        />
      </div>
    </div>
  );
}
