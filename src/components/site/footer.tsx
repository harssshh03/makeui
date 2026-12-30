  "use client";

  import * as React from "react";
  import Link from "next/link";
  import { useInView, useReducedMotion } from "motion/react";
  import { press as pressSound, release as releaseSound } from "cuelume";
  import { ArrowUpIcon, HeartIcon, MoonIcon, SunIcon } from "@phosphor-icons/react";

  import { LogoMark } from "@/components/brand/logo";
  import { ShelfIcon } from "@/components/brand/shelf-icons";
  import { ArrowRoll } from "@/components/landing/arrow-roll";
  import { Container } from "@/components/site/frame";
  import { PageViews } from "@/components/site/page-views";
  import { useTheme } from "@/components/theme-toggle";
  import { COMPONENTS_CATALOG, getComponentMeta, itemsOf, LIBRARY } from "@/lib/components-catalog";
  import { GITHUB_URL, SUPPORT_URL } from "@/lib/site-config";
  import { cn } from "@/lib/utils";

  interface KeyProps {
    label: string;
    /** What is printed small on the key: the key on your own keyboard that presses it. */
    legend?: string;
    href?: string;
    onClick?: () => void;
    /** Opens in a new tab. */
    away?: boolean;
    /** How wide it is next to the others in its row. */
    wide?: number;
    /** Grey, like shift and tab. */
    mod?: boolean;
    /** The colour of the main button. For one key. */
    main?: boolean;
    icon?: React.ReactNode;
    after?: React.ReactNode;
    className?: string;
  }

  /** The keys that are held down now, and how to hold one. */
  const Held = React.createContext<{ down: ReadonlySet<string>; hold: (id: string, on: boolean) => void }>({ down: new Set(), hold: () => {} });

  const idOf = ({ legend, label }: Pick<KeyProps, "legend" | "label">) => (legend ?? label).toLowerCase();

  /** One key: a foot, and a cap that sinks towards it. The whole key is the link. */
  function Key({ label, legend, href, onClick, away, wide = 1, mod, main, icon, after, className }: KeyProps) {
    const { down, hold } = React.useContext(Held);
    const id = idOf({ legend, label });
    const props = {
      "data-key": id,
      "data-down": down.has(id) || undefined,
      "aria-keyshortcuts": legend,
      onPointerDown: () => hold(id, true),
      onPointerUp: () => hold(id, false),
      onPointerLeave: () => hold(id, false),
      onPointerCancel: () => hold(id, false),
      onClick,
      draggable: false,
      className: cn(
        "group group/shelf relative block h-16 w-full min-w-0 cursor-pointer touch-manipulation rounded-[14px] border-0 p-0 text-left text-key-fg no-underline outline-none select-none sm:h-19",
        "bg-linear-to-b from-(--side) to-(--foot) shadow-[0_0_0_1px_var(--edge),0_2px_3px_0_var(--drop),0_6px_9px_-4px_var(--drop)]",
        mod && "[--cap:var(--cap-mod)] [--foot:var(--foot-mod)] [--side:var(--side-mod)]",
        main &&
          "[--cap-on:color-mix(in_oklab,var(--key),black_14%)] [--cap:var(--key)] [--face:linear-gradient(to_bottom,rgb(255_255_255/.16),rgb(24_24_32/.1))] [--foot:color-mix(in_oklab,var(--key),#0b0b2a_42%)] [--ink:var(--key-fg)] [--print:var(--key-fg)] [--shine:rgb(255_255_255/.4)] [--side:color-mix(in_oklab,var(--key),#0b0b2a_18%)]",
        "[-webkit-tap-highlight-color:transparent] focus-visible:shadow-[0_0_0_1px_var(--edge)]",
      ),
    };
    const face = (
      <span
        className={cn(
          "absolute inset-x-[4px] top-[2px] bottom-[9px] flex flex-col justify-between overflow-hidden rounded-[11px] bg-(--cap) px-3 pt-2 pb-1.5 text-(--ink) transition-[translate,background-color] duration-200 ease-[cubic-bezier(.2,0,0,1)] sm:px-3.5 sm:pt-2.5 sm:pb-2",
          // Light from above, and the sides of the dish a little darker than its middle.
          "bg-[linear-gradient(to_right,var(--dish),transparent_14%,transparent_86%,var(--dish)),var(--face)] shadow-[inset_0_1px_0_0_var(--shine),inset_0_-1.5px_0_0_var(--dish),0_1px_2px_0_var(--drop)]",
          "group-hover:translate-y-px group-data-down:!translate-y-[6px] group-data-down:duration-50 group-focus-visible:bg-(--cap-on) motion-reduce:transition-none",
        )}
      >
        <span className="flex min-w-0 items-center gap-2 text-[13px] leading-5 font-medium whitespace-nowrap sm:text-sm">
          {icon}
          <span className="truncate">{label}</span>
        </span>
        <span className="flex h-4 items-center justify-between gap-2 text-xs text-(--print)">
          <span aria-hidden="true" className="max-sm:hidden">
            {legend}
          </span>
          <span className="ml-auto flex items-center tabular-nums max-sm:ml-0">{after ?? (away ? <ArrowRoll to="out" className="size-3.5" /> : null)}</span>
        </span>
      </span>
    );
    return (
      <li style={{ "--w": wide } as React.CSSProperties} className={cn("min-w-0 flex-[var(--w)_1_0]", className)}>
        {!href ? (
          <button type="button" {...props}>
            {face}
          </button>
        ) : away ? (
          <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
            {face}
          </a>
        ) : href.endsWith(".txt") ? (
          <a href={href} {...props}>
            {face}
          </a>
        ) : (
          <Link href={href} {...props}>
            {face}
          </Link>
        )}
      </li>
    );
  }

  const Row = ({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) => (
    <ul aria-label={label} className={cn("m-0 flex list-none gap-1.5 p-0 sm:gap-2", className)}>
      {children}
    </ul>
  );

  /** The number row: pieces people start with. */
  const PIECES = ["button", "dialog", "tabs", "calendar", "data-grid", "voice-orb", "agent-run", "ticket-tear"];
  const LETTER = { component: "C", block: "B", screen: "S", ai: "A" };

  /** Every link at the end of the page is a key. Click it, or press the same key on your own keyboard. */
  function LinkKeyboard() {
    const box = React.useRef<HTMLElement>(null);
    const seen = useInView(box, { amount: 0.6 });
    const [down, setDown] = React.useState<ReadonlySet<string>>(new Set());
    const { dark, set } = useTheme();
    const reduced = useReducedMotion();

    const hold = React.useCallback((id: string, on: boolean) => {
      setDown((all) => {
        if (all.has(id) === on) return all;
        const next = new Set(all);
        if (on) next.add(id);
        else next.delete(id);
        return next;
      });
    }, []);

    // Your own keyboard works too, while this one is in view. It hears a key before the page behind it does.
    React.useEffect(() => {
      if (!seen) return;
      const keyOf = (e: KeyboardEvent) => box.current?.querySelector<HTMLElement>(`[data-key="${CSS.escape(e.key.toLowerCase())}"]`);
      const busy = (e: KeyboardEvent) =>
        e.metaKey || e.ctrlKey || e.altKey || (e.target instanceof HTMLElement && (e.target.isContentEditable || Boolean(e.target.closest("input, textarea, select, [role=dialog], [role=menu]"))));
      let mine: string | null = null;
      const onDown = (e: KeyboardEvent) => {
        const key = busy(e) || e.repeat ? null : keyOf(e);
        if (!key) return;
        mine = key.dataset.key!;
        hold(mine, true);
        pressSound();
        if (e.key.length === 1) e.stopPropagation();
      };
      const onUp = (e: KeyboardEvent) => {
        const id = e.key.toLowerCase();
        hold(id, false);
        if (mine !== id) return;
        mine = null;
        releaseSound();
        // The home key scrolls to the top by itself.
        if (e.key.length === 1) keyOf(e)?.click();
      };
      const clear = () => setDown(new Set());
      window.addEventListener("keydown", onDown, true);
      window.addEventListener("keyup", onUp, true);
      window.addEventListener("blur", clear);
      return () => {
        window.removeEventListener("keydown", onDown, true);
        window.removeEventListener("keyup", onUp, true);
        window.removeEventListener("blur", clear);
        clear();
      };
    }, [hold, seen]);

    return (
      <Held value={React.useMemo(() => ({ down, hold }), [down, hold])}>
        <nav
          ref={box}
          aria-label="Footer"
          className={cn(
            "rounded-[26px] bg-bg p-2 shadow-[inset_0_1px_0_0_var(--shine),inset_0_-3px_0_0_var(--dish),0_0_0_1px_var(--rim),0_2px_4px_0_var(--rim),0_28px_44px_-28px_var(--drop)] sm:rounded-[34px] sm:p-3",
            "[--cap:#ffffff] [--cap-on:#e6e6ec] [--cap-mod:#f0f0f4] [--side:#f3f3f6] [--side-mod:#e2e2e8] [--foot:#d6d6dd] [--foot-mod:#c8c8d1]",
            "[--dish:rgb(24_24_32/.025)] [--drop:rgb(24_24_32/.16)] [--edge:rgb(24_24_32/.09)] [--face:linear-gradient(to_bottom,transparent_40%,rgb(24_24_32/.035))] [--rim:rgb(24_24_32/.07)] [--ink:#1b1b1f] [--print:#6b6b76] [--shine:#fff]",
            "dark:[--cap:#303036] dark:[--cap-on:#45454e] dark:[--cap-mod:#25252a] dark:[--side:#29292e] dark:[--side-mod:#1f1f23] dark:[--foot:#18181b] dark:[--foot-mod:#131315]",
            "dark:[--dish:rgb(0_0_0/.12)] dark:[--drop:rgb(0_0_0/.45)] dark:[--edge:rgb(0_0_0/.5)] dark:[--ink:#ededf0] dark:[--print:#9c9ca7] dark:[--shine:rgb(255_255_255/.1)] dark:[--face:linear-gradient(to_bottom,rgb(255_255_255/.04),rgb(0_0_0/.12))] dark:[--rim:rgb(0_0_0/.4)]",
          )}
        >
          <div className="flex flex-col gap-1.5 rounded-[20px] bg-[#e3e3e8] p-1.5 shadow-[inset_0_2px_5px_0_rgb(24_24_32/.16),inset_0_0_0_1px_rgb(24_24_32/.05)] sm:gap-2 sm:rounded-[23px] sm:p-2 dark:bg-[#0b0b0c] dark:shadow-[inset_0_2px_6px_0_rgb(0_0_0/.8)]">
            <Row label="Pieces to start with" className="max-lg:flex-wrap">
              <Key label="makeui" legend="H" href="/" wide={1.35} mod icon={<LogoMark className="size-4.5 shrink-0" />} className="max-lg:basis-[30%]" />
              {PIECES.map((slug, i) => (
                <Key key={slug} label={getComponentMeta(slug)!.name} legend={String(i + 1)} href={`/components/${slug}`} className="max-lg:basis-[30%]" />
              ))}
            </Row>
            <Row label="Library" className="max-lg:flex-wrap">
              <Key label="Saved" legend="V" href="/saved" wide={1.5} mod className="max-lg:order-last max-lg:basis-full" />
              {LIBRARY.map(({ kind, label, href }) => (
                <Key key={kind} label={label} legend={LETTER[kind]} href={href} wide={2} icon={<ShelfIcon kind={kind} className="size-4 shrink-0 text-(--print) max-sm:hidden" />} after={itemsOf(kind).length} className="max-lg:basis-[40%]" />
              ))}
            </Row>
            <Row label="Project" className="max-lg:flex-wrap">
              <Key label="GitHub" legend="G" href={GITHUB_URL} away wide={2.3} className="max-lg:basis-[40%]" />
              <Key label="MIT license" legend="L" href={`${GITHUB_URL}/blob/main/LICENSE`} away wide={2} className="max-lg:basis-[40%]" />
              <Key label="llms.txt" legend="M" href="/llms.txt" wide={1.6} className="max-lg:basis-[40%]" />
              <Key
                label="Support makeui"
                legend="P"
                href={SUPPORT_URL}
                away
                wide={2.6}
                mod
                className="max-lg:basis-[40%]"
                after={
                  <HeartIcon
                    weight="bold"
                    aria-hidden="true"
                    className="size-4 transition-[fill,scale,color] duration-200 group-hover:scale-115 group-hover:fill-rose-500 group-hover:text-rose-500 motion-reduce:transition-none"
                  />
                }
              />
            </Row>
            <Row label="This page">
              <Key label="Theme" legend="T" onClick={() => set(!dark)} wide={2} mod after={dark ? <MoonIcon weight="fill" className="size-4" /> : <SunIcon weight="fill" className="size-4" />} />
              <Key label="Browse the library" href="/components" wide={6.5} main after={<ArrowRoll />} className="max-sm:flex-[3.4_1_0]" />
              <Key label="Top" legend="Home" onClick={() => window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" })} wide={2} mod after={<ArrowUpIcon weight="bold" className="size-4" />} />
            </Row>
          </div>
        </nav>
      </Held>
    );
  }

  export function SiteFooter() {
    return (
      <footer className="mt-auto">
        <Container className="pt-16 pb-8 sm:pt-20">
          <LinkKeyboard />
          <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-2 text-sm text-muted sm:px-4">
            <p className="m-0">© 2026 makeui. {COMPONENTS_CATALOG.length} React pieces for Tailwind CSS.</p>
            <PageViews />
          </div>
        </Container>
      </footer>
    );
  }
