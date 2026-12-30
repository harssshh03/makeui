export interface Glide {
  /** Length of the path. */
  total: number;
  /** How far along the path you are when it first reaches this height. */
  at: (y: number) => number;
  /** Fly to this far along. The second argument skips the flight. */
  go: (length: number, jump?: boolean) => void;
  /** The spot this far along the path. */
  point: (length: number) => readonly [x: number, y: number];
  stop: () => void;
}

/**
 * Flies something along a path that only ever goes down. It follows like a damped spring, banks into the bends,
 * turns round on the way back up and faces forward again at the start.
 */
export function glide(
  path: SVGPathElement,
  /** Moved to the spot. */
  spot: HTMLElement | null,
  /** Turned to point the way it flies. The angle is also kept in `data-turn`. */
  nose: HTMLElement | null,
  {
    every = 1,
    pull = 7,
    onMove,
  }: {
    /** Pixels between two points that are read from the path. */
    every?: number;
    /** Higher follows closer. */
    pull?: number;
    onMove?: (length: number, x: number, y: number) => void;
  } = {},
): Glide {
  const total = path.getTotalLength();
  // Read the path once. After that a frame is only arithmetic.
  const points = Array.from({ length: Math.ceil(total / every) + 1 }, (_, i) => path.getPointAtLength(Math.min(total, i * every)));
  const point = (s: number) => {
    const k = s / every;
    const i = Math.max(0, Math.min(points.length - 2, Math.floor(k)));
    const [a, b] = [points[i]!, points[i + 1] ?? points[i]!];
    return [a.x + (b.x - a.x) * (k - i), a.y + (b.y - a.y) * (k - i)] as const;
  };

  let goal = 0;
  let at = -1;
  let speed = 0;
  let up = false;
  let turn = 90;
  /** How far it leans over, in a bend. */
  let bank = 0;
  let frame = 0;
  let before = 0;

  /** Which way the path runs here, or the other way when going back up. */
  const heading = () => {
    const [ax, ay] = point(at - 4);
    const [bx, by] = point(at + 4);
    return (Math.atan2(by - ay, bx - ax) * 180) / Math.PI + (up ? 180 : 0);
  };
  const draw = () => {
    const [x, y] = point(at);
    if (spot) spot.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    if (nose) {
      nose.style.transform = `perspective(80px) rotate(${turn.toFixed(2)}deg) rotateX(${bank.toFixed(1)}deg)`;
      nose.dataset.turn = turn.toFixed(1);
    }
    onMove?.(Math.max(0, at), x, y);
  };
  // The exact motion of a damped spring, so it glides the same on a slow and on a fast screen.
  const step = (now: number) => {
    // After a slow frame it carries on from where it was, it never leaps.
    const dt = Math.min(0.034, Math.max(0.001, (now - before) / 1000));
    before = now;
    const gap = at - goal;
    const push = speed + pull * gap;
    const fade = Math.exp(-pull * dt);
    at = goal + (gap + push * dt) * fade;
    speed = (speed - pull * push * dt) * fade;
    // Back at the start it turns round, ready to go again.
    if (Math.abs(speed) > 6) up = speed < 0 && goal > 0;
    // Turn the short way, a little behind the path, so bends feel banked.
    const off = ((((heading() - turn + 180) % 360) + 360) % 360) - 180;
    turn += off * (1 - Math.exp(-9 * dt));
    bank += (Math.max(-52, Math.min(52, off * 1.7)) - bank) * (1 - Math.exp(-8 * dt));
    const moving = Math.abs(goal - at) > 0.02 || Math.abs(speed) > 0.2 || Math.abs(off) > 0.3 || Math.abs(bank) > 0.6;
    if (!moving) {
      at = goal;
      speed = 0;
      bank = 0;
    }
    draw();
    frame = moving ? requestAnimationFrame(step) : 0;
  };

  return {
    total,
    point,
    at: (y) => {
      const i = points.findIndex((p) => p.y >= y);
      return i < 0 ? total : i * every;
    },
    go: (length, jump = false) => {
      goal = length;
      if (at < 0 || jump) {
        at = goal;
        speed = 0;
        turn = heading();
        draw();
      } else if (!frame) {
        before = performance.now();
        frame = requestAnimationFrame(step);
      }
    },
    stop: () => cancelAnimationFrame(frame),
  };
}
