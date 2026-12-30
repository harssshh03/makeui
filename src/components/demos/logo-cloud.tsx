"use client";

import { Figma, GitHub, NextJs, ReactJs, Shadcn, Tailwind, TypeScript, Vercel } from "@/components/ui/brand-marks";
import { LogoCloud } from "@/components/ui/logo-cloud";

export default function Demo() {
  return (
    <LogoCloud
      title="Works with the tools you already have"
      logos={[
        { name: "React", mark: <ReactJs />, href: "https://react.dev" },
        { name: "Next.js", mark: <NextJs />, href: "https://nextjs.org" },
        { name: "Tailwind CSS", mark: <Tailwind />, href: "https://tailwindcss.com" },
        { name: "TypeScript", mark: <TypeScript />, href: "https://www.typescriptlang.org" },
        { name: "shadcn/ui", mark: <Shadcn />, href: "https://ui.shadcn.com" },
        { name: "Vercel", mark: <Vercel />, href: "https://vercel.com" },
        { name: "Figma", mark: <Figma />, href: "https://www.figma.com" },
        { name: "GitHub", mark: <GitHub />, href: "https://github.com" },
      ]}
    />
  );
}
