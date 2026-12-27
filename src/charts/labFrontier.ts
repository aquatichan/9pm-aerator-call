import { DEMO } from '../data/illustrative.ts';
import { demoFrontierSweep, type DemoCounts } from '../lib/frontier.ts';
import { C, T, circle, line, p, polyline, rect } from './svg.ts';

export const LAB_GEOM = { W: 560, H: 316, L: 58, R: 536, T: 42, B: 250 } as const;
export const LAB_NARROW_GEOM = { W: 340, H: 336, L: 42, R: 326, T: 40, B: 236 } as const;

type LabGeom = { W: number; H: number; L: number; R: number; T: number; B: number };

function labXIn(g: LabGeom, missed: number): number {
  return g.L + (missed / DEMO.lowCount) * (g.R - g.L);
}

function labYIn(g: LabGeom, falseAlarms: number): number {
  return g.B - (falseAlarms / DEMO.safeCount) * (g.B - g.T);
}

export function labX(missed: number): number {
  return labXIn(LAB_GEOM, missed);
}

export function labY(falseAlarms: number): number {
  return labYIn(LAB_GEOM, falseAlarms);
}

/**
 * Illustrative demo frontier for the threshold lab: exact sweep over the
 * synthetic 100-night demo set. Never mixed with the verified operating points.
 * Pass narrow=true for the phone layout.
 */
export function labFrontierSvg(current: DemoCounts, narrow = false): string {
  const g = narrow ? LAB_NARROW_GEOM : LAB_GEOM;
  const { W, H, L, R, T: top, B } = g;
  const X = (m: number) => labXIn(g, m);
  const Y = (f: number) => labYIn(g, f);
  const id = narrow ? 'n' : 'w';
  const parts: string[] = [];
  parts.push(`<svg viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="lab-title-${id} lab-desc-${id}" xmlns="http://www.w3.org/2000/svg">`);
  parts.push(`<title id="lab-title-${id}">Illustrative threshold trade-off on 100 synthetic demo nights</title>`);
  parts.push(
    `<desc id="lab-desc-${id}">Synthetic demo data, not USGS results. As the alarm threshold rises, missed low-oxygen demo nights rise from 0 to 20 and false alarms fall from 80 to 0. The current setting is threshold ${current.threshold}: ${current.missed} of 20 demo low-oxygen nights missed and ${current.falseAlarms} of 80 demo safe nights flagged.</desc>`,
  );

  // Background panel
  parts.push(rect(L, top, R - L, B - top, C.paper3));

  // Grid
  for (const v of [0, 5, 10, 15, 20]) {
    const gx = X(v);
    parts.push(line(gx, top, gx, B, C.lineSoft, 1));
    parts.push(T(gx, B + 17, String(v), { family: 'mono', size: narrow ? 10.5 : 11, fill: C.muted, anchor: 'middle' }));
  }
  for (const v of [0, 20, 40, 60, 80]) {
    const gy = Y(v);
    parts.push(line(L, gy, R, gy, C.lineSoft, 1));
    parts.push(T(L - (narrow ? 7 : 9), gy + 4, String(v), { family: 'mono', size: narrow ? 10.5 : 11, fill: C.muted, anchor: 'end' }));
  }
  parts.push(line(L, B, R, B, C.line, 1.3));
  parts.push(line(L, top, L, B, C.line, 1.3));

  // Axis titles
  parts.push(T((L + R) / 2, B + (narrow ? 38 : 42), 'Missed low-oxygen demo nights (of 20) →', { size: narrow ? 11.5 : 12, weight: 600, anchor: 'middle' }));
  const midY = (top + B) / 2;
  parts.push(
    `<text x="${narrow ? 12 : 17}" y="${p(midY)}" font-family="Public Sans Variable, Public Sans, sans-serif" font-size="${narrow ? 11.5 : 12}" font-weight="600" fill="${C.ink}" text-anchor="middle" transform="rotate(-90 ${narrow ? 12 : 17} ${p(midY)})">False alarms (of 80) →</text>`,
  );

  // Sweep (synthetic, exact)
  const sweep = demoFrontierSweep();
  const pts = sweep.map((d) => ({ x: X(d.missed), y: Y(d.falseAlarms) }));
  parts.push(
    `<path d="${polyline(pts)}" fill="none" stroke="${C.falseAlarm}" stroke-width="${narrow ? 2.2 : 2.4}" stroke-dasharray="6 5" stroke-linejoin="round" stroke-linecap="round" opacity="0.9"/>`,
  );
  for (const q of pts) parts.push(circle(q.x, q.y, narrow ? 2.3 : 2.6, C.falseAlarm));

  // End labels (wide only; the narrow chart uses that space for the callout)
  if (!narrow) {
    parts.push(T(L + 8, top + 14, 'alarm every demo night', { size: 10.5, fill: C.muted, italic: true }));
    parts.push(T(R - 6, B - 8, 'never alarm', { size: 10.5, fill: C.muted, anchor: 'end', italic: true }));
  }

  // Current setting marker
  const mx = X(current.missed);
  const my = Y(current.falseAlarms);
  parts.push(line(mx, my, mx, B, C.ink, 1.2, 'stroke-dasharray="3 4" opacity="0.55"'));
  parts.push(line(L, my, mx, my, C.ink, 1.2, 'stroke-dasharray="3 4" opacity="0.55"'));
  parts.push(circle(mx, my, narrow ? 6.5 : 7, C.ink, `stroke="${C.paper3}" stroke-width="2.5"`));

  if (!narrow) {
    const label = `t=${current.threshold}: ${current.missed} missed · ${current.falseAlarms} false alarms`;
    const size = 11.5;
    const w = label.length * size * 0.6 + 10;
    // Try candidate spots around the marker and at the empty top corners;
    // pick the first box that does not sit on the demo curve, the marker or a corner label.
    const candidates: { tx: number; ty: number; end: boolean }[] = [
      { tx: mx + 11, ty: my - 12, end: false },
      { tx: mx + 11, ty: my + 26, end: false },
      { tx: mx - 11, ty: my - 12, end: true },
      { tx: mx - 11, ty: my + 26, end: true },
      { tx: R - 8, ty: top + 18, end: true },
      { tx: L + 8, ty: top + 18, end: false },
    ];
    const boxOf = (c: { tx: number; ty: number; end: boolean }) => ({ x0: c.end ? c.tx - w : c.tx, x1: c.end ? c.tx : c.tx + w, y0: c.ty - 11, y1: c.ty + 4 });
    const hits = (b: { x0: number; x1: number; y0: number; y1: number }, x: number, y: number, pad: number) =>
      x >= b.x0 - pad && x <= b.x1 + pad && y >= b.y0 - pad && y <= b.y1 + pad;
    const cornerTL = { x0: L + 8, x1: L + 150, y0: top + 4, y1: top + 18 };
    const cornerBR = { x0: R - 92, x1: R - 6, y0: B - 22, y1: B - 4 };
    const isClear = (c: { tx: number; ty: number; end: boolean }): boolean => {
      const b = boxOf(c);
      if (b.x0 < L + 2 || b.x1 > R - 2 || b.y0 < top + 2 || b.y1 > B - 2) return false;
      if (hits(b, mx, my, 12)) return false;
      if (hits(b, (cornerTL.x0 + cornerTL.x1) / 2, (cornerTL.y0 + cornerTL.y1) / 2, 0) || hits(b, (cornerBR.x0 + cornerBR.x1) / 2, (cornerBR.y0 + cornerBR.y1) / 2, 0)) return false;
      for (const q of pts) {
        if (hits(b, q.x, q.y, 4)) return false;
        if (hits(b, (q.x + mx) / 2, (q.y + my) / 2, 0)) return false;
      }
      return true;
    };
    const pick = candidates.find(isClear) ?? candidates[4]!;
    const b = boxOf(pick);
    parts.push(rect(b.x0 - 4, b.y0, w + 8, 19, C.paper3, 'opacity="0.94" rx="2"'));
    parts.push(T(pick.tx, pick.ty, label, { family: 'mono', size, weight: 600, anchor: pick.end ? 'end' : 'start' }));
  } else {
    const l1 = `t=${current.threshold}`;
    const l2 = `${current.missed} missed · ${current.falseAlarms} false alarms`;
    const w = l2.length * 6.05 + 6;
    let anchorEnd = false;
    let tx = mx + 10;
    if (tx + w > R - 3) {
      anchorEnd = true;
      tx = mx - 10;
    }
    if (anchorEnd && tx - w < L + 2) {
      anchorEnd = false;
      tx = L + 4;
    }
    const above = my - 26 >= top + 2;
    const y1 = above ? my - 25 : my + 21;
    const y2 = y1 + 12;
    const bx = anchorEnd ? tx - w - 3 : tx - 3;
    parts.push(rect(bx, y1 - 10, w + 6, 27, C.paper3, 'opacity="0.92" rx="2"'));
    parts.push(T(tx, y1, l1, { family: 'mono', size: 10, weight: 600, anchor: anchorEnd ? 'end' : 'start' }));
    parts.push(T(tx, y2, l2, { family: 'mono', size: 10, weight: 600, anchor: anchorEnd ? 'end' : 'start' }));
  }

  parts.push('</svg>');
  return parts.join('');
}
