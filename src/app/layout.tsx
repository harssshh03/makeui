import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { DatabuddyProvider } from "@databuddy/sdk/react";
import { Analytics } from "@vercel/analytics/next";
import { MotionConfig } from "motion/react";

import { SoundProvider } from "@/components/site/sound-provider";
import { ToastProvider } from "@/components/ui/toast";
import { SITE_TEXT, SITE_TITLE } from "@/lib/seo";
import { PAGES_URL } from "@/lib/site-config";
import "./globals.css";

/* Fonts are self-hosted, so builds never depend on Google Fonts. */
const sans = localFont({
  src: "./fonts/geist-sans.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
});

const mono = localFont({
  src: "./fonts/geist-mono.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
});

const themeScript = `(function(){try{var s=localStorage.getItem("theme");var d=s==="dark"||(s!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);if(localStorage.getItem("makeui-sidebar")==="closed")document.documentElement.dataset.sidebar="closed";}catch(e){}})();`;

export const metadata: Metadata = {
  metadataBase: new URL(PAGES_URL),
  title: {
    default: SITE_TITLE,
    template: "%s | MakeUI",
  },
  description: SITE_TEXT,
  applicationName: "MakeUI",
  category: "technology",
  keywords: ["React components", "Tailwind CSS components", "shadcn registry", "UI library", "React blocks", "AI components", "animated components"],
  authors: [{ name: "MakeUI", url: PAGES_URL }],
  creator: "MakeUI",
  // A phone number in a demo is not something to call.
  formatDetection: { telephone: false, email: false, address: false },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  openGraph: { type: "website", siteName: "MakeUI", locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fdfdfe" },
    { media: "(prefers-color-scheme: dark)", color: "#0f0f11" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${sans.variable} ${mono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh bg-ground text-fg antialiased">
        <MotionConfig reducedMotion="user">
          <SoundProvider>
            <ToastProvider>{children}</ToastProvider>
          </SoundProvider>
        </MotionConfig>
        {/* Only on the real site: Vercel's script is a 404 anywhere else, and a visit on your own computer is not a visit. */}
        {process.env.VERCEL ? (
          <>
            <Analytics />
            {/* next.config.ts allows its two addresses. A replay hides the text of the page and what people type. */}
            <DatabuddyProvider
              clientId="064bb819-e3b3-4041-bf3e-c490895a5e29"
              autocapture={{ webVitals: true, errors: true, outgoingLinks: true }}
              replay
            />
          </>
        ) : null}
      </body>
    </html>
  );
}
