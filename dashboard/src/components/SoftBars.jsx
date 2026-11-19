import { useState } from 'react';

// Soft, rounded column chart: raised glass blocks, one highlighted in a
// marigold gradient with its value in a pill above it. Hover, focus or tap a
// block to highlight it; the tallest is highlighted first. Every value is also
// printed under its label, so no number is hidden behind a hover.
export default function SoftBars({ data, value, label, format = (v) => v, sub, height = 210, ariaLabel }) {
  const max = Math.max(...data.map(value), 0) || 1;
  const top = data.reduce((best, d, i) => (value(d) > value(data[best]) ? i : best), 0);
  const [active, setActive] = useState(null);
  const on = active ?? top;
  const room = height - 56; // space left above the tallest block for the pill

  return (
    <div className="softbars" role="list" aria-label={ariaLabel} style={{ '--plot-h': `${height}px` }}
      onMouseLeave={() => setActive(null)}>
      {data.map((d, i) => {
        const v = value(d);
        const h = Math.max(10, (v / max) * room); // 10px floor only so a tiny value stays visible
        return (
          <button key={label(d)} type="button" role="listitem" className={`sb-col ${i === on ? 'on' : ''}`}
            style={{ '--h': `${h}px`, '--i': i }} aria-label={`${label(d)}: ${format(v)}`}
            onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)}>
            <span className="sb-plot">
              <span className="sb-pill" aria-hidden="true">{format(v)}</span>
              <span className="sb-bar" />
            </span>
            <span className="sb-label">{label(d)}</span>
            <span className="sb-sub">{sub ? sub(d) : format(v)}</span>
          </button>
        );
      })}
    </div>
  );
}
