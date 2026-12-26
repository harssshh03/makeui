"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

const CITIES = [
  { name: "Austin", code: "US", x: 119, y: 83 },
  { name: "New York", code: "US", x: 153, y: 67 },
  { name: "Rio de Janeiro", code: "BR", x: 198, y: 166 },
  { name: "Paris", code: "FR", x: 263, y: 54 },
  { name: "Stockholm", code: "SE", x: 286, y: 38 },
  { name: "Bengaluru", code: "IN", x: 372, y: 110 },
  { name: "Tokyo", code: "JP", x: 462, y: 75 },
] as const;

/* SVG flags: emoji flags render as two letters on Windows. */
const FLAGS: Record<string, React.ReactNode> = {
  US: (
    <>
      <path fill="#fff" d="M0 0h30v20H0z" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <path key={i} fill="#b22234" d={`M0 ${i * 3.08}h30v1.54H0z`} />
      ))}
      <path fill="#3c3b6e" d="M0 0h14v10.8H0z" />
      {[3, 7, 11].map((x) =>
        [3, 7].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="1" fill="#fff" />),
      )}
    </>
  ),
  BR: (
    <>
      <path fill="#009b3a" d="M0 0h30v20H0z" />
      <path fill="#fedf00" d="M15 2l12 8-12 8-12-8z" />
      <circle cx="15" cy="10" r="4.5" fill="#002776" />
    </>
  ),
  FR: (
    <>
      <path fill="#fff" d="M0 0h30v20H0z" />
      <path fill="#0055a4" d="M0 0h10v20H0z" />
      <path fill="#ef4135" d="M20 0h10v20H20z" />
    </>
  ),
  SE: (
    <>
      <path fill="#006aa7" d="M0 0h30v20H0z" />
      <path fill="#fecc00" d="M9 0h4v20H9zM0 8h30v4H0z" />
    </>
  ),
  IN: (
    <>
      <path fill="#fff" d="M0 0h30v20H0z" />
      <path fill="#f93" d="M0 0h30v6.7H0z" />
      <path fill="#138808" d="M0 13.3h30V20H0z" />
      <circle cx="15" cy="10" r="2.6" fill="none" stroke="#008" strokeWidth=".8" />
    </>
  ),
  JP: (
    <>
      <path fill="#fff" d="M0 0h30v20H0z" />
      <circle cx="15" cy="10" r="6" fill="#bc002d" />
    </>
  ),
};

function Flag({ code }: { code: string }) {
  return (
    <svg
      viewBox="0 0 30 20"
      role="img"
      aria-label={code}
      className="h-3 w-[18px] shrink-0 overflow-hidden rounded-[2px] shadow-[0_0_0_1px_rgb(0_0_0/.12)] dark:shadow-[0_0_0_1px_rgb(255_255_255/.14)]"
    >
      {FLAGS[code]}
    </svg>
  );
}

/* Equirectangular run-length encoded dotted continents [y, xStart, count], step=9 */
const LAND: [number, number, number][] = [
  [8,179,6], [17,170,7], [17,386,4], [26,26,12], [26,179,5], [26,287,4],
  [26,341,18], [35,26,13], [35,188,2], [35,278,25], [44,26,1], [44,71,12],
  [44,260,1], [44,278,23], [53,80,11], [53,260,23], [62,89,9], [62,260,5],
  [62,332,14], [62,467,1], [71,89,8], [71,251,1], [71,296,1], [71,332,13],
  [80,98,6], [80,251,4], [80,314,2], [80,341,11], [80,449,1], [89,98,3],
  [89,143,1], [89,242,11], [89,350,10], [98,116,1], [98,242,12], [98,368,6],
  [107,134,1], [107,242,11], [107,368,2], [107,404,2], [116,143,4], [116,242,10],
  [116,404,2], [125,152,4], [125,278,6], [134,152,6], [134,278,5], [143,152,7],
  [143,278,5], [152,161,5], [152,287,4], [152,449,2], [161,161,5], [161,287,3],
  [161,431,5], [170,161,4], [170,287,3], [170,431,6], [179,161,3], [179,287,2],
  [179,431,6], [188,161,2], [188,467,1], [188,512,1], [197,161,1], [206,161,1],
];

const PAGES = [
  ["/pricing", 26],
  ["/docs/quickstart", 24],
  ["/", 17],
  ["/changelog", 15],
] as const;

export interface LiveVisitorMapProps {
  className?: string;
}

export function LiveVisitorMap({ className }: LiveVisitorMapProps) {
  const rm = useReducedMotion();
  const [tick, setTick] = React.useState(0);

  React.useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 2400);
    return () => clearInterval(id);
  }, []);

  const at = (n: number) =>
    CITIES[(((tick - n) % CITIES.length) + CITIES.length) % CITIES.length]!;
  const now = at(0);

  return (
    <div
      className={cn(
        "w-full max-w-2xl rounded-2xl border border-line bg-bg p-5 text-fg shadow-[var(--shadow-tactile-surface)]",
        className,
      )}
    >
      <div className="mb-3 flex items-center justify-between gap-2 text-xs">
        <p className="flex items-baseline gap-1.5">
          <span className="text-xl font-semibold tabular-nums text-fg">
            {128 + ((tick * 3) % 11)}
          </span>
          <span className="text-muted">people online</span>
        </p>
        <span className="flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 font-medium text-fg">
          <Flag code={now.code} />
          {now.name}
        </span>
      </div>

      <svg
        viewBox="0 0 520 220"
        className="w-full rounded-xl border border-line bg-surface/55"
        aria-label="Simulated visitor map"
      >
        {LAND.map(([y, x, n]) =>
          Array.from({ length: n }, (_, i) => (
            <circle
              key={`${x}-${y}-${i}`}
              cx={x + i * 9}
              cy={y}
              r="1.9"
              className="fill-fg/22"
            />
          )),
        )}

        {CITIES.map((c) => (
          <circle
            key={c.name}
            cx={c.x}
            cy={c.y}
            r="3.2"
            className={c === now ? "fill-emerald-500" : "fill-fg/45"}
          />
        ))}

        {!rm ? (
          <motion.circle
            key={tick}
            cx={now.x}
            cy={now.y}
            className="fill-none stroke-emerald-500"
            strokeWidth="1.5"
            initial={{ r: 4, opacity: 1 }}
            animate={{ r: 20, opacity: 0 }}
            transition={{ duration: 1.4 }}
          />
        ) : null}

        <svg x={now.x - 10} y={now.y - 22} width="20" height="13.3" viewBox="0 0 30 20">
          {FLAGS[now.code]}
        </svg>
      </svg>

      <div className="mt-4 grid gap-4 text-xs sm:grid-cols-2">
        <ul className="space-y-2">
          {PAGES.map(([path, v]) => (
            <li
              key={path}
              className="relative flex justify-between overflow-hidden rounded-md border border-line bg-surface/55 px-2.5 py-1.5 font-mono"
            >
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 bg-emerald-500/15"
                style={{ width: `${v * 3}%` }}
              />
              <span className="relative text-fg">{path}</span>
              <span className="relative tabular-nums text-muted">{v}</span>
            </li>
          ))}
        </ul>

        <ul className="space-y-2">
          {[0, 1, 2, 3].map((n) => (
            <motion.li
              layout={!rm}
              key={tick - n}
              initial={rm ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 py-1"
            >
              <Flag code={at(n).code} />
              <span className="truncate text-fg">Signed up · {at(n).name}</span>
              <span className="ml-auto shrink-0 font-mono tabular-nums text-muted">
                {n ? `${n * 2}s` : "now"}
              </span>
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  );
}