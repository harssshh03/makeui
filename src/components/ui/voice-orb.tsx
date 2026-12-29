"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export type OrbState = "idle" | "listening" | "thinking" | "speaking";

export interface VoiceOrbProps {
  /** What the light does: rest, swell with sound, or turn. */
  state: OrbState;
  /** How loud it is right now, 0 to 1. Works for the microphone and for the reply. */
  level?: () => number;
  /** Three colours: the deep one, the warm one, and the light. */
  colors?: [string, string, string];
  /** Width and height in pixels. */
  size?: number;
  className?: string;
}

const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

/* A ball lit from inside. Slow weather moves through it, faster and brighter when there is sound. */
const FRAGMENT = `precision highp float;
uniform vec2 r;uniform float t,l,w,q;uniform vec3 a,b,c;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f(vec2 p){float s=0.,m=.5;for(int i=0;i<4;i++){s+=m*n(p);p=p*2.03+7.1;m*=.5;}return s;}
void main(){
  vec2 u=(gl_FragCoord.xy*2.-r)/min(r.x,r.y);
  float ang=atan(u.y,u.x),d=length(u);
  float edge=.74+l*.12+l*.05*sin(ang*3.+t*3.)+l*.035*sin(ang*5.-t*4.);
  float z=sqrt(max(0.,1.-(d/edge)*(d/edge)));
  float s=q*t*1.6;vec2 v=mat2(cos(s),-sin(s),sin(s),cos(s))*u;
  vec2 k=v/(z+.65);
  float x=f(k*1.5+vec2(t*.16,-t*.11));
  float y=f(k*1.8+x*2.2+vec2(-t*.12,t*.2)*(1.+w));
  float g=smoothstep(.25,.8,y+u.y*.3+.02);
  vec3 col=mix(a,b,g);
  col=mix(col,c,smoothstep(.52,.95,x*.6+y*.6+l*.25+max(0.,u.y)*.28));
  col+=c*pow(z,6.)*(.06+l*.22);
  float rim=pow(1.-z,3.);col=mix(col,c,rim*.55);
  float mask=smoothstep(edge+.012,edge-.012,d);
  float glow=exp(-max(0.,d-edge)*7.)*(.16+l*.5)*smoothstep(1.,.82,d);
  float alpha=mask+(1.-mask)*glow;
  gl_FragColor=vec4(mix(b,col,mask)*alpha,alpha);
}`;

function rgb(color: string) {
  const [r = 0, g = 0, b = 0] = (color.replace("#", "").match(/../g) ?? []).map((v) => parseInt(v, 16) / 255);
  return [r, g, b] as const;
}

const WORDS: Record<OrbState, string> = {
  idle: "Ready",
  listening: "Listening",
  thinking: "Thinking",
  speaking: "Speaking",
};

const SILENT = () => 0;
const DAWN: [string, string, string] = ["#1f5fa8", "#ff9d6c", "#fff3dc"];

/** A ball of light for talking to. It swells with sound and turns while it thinks. */
export function VoiceOrb({ state, level = SILENT, colors = DAWN, size = 220, className }: VoiceOrbProps) {
  const reduced = useReducedMotion();
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const now = React.useRef({ state, level });
  React.useEffect(() => {
    now.current = { state, level };
  }, [level, state]);
  const [deep, warm, light] = colors;

  React.useEffect(() => {
    const el = canvas.current;
    const gl = el?.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!el || !gl) return; // The CSS gradient behind it stays.

    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
    const at = (name: string) => gl.getUniformLocation(program, name);
    const [time, loud, warp, turn] = [at("t"), at("l"), at("w"), at("q")];

    const px = Math.round(size * Math.min(2, window.devicePixelRatio || 1));
    el.width = el.height = px;
    gl.viewport(0, 0, px, px);
    gl.uniform2f(at("r"), px, px);
    gl.uniform3f(at("a"), ...rgb(deep));
    gl.uniform3f(at("b"), ...rgb(warm));
    gl.uniform3f(at("c"), ...rgb(light));
    el.dataset.ready = "";

    let frame = 0;
    let last = performance.now();
    let t = 12;
    let l = 0;
    let q = 0;
    let visible = true;
    const draw = (stamp: number) => {
      // A frame can carry a stamp from before the clock started, so never step backwards.
      const dt = Math.min(0.05, Math.max(0, (stamp - last) / 1000));
      last = stamp;
      const { state: mode, level: read } = now.current;
      const active = mode === "listening" || mode === "speaking";
      const breath = 0.06 + 0.05 * Math.sin(stamp / 900);
      const target = active ? Math.min(1, Math.max(0, read())) : mode === "thinking" ? -0.25 : breath;
      l += (target - l) * (1 - Math.exp(-dt * (target > l ? 14 : 6)));
      q += ((mode === "thinking" ? 1 : 0) - q) * (1 - Math.exp(-dt * 4));
      t += dt * (reduced ? 0 : mode === "idle" ? 0.7 : 1.3 + Math.max(0, l) * 2);
      gl.uniform1f(time, t);
      gl.uniform1f(loud, reduced ? 0.1 : l);
      gl.uniform1f(warp, active ? 1 : 0);
      gl.uniform1f(turn, reduced ? 0 : q);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (visible && !reduced) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    const watch = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      cancelAnimationFrame(frame);
      if (visible) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    });
    watch.observe(el);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
      gl.deleteProgram(program);
    };
  }, [deep, light, reduced, size, warm]);

  return (
    <span
      data-slot="voice-orb"
      role="img"
      aria-label={WORDS[state]}
      style={{ width: size, height: size }}
      className={cn("relative inline-block shrink-0", className)}
    >
      <span
        aria-hidden="true"
        style={{ background: `radial-gradient(circle at 50% 28%, ${light}, ${warm} 45%, ${deep})` }}
        className="absolute inset-[13%] rounded-full has-[+[data-ready]]:hidden"
      />
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 block size-full" />
    </span>
  );
}
