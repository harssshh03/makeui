"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HeartIcon } from "@phosphor-icons/react";

import { Navbar, type NavbarLink } from "@/components/site/navbar";
import { Logo } from "@/components/brand/logo";
import { SoundToggle } from "@/components/site/sound-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { PageViews } from "@/components/site/page-views";
import { SiteSearch } from "@/components/site/site-search";
import { ShelfIcon } from "@/components/brand/shelf-icons";
import { Container } from "@/components/site/frame";
import { getComponentMeta, itemsOf, LIBRARY } from "@/lib/components-catalog";
import { GITHUB_URL, SUPPORT_URL } from "@/lib/site-config";

const FRESH = ["voice-orb", "agent-run", "image-generation", "ai-answer"];

function LibraryPanel() {
  return (
    <div className="grid gap-2 md:grid-cols-[1fr_13rem]">
      <ul className="m-0 grid list-none grid-cols-2 gap-1 p-0">
        {LIBRARY.map((shelf) => {
          return (
            <li key={shelf.kind}>
              <Link
                href={shelf.href}
                className="group/shelf flex h-full gap-3 rounded-2xl p-3 no-underline outline-none transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:shadow-none"
              >
                <ShelfIcon
                  kind={shelf.kind}
                  className="mt-0.5 text-muted transition-colors group-hover/shelf:text-brand"
                />
                <span>
                  <span className="flex items-baseline gap-1.5 text-sm font-medium text-fg">
                    {shelf.label}
                    <span className="text-xs font-normal text-muted tabular-nums">
                      {itemsOf(shelf.kind).length}
                    </span>
                  </span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-body">{shelf.text}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="rounded-2xl bg-tray p-3">
        <p className="mb-1 px-2 text-xs text-muted">New</p>
        <ul className="m-0 list-none p-0">
          {FRESH.map((slug) => (
            <li key={slug}>
              <Link
                href={`/components/${slug}`}
                className="block rounded-lg px-2 py-1.5 text-sm text-body no-underline outline-none transition-colors hover:bg-accent hover:text-fg focus-visible:bg-accent focus-visible:shadow-none"
              >
                {getComponentMeta(slug)?.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const navLinks = (pathname: string): NavbarLink[] => [
  {
    label: "Library",
    href: "/components",
    panel: <LibraryPanel />,
    pages: LIBRARY.map((shelf) => ({
      label: shelf.label,
      href: shelf.href,
      icon: <ShelfIcon kind={shelf.kind} />,
      note: itemsOf(shelf.kind).length,
      current: shelf.href === pathname,
    })),
  },
  { label: "Saved", href: "/saved" },
  { label: "GitHub", href: GITHUB_URL, external: true },
  { label: "Support", href: SUPPORT_URL, external: true },
];

export function SiteHeader() {
  const pathname = usePathname();
  const inLibrary =
    pathname.startsWith("/components/") || LIBRARY.some((shelf) => shelf.href === pathname);
  return (
    <Navbar
      activeHref={inLibrary ? "/components" : pathname}
      brand={
        <Link
          href="/"
          aria-label="makeui home"
          className="group flex rounded-md no-underline outline-none focus-visible:shadow-[var(--focus-ring)]"
        >
          <Logo />
        </Link>
      }
      links={navLinks(pathname)}
      actions={
        <>
          <SiteSearch />
          <SoundToggle />
          <ThemeToggle />
        </>
      }
    />
  );
}

/* The same soft pill as in the header. */
const linkClass =
  "inline-flex h-9 items-center rounded-full px-3 text-body no-underline outline-none transition-[background-color,color,scale] duration-200 hover:bg-accent hover:text-fg active:scale-[0.97] motion-reduce:active:scale-100";

export function SiteFooter() {
  return (
    <footer className="mt-auto">
      <Container className="flex flex-col gap-10 py-10 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-4">
          <Link href="/" aria-label="makeui home" className="group inline-flex rounded no-underline outline-none">
            <Logo />
          </Link>
          <nav aria-label="Footer" className="-ml-3 flex flex-wrap items-center gap-0.5 text-sm font-medium">
            {LIBRARY.map((shelf) => (
              <Link key={shelf.kind} href={shelf.href} className={linkClass}>
                {shelf.label}
              </Link>
            ))}
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
              GitHub
            </a>
            <a
              href={SUPPORT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`group/heart gap-1.5 ${linkClass}`}
            >
              Support MakeUI
              <HeartIcon weight="bold"
                className="size-3.5 transition-[fill,scale,color] duration-200 group-hover/heart:scale-115 group-hover/heart:fill-rose-500 group-hover/heart:text-rose-500"
                aria-hidden="true"
              />
            </a>
          </nav>
        </div>
        <PageViews />
      </Container>
    </footer>
  );
}
