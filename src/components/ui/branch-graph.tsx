"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { GitBranchIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

export type CommitGraphMode = "before" | "merge" | "rebase" | "squash";

export interface Commit {
  id: string;
  message: string;
  author: string;
  time: string;
  /** "base" is the target branch, "topic" is the branch being merged. */
  branch: "base" | "topic";
  additions?: number;
  deletions?: number;
}

/** Newest first. */
export const DEFAULT_COMMITS: Commit[] = [
  { id: "7be41c2", message: "Add toast undo action", author: "Asha", time: "1h ago", branch: "topic", additions: 96, deletions: 12 },
  { id: "c19a0f4", message: "Bump motion to latest", author: "Dev", time: "3h ago", branch: "base", additions: 4, deletions: 4 },
  { id: "3d8e55a", message: "Stack toasts with spring", author: "Asha", time: "Yesterday", branch: "topic", additions: 143, deletions: 38 },
  { id: "a02f9bd", message: "Fix dock focus ring", author: "Mira", time: "Yesterday", branch: "base", additions: 11, deletions: 6 },
  { id: "f5c7710", message: "Scaffold toast component", author: "Asha", time: "2d ago", branch: "topic", additions: 210, deletions: 0 },
  { id: "91b6e3c", message: "Release v1.4", author: "Dev", time: "3d ago", branch: "base", additions: 2, deletions: 1 },
];

interface Row extends Commit {
  lane: 0 | 1;
  pill?: string;
}

const ROW = 40;
const LANE_X = [14, 34] as const;
const MODES: CommitGraphMode[] = ["before", "merge", "rebase", "squash"];

function buildRows(commits: Commit[], mode: CommitGraphMode, base: string, topic: string): Row[] {
  const topicCommits = commits.filter((c) => c.branch === "topic");
  const baseCommits = commits.filter((c) => c.branch === "base");
  const withPills = (rows: Row[]) => {
    const seen = new Set<string>();
    return rows.map((r) => {
      if (r.pill || seen.has(r.branch)) return r;
      seen.add(r.branch);
      return { ...r, pill: r.branch === "base" ? base : topic };
    });
  };
  const asRow = (c: Commit): Row => ({ ...c, lane: c.branch === "topic" ? 1 : 0 });

  if (mode === "rebase") {
    return withPills([
      ...topicCommits.map((c) => ({ ...c, lane: 0 as const })),
      ...baseCommits.map(asRow),
    ]);
  }
  if (mode === "squash") {
    const squashed: Row = {
      id: "squash1",
      message: `Squashed ${topicCommits.length} commits from ${topic}`,
      author: topicCommits[0]?.author ?? "You",
      time: "Just now",
      branch: "base",
      lane: 0,
      pill: base,
      additions: topicCommits.reduce((n, c) => n + (c.additions ?? 0), 0),
      deletions: topicCommits.reduce((n, c) => n + (c.deletions ?? 0), 0),
    };
    return [squashed, ...baseCommits.map(asRow)];
  }
  if (mode === "merge") {
    const merge: Row = {
      id: "merge01",
      message: `Merge ${topic} into ${base}`,
      author: "You",
      time: "Just now",
      branch: "base",
      lane: 0,
      pill: base,
    };
    return [merge, ...withPills(commits.map(asRow)).map((r) => (r.pill === base ? { ...r, pill: undefined } : r))];
  }
  return withPills(commits.map(asRow));
}

const y = (i: number) => i * ROW + ROW / 2;

function buildPaths(rows: Row[], mode: CommitGraphMode) {
  const indices = (lane: 0 | 1) => rows.flatMap((r, i) => (r.lane === lane ? [i] : []));
  const baseIdx = indices(0);
  const topicIdx = indices(1);
  const first = baseIdx[0] ?? 0;
  const last = baseIdx[baseIdx.length - 1] ?? 0;
  const paths = [{ key: "base", color: "#6c70f1", d: `M ${LANE_X[0]} ${y(first)} L ${LANE_X[0]} ${y(last)}` }];
  const top = topicIdx[0];
  const bottom = topicIdx[topicIdx.length - 1];
  if (top !== undefined && bottom !== undefined) {
    const join = y(last);
    let d = `M ${LANE_X[1]} ${y(top)} L ${LANE_X[1]} ${join - ROW} C ${LANE_X[1]} ${join - ROW / 2} ${LANE_X[0]} ${join - ROW / 2} ${LANE_X[0]} ${join}`;
    if (mode === "merge") {
      d = `M ${LANE_X[0]} ${y(0)} C ${LANE_X[0]} ${y(0) + ROW / 2} ${LANE_X[1]} ${y(0) + ROW / 2} ${LANE_X[1]} ${y(top)} ${d.replace(/^M \S+ \S+/, "")}`;
    }
    paths.push({ key: "topic", color: "#f06449", d });
  }
  return paths;
}

export interface BranchGraphProps {
  commits?: Commit[];
  title?: string;
  baseBranch?: string;
  topicBranch?: string;
  mode?: CommitGraphMode;
  onModeChange?: (mode: CommitGraphMode) => void;
  className?: string;
}

export function BranchGraph({
  commits = DEFAULT_COMMITS,
  title = "Toast notifications",
  baseBranch = "main",
  topicBranch = "feat/toast",
  mode: controlled,
  onModeChange,
  className,
}: BranchGraphProps) {
  const reduced = useReducedMotion();
  const id = React.useId();
  const [inner, setInner] = React.useState<CommitGraphMode>("before");
  const [hovered, setHovered] = React.useState<string | null>(null);
  const mode = controlled ?? inner;
  const rows = buildRows(commits, mode, baseBranch, topicBranch);
  const paths = buildPaths(rows, mode);
  const count = commits.filter((c) => c.branch === "topic").length;
  const spring = reduced ? { duration: 0 } : ({ type: "spring", stiffness: 320, damping: 32 } as const);
  const summary: Record<CommitGraphMode, string> = {
    before: `${topicBranch} has ${count} commits that are not on ${baseBranch}.`,
    merge: `A merge commit brings both lines of history into ${baseBranch}.`,
    rebase: `${count} commits replayed on top of ${baseBranch}. History stays in one line.`,
    squash: `${count} commits become one commit on ${baseBranch}.`,
  };

  return (
    <div className={cn("w-full max-w-2xl rounded-2xl bg-bg p-3 text-left shadow-[var(--shadow-tactile-surface)]", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-3">
        <p className="flex items-center gap-2 text-sm font-semibold text-fg">
          <GitBranchIcon weight="bold" className="size-4 text-muted-foreground" aria-hidden="true" />
          {title}
        </p>
        <div role="group" aria-label="Merge strategy" className="flex rounded-[10px] bg-accent p-[3px]">
          {MODES.map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => {
                setInner(m);
                setHovered(null);
                onModeChange?.(m);
              }}
              className={cn("relative cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-medium capitalize", mode === m ? "text-fg" : "text-muted-foreground hover:text-fg")}
            >
              {mode === m && (
                <motion.span layoutId={`${id}-tab`} transition={spring} className="absolute inset-0 rounded-[7px] bg-bg shadow-[var(--shadow-tactile-surface)] dark:bg-line-strong" />
              )}
              <span className="relative">{m}</span>
            </button>
          ))}
        </div>
      </div>

      <motion.div
        className="relative"
        initial={false}
        animate={{ height: rows.length * ROW }}
        transition={spring}
        onPointerLeave={() => setHovered(null)}
      >
        <svg width="48" height={rows.length * ROW} className="absolute top-0 left-0" aria-hidden="true">
          {paths.map((p) => (
            <motion.path
              key={`${mode}-${p.key}`}
              d={p.d}
              fill="none"
              stroke={p.color}
              strokeWidth="1.75"
              initial={reduced ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          ))}
        </svg>
        <ul className="m-0 list-none p-0">
          <AnimatePresence initial={false}>
            {rows.map((row, i) => (
              <motion.li
                key={row.id}
                initial={{ opacity: 0, y: i * ROW }}
                animate={{ opacity: hovered && hovered !== row.id ? 0.4 : 1, y: i * ROW }}
                exit={{ opacity: 0 }}
                transition={spring}
                tabIndex={0}
                onPointerEnter={() => setHovered(row.id)}
                onFocus={() => setHovered(row.id)}
                onBlur={() => setHovered(null)}
                style={{ height: ROW }}
                className={cn("absolute inset-x-0 top-0 flex items-center gap-3 rounded-lg pr-3 pl-12", hovered === row.id && "z-20 bg-surface")}
              >
                <motion.span
                  aria-hidden="true"
                  initial={false}
                  animate={{ x: LANE_X[row.lane] - 5 }}
                  transition={spring}
                  className="absolute left-0 size-2.5 rounded-full ring-2 ring-bg"
                  style={{ background: row.lane ? "#f06449" : "#6c70f1" }}
                />
                <span className="min-w-0 flex-1 truncate text-[13px] text-fg">{row.message}</span>
                {row.pill && (
                  <span className="hidden rounded-full bg-bg px-2 py-0.5 font-mono text-[11px] text-body sm:inline">{row.pill}</span>
                )}
                <span className="hidden font-mono text-[11px] text-muted-foreground sm:inline">{row.id}</span>
                <span className="w-16 text-right text-[11px] text-muted-foreground">{row.time}</span>
                {hovered === row.id && (
                  <span className={cn("pointer-events-none absolute left-12 z-30 flex items-center gap-3 rounded-lg bg-bg px-3 py-2 text-[11px] whitespace-nowrap shadow-[var(--shadow-tactile-raised)]", i > rows.length - 3 ? "bottom-9" : "top-9")}>
                    <span className="font-semibold text-fg">{row.author}</span>
                    <span className="text-emerald-600">+{row.additions ?? 0}</span>
                    <span className="text-red-600">−{row.deletions ?? 0}</span>
                  </span>
                )}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </motion.div>
      <p className="px-1 pt-3 text-xs text-muted-foreground" aria-live="polite">{summary[mode]}</p>
    </div>
  );
}
