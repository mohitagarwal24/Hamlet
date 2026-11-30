// Usage: node scripts/screenshot.mjs <outDir> '<name>=<path>@<w>x<h>[|dark][|click=<selector>][|wait=<ms>]'...
// Captures the local preview (npm run preview:local) for visual review.
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const [outDir, ...shots] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
for (const spec of shots) {
  const eq = spec.indexOf('=');
  const name = spec.slice(0, eq);
  const [target, ...flags] = spec.slice(eq + 1).split('|');
  const at = target.lastIndexOf('@');
  const path = target.slice(0, at);
  const size = target.slice(at + 1);
  const [width, height] = size.split('x').map(Number);
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: Number(process.env.DPR ?? 1),
    colorScheme: flags.includes('dark') ? 'dark' : 'light',
  });
  page.on('pageerror', (e) => console.error(`[${name}] page error:`, e.message));
  page.on('console', (m) => m.type() === 'error' && console.error(`[${name}] console:`, m.text()));
  await page.goto(`http://localhost:5173${path}`, { waitUntil: 'networkidle' });
  for (const f of flags) {
    if (f.startsWith('click=')) {
      await page.click(f.slice(6));
      await page.waitForTimeout(400);
    } else if (f.startsWith('wait=')) {
      await page.waitForTimeout(Number(f.slice(5)));
    }
  }
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${outDir}/${name}.png` });
  const overflow = await page.evaluate(() => ({
    x: document.documentElement.scrollWidth > window.innerWidth,
    y: document.documentElement.scrollHeight > window.innerHeight,
  }));
  console.log(`${name}: saved (${width}x${height}) overflow x=${overflow.x} y=${overflow.y}`);
  await page.close();
}
await browser.close();
