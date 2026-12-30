import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";
const useHttps =
  process.env.FORCE_HTTPS === "true" ||
  (process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://") ?? false);

// databuddy.cc is for the visitor statistics in src/app/layout.tsx.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://cdn.databuddy.cc${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "media-src 'self' blob:",
  "connect-src 'self' https://basket.databuddy.cc",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  ...(useHttps ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(self), geolocation=()",
  },
];

/* Pieces that got a new name. Old links keep working. */
const RENAMED = {
  "command-k": "ai-command",
  "commit-graph": "branch-graph",
  "contribution-graph": "activity-heatmap",
  "data-pipeline": "data-flow",
  dock: "liquid-tab-bar",
  "emoji-reaction": "reactions",
  "file-upload": "file-dropzone",
  folder: "folder-stack",
  "folding-accordion": "accordion",
  "live-visitor-map": "live-visitors",
  navbar: "header",
  "password-input": "password-field",
  "progress-bar": "progress",
  "prompt-box": "ai-composer",
  "pull-cord-theme-toggle": "theme-switcher",
  "shopping-cart-grid": "product-listing",
  "sky-watch": "time-picker",
  "time-dial": "time-picker",
};

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      // Before the general rule below, so nobody is sent on twice.
      ...Object.entries(RENAMED).map(([from, to]) => ({
        source: `/:shelf(docs|components)/${from}`,
        destination: `/components/${to}`,
        permanent: true,
      })),
      // These have no successor.
      {
        source: "/:shelf(docs|components)/:gone(color-picker|otp-input|side-nav)",
        destination: "/components",
        permanent: false,
      },
      {
        source: "/docs",
        destination: "/components",
        permanent: true,
      },
      {
        source: "/docs/:component",
        destination: "/components/:component",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    // Every piece as Markdown, for AI tools.
    return [{ source: "/components/:slug([a-z0-9-]+)\\.md", destination: "/plain/:slug" }];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
