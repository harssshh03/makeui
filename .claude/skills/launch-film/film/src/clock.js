// Goes into the page before anything else. Until freeze() it changes nothing. After that the time stands still, and only
// step() moves it, so every frame can take as long as it needs and still shows the right moment.
(() => {
  const raf = window.requestAnimationFrame.bind(window);
  const later = window.setTimeout.bind(window);
  const clear = window.clearTimeout.bind(window);
  const clock = performance.now.bind(performance);
  const Day = Date;
  const shift = Day.now() - clock();
  let frozen = false;
  let now = 0;
  let last = 0;
  const frames = new Map();
  const timers = new Map();
  /** Handles given out before the freeze, with the real one behind them. */
  const real = new Map();
  const time = () => (frozen ? now : clock());

  performance.now = time;
  window.Date = class extends Day {
    constructor(...all) {
      if (all.length) super(...all);
      else super(Math.round(shift + time()));
    }
    static now() {
      return Math.round(shift + time());
    }
  };
  window.requestAnimationFrame = (call) => {
    const id = ++last;
    if (frozen) frames.set(id, call);
    else
      real.set(id, raf((t) => {
        if (!real.delete(id)) return;
        if (frozen) frames.set(id, call);
        else call(t);
      }));
    return id;
  };
  window.cancelAnimationFrame = (id) => {
    frames.delete(id);
    real.delete(id);
  };
  const wait = (id, call, ms) => {
    if (frozen) timers.set(id, { call, due: now + ms });
    else
      real.set(id, later(() => {
        if (!real.delete(id)) return;
        if (frozen) timers.set(id, { call, due: now });
        else call();
      }, ms));
  };
  const stop = (id) => {
    timers.delete(id);
    clear(real.get(id));
    real.delete(id);
  };
  window.setTimeout = (call, ms = 0, ...all) => {
    const id = ++last;
    wait(id, () => (typeof call === "function" ? call(...all) : undefined), Math.max(0, Number(ms) || 0));
    return id;
  };
  window.setInterval = (call, ms = 0, ...all) => {
    const id = ++last;
    const again = () => wait(id, () => {
      again();
      call(...all);
    }, Math.max(4, Number(ms) || 0));
    again();
    return id;
  };
  window.clearTimeout = stop;
  window.clearInterval = stop;

  // The same chances every time.
  let seed = 11;
  Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // The pointer in the film is steered from outside; nothing may complain about it.
  const grab = Element.prototype.setPointerCapture;
  Element.prototype.setPointerCapture = function (id) {
    try {
      grab.call(this, id);
    } catch {
      // Not a real pointer.
    }
  };

  /** CSS transitions, CSS animations and element.animate() have their own time. This moves it. */
  const known = new WeakSet();
  const move = (ms) => {
    for (const run of document.getAnimations()) {
      if (!known.has(run)) {
        known.add(run);
        const at = run.currentTime ?? 0;
        run.pause();
        run.currentTime = ms === null ? at : 0;
        continue;
      }
      if (run.playState === "running") run.pause();
      if (!ms) continue;
      const end = run.effect?.getComputedTiming().endTime ?? Infinity;
      const next = Number(run.currentTime ?? 0) + ms * (run.playbackRate || 1);
      if (next >= end) run.finish();
      else run.currentTime = next;
    }
  };
  const breath = () => new Promise((done) => later(done, 0));

  window.clock = {
    freeze() {
      now = clock();
      frozen = true;
      move(null);
    },
    /** One frame further. `draw` puts the film at its new moment, before anything else happens. */
    async step(ms, draw) {
      now += ms;
      move(ms);
      draw?.();
      for (let round = 0; round < 20; round++) {
        const due = [...timers].filter(([, timer]) => timer.due <= now).sort((a, b) => a[1].due - b[1].due);
        if (!due.length) break;
        for (const [id, timer] of due) if (timers.delete(id)) timer.call();
      }
      const all = [...frames.values()];
      frames.clear();
      for (const call of all) call(now);
      await breath();
      move(0);
      await breath();
      move(0);
    },
  };
})();
