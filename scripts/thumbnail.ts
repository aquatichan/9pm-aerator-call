/* Build the self-contained 3:2 thumbnail poster (1536×1024) with embedded fonts. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** The only text allowed on the thumbnail, in visual order. */
export const ALLOWED_THUMBNAIL_TEXT = [
  'The 9pm Aerator Call',
  'Run the aerator tonight?',
  '64%',
  'lower error than current practice',
  "Last night's minimum still wins — we show when",
] as const;

function root(rel: string): string {
  return fileURLToPath(new URL(`../${rel}`, import.meta.url));
}

function b64(rel: string): string {
  return readFileSync(root(rel)).toString('base64');
}

export function thumbnailHtml(): string {
  const fraunces = b64('node_modules/@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2');
  const frauncesItalic = b64('node_modules/@fontsource-variable/fraunces/files/fraunces-latin-wght-italic.woff2');
  const publicSans = b64('node_modules/@fontsource-variable/public-sans/files/public-sans-latin-wght-normal.woff2');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=1536">
<title>The 9pm Aerator Call — thumbnail</title>
<style>
  @font-face { font-family: 'Fraunces'; font-style: normal; font-weight: 100 900; src: url(data:font/woff2;base64,${fraunces}) format('woff2'); }
  @font-face { font-family: 'Fraunces'; font-style: italic; font-weight: 100 900; src: url(data:font/woff2;base64,${frauncesItalic}) format('woff2'); }
  @font-face { font-family: 'Public Sans'; font-style: normal; font-weight: 100 900; src: url(data:font/woff2;base64,${publicSans}) format('woff2'); }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1536px; height: 1024px; overflow: hidden; background: #0d1a24; }
  body { color: #f5f0e5; font-family: 'Public Sans', sans-serif; -webkit-font-smoothing: antialiased; text-rendering: geometricPrecision; }
  .poster {
    position: relative; width: 1536px; height: 1024px; padding: 78px 96px 80px;
    display: flex; flex-direction: column; justify-content: space-between;
    background-color: #0d1a24;
    background-image:
      linear-gradient(rgba(245, 240, 229, 0.05) 1px, transparent 1px),
      linear-gradient(90deg, rgba(245, 240, 229, 0.05) 1px, transparent 1px);
    background-size: 64px 64px;
    background-position: -1px -1px;
  }
  .topbar { position: absolute; left: 0; top: 0; right: 0; height: 14px; background: #f2a43a; }
  .brand { display: flex; align-items: center; gap: 20px; }
  .mark { width: 70px; height: 70px; flex: none; display: block; }
  .word { font-family: 'Fraunces', Georgia, serif; font-weight: 600; font-size: 52px; letter-spacing: -0.015em; line-height: 1; white-space: nowrap; }
  .word em { font-style: italic; font-weight: 600; color: #f2a43a; }
  .headline { font-family: 'Fraunces', Georgia, serif; font-weight: 700; font-size: 154px; line-height: 0.95; letter-spacing: -0.028em; color: #f5f0e5; white-space: nowrap; }
  .proof { display: flex; align-items: center; gap: 46px; padding-top: 30px; border-top: 2px solid rgba(245, 240, 229, 0.2); }
  .num { font-family: 'Fraunces', Georgia, serif; font-weight: 700; font-size: 264px; line-height: 0.82; letter-spacing: -0.045em; color: #f2a43a; white-space: nowrap; }
  .claim { font-family: 'Public Sans', sans-serif; font-weight: 700; font-size: 60px; line-height: 1.1; letter-spacing: -0.018em; color: #f5f0e5; white-space: nowrap; }
  .honest {
    background: #f5f0e5; color: #0d1a24; padding: 26px 38px; display: flex; align-items: center; gap: 24px;
    font-family: 'Fraunces', Georgia, serif; font-weight: 600; font-size: 54px; line-height: 1.15; letter-spacing: -0.014em; white-space: nowrap;
  }
  .honest::before { content: ''; width: 22px; height: 22px; background: #e8981e; flex: none; }
</style>
</head>
<body>
<main class="poster">
  <div class="topbar" aria-hidden="true"></div>
  <header class="brand">
    <svg class="mark" viewBox="0 0 34 34" aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="32" height="32" rx="4" fill="#162a38" stroke="#f2a43a" stroke-width="1.6"/>
      <line x1="6" y1="25" x2="28" y2="25" stroke="#e8896f" stroke-width="1.6" stroke-dasharray="3.5 3"/>
      <path d="M6.5 9.5 C 12 10.5, 15.5 15, 19 20 S 24.5 24, 26.5 24.5" fill="none" stroke="#5cc3dd" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="7" cy="9.8" r="2.7" fill="#f2a43a" stroke="#0d1a24" stroke-width="1.2"/>
    </svg>
    <span class="word">The 9pm <em>Aerator</em> Call</span>
  </header>
  <h1 class="headline">Run the aerator<br>tonight?</h1>
  <div class="proof">
    <div class="num">64%</div>
    <div class="claim">lower error than<br>current practice</div>
  </div>
  <div class="honest"><span>Last night's minimum still wins — we show when</span></div>
</main>
</body>
</html>
`;
}

/** Write deliverables/thumbnail-source.html (self-contained; fonts embedded). */
export function writeThumbnailSource(): string {
  mkdirSync(root('deliverables'), { recursive: true });
  const html = thumbnailHtml();
  writeFileSync(root('deliverables/thumbnail-source.html'), html);
  return root('deliverables/thumbnail-source.html');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const p = writeThumbnailSource();
  console.log(`wrote ${p}`);
}
