import '../styles/main.css';
import { maeFigure } from '../charts/mae.ts';
import { decisionCountsFigure } from '../charts/decisionCounts.ts';
import { NUM } from '../lib/derive.ts';
import { initSite } from '../ui/site.ts';
import { mountFigure } from '../ui/figure.ts';

initSite();

const strip = document.getElementById('design-strip');
if (strip) {
  const items = [
    { num: NUM.sites, label: 'USGS monitoring sites in the evaluation' },
    { num: NUM.split, label: 'site split: development / held-out test' },
    { num: NUM.testNights, label: `held-out test nights in ${NUM.year}` },
    { num: '56', label: 'unseen test sites scored (none seen in development)' },
  ];
  strip.innerHTML = items
    .map((it) => `<div><span class="ss-num">${it.num}</span><span class="ss-label">${it.label}</span></div>`)
    .join('');
}

mountFigure(document.getElementById('figure-1-mount'), maeFigure());
mountFigure(document.getElementById('figure-counts-mount'), decisionCountsFigure());
