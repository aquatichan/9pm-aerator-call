/* Quick visual capture for development: node scripts/shot.ts [baseUrl] */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const base = process.argv[2] ?? 'http://127.0.0.1:4180';
const out = 'qa-tmp';
await mkdir(out, { recursive: true });

const pages = [
  ['home', '/'],
  ['frontier', '/frontier.html'],
  ['decision', '/decision.html'],
  ['evidence', '/evidence.html'],
  ['rules', '/rules.html'],
];

const browser = await chromium.launch();
const errors: string[] = [];

for (const [size, viewport] of [
  ['desktop', { width: 1440, height: 900 }],
  ['mobile', { width: 390, height: 844 }],
] as const) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  for (const [name, path] of pages) {
    const page = await ctx.newPage();
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(`[${size}] ${name} console: ${m.text()}`);
    });
    page.on('pageerror', (e) => errors.push(`[${size}] ${name} pageerror: ${e.message}`));
    await page.goto(base + path, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(150);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflow > 1) errors.push(`[${size}] ${name} horizontal overflow: ${overflow}px`);
    await page.screenshot({ path: `${out}/${size}-${name}.png`, fullPage: true });
    await page.close();
  }
  await ctx.close();
}

await browser.close();
console.log(errors.length ? errors.join('\n') : 'no console errors / overflow');
