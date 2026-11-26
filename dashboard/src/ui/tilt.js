// 3D tilt for glass cards. One delegated pointer listener: the card under the
// pointer tilts toward it in perspective and its glare (--mx/--my) follows the
// pointer. Writes are batched to one per frame and touch only that card.
// Fine pointers only, and off when the user prefers reduced motion.
const SELECTOR = '.fleet-card, .kpi-grid > .glass-tile, .fault-opt, .step4';
// Backdrop-blurred cards: lift and glare only, no 3D rotation.
const FLAT = '.fleet-card, .kpi-grid > .glass-tile';

export function installTilt() {
  if (typeof window === 'undefined' || !window.matchMedia) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  let current = null;
  let frame = 0;
  let last = null;

  const reset = (el) => {
    el.classList.remove('is-tilting');
    for (const p of ['--rx', '--ry', '--mx', '--my']) el.style.removeProperty(p);
  };

  const apply = () => {
    frame = 0;
    if (!last) return;
    const { el, x, y } = last;
    const r = el.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (x - r.left) / r.width));
    const py = Math.min(1, Math.max(0, (y - r.top) / r.height));
    // Blurred glass only gets the glare (see the 3D tilt note in index.css)
    if (!el.matches(FLAT)) {
      const max = r.width > 360 ? 4 : 7; // big cards tilt less
      el.style.setProperty('--rx', `${((0.5 - py) * max).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${((px - 0.5) * max).toFixed(2)}deg`);
    }
    el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
  };

  document.addEventListener('pointermove', (e) => {
    if (reduce.matches) return;
    const el = e.target instanceof Element ? e.target.closest(SELECTOR) : null;
    if (el !== current) {
      if (current) reset(current);
      current = el;
      if (el) el.classList.add('is-tilting');
    }
    if (!el) { last = null; return; }
    last = { el, x: e.clientX, y: e.clientY };
    if (!frame) frame = requestAnimationFrame(apply);
  }, { passive: true });

  const leave = () => { if (current) reset(current); current = null; last = null; };
  document.addEventListener('pointerleave', leave);
  window.addEventListener('blur', leave);
}
