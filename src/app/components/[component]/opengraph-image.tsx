import { ImageResponse } from "next/og";
import { COMPONENTS_CATALOG, getComponentMeta } from "@/lib/components-catalog";

export const alt = "MakeUI Component Preview";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return COMPONENTS_CATALOG.map((c) => ({ component: c.slug }));
}

export default async function ComponentOpenGraphImage({
  params,
}: {
  params: Promise<{ component: string }>;
}) {
  const { component } = await params;
  const meta = getComponentMeta(component);
  const name = meta?.name ?? "MakeUI Component";
  const category = meta?.category ?? "Component";
  const summary =
    meta?.summary ?? "Animated React component. Copy, paste, ship.";

  return new ImageResponse(
    (
      <div
        style={{
          width: 1200,
          height: 630,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#FAFAF9",
          position: "relative",
          padding: "88px 92px",
          fontFamily: "sans-serif",
          color: "#111113",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 44,
            bottom: 44,
            left: 56,
            right: 56,
            border: "1px dashed rgba(17,17,19,0.1)",
            display: "flex",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <svg width="46" height="46" viewBox="0 0 40 40" fill="none">
              <rect
                x="0.75"
                y="0.75"
                width="38.5"
                height="38.5"
                rx="9.5"
                fill="#FFFFFF"
                stroke="rgba(17,17,19,0.14)"
                strokeWidth="1.25"
              />
              <path d="M8 29.5V13L13.5 9.5V22.5L20 26.5L8 29.5Z" fill="#1B1E24" />
              <path d="M13.5 9.5L20 17.2L26.5 9.5V16.8L20 24.5L13.5 16.8V9.5Z" fill="#3F444E" />
              <path d="M32 29.5V13L26.5 9.5V22.5L20 26.5L32 29.5Z" fill="#14161B" />
            </svg>
            <span style={{ fontSize: 28, fontWeight: 700, letterSpacing: -0.6 }}>
              MakeUI
            </span>
          </div>
          <div
            style={{
              padding: "8px 16px",
              borderRadius: 999,
              backgroundColor: "#FFFFFF",
              border: "1px solid rgba(17,17,19,0.12)",
              fontSize: 16,
              fontWeight: 600,
              color: "#2563eb",
              display: "flex",
            }}
          >
            {category}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 920 }}>
          <div
            style={{
              fontSize: 78,
              fontWeight: 800,
              lineHeight: 1.03,
              letterSpacing: -2.6,
              color: "#111113",
            }}
          >
            {name}
          </div>
          <div style={{ fontSize: 28, lineHeight: 1.35, color: "#5c5c66" }}>
            {summary}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              padding: "10px 18px",
              borderRadius: 999,
              backgroundColor: "#2563eb",
              color: "#FFFFFF",
              fontSize: 16,
              fontWeight: 600,
              display: "flex",
            }}
          >
            makeui.xyz/components/{component}
          </div>
          <div
            style={{
              padding: "10px 18px",
              borderRadius: 999,
              backgroundColor: "#FFFFFF",
              border: "1px solid rgba(17,17,19,0.12)",
              color: "#52525b",
              fontSize: 16,
              fontWeight: 500,
              display: "flex",
            }}
          >
            shadcn registry
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
