import fs from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

import { LIBRARY, type LibraryKind } from "@/lib/components-catalog";

/*
 * The pictures people see when they share a link. They are photographs of 3D scenes, in src/assets/share.
 * The front page is a mouse pointer that comes out of a mouse hole. Every other page shows its own name beside the thing of its shelf:
 * one brick for a component, a few that hold together for a block, a screen built stud by stud, a magnet for AI.
 * To change one: `node film.mjs share` in .claude/skills/launch-film/film.
 * Then put the new date in every opengraph-image.tsx that shows it. Next makes the address of a picture from the text of that file,
 * and X, Slack and the others go on showing the old picture for as long as the address is the same.
 */

export const ogSize = { width: 1200, height: 630 };

const picture = (name: LibraryKind | "home") => fs.readFile(path.join(process.cwd(), "src/assets/share", `${name}.jpg`));

/** The front page. */
export async function ogHome() {
  return new Response(new Uint8Array(await picture("home")), { headers: { "content-type": "image/jpeg" } });
}

const WIDE = 600;
/** The biggest letters that still leave room for the thing on the right. */
const fit = (title: string) => {
  const longest = Math.max(...title.split(" ").map((word) => word.length));
  return [104, 88, 74, 62].find((size) => longest * size * 0.56 <= WIDE && Math.ceil((title.length * size * 0.53) / WIDE) <= (size > 90 ? 2 : 3)) ?? 54;
};

/** A shelf or a single piece. */
export async function ogImage({ title, text, kind }: { title: string; text: string; kind: LibraryKind }) {
  const [font, ground] = await Promise.all([fs.readFile(path.join(process.cwd(), "src/app/fonts/geist-semibold.ttf")), picture(kind)]);
  const shelf = LIBRARY.find((s) => s.kind === kind)?.label;
  const size = fit(title);
  const [tile, letter] = kind === "component" ? ["#ffffff", "#6c70f1"] : ["#6c70f1", "#ffffff"];
  return new ImageResponse(
    (
      <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "56px 60px", color: kind === "ai" ? "#fff" : "#17171b" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/jpeg;base64,${ground.toString("base64")}`} width={ogSize.width} height={ogSize.height} alt="" style={{ position: "absolute", top: 0, left: 0 }} />
        <div style={{ display: "flex", alignItems: "center", fontSize: 32, letterSpacing: -1.3 }}>
          <svg width="48" height="48" viewBox="0 0 32 32" style={{ marginRight: 14 }}>
            <rect x="1" y="1" width="30" height="30" rx="9" fill={tile} />
            <path d="M8.5 23V15.5a3.75 3.75 0 0 1 7.5 0V23M16 15.5a3.75 3.75 0 0 1 7.5 0V23" fill="none" stroke={letter} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          makeui
          {shelf && shelf !== title ? <span style={{ marginLeft: 14, opacity: 0.55 }}>{shelf}</span> : null}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", width: WIDE + 20, fontSize: size, lineHeight: 1, letterSpacing: -size * 0.052 }}>{title}</div>
          <div style={{ display: "flex", width: 540, marginTop: 20, fontSize: 30, lineHeight: 1.3, letterSpacing: -0.7, opacity: 0.75 }}>{text}</div>
        </div>
      </div>
    ),
    { ...ogSize, fonts: [{ name: "Geist", data: font, weight: 600, style: "normal" }] },
  );
}
