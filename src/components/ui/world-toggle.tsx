"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface WorldToggleProps {
  /** Night is on. */
  dark: boolean;
  /** Called while the world rolls past the middle, or when you let go of it on the other side. */
  onDarkChange: (dark: boolean) => void;
  /** Small for a toolbar, medium for a settings row, large for when it is the point of the page. */
  size?: "sm" | "md" | "lg";
  /** What it is called for people who cannot see it. */
  label?: string;
  className?: string;
}

/** Height of the groove in pixels, how much bigger houses and trees are drawn, and how heavy the world feels. */
const SIZES = {
  sm: { tall: 32, big: 1.32, pull: 190, brake: 19, fine: 3 },
  md: { tall: 56, big: 1.16, pull: 140, brake: 16, fine: 2 },
  lg: { tall: 112, big: 1, pull: 95, brake: 13, fine: 1.5 },
};
/** The world, as a part of the groove. The groove is exactly as long as half its way round, so it never slips: it rolls. */
const BALL = 0.42;
const ROLL = BALL * Math.PI;
/** Room around the groove for roofs and treetops. */
const ROOM = 0.32;

const f = (n: number) => n.toFixed(4);
const turned = (side: number, front: number) => [side, front].flatMap((d) => [Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)]) as [number, number, number, number];
/** A place on the ball: degrees away from its top, and degrees towards you. */
const on = (side: number, front: number) => `vec4(${turned(side, front).map(f)})`;
const spot = (side: number, front: number) => {
  const [a, b, c, d] = turned(side, front);
  return `vec3(${[b * c, a * c, d].map(f)})`;
};
type Tree = [side: number, front: number, big: number];
const HOUSES = [on(-13, 13), on(12, 13)];
const GLOW = [spot(-13, 34), spot(12, 34)];
const TREES: Tree[] = [[17, 4, 1.05], [41, 20, 0.8], [-47, 12, 0.95], [12, 47, 0.6], [-32, 52, 0.55]];
const PINES: Tree[] = [[-17, 6, 1.15], [-40, 18, 0.9], [42, 10, 1], [-8, 48, 0.62]];
/** Only the tree you are closest to is worked out, so a whole wood costs as much as one. */
const closest = (all: Tree[]) => all.map(([side, front, big]) => `e=dot(p,${spot(side, front)});if(e>m){m=e;g=${on(side, front)};z=${f(big)};}`).join("");

const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
/* Everything in the groove: the sun at one end, the moon at the other, and a world made of simple solids that is looked up ray by ray. */
const FRAGMENT = `precision highp float;
uniform vec2 size;uniform float unit,x,night,sway,big;
const float PI=3.14159265;
mat2 spin;

float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 stand(vec3 p,vec4 g){p.xy=vec2(g.x*p.x-g.y*p.y,g.y*p.x+g.x*p.y);p.yz=vec2(g.z*p.y+g.w*p.z,g.z*p.z-g.w*p.y);p.y-=.985;p/=big;float h=max(p.y,0.);p.x-=sway*h*h*2.6;return p;}
float box(vec3 p,vec3 b){vec3 d=abs(p)-b+.014;return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-.014;}
float post(vec3 p,float h,float w){p.y-=clamp(p.y,0.,h);return length(p)-w;}
float cone(vec3 p,float h,float w){return max((length(p.xz)-w*(1.-p.y/h))*h/sqrt(h*h+w*w),-p.y)-.012;}
vec2 near(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec2 house(vec3 p,float roof){
  vec2 d=vec2(box(p-vec3(0,.1,0),vec3(.155,.13,.13)),2.);
  vec3 g=p-vec3(0,.225,0);
  d=near(d,vec2(max(max(abs(g.x)*.66+g.y*.75-.142,-g.y),abs(g.z)-.16)-.014,roof));
  return near(d,vec2(box(p-vec3(.1,.33,-.02),vec3(.032,.085,.032)),2.));
}
vec2 tree(vec3 p,float s){
  float c=length(p-vec3(0,.3*s,0))-.15*s;c=min(c,length(p-vec3(.085*s,.23*s,.03))-.1*s);c=min(c,length(p-vec3(-.08*s,.24*s,.04))-.105*s);
  return near(vec2(c*.9,4.),vec2(post(p,.16*s,.026),5.));
}
vec2 pine(vec3 p,float s){
  float c=min(cone(p-vec3(0,.08*s,0),.24*s,.155*s),min(cone(p-vec3(0,.2*s,0),.2*s,.12*s),cone(p-vec3(0,.31*s,0),.17*s,.085*s)));
  return near(vec2(c*.8,6.),vec2(post(p,.08*s,.026),5.));
}
vec2 map(vec3 p){
  p.xy=spin*p.xy;
  float ball=length(p)-1.;
  if(ball>.8)return vec2(ball-.62,0.);
  vec2 d=vec2(ball+.02*noise(p*4.),1.);
  bool day=p.y>0.;
  if(!day)p.xy=-p.xy;
  d=near(d,house(stand(p,day?${HOUSES[0]}:${HOUSES[1]}),day?3.:7.));
  float e,m=-9.,z;vec4 g;
  if(day){${closest(TREES)}d=near(d,tree(stand(p,g),z));}
  else{${closest(PINES)}d=near(d,pine(stand(p,g),z));
    vec3 s=stand(p,${on(33, 42)});
    d=near(d,vec2(min(length(s-vec3(0,.06,0))-.075,length(s-vec3(0,.165,0))-.052),8.));
  }
  return d;
}
/* What things are painted with. Both sides have a house, so one look at the walls is enough: a door, and windows that are lit at night. */
vec3 paint(float id,vec3 p,out vec3 light){
  light=vec3(0.);
  p.xy=spin*p.xy;
  bool day=p.y>0.;
  float s=noise(p*(id<1.5?5.:9.));
  if(id<1.5){
    light=vec3(1.,.5,.16)*night*.6*exp(-5.*length((day?p:vec3(-p.xy,p.z))-(day?${GLOW[0]}:${GLOW[1]})));
    float y=p.y+.11*sin(p.x*3.7+1.)*cos(p.z*3.1)+.05*sin(p.x*8.+p.z*5.);
    vec3 c=day?mix(vec3(.93,.76,.47),mix(vec3(.30,.60,.16),vec3(.48,.74,.24),s),smoothstep(.17,.2,y)):mix(vec3(.45,.62,.74),mix(vec3(.72,.82,.92),vec3(.93,.96,1.),s),smoothstep(.17,.2,-y));
    return mix(mix(vec3(.07,.40,.78),vec3(.16,.60,.90),s),c,smoothstep(.115,.135,abs(y)));
  }
  if(id<2.5){
    vec3 h=day?p:vec3(-p.xy,p.z);
    h=stand(h,day?${HOUSES[0]}:${HOUSES[1]});
    vec3 c=vec3(.95,.88,.76);
    if(h.y<.235&&h.z>.05){
      if(abs(h.x)<.036&&h.y<.13)c=vec3(.42,.24,.16);
      if(abs(abs(h.x)-.092)<.034&&abs(h.y-.13)<.036){c=mix(vec3(.25,.42,.6),vec3(1.,.75,.3),night);light=vec3(1.,.62,.2)*night*1.5;}
    }
    return c;
  }
  return id<3.5?vec3(.90,.24,.16):id<4.5?mix(vec3(.16,.46,.12),vec3(.32,.62,.16),s):id<5.5?vec3(.36,.2,.11):id<6.5?mix(vec3(.06,.34,.27),vec3(.12,.46,.33),s):vec3(.90,.94,1.);
}

/* Soft lumps for the things behind the world: how round they stand up, from how far in you are. */
vec3 lump(vec2 slope,float depth){return normalize(vec3(slope,max(.05,depth)));}
void over(inout vec4 o,vec3 c,float a){o=vec4(c*a+o.rgb*(1.-a),a+o.a*(1.-a));}
float star(vec2 p,float s){float a=atan(p.x,p.y)/PI*2.5;a=abs(fract(a+.5)-.5);return length(p)-s*mix(1.,.56,smoothstep(0.,.5,a)*1.);}
float puffs(vec2 p){return min(min(length(p)-.27,length(p-vec2(.3,-.06))-.2),min(length(p-vec2(-.29,-.07))-.19,length(p-vec2(.08,-.13))-.18));}

void main(){
  vec2 u=(gl_FragCoord.xy-size*.5)/unit;
  float px=1.2/unit,turn=x*PI;
  spin=mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
  vec2 c=vec2((x-.5)*PI,0.);
  vec3 sun=normalize(vec3(.62,.62,.62)),moon=normalize(vec3(-.62,.62,.62)),l=normalize(mix(sun,moon,smoothstep(.2,.8,night)));
  float hh=1.19,groove=length(vec2(max(abs(u.x)-PI*.5,0.),u.y))-hh,inside=smoothstep(px,-px,groove);
  vec4 o=vec4(0.);

  /* Stars come out one after the other. */
  for(int i=0;i<9;i++){
    float k=float(i),t=clamp(night*2.6-.8-k*.1,0.,1.);t=t*(2.-t);
    vec2 s=i==0?vec2(-.42,.5):i==1?vec2(.12,-.12):i==2?vec2(-2.32,.42):i==3?vec2(-.72,-.62):i==4?vec2(.4,.68):i==5?vec2(-2.28,-.5):i==6?vec2(-.2,-.5):i==7?vec2(-.95,.86):vec2(.5,-.62);
    float z=(i<3?.15:.055)*t;if(z<.001)continue;
    float d=i<3?star(u-s,z):length(u-s)-z;
    over(o,vec3(1.,.93,.72)*(.86+.3*(u.y-s.y)/z*.4),smoothstep(px,-px,d));
  }
  /* The sun at one end and the moon at the other. Both are always there. */
  {vec2 v=u-vec2(PI*.5,0.);float a=atan(v.y,v.x),e=.56+.075*cos(a*9.),d=length(v),z=sqrt(max(0.,1.-d*d/(e*e)));
   vec3 n=lump(v/e,z);float b=.62+.5*max(0.,dot(n,normalize(vec3(-.35,.7,.6))));
   over(o,vec3(0.,.05,.15),.22*smoothstep(.75,.35,length(v-vec2(-.03,-.14)))*inside);
   over(o,mix(vec3(1.,.55,.12),vec3(1.,.83,.25),smoothstep(0.,.75,z))*b,smoothstep(px,-px,d-e));}
  {vec2 v=u+vec2(PI*.5,0.);float e=.55,d=length(v),z=sqrt(max(0.,1.-d*d/(e*e)));
   vec3 n=lump(v/e,z);float h=0.;
   h+=smoothstep(.15,.11,length(v-vec2(.16,.14)));h+=smoothstep(.11,.075,length(v-vec2(-.2,.02)));h+=smoothstep(.085,.055,length(v-vec2(.06,-.24)));h+=smoothstep(.07,.045,length(v-vec2(-.1,.3)));
   float b=.6+.52*max(0.,dot(n,normalize(vec3(-.35,.7,.6))));
   over(o,vec3(0.,.02,.1),.3*smoothstep(.75,.35,length(v-vec2(-.03,-.14)))*inside);
   over(o,mix(vec3(.93,.92,1.),vec3(.74,.74,.9),min(1.,h))*b,smoothstep(px,-px,d-e));}
  /* Clouds, by day only. */
  for(int i=0;i<2;i++){
    float t=clamp(1.-night*2.2,0.,1.);t=t*(2.-t);float z=(i==0?.92:.6)*t;if(z<.01)continue;
    vec2 v=(u-(i==0?vec2(.12+night*.5,-.42):vec2(.42+night*.4,.62)))/z;
    float d=puffs(v);vec2 e=vec2(.02,0.);vec2 g=vec2(puffs(v+e.xy)-d,puffs(v+e.yx)-d)/.02;
    float z2=clamp(-d*4.2,0.,1.);vec3 n=normalize(vec3(g*(1.-z2),.35+z2));
    over(o,vec3(.05,.2,.4),.16*smoothstep(.12,-.1,puffs(v-vec2(-.03,-.12)))*inside);
    over(o,vec3(.98,.99,1.)*(.74+.28*dot(n,normalize(vec3(-.3,.8,.5)))),smoothstep(px/z,-px/z,d));
  }
  /* The world throws its shadow on the back of the groove. */
  over(o,vec3(.01,.02,.1),.42*smoothstep(1.34,.78,length(u-c+l.xy*vec2(.24,.3)))*inside);

  vec2 v=u-c;
  if(dot(v,v)<3.1){
    /* One loop for all of it: find the ground, feel which way it faces, how deep in a corner it lies, and whether the light gets there.
       With only one place that asks for the distance, a computer gets this ready in a moment instead of in many seconds. */
    vec3 p=vec3(v,1.75),q=p,n=vec3(0.),e=vec3(0.),close=p;float least=9.,id=0.,kind=0.,ao=0.,sh=1.,t=.03;int stage=0,k=0;
    for(int i=0;i<104;i++){
      vec2 d=map(q);
      if(stage==0){
        if(d.x<least){least=d.x;close=q;kind=d.y;}
        if(d.x<.002||q.z<-1.1||i>70){
          if(least>px)break;
          p=close;id=kind;stage=1;e=vec3(.004,-.004,-.004);q=p+e;
        }else q.z-=d.x*.92;
      }else if(stage==1){
        n+=e*d.x;k++;
        if(k==1)e=vec3(-.004,-.004,.004);else if(k==2)e=vec3(-.004,.004,-.004);else if(k==3)e=vec3(.004);
        if(k==4){n=normalize(n);stage=2;q=p+n*.05;}else q=p+e;
      }else if(stage==2){
        if(k==4){ao+=.05-d.x;q=p+n*.12;}else if(k==5){ao+=(.12-d.x)*.7;q=p+n*.24;}else{ao=clamp(1.-(ao+(.24-d.x)*.4)*2.4,0.,1.);stage=3;p+=n*.012;q=p+l*t;}
        k++;
      }else{
        sh=min(sh,9.*d.x/t);t+=clamp(d.x,.03,.18);
        if(sh<.02||t>1.2)break;
        q=p+l*t;
      }
    }
    if(least<px){
      vec3 glow,base=paint(id,p,glow);
      base*=base*.35+.72;sh=clamp(sh,0.,1.);
      float w=max(0.,(dot(n,l)+.18)/1.18);
      vec3 key=mix(vec3(1.32,1.2,1.),vec3(.42,.52,.95),night),sky=mix(vec3(.55,.66,.82),vec3(.15,.18,.42),night),low=mix(vec3(.38,.34,.28),vec3(.07,.07,.2),night);
      vec3 col=base*(key*w*mix(.32,1.,sh)+mix(low,sky,n.y*.5+.5)*ao*.82);
      col+=mix(sky,key,.3)*pow(1.-max(0.,n.z),3.)*.16*ao;
      col+=pow(max(0.,dot(reflect(-l,n),vec3(0,0,1))),18.)*.14*sh*(1.-night*.5);
      col+=glow;
      col=col/(1.+max(vec3(0.),col-.8)*.55);
      over(o,col,1.-smoothstep(px*.15,px,least));
    }
  }
  gl_FragColor=vec4(o.rgb,o.a);
}`;

type Look = { width: number; height: number; unit: number; x: number; night: number; sway: number; big: number };
type Studio = { ready: Promise<boolean>; open: boolean; take: (look: Look, on: CanvasRenderingContext2D) => void };

/** One studio for all the toggles on a page. Each one takes its picture there, and keeps it. */
let shared: Studio | null | undefined;
function studio(): Studio | null {
  if (shared !== undefined) return shared;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return (shared = null);
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  gl.flush();
  // The graphics card gets it ready on the side. Asking too early would hold up the page.
  const side = gl.getExtension("KHR_parallel_shader_compile");
  const at: Record<string, WebGLUniformLocation | null> = {};
  const ready = new Promise<boolean>((done) => {
    const ask = () => {
      if (side && !gl.isContextLost() && !gl.getProgramParameter(program, side.COMPLETION_STATUS_KHR)) return void setTimeout(ask, 50);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return done(false);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
      for (const name of ["size", "unit", "x", "night", "sway", "big"]) at[name] = gl.getUniformLocation(program, name);
      place.open = true;
      done(true);
    };
    setTimeout(ask);
  });
  // A computer that runs out of room takes the studio away. The next picture opens a new one.
  canvas.addEventListener("webglcontextlost", () => (shared = undefined), { once: true });
  const place: Studio = {
    ready,
    open: false,
    take: ({ width, height, unit, x, night, sway, big }, on) => {
      if (gl.isContextLost()) return;
      if (canvas.width < width) canvas.width = width;
      if (canvas.height < height) canvas.height = height;
      gl.viewport(0, 0, width, height);
      gl.uniform2f(at.size!, width, height);
      for (const [name, value] of Object.entries({ unit, x, night, sway, big })) gl.uniform1f(at[name]!, value);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      on.clearRect(0, 0, on.canvas.width, on.canvas.height);
      on.imageSmoothingQuality = "high";
      on.drawImage(canvas, 0, canvas.height - height, width, height, 0, 0, on.canvas.width, on.canvas.height);
    },
  };
  return (shared = place);
}

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A little world in a groove. The sun is always at one end and the moon at the other: you only roll the world in front of one of them.
 * Press it, or take hold of it and roll.
 */
export function WorldToggle({ dark, onDarkChange, size = "md", label = "Dark mode", className }: WorldToggleProps) {
  const { tall, big, pull, brake, fine } = SIZES[size];
  const button = React.useRef<HTMLButtonElement>(null);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  /** Where the world is (0 to 1), how fast it goes, where it wants to be, and how the trees lean. */
  const world = React.useRef({ x: dark ? 1 : 0, v: 0, to: dark, lean: 0, sway: 0, swing: 0, held: false, frame: 0, last: 0 });
  const told = React.useRef((next: boolean) => void next);
  React.useEffect(() => {
    told.current = (next) => {
      if (next !== dark) onDarkChange(next);
    };
  }, [dark, onDarkChange]);

  const draw = React.useCallback(
    function paint(moving: boolean) {
      const { x, sway } = world.current;
      const part = Math.min(1, Math.max(0, (x - 0.18) / 0.64));
      const night = part * part * (3 - 2 * part);
      button.current?.style.setProperty("--night", `${(night * 100).toFixed(1)}%`);
      button.current?.style.setProperty("--x", x.toFixed(4));
      const to = canvas.current?.getContext("2d");
      const place = studio();
      if (!to || !place || !button.current?.dataset.ready) return;
      // A new studio, because the last one was taken away. The old picture stays until this one is ready.
      if (!place.open) {
        if (!moving) void place.ready.then((fine) => fine && paint(false));
        return;
      }
      const dots = Math.min(2, window.devicePixelRatio || 1);
      const [w, h] = [Math.round(tall * (1 + ROLL + 2 * ROOM) * dots), Math.round(tall * (1 + 2 * ROOM) * dots)];
      if (to.canvas.width !== w || to.canvas.height !== h) Object.assign(to.canvas, { width: w, height: h });
      // Finer when it rests, because then you look at it.
      const sharp = size === "lg" && moving ? 1 : fine;
      place.take({ width: Math.round(w * sharp), height: Math.round(h * sharp), unit: tall * BALL * dots * sharp, x, night, sway, big }, to);
    },
    [big, fine, size, tall],
  );

  const roll = React.useCallback(() => {
    const w = world.current;
    if (w.frame) return;
    w.last = performance.now();
    const step = (now: number) => {
      let left = Math.min(0.05, Math.max(0.001, (now - w.last) / 1000));
      w.last = now;
      const before = w.x;
      // Small steps, so it rolls the same on a slow and on a fast screen.
      while (left > 0) {
        const dt = Math.min(0.004, left);
        left -= dt;
        if (!w.held) {
          const goal = w.to ? 1 - w.lean : w.lean;
          w.v += ((goal - w.x) * pull - w.v * brake) * dt;
          w.x += w.v * dt;
          // The ends of the groove are hard. It knocks against them and comes back a little.
          if (w.x > 1 || w.x < 0) {
            w.x = w.x > 1 ? 1 : 0;
            w.v *= Math.abs(w.v) > 0.25 ? -0.34 : 0;
          }
        }
        w.swing += ((-w.v * 0.13 - w.sway) * 210 - w.swing * 9) * dt;
        w.sway = Math.max(-0.5, Math.min(0.5, w.sway + w.swing * dt));
      }
      if (!w.held && before < 0.5 !== w.x < 0.5) told.current(w.x >= 0.5);
      const goal = w.to ? 1 - w.lean : w.lean;
      const rests = !w.held && Math.abs(goal - w.x) < 0.0008 && Math.abs(w.v) < 0.01 && Math.abs(w.sway) < 0.003 && Math.abs(w.swing) < 0.02;
      if (rests) Object.assign(w, { x: goal, v: 0, sway: 0, swing: 0 });
      draw(!rests);
      w.frame = rests ? 0 : requestAnimationFrame(step);
    };
    w.frame = requestAnimationFrame(step);
  }, [brake, draw, pull]);

  /** Sends it to one side. */
  const go = React.useCallback(
    (to: boolean) => {
      const w = world.current;
      w.to = to;
      if (!calm()) return roll();
      Object.assign(w, { x: to ? 1 : 0, v: 0, sway: 0, swing: 0 });
      draw(false);
      told.current(to);
    },
    [draw, roll],
  );

  React.useEffect(() => {
    const w = world.current;
    if (w.to === dark || w.held) return;
    if (button.current?.dataset.ready) return go(dark);
    // Nobody has seen it yet, so it is simply there.
    Object.assign(w, { to: dark, x: dark ? 1 : 0 });
    draw(false);
  }, [dark, draw, go]);

  React.useEffect(() => {
    const w = world.current;
    let here = true;
    draw(false);
    void studio()?.ready.then((fine) => {
      if (!here || !fine || !button.current) return;
      button.current.dataset.ready = "true";
      draw(false);
    });
    return () => {
      here = false;
      cancelAnimationFrame(w.frame);
      w.frame = 0;
    };
  }, [draw]);

  /** It leans towards the other side when you come near, and a bit more when you press. */
  const lean = (by: number) => {
    if (calm()) return;
    world.current.lean = by;
    roll();
  };

  const rolled = React.useRef(false);
  const grab = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button) return;
    const el = e.currentTarget;
    const w = world.current;
    const [from, start, long] = [e.clientX, w.x, (el.getBoundingClientRect().width * ROLL) / (1 + ROLL)];
    let last = { x: e.clientX, at: performance.now() };
    rolled.current = false;
    lean(0.09);
    el.setPointerCapture(e.pointerId);
    const move = (m: PointerEvent) => {
      if (!rolled.current && Math.abs(m.clientX - from) < 5) return;
      rolled.current = w.held = true;
      w.x = Math.min(1, Math.max(0, start + (m.clientX - from) / long));
      const now = performance.now();
      w.v = (m.clientX - last.x) / long / Math.max(0.008, (now - last.at) / 1000);
      last = { x: m.clientX, at: now };
      roll();
    };
    const end = () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", end);
      el.removeEventListener("pointercancel", end);
      w.lean = 0;
      if (!w.held) return roll();
      w.held = false;
      if (performance.now() - last.at > 80) w.v = 0;
      // Where it is going counts as much as where it is.
      const to = w.x + w.v * 0.12 > 0.5;
      if (w.x >= 0.5 === to) told.current(to);
      go(to);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
  };

  return (
    <button
      ref={button}
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={label}
      data-slot="world-toggle"
      data-size={size}
      onPointerEnter={(e) => e.pointerType === "mouse" && lean(0.05)}
      onPointerLeave={() => !world.current.held && lean(0)}
      onPointerDown={grab}
      onClick={() => {
        if (rolled.current) return void (rolled.current = false);
        go(!world.current.to);
      }}
      style={{ fontSize: tall, "--night": dark ? "100%" : "0%", "--x": dark ? 1 : 0 } as React.CSSProperties}
      className={cn("group/world relative inline-block shrink-0 cursor-pointer touch-pan-y rounded-full border-0 bg-transparent p-0 leading-none outline-none select-none [-webkit-tap-highlight-color:transparent] before:absolute before:-inset-1.5 before:rounded-full before:transition-colors focus-visible:before:bg-brand/30", className)}
    >
      <span
        style={{ width: `${1 + ROLL}em`, height: "1em" }}
        className="relative block rounded-full bg-[linear-gradient(color-mix(in_oklab,#141a45_var(--night),#74bdfb),color-mix(in_oklab,#3b4290_var(--night),#d3ecff))] shadow-[inset_0_.05em_.13em_rgb(10_20_60/.45),inset_0_-.02em_.05em_rgb(255_255_255/.35),0_1px_0_rgb(255_255_255/.85)] dark:shadow-[inset_0_.05em_.13em_rgb(0_0_20/.6),inset_0_-.02em_.05em_rgb(255_255_255/.14),0_1px_0_rgb(255_255_255/.12)]"
      >
        {/* A plain sun, moon and world, until the real ones are ready. */}
        <span aria-hidden="true" className="absolute inset-0 group-data-[ready]/world:hidden">
          <span style={{ left: `${0.5 + ROLL}em` }} className="absolute top-1/2 size-[.48em] -translate-1/2 rounded-full bg-[#ffc23a]" />
          <span className="absolute top-1/2 left-[.5em] size-[.46em] -translate-1/2 rounded-full bg-[#dcdcf2]" />
          <span
            style={{ left: `calc(.5em + var(--x) * ${ROLL}em)`, rotate: "calc(var(--x) * 180deg)" }}
            className="absolute top-1/2 size-[.84em] -translate-1/2 rounded-full bg-[linear-gradient(#7ac43c_42%,#2f93e6_42%_60%,#e8eff8_60%)]"
          />
        </span>
        <canvas ref={canvas} aria-hidden="true" style={{ inset: `${-ROOM}em`, width: `${1 + ROLL + 2 * ROOM}em`, height: `${1 + 2 * ROOM}em` }} className="pointer-events-none absolute max-w-none" />
      </span>
    </button>
  );
}
