import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('../src/styles/main.css', import.meta.url), 'utf8');

function token(name: string): string {
  const m = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m) throw new Error(`Token --${name} not found as a 6-digit hex color`);
  return m[1]!;
}

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function luminance(hex: string): number {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

describe('color contrast of the design tokens (WCAG 2.x)', () => {
  const paper = token('paper');
  const paper2 = token('paper-2');
  const paper3 = token('paper-3');
  const ink = token('ink');
  const ink2 = token('ink-2');

  it('body text on paper surfaces meets AAA (7:1) or AA (4.5:1)', () => {
    expect(contrast(token('text'), paper)).toBeGreaterThanOrEqual(7);
    expect(contrast(token('text'), paper2)).toBeGreaterThanOrEqual(7);
    expect(contrast(token('text'), paper3)).toBeGreaterThanOrEqual(7);
    expect(contrast(token('muted'), paper)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token('muted'), paper2)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token('muted'), paper3)).toBeGreaterThanOrEqual(4.5);
  });

  it('text on ink surfaces meets AA', () => {
    expect(contrast(token('on-ink'), ink)).toBeGreaterThanOrEqual(7);
    expect(contrast(token('on-ink-muted'), ink)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token('on-ink'), ink2)).toBeGreaterThanOrEqual(7);
    expect(contrast(token('on-ink-muted'), ink2)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token('lamp'), ink)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token('lamp'), ink2)).toBeGreaterThanOrEqual(4.5);
  });

  it('series and meaning text colors on paper meet AA for normal text', () => {
    for (const name of ['c-physics-t', 'c-persistence-t', 'c-s6-t', 'c-comparison-t', 'c-practice-t', 'danger-text', 'false-alarm-text', 'caution', 'focus']) {
      expect(contrast(token(name), paper), `--${name} on paper`).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(token('danger-text'), paper2)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token('false-alarm-text'), '#f8e9cd')).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token('caution'), paper2)).toBeGreaterThanOrEqual(4.5);
  });

  it('graphical series colors on paper meet the 3:1 non-text requirement', () => {
    for (const name of ['c-physics', 'c-persistence', 'c-practice', 'c-s6', 'c-comparison', 'danger', 'false-alarm', 'c-o2']) {
      expect(contrast(token(name), paper), `--${name} on paper`).toBeGreaterThanOrEqual(3);
      expect(contrast(token(name), paper3), `--${name} on paper-3`).toBeGreaterThanOrEqual(3);
    }
  });

  it('focus ring is visible on ink surfaces', () => {
    expect(contrast(token('focus-ink'), ink)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token('focus-ink'), ink2)).toBeGreaterThanOrEqual(4.5);
  });
});
