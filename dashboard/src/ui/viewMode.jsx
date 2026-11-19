import { startTransition, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BookOpen, Microscope } from 'lucide-react';
import { ViewCtx } from './viewContext';

// Simple view (default) explains everything in everyday words and hides the
// expert charts. Detailed view shows the full engineering dashboard. The choice
// is remembered per browser.
const KEY = 'aerotwin-view';

export function ViewProvider({ children }) {
  const [simple, setSimple] = useState(() => {
    try { return localStorage.getItem(KEY) !== 'detailed'; } catch { return true; }
  });
  useEffect(() => {
    try { localStorage.setItem(KEY, simple ? 'simple' : 'detailed'); } catch { /* storage unavailable */ }
  }, [simple]);
  return <ViewCtx.Provider value={{ simple, setSimple }}>{children}</ViewCtx.Provider>;
}

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// The glass surfaces that make up a page (same set as .page-anim in motion.css).
const PANELS = '.panel, .glass-stage, .glass-tile, .glass-module';

// Fade the newly shown panels in. Only the outermost panels on screen are
// animated, and opacity goes on the panel itself, never on an ancestor of a
// glass surface, which would switch its blur off.
function fadeInPanels() {
  const page = document.querySelector('.main .page-anim');
  if (!page) return;
  const h = window.innerHeight;
  for (const el of page.querySelectorAll(PANELS)) {
    if (el.parentElement?.closest(PANELS)) continue;
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > h) continue;
    el.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }],
      { duration: 240, easing: 'cubic-bezier(.22, 1, .36, 1)' });
  }
}

export function ViewSwitch() {
  const { simple, setSimple } = useContext(ViewCtx);
  const segRef = useRef(null);
  const [thumb, setThumb] = useState(null);
  // The button the user just picked. The switch shows it straight away, while
  // the page itself changes a frame or two later.
  const [pending, setPending] = useState(null);
  const shown = pending ?? simple;

  // Place the sliding highlight under the active button. The buttons have
  // different widths, so measure them, and re-measure when fonts load or the
  // layout changes size.
  useLayoutEffect(() => {
    const seg = segRef.current;
    if (!seg) return undefined;
    const measure = () => {
      const on = seg.querySelector('button[aria-pressed="true"]');
      if (on) setThumb({ x: on.offsetLeft, w: on.offsetWidth });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(seg);
    return () => ro.disconnect();
  }, [shown]);

  // Rendering the other layout costs up to ~330 ms of script on the Accuracy
  // page. The highlight moves at once (an urgent update), and the new layout is
  // rendered as a transition: React works on it in small slices and yields
  // between them, so the slide and the rest of the page stay smooth. The new
  // page commits when it is ready and then fades in.
  const fadeNext = useRef(false);
  const choose = (next) => {
    if (next === shown) return;
    fadeNext.current = !reducedMotion();
    setPending(next);
    startTransition(() => { setSimple(next); setPending(null); });
  };
  useLayoutEffect(() => {
    if (!fadeNext.current) return;
    fadeNext.current = false;
    fadeInPanels();
  }, [simple]);

  return (
    <div className="view-switch" role="group" aria-label="How much detail to show">
      <span className="view-switch-label">View</span>
      <div className="seg seg-slide" ref={segRef}>
        {thumb && <span className="seg-thumb" aria-hidden="true" style={{ '--x': `${thumb.x}px`, '--w': `${thumb.w}px` }} />}
        <button className={shown ? 'on' : ''} aria-pressed={shown} onClick={() => choose(true)}><BookOpen size={14} /> Simple</button>
        <button className={!shown ? 'on' : ''} aria-pressed={!shown} onClick={() => choose(false)}><Microscope size={14} /> Detailed</button>
      </div>
    </div>
  );
}

// A word with its plain meaning on hover/focus.
export function Term({ children, tip }) {
  return <span className="term" tabIndex={0} title={tip} aria-label={`${typeof children === 'string' ? children : ''}: ${tip}`}>{children}</span>;
}
