// Exports subreddit and app-catalog artwork from the dev-only brand page.
// Usage: npm run preview:local (in another terminal), then: node scripts/brand-assets.mjs docs/community
// The featuring video needs an ffmpeg with libx264: on PATH, or set FFMPEG=/path/to/ffmpeg.
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { once } from 'node:events';
import { chromium } from 'playwright';

const outDir = process.argv[2] ?? 'docs/community';
const URL = 'http://localhost:5173/dev/brand.html';
const FPS = 30;
mkdirSync(outDir, { recursive: true });

// [element id, device scale factor] -> exported pixel size = CSS size × scale
const EXPORTS = [
  ['subreddit-icon', 1], // 300×300
  ['subreddit-banner', 2], // 2160×256 (2× the 1080×128 minimum, stays sharp)
  ['subreddit-mobile-banner', 2], // 1600×480, Reddit's recommended mobile banner size
  ['catalog-icon', 1], // 512×512 promotional icon
  ['catalog-fallback', 1], // 1500×1000, Reddit's recommended featuring size
  ['catalog-tile', 1], // 560×256, Reddit's recommended tile size
];

const openPage = async (browser, scale) => {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1200 }, deviceScaleFactor: scale });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  return page;
};

const browser = await chromium.launch();
for (const [id, scale] of EXPORTS) {
  const page = await openPage(browser, scale);
  await page.locator(`#${id}`).screenshot({ path: `${outDir}/${id}.png` });
  console.log(`${outDir}/${id}.png`);
  await page.close();
}

// Featuring video: render each frame exactly, then encode an H.264 MP4.
const video = `${outDir}/catalog-featuring.mp4`;
const page = await openPage(browser, 1);
const reel = page.locator('#catalog-video');
const frames = Number(await reel.getAttribute('data-frames'));
const ffmpeg = spawn(
  process.env.FFMPEG ?? 'ffmpeg',
  ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', video],
  { stdio: ['pipe', 'inherit', 'inherit'] }
);
ffmpeg.on('error', (error) => {
  console.error(`Could not start ffmpeg (${error.message}). Set FFMPEG to an ffmpeg with libx264.`);
  process.exit(1);
});
for (let i = 0; i < frames; i++) {
  await page.evaluate((n) => window.dispatchEvent(new CustomEvent('reel-frame', { detail: n })), i);
  const png = await reel.screenshot();
  if (!ffmpeg.stdin.write(png)) await once(ffmpeg.stdin, 'drain');
}
ffmpeg.stdin.end();
const [code] = await once(ffmpeg, 'close');
if (code !== 0) throw new Error(`ffmpeg exited with ${code}`);
console.log(`${video} (${frames} frames, ${(frames / FPS).toFixed(1)} s)`);
await browser.close();
