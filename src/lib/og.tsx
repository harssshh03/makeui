import fs from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

import { LIBRARY, type LibraryKind } from "@/lib/components-catalog";

/*
 * The pictures people see when they share a link.
 * The front page shows a photograph of real pieces, taken from scripts/share-picture.tsx.
 * Every other page shows its name on the same bright ground, with the mark of its shelf.
 */

export const ogSize = { width: 1200, height: 630 };

/** The front page. */
export async function ogHome() {
  const picture = await fs.readFile(path.join(process.cwd(), "src/assets/share-home.jpg"));
  return new Response(new Uint8Array(picture), { headers: { "content-type": "image/jpeg" } });
}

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

/** Every shelf has its own ground, and the colour of its mark on the white tile. */
const LOOK: Record<LibraryKind, { ground: string; mark: string }> = {
  component: { ground: "linear-gradient(120deg, #5a5ee8, #6c70f1 45%, #a5a8ff)", mark: "#5f63ea" },
  block: { ground: "linear-gradient(120deg, #c93c16, #e8592b 45%, #ffab80)", mark: "#e0502a" },
  screen: { ground: "linear-gradient(120deg, #0f6b57, #14866c 45%, #6fd3b4)", mark: "#0f7d64" },
  ai: { ground: "linear-gradient(120deg, #17163a, #2f2a68 45%, #7e6be0)", mark: "#5546c4" },
};

/** A shelf or a single piece. */
export async function ogImage({ title, text, kind }: { title: string; text: string; kind: LibraryKind }) {
  const font = await fs.readFile(path.join(process.cwd(), "src/app/fonts/geist-semibold.ttf"));
  const shelf = LIBRARY.find((s) => s.kind === kind);
  const look = LOOK[kind];
  const size = title.length > 22 ? 80 : title.length > 14 ? 96 : 116;
  return new ImageResponse(
    (
      <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", backgroundImage: look.ground, padding: "52px 64px", color: "#fff" }}>
        <div style={{ position: "absolute", right: -70, bottom: -90, display: "flex", width: 430, height: 430, alignItems: "center", justifyContent: "center", borderRadius: 110, backgroundColor: "#fff", transform: "rotate(-9deg)", boxShadow: "0 50px 90px rgba(20, 20, 60, 0.35)" }}>
          <svg width="250" height="250" viewBox="0 0 20 20" fill={look.mark}>
            {MARKS[kind]}
          </svg>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 34, letterSpacing: -1.5 }}>
            <svg width="50" height="50" viewBox="0 0 32 32">
              <rect x="1" y="1" width="30" height="30" rx="9" fill="#fff" />
              <path d="M8.5 23V15.5a3.75 3.75 0 0 1 7.5 0V23M16 15.5a3.75 3.75 0 0 1 7.5 0V23" fill="none" stroke={look.mark} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            makeui
          </div>
          <div style={{ display: "flex", fontSize: 28, letterSpacing: -0.6 }}>{shelf?.label}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 780 }}>
          <div style={{ display: "flex", fontSize: size, lineHeight: 1, letterSpacing: -size * 0.052 }}>{title}</div>
          <div style={{ display: "flex", marginTop: 22, fontSize: 32, lineHeight: 1.3, letterSpacing: -0.7, color: "rgba(255, 255, 255, 0.9)" }}>{text}</div>
        </div>
      </div>
    ),
    { ...ogSize, fonts: [{ name: "Geist", data: font, weight: 600, style: "normal" }] },
  );
}
