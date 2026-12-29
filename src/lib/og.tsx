import fs from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

import { LIBRARY, type LibraryKind } from "@/lib/components-catalog";

/*
 * The pictures people see when they share a link.
 * The front page shows its headline and its wall of pieces. Every other page shows its shelf and its name.
 * The paper plane is on all of them. Shapes match components/landing, brand/ and docs/paper-plane.tsx.
 */

export const ogSize = { width: 1200, height: 630 };

const INK = { ground: "#fdfdfe", fg: "#1b1b1f", body: "#55555e", brand: "#6c70f1", trail: "#c9cbf9" };

const Logo = (
  <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 36, letterSpacing: -1.4 }}>
    <svg width="52" height="52" viewBox="0 0 32 32">
      <defs>
        <linearGradient id="tile" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#adaffa" />
          <stop offset="1" stopColor="#6c70f1" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="30" height="30" rx="9" fill="url(#tile)" />
      <path d="M8.5 23V15.5a3.75 3.75 0 0 1 7.5 0V23M16 15.5a3.75 3.75 0 0 1 7.5 0V23" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    makeui
  </div>
);

/* The renderer takes only plain tags inside an svg, so these two are functions and not components. */

/** The plane points right. `x` and `y` are where its middle is. */
function plane(x: number, y: number, turn: number, size: number) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size / 80}) translate(-42 -23)`}>
      <path d="M77 21 16 26 9 41Z" fill="#b9c6dd" />
      <path d="M77 21 16 26 30 31Z" fill="#8d9dba" />
      <path d="M77 21 16 26 6 5Z" fill="#dbe4f2" />
      <path d="M77 21 6 5 28 14Z" fill="#eef3fb" />
      <path d="M77 21 28 14 16 26Z" fill="#cfdaec" />
    </g>
  );
}

const trail = (d: string) => <path d={d} fill="none" stroke={INK.trail} strokeWidth="6" strokeLinecap="round" strokeDasharray="0.1 17" />;

/** The marks of components/brand/shelf-icons.tsx. */
const MARKS: Record<LibraryKind, React.ReactNode> = {
  component: (
    <g>
      <rect x="2" y="2" width="7" height="7" rx="2.2" />
      <circle cx="14.5" cy="5.5" r="3.5" opacity="0.4" />
      <rect x="2" y="11" width="7" height="7" rx="3.5" opacity="0.4" />
      <rect x="11" y="11" width="7" height="7" rx="2.2" />
    </g>
  ),
  block: (
    <g>
      <rect x="2" y="2.5" width="16" height="6" rx="2.2" />
      <rect x="2" y="10.5" width="9.5" height="7" rx="2.2" opacity="0.4" />
      <rect x="13.5" y="10.5" width="4.5" height="7" rx="2" />
    </g>
  ),
  screen: (
    <g>
      <path d="M5 3h10a3 3 0 0 1 3 3v1.5H2V6a3 3 0 0 1 3-3Z" />
      <path d="M2 9h16v5a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V9Z" opacity="0.4" />
    </g>
  ),
  ai: (
    <g>
      <path d="M10 2a8 8 0 1 0 0 16h5.6a2.4 2.4 0 0 0 2.4-2.4V10a8 8 0 0 0-8-8Z" opacity="0.4" />
      <rect x="6" y="7.5" width="1.9" height="5" rx="0.95" />
      <rect x="9.05" y="5.8" width="1.9" height="8.4" rx="0.95" />
      <rect x="12.1" y="7.5" width="1.9" height="5" rx="0.95" />
    </g>
  ),
};

async function draw(children: React.ReactNode, flight: React.ReactNode, corner: React.ReactNode) {
  const font = await fs.readFile(path.join(process.cwd(), "src/app/fonts/geist-semibold.ttf"));
  return new ImageResponse(
    (
      <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", flexDirection: "column", backgroundColor: INK.ground, padding: "56px 72px", color: INK.fg }}>
        <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", left: 0, top: 0 }}>
          {flight}
        </svg>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          {Logo}
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 28, letterSpacing: -0.6, color: INK.body }}>{corner}</div>
        </div>
        {children}
      </div>
    ),
    { ...ogSize, fonts: [{ name: "Geist", data: font, weight: 600, style: "normal" }] },
  );
}

/** The wall from the front page, in simple shapes: x, y, height, colour. */
const WALL: [number, number, number, string][] = [
  [716, -40, 236, "#17171d"],
  [716, 212, 168, "#ffcbb1"],
  [716, 396, 280, "#c6c7ff"],
  [974, -70, 190, "#b4d9ff"],
  [974, 136, 290, "#f1f1f4"],
  [974, 442, 220, "#ffdf93"],
];

/** The front page: the first sentence of the site, beside its wall of pieces. */
export function ogHome() {
  return draw(
    <div style={{ display: "flex", flexDirection: "column", marginTop: 150, fontSize: 88, lineHeight: 1.05, letterSpacing: -4.6 }}>
      <div style={{ display: "flex" }}>Interfaces that</div>
      <div style={{ display: "flex" }}>feel finished</div>
    </div>,
    <g>
      {WALL.map(([x, y, h, color]) => (
        <rect key={color} x={x} y={y} width="242" height={h} rx="34" fill={color} />
      ))}
      {/* An orb, a switch, two rings, a chart and a rating. */}
      <circle cx="837" cy="92" r="62" fill="#6c70f1" />
      <circle cx="818" cy="72" r="22" fill="#ffffff" opacity="0.35" />
      <rect x="777" y="262" width="120" height="68" rx="34" fill="#ff6a3d" />
      <circle cx="863" cy="296" r="26" fill="#fff" />
      <circle cx="837" cy="530" r="70" fill="none" stroke="#6c70f1" strokeWidth="20" strokeDasharray="330 440" strokeLinecap="round" />
      <circle cx="837" cy="530" r="40" fill="none" stroke="#1b1b1f" strokeWidth="20" strokeDasharray="170 252" strokeLinecap="round" />
      <rect x="1018" y="44" width="154" height="30" rx="15" fill="#fff" />
      <rect x="1018" y="44" width="92" height="30" rx="15" fill="#2f7fe0" />
      {[86, 132, 108, 168, 200].map((h, k) => (
        <rect key={h} x={1012 + k * 35} y={390 - h} width="24" height={h} rx="10" fill={k === 4 ? "#6c70f1" : "#d3d3dc"} />
      ))}
      {[0, 1, 2, 3].map((k) => (
        <path key={k} d="M0-15 4.6-5 15.5-3.8 7.4 3.6 9.7 14.4 0 9-9.7 14.4-7.4 3.6-15.5-3.8-4.6-5Z" transform={`translate(${1034 + k * 42} 532) scale(1.15)`} fill="#1f1a14" />
      ))}
      {plane(596, 404, 0, 58)}
    </g>,
    "",
  );
}

/** A shelf or a single piece. */
export function ogImage({ title, text, kind }: { title: string; text: string; kind: LibraryKind }) {
  const shelf = LIBRARY.find((s) => s.kind === kind);
  const size = title.length > 22 ? 92 : title.length > 14 ? 112 : 136;
  return draw(
    <div style={{ display: "flex", flexDirection: "column", flexGrow: 1, justifyContent: "center", paddingBottom: 44 }}>
      <div style={{ display: "flex", fontSize: size, lineHeight: 1.04, letterSpacing: -size * 0.052 }}>{title}</div>
      <div style={{ display: "flex", marginTop: 20, maxWidth: 860, fontSize: 36, lineHeight: 1.32, letterSpacing: -0.8, color: INK.body }}>{text}</div>
    </div>,
    <g>
      {trail("M-10 600C180 572 330 616 520 604S850 572 985 540 1134 440 1100 318")}
      {plane(1084, 274, -108, 92)}
    </g>,
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      {shelf?.label}
      <svg width="52" height="52" viewBox="0 0 20 20" fill={INK.brand}>
        {MARKS[kind]}
      </svg>
    </div>,
  );
}
