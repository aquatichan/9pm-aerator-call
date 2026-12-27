/** Shared site chrome: header, footer, brand mark. */

export interface NavItem {
  id: string;
  href: string;
  label: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { id: 'home', href: './', label: 'Tonight' },
  { id: 'frontier', href: './frontier.html', label: 'Frontier' },
  { id: 'decision', href: './decision.html', label: 'Decision table' },
  { id: 'evidence', href: './evidence.html', label: 'Evidence' },
  { id: 'rules', href: './rules.html', label: 'Write-up' },
];

const EMBLEM = `<svg class="brand-mark" viewBox="0 0 34 34" aria-hidden="true" focusable="false">
  <rect x="1" y="1" width="32" height="32" rx="4" fill="#162a38" stroke="#f2a43a" stroke-width="1.6"/>
  <line x1="6" y1="25" x2="28" y2="25" stroke="#e8896f" stroke-width="1.6" stroke-dasharray="3.5 3"/>
  <path d="M6.5 9.5 C 12 10.5, 15.5 15, 19 20 S 24.5 24, 26.5 24.5" fill="none" stroke="#5cc3dd" stroke-width="2.4" stroke-linecap="round"/>
  <circle cx="7" cy="9.8" r="2.7" fill="#f2a43a" stroke="#0d1a24" stroke-width="1.2"/>
</svg>`;

export function headerHtml(activeId: string): string {
  const links = NAV_ITEMS.map(
    (n) =>
      `<li><a href="${n.href}"${n.id === activeId ? ' aria-current="page"' : ''}>${n.label}</a></li>`,
  ).join('');
  return `<div class="wrap head-row">
    <a class="brand" href="./" aria-label="The 9pm Aerator Call — home">
      ${EMBLEM}
      <span class="brand-word">The 9pm <span class="brand-strong">Aerator</span> Call</span>
    </a>
    <nav class="site-nav" aria-label="Primary">
      <ul>${links}</ul>
    </nav>
  </div>`;
}

export function footerHtml(): string {
  const links = NAV_ITEMS.map((n) => `<li><a href="${n.href}">${n.label}</a></li>`).join('');
  return `<div class="wrap foot-grid">
    <div class="foot-main">
      <p class="foot-brand">The 9pm Aerator Call</p>
      <p class="foot-note">A decision table for pond managers choosing an overnight oxygen rule at 9pm. The proof is held-out results on 6,387 test nights from 56 unseen USGS monitoring sites (2024).</p>
      <p class="foot-note foot-boundary"><strong>Boundary:</strong> USGS rivers and lakes are not aquaculture ponds. This is a decision aid, not pond validation, fish-health advice, or aerator control. Illustrative items are labeled at the point of use.</p>
    </div>
    <nav class="foot-nav" aria-label="Footer">
      <p class="foot-heading">Pages</p>
      <ul>${links}</ul>
    </nav>
  </div>`;
}

/** Inject header and footer for the page id on <body data-page="…">. */
export function initSite(): void {
  const page = document.body.dataset.page ?? '';
  const head = document.getElementById('site-head');
  const foot = document.getElementById('site-foot');
  if (head) head.innerHTML = headerHtml(page);
  if (foot) foot.innerHTML = footerHtml();
}
