/* Export publication figures as standalone SVG (wide + narrow) and one JSON data appendix. */
import { mkdir, writeFile } from 'node:fs/promises';
import {
  maeFigure,
  operatingPointsFigure,
  sensitivityFigure,
  decisionCountsFigure,
  maeNarrowSvg,
  operatingPointsNarrowSvg,
  sensitivityNarrowSvg,
  decisionCountsNarrowSvg,
} from '../src/charts/index.ts';

const outDir = 'deliverables/figures';
await mkdir(outDir, { recursive: true });

const figs = [
  { slug: 'figure-1-mae-by-rule', block: maeFigure(), narrow: maeNarrowSvg() },
  { slug: 'figure-2-operating-points', block: operatingPointsFigure(), narrow: operatingPointsNarrowSvg() },
  { slug: 'figure-3-sensitivity-structure', block: sensitivityFigure(), narrow: sensitivityNarrowSvg() },
  { slug: 'figure-s1-decision-counts', block: decisionCountsFigure(), narrow: decisionCountsNarrowSvg() },
];

const appendix: unknown[] = [];

for (const { slug, block, narrow } of figs) {
  for (const [suffix, svg] of [
    ['', block.svg],
    ['-narrow', narrow],
  ] as const) {
    const checks = ['xmlns="http://www.w3.org/2000/svg"', 'role="img"', 'aria-labelledby="', '<title', '<desc'];
    const missing = checks.filter((c) => !svg.startsWith('<svg') || !svg.includes(c));
    if (missing.length > 0) throw new Error(`${slug}${suffix}: SVG missing ${missing.join(', ')}`);
    await writeFile(`${outDir}/${slug}${suffix}.svg`, svg + '\n');
  }
  appendix.push({
    id: block.id,
    title: block.title,
    subtitle: block.subtitle,
    evidence: block.evidence,
    caption: block.caption,
    inWords: block.summary,
    dataTable: block.table,
  });
  console.log(`wrote ${slug}.svg + -narrow.svg (${block.svg.length} + ${narrow.length} chars)`);
}

await writeFile(`${outDir}/figure-data.json`, JSON.stringify(appendix, null, 2) + '\n');
console.log(`wrote ${outDir}/figure-data.json (${appendix.length} figures)`);
