/** Minimal SVG building helpers shared by every chart. Pure string output. */

export const SERIF = "Fraunces Variable, Fraunces, Georgia, 'Times New Roman', serif";
export const SANS = "'Public Sans Variable', 'Public Sans', -apple-system, 'Segoe UI', Roboto, sans-serif";
export const MONO = "'IBM Plex Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace";

/** Chart palette — mirrors the CSS tokens in src/styles/main.css. */
export const C = {
  ink: '#14222c',
  inkDeep: '#0d1a24',
  paper: '#f5f0e5',
  paper2: '#ece4d2',
  paper3: '#fbf7ee',
  muted: '#4b5a63',
  mutedOnInk: '#a8bcc7',
  titleOnInk: '#f5f0e5',
  line: '#b8ad96',
  lineSoft: '#ddd3c0',
  lineInk: 'rgba(245,240,229,0.22)',
  physics: '#24708f',
  persistence: '#3f7a52',
  practice: '#857b68',
  s6: '#b4580f',
  comparison: '#5c5b8c',
  danger: '#b23a26',
  dangerSoft: '#e8896f',
  falseAlarm: '#a86a08',
  falseAlarmText: '#855300',
  o2: '#2a8fae',
  o2Bright: '#5cc3dd',
  lamp: '#f2a43a',
  cautionText: '#7a5500',
  caustic: '#9f2f1d',
} as const;

export function esc(v: unknown): string {
  return String(v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Compact number for SVG coordinates (2 decimals). */
export function p(v: number): string {
  return String(Math.round(v * 100) / 100);
}

type Family = 'sans' | 'serif' | 'mono';

export interface TextOpts {
  size?: number;
  weight?: number | string;
  fill?: string;
  anchor?: 'start' | 'middle' | 'end';
  family?: Family;
  spacing?: number;
  italic?: boolean;
  opacity?: number;
}

export function T(x: number, y: number, str: string, o: TextOpts = {}): string {
  const fam = o.family === 'serif' ? SERIF : o.family === 'mono' ? MONO : SANS;
  const attrs = [
    `x="${p(x)}"`,
    `y="${p(y)}"`,
    `font-family="${fam}"`,
    `font-size="${o.size ?? 13}"`,
    `font-weight="${o.weight ?? 500}"`,
    `fill="${o.fill ?? C.ink}"`,
    o.anchor ? `text-anchor="${o.anchor}"` : '',
    o.spacing !== undefined ? `letter-spacing="${o.spacing}"` : '',
    o.italic ? 'font-style="italic"' : '',
    o.opacity !== undefined ? `opacity="${o.opacity}"` : '',
  ]
    .filter(Boolean)
    .join(' ');
  return `<text ${attrs}>${esc(str)}</text>`;
}

export function line(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  stroke: string,
  width = 1,
  extra = '',
): string {
  return `<line x1="${p(x1)}" y1="${p(y1)}" x2="${p(x2)}" y2="${p(y2)}" stroke="${stroke}" stroke-width="${width}"${extra ? ' ' + extra : ''}/>`;
}

export function rect(
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  extra = '',
): string {
  return `<rect x="${p(x)}" y="${p(y)}" width="${p(w)}" height="${p(h)}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;
}

export function circle(
  cx: number,
  cy: number,
  r: number,
  fill: string,
  extra = '',
): string {
  return `<circle cx="${p(cx)}" cy="${p(cy)}" r="${r}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;
}

/** Trim trailing zeros for axis tick labels. */
export function tick(v: number): string {
  return Number.isInteger(v) ? String(v) : String(Math.round(v * 1000) / 1000);
}

/** Catmull-Rom → cubic Bézier smooth path through points. */
export function smoothPath(pts: readonly { x: number; y: number }[]): string {
  if (pts.length === 0) return '';
  const first = pts[0]!;
  if (pts.length === 1) return `M ${p(first.x)} ${p(first.y)}`;
  let d = `M ${p(first.x)} ${p(first.y)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]!;
    const p1 = pts[i]!;
    const p2 = pts[i + 1]!;
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${p(c1x)} ${p(c1y)}, ${p(c2x)} ${p(c2y)}, ${p(p2.x)} ${p(p2.y)}`;
  }
  return d;
}

export function polyline(pts: readonly { x: number; y: number }[]): string {
  return pts.map((q, i) => `${i === 0 ? 'M' : 'L'} ${p(q.x)} ${p(q.y)}`).join(' ');
}
