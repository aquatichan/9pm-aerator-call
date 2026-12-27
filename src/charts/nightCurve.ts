import { HERO_NIGHT, clockLabel, heroOxygenAt } from '../data/illustrative.ts';
import { C, T, circle, line, rect, smoothPath } from './svg.ts';

/** Shared geometry for the wide home-page hero curve (illustrative). */
export const HERO_GEOM = { W: 560, H: 430, L: 58, R: 540, T: 48, B: 318 } as const;
/** Geometry for the narrow (phone) hero curve. */
export const HERO_NARROW_GEOM = { W: 360, H: 350, L: 42, R: 338, T: 44, B: 296 } as const;

type Geom = { W: number; H: number; L: number; R: number; T: number; B: number };

function heroXIn(g: Geom, hour: number): number {
  return g.L + ((hour - HERO_NIGHT.startHour) / (HERO_NIGHT.endHour - HERO_NIGHT.startHour)) * (g.R - g.L);
}

function heroYIn(g: Geom, doMgL: number): number {
  return g.B - (doMgL / HERO_NIGHT.yMax) * (g.B - g.T);
}

export function heroX(hour: number): number {
  return heroXIn(HERO_GEOM, hour);
}

export function heroY(doMgL: number): number {
  return heroYIn(HERO_GEOM, doMgL);
}

export function heroXNarrow(hour: number): number {
  return heroXIn(HERO_NARROW_GEOM, hour);
}

export function heroYNarrow(doMgL: number): number {
  return heroYIn(HERO_NARROW_GEOM, doMgL);
}

export interface HeroSample {
  hour: number;
  doMgL: number;
  x: number;
  y: number;
}

/** Deterministic trace samples along the illustrative night (every 7.5 minutes). */
export function heroTraceSamples(): HeroSample[] {
  const out: HeroSample[] = [];
  const steps = (HERO_NIGHT.endHour - HERO_NIGHT.startHour) * 8;
  for (let i = 0; i <= steps; i++) {
    const hour = HERO_NIGHT.startHour + i / 8;
    const doMgL = heroOxygenAt(hour);
    out.push({ hour, doMgL, x: heroX(hour), y: heroY(doMgL) });
  }
  return out;
}

/** Human readout for the trace: "5:30 AM · 2.6 mg/L — below the example line". */
export function heroTraceReadout(hour: number): string {
  const doMgL = heroOxygenAt(hour);
  const below = doMgL < HERO_NIGHT.exampleLineMgL;
  return `${clockLabel(hour)} · ${doMgL.toFixed(1)} mg/L — ${below ? 'below' : 'above'} the example low-oxygen line`;
}

function clockShort(hour: number): string {
  if (hour >= 24) return `${hour - 24 === 0 ? 12 : hour - 24}am`;
  return `${hour - 12 === 0 ? 12 : hour - 12}pm`;
}

function heroCurveSvg(narrow: boolean): string {
  const g = narrow ? HERO_NARROW_GEOM : HERO_GEOM;
  const { W, H, L, R, T: top, B } = g;
  const id = narrow ? 'n' : 'w';
  const X = (h: number) => heroXIn(g, h);
  const Y = (v: number) => heroYIn(g, v);

  const parts: string[] = [];
  parts.push(`<svg viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="hero-title-${id} hero-desc-${id}" xmlns="http://www.w3.org/2000/svg">`);
  parts.push(`<title id="hero-title-${id}">Illustrative overnight oxygen curve from 9pm to 6am</title>`);
  parts.push(
    `<desc id="hero-desc-${id}">Illustrative curve, not a USGS record. Dissolved oxygen starts at 7.6 mg/L at 9pm and falls overnight to 2.62 mg/L at 5:30am, below a dashed example low-oxygen line placed at 3.0 mg/L. The oxygen rises slightly toward 6am.</desc>`,
  );

  // Hatched zone below the example low-oxygen line
  const lineY = Y(HERO_NIGHT.exampleLineMgL);
  parts.push(
    `<defs><pattern id="hero-hatch-${id}" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="9" stroke="${C.danger}" stroke-width="2" opacity="0.55"/></pattern></defs>`,
  );
  parts.push(rect(L, lineY, R - L, B - lineY, `url(#hero-hatch-${id})`, 'opacity="0.55"'));
  parts.push(rect(L, lineY, R - L, B - lineY, C.danger, 'opacity="0.10"'));

  // Axis title
  parts.push(
    T(L, narrow ? 22 : 27, narrow ? 'DISSOLVED OXYGEN (MG/L) · ILLUSTRATIVE' : 'DISSOLVED OXYGEN (MG/L) · ILLUSTRATIVE SCALE', {
      family: 'mono',
      size: narrow ? 10 : 10.5,
      fill: C.mutedOnInk,
      spacing: 0.4,
    }),
  );

  // Horizontal grid + y labels
  for (const v of [0, 2, 4, 6, 8, 10]) {
    const gy = Y(v);
    parts.push(line(L, gy, R, gy, C.lineInk, 1));
    parts.push(T(L - (narrow ? 8 : 10), gy + 4, String(v), { family: 'mono', size: narrow ? 11 : 11.5, fill: C.mutedOnInk, anchor: 'end' }));
  }
  // X ticks
  for (const h of [21, 24, 27, 30]) {
    const gx = X(h);
    parts.push(line(gx, B, gx, B + 6, C.mutedOnInk, 1.2));
    parts.push(
      T(gx, B + (narrow ? 22 : 24), clockShort(h), {
        family: 'mono',
        size: narrow ? 11.5 : 12,
        fill: C.mutedOnInk,
        anchor: 'middle',
      }),
    );
  }
  // "now" line at 9pm
  parts.push(line(L, top, L, B, C.mutedOnInk, 1, 'stroke-dasharray="2 5" opacity="0.5"'));

  // Example low-oxygen line
  parts.push(line(L, lineY, R, lineY, C.dangerSoft, narrow ? 1.8 : 2, 'stroke-dasharray="7 5"'));
  parts.push(T(L + (narrow ? 6 : 8), lineY - 7, 'Low-oxygen line*', { size: narrow ? 11 : 11.5, weight: 650, fill: '#f6c9bb', anchor: 'start' }));

  // Curve (smooth)
  const curvePts = HERO_NIGHT.points.map((pt) => ({ x: X(pt.hour), y: Y(pt.doMgL) }));
  parts.push(
    `<path d="${smoothPath(curvePts)}" fill="none" stroke="${C.o2Bright}" stroke-width="${narrow ? 3.4 : 4}" stroke-linecap="round" stroke-linejoin="round"/>`,
  );

  // 9pm marker and labels (placed above the dot so they never touch the curve)
  const sx = X(HERO_NIGHT.startHour);
  const sy = Y(HERO_NIGHT.points[0].doMgL);
  parts.push(circle(sx, sy, narrow ? 6 : 6.5, C.lamp, `stroke="${C.inkDeep}" stroke-width="2.5"`));
  parts.push(T(sx + (narrow ? 12 : 16), sy - (narrow ? 22 : 25), '9:00 PM — the call', { size: narrow ? 12.5 : 13, weight: 650, fill: C.titleOnInk }));
  parts.push(T(sx + (narrow ? 12 : 16), sy - (narrow ? 8 : 10), '7.6 mg/L (illustrative)', { family: 'mono', size: narrow ? 10.5 : 11, fill: C.mutedOnInk }));

  // Dawn low marker and label
  const dx = X(HERO_NIGHT.dawnLow.hour);
  const dy = Y(HERO_NIGHT.dawnLow.doMgL);
  parts.push(circle(dx, dy, narrow ? 6 : 6.5, C.lamp, `stroke="${C.inkDeep}" stroke-width="2.5"`));
  parts.push(T(dx - (narrow ? 10 : 12), dy + (narrow ? 27 : 28), 'Illustrative dawn low', { size: narrow ? 11.5 : 12, weight: 650, fill: C.titleOnInk, anchor: 'end' }));
  parts.push(T(dx - (narrow ? 10 : 12), dy + (narrow ? 42 : 44), 'below the example line', { size: narrow ? 10.5 : 11, fill: '#f6c9bb', anchor: 'end' }));

  // Trace dot (shown by the "Play the night" control)
  const t0x = X(HERO_NIGHT.startHour);
  const t0y = Y(HERO_NIGHT.points[0].doMgL);
  parts.push(
    circle(t0x, t0y, narrow ? 7 : 7.5, C.titleOnInk, `stroke="${C.inkDeep}" stroke-width="2.5" opacity="0" data-trace-dot="${narrow ? 'narrow' : 'wide'}"`),
  );

  parts.push('</svg>');
  return parts.join('');
}

/** Wide hero visual for the home page. */
export function heroNightCurve(): string {
  return heroCurveSvg(false);
}

/** Narrow (phone) hero visual, same curve and values. */
export function heroNightCurveNarrow(): string {
  return heroCurveSvg(true);
}
