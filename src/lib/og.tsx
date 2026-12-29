import fs from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

import { COMPONENTS_CATALOG, LIBRARY, type LibraryKind } from "@/lib/components-catalog";

/*
 * The pictures people see when they share a link.
 * The front page shows the headline with its parts in it. Every other page shows its shelf and its name.
 * The paper plane is on all of them. Shapes match components/landing/headline.tsx, brand/ and docs/paper-plane.tsx.
 */

export const ogSize = { width: 1200, height: 630 };

const INK = { ground: "#fdfdfe", fg: "#1b1b1f", body: "#55555e", brand: "#6c70f1", trail: "#c9cbf9", line: "#dfdfe5" };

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

const Sky = (
  <svg width="148" height="70" viewBox="0 0 168 80">
    <defs>
      <clipPath id="pill">
        <rect width="168" height="80" rx="40" />
      </clipPath>
    </defs>
    <g clipPath="url(#pill)">
      <rect width="168" height="80" fill="#8fd0ff" />
      <circle cx="40" cy="40" r="32" fill="#ffcf4a" />
      <path d="M72 80a36 32 0 0 1 24-30 20 20 0 0 1 38-2 30 30 0 0 1 22 32Z" fill="#fff" />
    </g>
  </svg>
);

const Slide = (
  <svg width="220" height="70" viewBox="0 0 250 80">
    <rect y="31" width="250" height="18" rx="9" fill={INK.line} />
    <rect y="31" width="150" height="18" rx="9" fill={INK.brand} />
    <circle cx="150" cy="44" r="31" fill="#1b1b1f" opacity="0.06" />
    <circle cx="150" cy="42" r="30" fill="#1b1b1f" opacity="0.08" />
    <circle cx="150" cy="40" r="29" fill="#fff" />
  </svg>
);

const Orb = (
  <svg width="94" height="94" viewBox="0 0 104 104">
    <defs>
      <radialGradient id="deep" cx="0.5" cy="0.28" r="0.78">
        <stop offset="0" stopColor="#fff3dc" />
        <stop offset="0.42" stopColor="#ff9d6c" />
        <stop offset="1" stopColor="#1f5fa8" />
      </radialGradient>
    </defs>
    <circle cx="52" cy="52" r="48" fill="url(#deep)" />
  </svg>
);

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

/** The front page: the first sentence of the site, with the parts in it. */
export function ogHome() {
  const line = { display: "flex", alignItems: "center", gap: 23, height: 112, whiteSpace: "nowrap" } as const;
  return draw(
    <div style={{ display: "flex", flexDirection: "column", marginTop: 84, fontSize: 92, letterSpacing: -4.8 }}>
      <div style={line}>
        <span>Switches</span>
        {Sky}
        <span>that click,</span>
      </div>
      <div style={line}>
        <span>sliders</span>
        {Slide}
        <span>that glide,</span>
      </div>
      <div style={line}>
        <span>a voice</span>
        {Orb}
        <span>that listens</span>
      </div>
    </div>,
    <g>
      {trail("M972 512C1040 540 1116 506 1118 436S1058 340 1088 270")}
      {plane(1106, 228, -66, 88)}
    </g>,
    `${COMPONENTS_CATALOG.length} React pieces`,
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
