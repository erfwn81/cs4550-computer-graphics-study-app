#!/usr/bin/env node
/* Render slide decks to PNG with headless Chrome.
   Usage: node tools/render-slides.js <file> [--deck main|review|<explainerId>] [--theme light|dark] [--out dir] [--steps] [--only 3,5]
   <file> is the basename in js/data/slides (e.g. ch5). Prints overflow warnings (content taller/wider than the slide). */
const path = require('path');
const fs = require('fs');
const PW = process.env.PLAYWRIGHT || '/opt/node-tools/node_modules/playwright';
const { chromium } = require(PW);

const args = process.argv.slice(2);
const file = args[0];
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const flag = (k) => args.includes('--' + k);
if (!file) { console.error('usage: render-slides.js <file> [--deck main] [--theme light] [--out dir] [--steps] [--only 1,2]'); process.exit(1); }

(async () => {
  const theme = opt('theme', 'light');
  const out = opt('out', `/tmp/slides/${file}`);
  const scale = +opt('scale', '1.2'); // 1600x900 * 1.2 = 1920x1080
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--allow-file-access-from-files'] });
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: scale });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const url = 'file://' + path.resolve(__dirname, 'slide-frame.html') + '?file=' + encodeURIComponent(file);
  await page.goto(url);
  await page.waitForFunction(() => window.__ready || window.__error, null, { timeout: 15000 });
  const err = await page.evaluate(() => window.__error);
  if (err) { console.error(err, errors); process.exit(2); }
  const keys = await page.evaluate(() => Object.keys(window.SLIDES));
  const deckKey = keys[0];
  const decks = opt('deck', null) ? [opt('deck')] : await page.evaluate((k) => {
    const D = window.SLIDES[k]; return ['main', ...(D.review ? ['review'] : []), ...((D.explainers || []).map((e) => e.id))];
  }, deckKey);
  const only = opt('only', null) ? opt('only').split(',').map((n) => +n - 1) : null;
  const report = [];
  for (const kind of decks) {
    const count = await page.evaluate(([k, kind]) => window.show(k, kind, 0, null, 'light').count, [deckKey, kind]);
    for (let i = 0; i < count; i++) {
      if (only && !only.includes(i)) continue;
      const info = await page.evaluate(([k, kind, i, theme]) => window.show(k, kind, i, null, theme), [deckKey, kind, i, theme]);
      await page.evaluate(() => document.fonts.ready);
      const base = `${out}/${kind}-${String(i + 1).padStart(2, '0')}`;
      if (flag('steps') && info.steps > 0) {
        for (let r = 0; r <= info.steps; r++) {
          await page.evaluate(([k, kind, i, r, theme]) => window.show(k, kind, i, r, theme), [deckKey, kind, i, r, theme]);
          await page.locator('#stage').screenshot({ path: `${base}-s${r}.png` });
        }
      } else {
        await page.locator('#stage').screenshot({ path: `${base}.png` });
      }
      report.push({ kind, slide: i + 1, steps: info.steps, overflow: info.overflow });
      if (info.overflow) console.log(`OVERFLOW ${kind} slide ${i + 1}`);
    }
  }
  fs.writeFileSync(`${out}/report.json`, JSON.stringify(report, null, 1));
  console.log(`rendered ${report.length} slides to ${out}; overflow: ${report.filter((r) => r.overflow).length}; errors: ${errors.length ? errors.join(' | ') : 'none'}`);
  await browser.close();
})();
