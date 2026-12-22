"use client";

import * as React from "react";
import { useTheme } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

const PULL_THRESHOLD = 42;
const MAX_PULL = 86;

export interface PullCordThemeToggleProps {
  /** Optional override for isolated demos. Defaults to MakeUI's global theme. */
  dark?: boolean;
  onToggle?: () => void;
  /** Resting cord length in pixels. */
  cordLength?: number;
  showHint?: boolean;
  className?: string;
}

/**
 * Hanging pull-cord theme toggle with:
 * - Flush rounded ceiling mount cap (no top ring)
 * - Continuous subtle braided cord with soft shading (no dashed line)
 * - Solid teardrop bead handle with highlight, bottom shade, and drop shadow (no slot)
 * - 60fps direct-SVG spring physics, gentle idle sway, hover lift, grab cursor, zero blue flash
 */
export function PullCordThemeToggle({
  dark: controlledDark,
  onToggle,
  cordLength = 152,
  showHint = true,
  className,
}: PullCordThemeToggleProps) {
  const uid = React.useId().replace(/:/g, "");
  const globalTheme = useTheme();
  const isDark = controlledDark ?? globalTheme.dark;
  const toggleRef = React.useRef<() => void>(() => {});

  React.useEffect(() => {
    toggleRef.current = () => {
      if (onToggle) onToggle();
      else globalTheme.set(!globalTheme.dark);
    };
  }, [globalTheme, onToggle]);

  const anchorX = 64;
  const anchorY = 6; // Sits flush inside the bottom of the ceiling mount cap
  const svgWidth = 128;
  const svgHeight = cordLength + MAX_PULL + 42;

  const cordBaseRef = React.useRef<SVGPathElement>(null);
  const cordTwistRef = React.useRef<SVGPathElement>(null);
  const knobGroupRef = React.useRef<SVGGElement>(null);
  const hitRef = React.useRef<HTMLButtonElement>(null);

  const phys = React.useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    targetX: 0,
    targetY: 0,
    hovered: false,
    dragging: false,
    startX: 0,
    startY: 0,
    maxPull: 0,
    switchedThisPull: false,
    rafId: 0,
    lastTime: 0,
    idlePhase: 0,
  });

  const paint = React.useCallback(() => {
    const p = phys.current;
    const tipX = anchorX + p.x;
    const tipY = cordLength + p.y;
    const ctrlX = anchorX + p.x * 0.28;
    const ctrlY = anchorY + (tipY - anchorY) * 0.56;
    const d = `M ${anchorX} ${anchorY} Q ${ctrlX.toFixed(2)} ${ctrlY.toFixed(2)} ${tipX.toFixed(2)} ${tipY.toFixed(2)}`;

    cordBaseRef.current?.setAttribute("d", d);
    cordTwistRef.current?.setAttribute("d", d);

    const angle =
      Math.atan2(tipX - ctrlX, Math.max(20, tipY - ctrlY)) * (180 / Math.PI) * -0.85;
    knobGroupRef.current?.setAttribute(
      "transform",
      `translate(${tipX.toFixed(2)} ${tipY.toFixed(2)}) rotate(${angle.toFixed(2)})`,
    );

    if (hitRef.current) {
      hitRef.current.style.left = `${tipX}px`;
      hitRef.current.style.top = `${tipY}px`;
    }
  }, [cordLength]);

  const stepRef = React.useRef<(now: number) => void>(() => {});
  const step = React.useCallback(
    (now: number) => {
      const p = phys.current;
      const dt = p.lastTime ? Math.min(0.032, (now - p.lastTime) / 1000) : 0.016;
      p.lastTime = now;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        p.x = p.targetX;
        p.y = p.targetY;
        p.vx = 0;
        p.vy = 0;
        paint();
        p.rafId = 0;
        return;
      }

      // Gentle ambient idle sway when resting
      let goalX = p.targetX;
      const goalY = p.dragging ? p.targetY : p.hovered ? -5 : p.targetY;
      if (!p.dragging) {
        p.idlePhase += dt * 1.45;
        goalX = p.targetX + Math.sin(p.idlePhase) * 2.2;
      }

      const ky = p.dragging ? 420 : 280;
      const dy = p.dragging ? 32 : 12;
      const kx = p.dragging ? 260 : 120;
      const dx = p.dragging ? 24 : 5.4;

      const ay = (goalY - p.y) * ky - p.vy * dy;
      const ax = (goalX - p.x) * kx - p.vx * dx;

      p.vy += ay * dt;
      p.vx += ax * dt;
      p.y += p.vy * dt;
      p.x += p.vx * dt;

      paint();
      p.rafId = requestAnimationFrame(stepRef.current);
    },
    [paint],
  );

  React.useEffect(() => {
    stepRef.current = step;
  }, [step]);

  const ensureLoop = React.useCallback(() => {
    const p = phys.current;
    if (!p.rafId) {
      p.lastTime = performance.now();
      p.rafId = requestAnimationFrame(step);
    }
  }, [step]);

  React.useEffect(() => {
    const p = phys.current;
    paint();
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      ensureLoop();
    }
    return () => {
      if (p.rafId) cancelAnimationFrame(p.rafId);
      p.rafId = 0;
    };
  }, [paint, ensureLoop]);

  const release = (cancelled = false) => {
    const p = phys.current;
    if (!p.dragging) return;
    p.dragging = false;

    const wasQuickTap = p.maxPull < 6;
    const shouldToggle =
      !cancelled && !p.switchedThisPull && (wasQuickTap || p.y >= PULL_THRESHOLD);
    if (shouldToggle) {
      toggleRef.current();
    }

    p.targetX = 0;
    p.targetY = 0;
    const dir = p.x >= 0 ? -1 : 1;
    p.vx += dir * (wasQuickTap ? 140 : 210);
    p.switchedThisPull = false;
    p.maxPull = 0;
    ensureLoop();
  };

  const capGradId = `${uid}-cap`;
  const beadGradId = `${uid}-bead`;
  const beadShadowId = `${uid}-shadow`;

  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-between select-none",
        className,
      )}
      style={{ WebkitTapHighlightColor: "transparent" }}
    >
      <div
        className="relative w-[128px] overflow-visible"
        style={{ height: cordLength + 54 }}
      >
        <svg
          width={svgWidth}
          height={svgHeight}
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="pointer-events-none block overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={capGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" className="[stop-color:#4b4e57] dark:[stop-color:#5a5e69]" />
              <stop offset="100%" className="[stop-color:#1f2127] dark:[stop-color:#262932]" />
            </linearGradient>
            <radialGradient id={beadGradId} cx="35%" cy="28%" r="72%">
              <stop offset="0%" className="[stop-color:#686d79] dark:[stop-color:#ffffff]" />
              <stop offset="48%" className="[stop-color:#2e3138] dark:[stop-color:#d8dde6]" />
              <stop offset="100%" className="[stop-color:#111317] dark:[stop-color:#8f98a8]" />
            </radialGradient>
            <filter id={beadShadowId} x="-60%" y="-40%" width="220%" height="220%">
              <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#000000" floodOpacity="0.28" />
            </filter>
          </defs>

          {/* Flush ceiling mount cap — shallow rounded dome sitting on top edge, no ring */}
          <path
            d={`M ${anchorX - 11} 0 H ${anchorX + 11} Q ${anchorX + 11} 8 ${anchorX + 5} 8.5 H ${anchorX - 5} Q ${anchorX - 11} 8 ${anchorX - 11} 0 Z`}
            fill={`url(#${capGradId})`}
            filter={`url(#${beadShadowId})`}
          />

          {/* Real continuous cord with soft shading */}
          <path
            ref={cordBaseRef}
            d={`M ${anchorX} ${anchorY} Q ${anchorX} ${cordLength * 0.56} ${anchorX} ${cordLength}`}
            fill="none"
            className="stroke-[#2c2f36] dark:stroke-[#c7cdd8]"
            strokeWidth="2.6"
            strokeLinecap="round"
          />

          {/* Subtle twisted sheen along the cord (never dashed holes) */}
          <path
            ref={cordTwistRef}
            d={`M ${anchorX} ${anchorY} Q ${anchorX} ${cordLength * 0.56} ${anchorX} ${cordLength}`}
            fill="none"
            className="stroke-white/25 dark:stroke-white/45"
            strokeWidth="0.9"
            strokeLinecap="round"
          />

          {/* Solid teardrop/bead handle — zero slot, highlight + bottom shade + drop shadow */}
          <g
            ref={knobGroupRef}
            transform={`translate(${anchorX} ${cordLength}) rotate(0)`}
            filter={`url(#${beadShadowId})`}
          >
            {/* Seamless brass/metal collar joining cord to handle */}
            <rect
              x="-2.4"
              y="-2"
              width="4.8"
              height="4"
              rx="1.2"
              className="fill-[#4e525c] dark:fill-[#b5bcc8]"
            />
            {/* Solid teardrop bead body */}
            <path
              d="M 0 1 C 3.4 2.5 7 9.5 7 15 C 7 19.6 3.9 22.8 0 22.8 C -3.9 22.8 -7 19.6 -7 15 C -7 9.5 -3.4 2.5 0 1 Z"
              fill={`url(#${beadGradId})`}
            />
            {/* Subtle specular top-left sheen */}
            <ellipse
              cx="-2.3"
              cy="12"
              rx="1.35"
              ry="3.6"
              transform="rotate(-14 -2.3 12)"
              className="fill-white/35 dark:fill-white/75"
            />
          </g>
        </svg>

        {/* Clean invisible hitbox — zero blue focus flash on pull */}
        <button
          ref={hitRef}
          type="button"
          role="switch"
          draggable={false}
          aria-checked={isDark}
          aria-label={isDark ? "Pull for light" : "Pull for dark"}
          onPointerEnter={() => {
            phys.current.hovered = true;
            ensureLoop();
          }}
          onPointerLeave={() => {
            phys.current.hovered = false;
            ensureLoop();
          }}
          onPointerDown={(e) => {
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            const p = phys.current;
            p.dragging = true;
            p.startX = e.clientX;
            p.startY = e.clientY;
            p.maxPull = 0;
            p.switchedThisPull = false;
            ensureLoop();
          }}
          onPointerMove={(e) => {
            const p = phys.current;
            if (!p.dragging) return;
            const dy = Math.max(-8, Math.min(MAX_PULL, e.clientY - p.startY));
            const dx = Math.max(-36, Math.min(36, (e.clientX - p.startX) * 0.65));
            p.maxPull = Math.max(p.maxPull, Math.abs(dy));
            p.targetY = dy;
            p.targetX = dx;
            if (dy >= PULL_THRESHOLD && !p.switchedThisPull) {
              p.switchedThisPull = true;
              toggleRef.current();
            }
            ensureLoop();
          }}
          onPointerUp={() => release(false)}
          onPointerCancel={() => release(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
              e.preventDefault();
              const p = phys.current;
              toggleRef.current();
              if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                p.y = PULL_THRESHOLD * 0.7;
                p.vy = -120;
                p.vx = 180;
                ensureLoop();
              }
            }
          }}
          style={{
            left: `${anchorX}px`,
            top: `${cordLength}px`,
            transform: "translate(-50%, -4px)",
            WebkitTapHighlightColor: "transparent",
          }}
          className="absolute size-12 cursor-grab touch-none rounded-full border-0 bg-transparent p-0 outline-none select-none focus:outline-none focus:ring-0 focus-visible:ring-2 focus-visible:ring-fg/25 active:cursor-grabbing"
        />
      </div>

      {showHint ? (
        <span className="mt-2 text-xs font-medium text-muted select-none">
          {isDark ? "Pull for light" : "Pull for dark"}
        </span>
      ) : null}
    </div>
  );
}
