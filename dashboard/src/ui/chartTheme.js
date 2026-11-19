// Shared chart styling (plan §8). Global Recharts overrides (horizontal grid
// only, no axis lines, mono tick labels) live in index.css; these are the values
// components pass as props.
export const CHART = {
  grid: 'rgba(255, 255, 255, .08)',
  threshold: 'rgba(255, 255, 255, .4)',
  // Reference lines and the 'expected' series: the text ink, so they read on the glass
  ink: 'var(--text-1)',
  cursor: 'rgba(255, 255, 255, .05)',
  thresholdDash: '4 4',
  strokeWidth: 1.75,
  tick: { fill: '#b9b0c2', fontSize: 11, fontFamily: 'var(--font-mono)' },
  drawInMs: 700,
};

// Sequential heatmap scale for magnitude, one hue dark to light:
// #2c2138 plum -> #f0a36b copper (t in 0..1).
const LO = [44, 33, 56];
const HI = [240, 163, 107];
export const heatScale = (t) => {
  const k = Math.max(0, Math.min(1, t));
  return `rgb(${LO.map((c, i) => Math.round(c + (HI[i] - c) * k)).join(',')})`;
};
// Dark ink on the bright half of the scale, white on the dark half.
export const onHeat = (t) => (t > 0.55 ? '#1a1222' : '#f6f2f7');
