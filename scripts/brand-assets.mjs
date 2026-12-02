// Exports subreddit and app-catalog artwork from the dev-only brand page.
// Usage: npm run preview:local (in another terminal), then: node scripts/brand-assets.mjs docs/community
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const outDir = process.argv[2] ?? 'docs/community';
mkdirSync(outDir, { recursive: true });

// [element id, device scale factor] -> exported pixel size = CSS size × scale
const EXPORTS = [
  ['subreddit-icon', 1], // 300×300
  ['subreddit-banner', 2], // 2160×256 (2× the 1080×128 minimum, stays sharp)
  ['catalog-icon', 1], // 512×512
  ['catalog-featuring', 2], // 1920×1080
  ['catalog-tile', 2], // 1080×1080
];

const browser = await chromium.launch();
for (const [id, scale] of EXPORTS) {
  const page = await browser.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: scale });
  await page.goto('http://localhost:5173/dev/brand.html', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.locator(`#${id}`).screenshot({ path: `${outDir}/${id}.png` });
  console.log(`${outDir}/${id}.png`);
  await page.close();
}
await browser.close();
