import type { Metadata } from "next";
import { Caveat, Geist, Geist_Mono } from "next/font/google";
import { MotionConfig } from "motion/react";

import { SoundProvider } from "@/components/sound-provider";
import { SantaSnow } from "@/components/christmas/santa-snow";
import { SITE_URL, XMAS_WINDOW } from "@/lib/site-config";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const caveat = Caveat({
  variable: "--font-hand",
  subsets: ["latin"],
  weight: ["500", "600"],
});

const themeScript = `(function(){try{var s=localStorage.getItem("theme");var d=s==="dark"||(s!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;

const xmasScript = `(function(){try{var q=new URLSearchParams(location.search).get("xmas");if(q==="1"){document.documentElement.classList.add("xmas");return;}if(q==="0"){document.documentElement.classList.remove("xmas");return;}var n=new Date(),m=n.getMonth(),d=n.getDate();var on=(m===${XMAS_WINDOW.startMonth}&&d>=${XMAS_WINDOW.startDay})||(m===${XMAS_WINDOW.endMonth}&&d<=${XMAS_WINDOW.endDay});document.documentElement.classList.toggle("xmas",on);}catch(e){}})();`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "MakeUI — Tactile, animated React components",
    template: "%s — MakeUI",
  },
  description:
    "Crisp, tactile React components built with Tailwind CSS v4, Motion, and Base UI primitives. Layered shadows, spring physics, sharp details.",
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
      className={`${geistSans.variable} ${geistMono.variable} ${caveat.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: xmasScript }} />
      </head>
      <body className="min-h-dvh bg-bg text-fg antialiased">
        <MotionConfig reducedMotion="user">
          <SoundProvider>
            {children}
            <SantaSnow />
          </SoundProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
