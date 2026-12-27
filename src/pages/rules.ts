import '../styles/main.css';
import { marked } from 'marked';
import writeup from '../content/writeup.md?raw';
import { sensitivityFigure } from '../charts/sensitivity.ts';
import { initSite } from '../ui/site.ts';
import { mountFigure } from '../ui/figure.ts';

initSite();

const article = document.getElementById('writeup');
const toc = document.getElementById('toc-list');

if (article) {
  const parsed = marked.parse(writeup, { gfm: true }) as string;
  article.innerHTML = parsed;

  // Give every markdown table a caption (from the heading above it), then wrap it
  // so wide tables scroll inside their own region, not the page.
  const headingBefore = (table: Element): string => {
    let el: Element | null = table.previousElementSibling;
    while (el && !/^H[23]$/.test(el.tagName)) el = el.previousElementSibling;
    return (el?.textContent ?? 'Write-up').replace(/^\d+\.\s*/, '').trim();
  };
  article.querySelectorAll('table').forEach((table, i) => {
    const heading = headingBefore(table);
    if (!table.querySelector('caption')) {
      const cap = document.createElement('caption');
      cap.textContent = `${heading} — table`;
      table.prepend(cap);
    }
    const wrap = document.createElement('div');
    wrap.className = 'table-scroll';
    wrap.tabIndex = 0;
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', `Table ${i + 1}: ${heading}`);
    table.parentNode?.insertBefore(wrap, table);
    wrap.appendChild(table);
  });

  // Mount Figure 3 in the sensitivity appendix.
  const slot = document.getElementById('figure-3-slot');
  if (slot) {
    mountFigure(slot, sensitivityFigure());
    const fig = slot.querySelector('figure');
    if (fig) fig.classList.add('fig--appendix');
  }

  // Heading ids + table of contents.
  if (toc) {
    const headings = Array.from(article.querySelectorAll('h2'));
    const list = document.createDocumentFragment();
    headings.forEach((h, i) => {
      const id = `part-${i + 1}`;
      h.id = id;
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = `#${id}`;
      a.textContent = (h.textContent ?? '').replace(/^\d+\.\s*/, '');
      li.appendChild(a);
      list.appendChild(li);
    });
    toc.appendChild(list);
  }
}
