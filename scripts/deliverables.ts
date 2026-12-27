/* Capture all submission assets: screenshots, figure PNGs, GIF, and the 3:2 thumbnail.
   Requires `npm run build` first. Run: `node scripts/deliverables.ts` */
import { chromium, type Browser, type Page } from 'playwright';
import { mkdir, readFile, writeFile, rm, readdir, stat } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { startPreview } from './lib/preview.ts';
import { ALLOWED_THUMBNAIL_TEXT, writeThumbnailSource } from './thumbnail.ts';

const SHOTS = 'deliverables/screenshots';
const FIGS = 'deliverables/figures';
const GIFS = 'deliverables/gifs';
const TMP = 'qa-tmp/gif';

function pngSize(buf: Buffer): { width: number; height: number } {
  if (buf.length < 24 || buf.toString('ascii', 1, 4) !== 'PNG') throw new Error('not a PNG');
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

async function dims(path: string): Promise<string> {
  const b = await readFile(path);
  const { width, height } = pngSize(b);
  return `${width}×${height}`;
}

const written: string[] = [];
async function log(path: string): Promise<void> {
  const kb = Math.round((await stat(path)).size / 1024);
  const extra = path.endsWith('.png') ? ` ${await dims(path)}` : '';
  written.push(path);
  console.log(`  ${path} (${kb} KB${extra})`);
}

await mkdir(SHOTS, { recursive: true });
await mkdir(FIGS, { recursive: true });
await mkdir(GIFS, { recursive: true });
await mkdir(TMP, { recursive: true });

const preview = await startPreview(4182);
const browser: Browser = await chromium.launch();

async function open(viewport: { width: number; height: number }, path: string, dsf = 1): Promise<{ page: Page; close: () => Promise<void> }> {
  // reducedMotion makes the site's smooth scrolling instant, so scripted scroll
  // positions are settled before every screenshot (also exercises the reduced-motion CSS path).
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: dsf, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(preview.url + path, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  return { page, close: () => ctx.close() };
}

async function setPriority(page: Page, id: string): Promise<void> {
  await page.locator(`#priority-control label[data-priority="${id}"]`).click();
}

try {
  /* ------------------------------------------------------------------ */
  console.log('thumbnail');
  const thumbSource = writeThumbnailSource();
  const thumbOut = 'deliverables/thumbnail-9pm-aerator-call.png';
  {
    const ctx = await browser.newContext({ viewport: { width: 1536, height: 1024 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    await page.goto('file://' + thumbSource, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const info = await page.evaluate(() => {
      const norm = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();
      const poster = document.querySelector<HTMLElement>('.poster')!;
      const blocks = Array.from(poster.children)
        .filter((el) => !el.classList.contains('topbar'))
        .map((el) => {
          const r = el.getBoundingClientRect();
          const inner = Array.from(el.querySelectorAll<HTMLElement>('*'))
            .filter((c) => c.scrollWidth > c.clientWidth + 1)
            .map((c) => c.className);
          return { cls: el.className, top: Math.round(r.top), left: Math.round(r.left), right: Math.round(r.right), bottom: Math.round(r.bottom), overflow: inner };
        });
      return {
        text: norm(document.body.innerText),
        fonts: Array.from(document.fonts).filter((f) => f.status === 'loaded').map((f) => `${f.family} ${f.style}`),
        blocks,
        scrollW: document.documentElement.scrollWidth,
        scrollH: document.documentElement.scrollHeight,
      };
    });
    const expected = ALLOWED_THUMBNAIL_TEXT.map((s) => s.replace(/\s+/g, ' ').trim()).join(' ');
    const withinMargins = info.blocks.every((b) => b.left >= 60 && b.right <= 1476 && b.top >= 60 && b.bottom <= 964 && b.overflow.length === 0);
    if (info.text !== expected) {
      throw new Error(`Thumbnail text mismatch.\nExpected: ${expected}\nActual:   ${info.text}`);
    }
    if (!withinMargins || info.scrollW > 1536 || info.scrollH > 1024) {
      throw new Error(`Thumbnail layout problem: ${JSON.stringify(info.blocks)} scroll ${info.scrollW}×${info.scrollH}`);
    }
    if (info.fonts.length < 3) throw new Error(`Thumbnail fonts not loaded: ${JSON.stringify(info.fonts)}`);
    await page.screenshot({ path: thumbOut });
    await ctx.close();
  }
  await log(thumbOut);
  console.log(`  text verified: ${JSON.stringify(ALLOWED_THUMBNAIL_TEXT.join(' | '))}`);

  /* ------------------------------------------------------------------ */
  console.log('figure PNGs (2× device pixels)');
  {
    const { page, close } = await open({ width: 1440, height: 900 }, '/evidence.html', 2);
    await page.locator('#figure-1 .fig-canvas--wide svg').screenshot({ path: `${FIGS}/figure-1-mae-by-rule.png` });
    await page.locator('#figure-counts .fig-canvas--wide svg').screenshot({ path: `${FIGS}/figure-s1-decision-counts.png` });
    await close();
    await log(`${FIGS}/figure-1-mae-by-rule.png`);
    await log(`${FIGS}/figure-s1-decision-counts.png`);

    const { page: f2, close: c2 } = await open({ width: 1440, height: 900 }, '/frontier.html', 2);
    await f2.locator('#figure-2 .fig-canvas--wide svg').screenshot({ path: `${FIGS}/figure-2-operating-points.png` });
    await c2();
    await log(`${FIGS}/figure-2-operating-points.png`);

    const { page: f3, close: c3 } = await open({ width: 1440, height: 900 }, '/rules.html', 2);
    await f3.locator('#figure-3 .fig-canvas--wide svg').screenshot({ path: `${FIGS}/figure-3-sensitivity-structure.png` });
    await c3();
    await log(`${FIGS}/figure-3-sensitivity-structure.png`);
  }

  /* ------------------------------------------------------------------ */
  console.log('desktop screenshots (1440×900)');

  // 01 — Tonight first screen (cold five-second test, neutral state)
  {
    const { page, close } = await open({ width: 1440, height: 900 }, '/');
    await page.screenshot({ path: `${SHOTS}/01-tonight-desktop-first-screen.png` });
    await close();
    await log(`${SHOTS}/01-tonight-desktop-first-screen.png`);
  }

  // 02 — Tonight after choosing "Avoid missed low nights": proof, selector and verdict in one view
  {
    const { page, close } = await open({ width: 1440, height: 900 }, '/');
    await setPriority(page, 'misses');
    await page.evaluate(() => {
      const heroTop = document.querySelector<HTMLElement>('.hero')!.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: heroTop + 235, behavior: 'instant' as ScrollBehavior });
    });
    await page.waitForTimeout(80);
    await page.screenshot({ path: `${SHOTS}/02-tonight-desktop-priority-misses.png` });
    await close();
    await log(`${SHOTS}/02-tonight-desktop-priority-misses.png`);
  }

  // 03–06 — Frontier in the misses state
  {
    const { page, close } = await open({ width: 1440, height: 900 }, '/frontier.html?priority=misses');
    await page.screenshot({ path: `${SHOTS}/03-frontier-desktop-priority-misses.png` });
    await log(`${SHOTS}/03-frontier-desktop-priority-misses.png`);
    await page.locator('#figure-2').screenshot({ path: `${SHOTS}/04-frontier-desktop-figure-2.png` });
    await log(`${SHOTS}/04-frontier-desktop-figure-2.png`);
    await page.locator('.lab-grid').screenshot({ path: `${SHOTS}/05-frontier-desktop-lab.png` });
    await log(`${SHOTS}/05-frontier-desktop-lab.png`);
    await page.locator('.lab-table-block').screenshot({ path: `${SHOTS}/06-frontier-desktop-lab-table.png` });
    await log(`${SHOTS}/06-frontier-desktop-lab-table.png`);
    await close();
  }

  // 07 — Decision table with S6 column highlighted
  {
    const { page, close } = await open({ width: 1440, height: 900 }, '/decision.html?priority=misses');
    await page.locator('.dt-shell').screenshot({ path: `${SHOTS}/07-decision-desktop-priority-misses.png` });
    await close();
    await log(`${SHOTS}/07-decision-desktop-priority-misses.png`);
  }

  // 08–09 — Evidence figures
  {
    const { page, close } = await open({ width: 1440, height: 900 }, '/evidence.html');
    await page.locator('#figure-1').screenshot({ path: `${SHOTS}/08-evidence-desktop-figure-1.png` });
    await log(`${SHOTS}/08-evidence-desktop-figure-1.png`);
    await page.locator('#figure-counts').screenshot({ path: `${SHOTS}/09-evidence-desktop-decision-counts.png` });
    await log(`${SHOTS}/09-evidence-desktop-decision-counts.png`);
    await close();
  }

  // 10–11 — Write-up top + Figure 3
  {
    const { page, close } = await open({ width: 1440, height: 900 }, '/rules.html');
    await page.screenshot({ path: `${SHOTS}/10-writeup-desktop-top.png` });
    await log(`${SHOTS}/10-writeup-desktop-top.png`);
    await page.locator('#figure-3').screenshot({ path: `${SHOTS}/11-writeup-desktop-figure-3.png` });
    await log(`${SHOTS}/11-writeup-desktop-figure-3.png`);
    await close();
  }

  /* ------------------------------------------------------------------ */
  console.log('mobile screenshots (390×844, 2× device pixels)');
  {
    const { page, close } = await open({ width: 390, height: 844 }, '/', 2);
    await page.screenshot({ path: `${SHOTS}/12-tonight-mobile-first-screen.png` });
    await close();
    await log(`${SHOTS}/12-tonight-mobile-first-screen.png`);
  }
  {
    const { page, close } = await open({ width: 390, height: 844 }, '/frontier.html?priority=misses', 2);
    await page.locator('.lab-grid').screenshot({ path: `${SHOTS}/13-frontier-mobile-lab.png` });
    await close();
    await log(`${SHOTS}/13-frontier-mobile-lab.png`);
  }
  {
    const { page, close } = await open({ width: 390, height: 844 }, '/decision.html?priority=misses', 2);
    await page.evaluate(() => {
      const card = document.querySelector<HTMLElement>('.dt-card[data-rule="s6"]')!;
      const y = card.getBoundingClientRect().top + window.scrollY - 14;
      window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
    });
    await page.waitForTimeout(80);
    await page.screenshot({ path: `${SHOTS}/14-decision-mobile.png` });
    await close();
    await log(`${SHOTS}/14-decision-mobile.png`);
  }
  {
    const { page, close } = await open({ width: 390, height: 844 }, '/evidence.html', 2);
    await page.locator('#figure-1').screenshot({ path: `${SHOTS}/15-evidence-mobile-figure-1.png` });
    await close();
    await log(`${SHOTS}/15-evidence-mobile-figure-1.png`);
  }

  /* ------------------------------------------------------------------ */
  console.log('GIF: illustrative threshold slider 50 → 90 → 50');
  let gifPath = '';
  {
    const { page, close } = await open({ width: 1440, height: 900 }, '/frontier.html');
    await page.locator('.lab-grid').scrollIntoViewIfNeeded();
    await page.evaluate(() => {
      const labGrid = document.querySelector<HTMLElement>('.lab-grid')!;
      const bar = document.createElement('div');
      bar.id = 'gif-caption';
      bar.style.cssText =
        'background:#162a38;border:1.5px solid #f2a43a;border-bottom:0;border-radius:8px 8px 0 0;color:#f5f0e5;' +
        'padding:14px 22px 15px;font:600 17px/1.4 "Public Sans Variable","Public Sans",sans-serif;letter-spacing:0.005em;';
      bar.innerHTML =
        '<span style="color:#f2a43a;font-family:\'IBM Plex Mono\',monospace;font-size:12.5px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;display:block;margin-bottom:3px">Illustrative synthetic demo · not USGS data</span>' +
        'Threshold 50 → 90 → 50: missed demo low-oxygen nights go 7 → 18; false alarms go 11 → 0.';
      labGrid.parentElement!.insertBefore(bar, labGrid);
    });
    const seq: [number, number][] = [
      [50, 1.6],
      [60, 0.55],
      [70, 0.55],
      [80, 0.55],
      [90, 1.8],
      [80, 0.55],
      [70, 0.55],
      [60, 0.55],
    ];
    const concat: string[] = ['ffconcat version 1.0'];
    for (let i = 0; i < seq.length; i++) {
      const [t, dur] = seq[i]!;
      await page.evaluate((val) => {
        const slider = document.querySelector<HTMLInputElement>('#lab-threshold')!;
        slider.value = String(val);
        slider.dispatchEvent(new Event('input', { bubbles: true }));
      }, t);
      await page.waitForTimeout(90);
      const clip = await page.evaluate(() => {
        const a = document.getElementById('gif-caption')!.getBoundingClientRect();
        const b = document.querySelector<HTMLElement>('.lab-grid')!.getBoundingClientRect();
        return { x: b.left + window.scrollX, y: a.top + window.scrollY, width: b.width, height: b.bottom - a.top };
      });
      const file = `frame-${String(i + 1).padStart(2, '0')}.png`;
      await page.screenshot({ path: `${TMP}/${file}`, fullPage: true, clip });
      concat.push(`file '${file}'`, `duration ${dur}`);
    }
    concat.push(`file 'frame-${String(seq.length).padStart(2, '0')}.png'`);
    await writeFile(`${TMP}/list.txt`, concat.join('\n') + '\n');

    gifPath = `${GIFS}/frontier-threshold-slider.gif`;
    const ffmpeg = process.env['FFMPEG'] ?? 'ffmpeg';
    execFileSync(
      ffmpeg,
      [
        '-y',
        '-f', 'concat',
        '-safe', '0',
        '-i', `${TMP}/list.txt`,
        '-vf', 'fps=10,scale=1000:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=200:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle',
        '-loop', '0',
        gifPath,
      ],
      { cwd: process.cwd(), stdio: ['ignore', 'ignore', 'pipe'] },
    );
    await close();
    await log(gifPath);
    for (const f of await readdir(TMP)) await rm(`${TMP}/${f}`);
    await rm(TMP, { recursive: true, force: true });
  }
} finally {
  await browser.close();
  preview.stop();
}

console.log(`\nDeliverables capture complete: ${written.length} files.`);
