const COLORS = ["#ef4444", "#f59e0b", "#22c55e", "#3b82f6", "#ec4899"];
const COUNT = 16;

const css = `
@keyframes xl-twinkle{0%,100%{opacity:.55;transform:scale(.9)}50%{opacity:1;transform:scale(1.15)}}
@keyframes xl-shine{0%,100%{filter:brightness(.85) saturate(.95)}50%{filter:brightness(1.2) saturate(1.15)}}
.xl-glow{animation:xl-twinkle 2.6s ease-in-out infinite}
.xl-bulb{animation:xl-shine 2.6s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.xl-glow,.xl-bulb{animation:none!important}}
`;

/** A string of round glass fairy lights hung across the dotted band at the top. */
export function SantaLights() {
  return (
    <div
      aria-hidden="true"
      className="xmas-only pointer-events-none absolute inset-x-0 top-0 h-16 overflow-visible sm:h-[72px]"
    >
      <style>{css}</style>

      <div className="flex">
        {Array.from({ length: COUNT }, (_, i) => {
          const color = COLORS[i % COLORS.length];
          const delay = `${(i * 0.37) % 2.6}s`;

          return (
            <div key={i} className="relative h-16 min-w-0 flex-1 sm:h-[72px]">
              <svg
                viewBox="0 0 100 20"
                preserveAspectRatio="none"
                className="absolute inset-x-0 top-0 h-5 w-full overflow-visible text-foreground/45"
              >
                <path
                  d="M0 2 Q50 16 100 2"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>

              <div className="absolute top-[8px] left-1/2 flex -translate-x-1/2 flex-col items-center">
                <span className="h-[5px] w-[6px] rounded-t-[1.5px] bg-gradient-to-b from-neutral-500 to-neutral-800 sm:w-[7px]" />

                <div className="relative -mt-px">
                  <span
                    className="xl-glow absolute -inset-2.5 rounded-full"
                    style={{
                      background: `radial-gradient(circle, ${color} 0%, transparent 68%)`,
                      animationDelay: delay,
                    }}
                  />
                  <span
                    className="xl-bulb relative block h-[15px] w-3 rounded-[50%_50%_50%_50%/45%_45%_55%_55%] sm:h-[17px] sm:w-[14px]"
                    style={{
                      background: `radial-gradient(circle at 35% 28%, rgba(255,255,255,.95) 0, rgba(255,255,255,0) 26%), radial-gradient(circle at 50% 60%, ${color} 35%, ${color} 70%)`,
                      boxShadow: `inset -2px -3px 5px rgba(0,0,0,.3), inset 1px 1px 3px rgba(255,255,255,.35), 0 0 8px 1px ${color}`,
                      animationDelay: delay,
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
