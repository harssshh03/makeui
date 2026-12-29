import type { Metadata } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { MotionConfig } from "motion/react";

import { SoundProvider } from "@/components/sound-provider";
import { ToastProvider } from "@/components/ui/toast";
import { SITE_URL } from "@/lib/site-config";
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
  metadataBase: new URL(SITE_URL),
  title: {
    default: "MakeUI: React components with weight and spring",
    template: "%s | MakeUI",
  },
  description:
    "React components with weight and spring. Copy the source into your project with the shadcn CLI. Built on Tailwind CSS v4, Motion and Base UI.",
  twitter: { card: "summary_large_image" },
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
        {/* The script only exists on Vercel. Anywhere else it would be a 404. */}
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
