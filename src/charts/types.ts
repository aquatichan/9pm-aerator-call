import type { RuleId } from '../data/rules.ts';

export interface FigureTable {
  caption: string;
  head: string[];
  rows: string[][];
  /** Optional rule id per body row, used to highlight the active rule. */
  rowRules?: (RuleId | null)[];
}

export interface FigureBlock {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  /** Evidence label shown at the point of use. */
  evidence: string;
  /** Wide (desktop) SVG. */
  svg: string;
  /** Narrow (phone) SVG with the same values, legible at ~375px. */
  svgNarrow?: string;
  caption: string;
  table: FigureTable;
  /** Plain-text summary with the same values as the chart. */
  summary: string;
  /** When true, the figure is illustrative and gets the illustrative style. */
  illustrative?: boolean;
  /** Rules associated with this figure, for priority highlighting. */
  rules?: RuleId[];
}
