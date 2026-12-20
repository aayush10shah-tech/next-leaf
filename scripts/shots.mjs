/** Plays the built site in Chrome, fails on any page error, and saves the screenshots. `npm run build` first. */
import { chromium } from '../../twenty-minutes/node_modules/playwright-core/index.mjs';
import { serve } from './serve.mjs';

const site = process.env.BASE ?? null;
const local = site ? null : await serve();
const base = site ?? local.url;
const b = await chromium.launch({ channel: 'chrome' });
const errors = [];
const page = async (opts) => {
  const p = await (await b.newContext(opts)).newPage();
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await p.goto(base);
  await p.evaluate(() => document.fonts.ready);
  return p;
};
const set = (p, label, v) => p.getByLabel(label).fill(String(v));
const grow = async (p, angle) => { await set(p, /Turn this far/, angle); await p.getByRole('button', { name: /^Grow it/ }).click(); await p.waitForTimeout(1600); };
const shot = (p, name, full = false) => p.screenshot({ path: `submission/screenshots/${name}.png`, fullPage: full });

const p = await page({ viewport: { width: 1200, height: 860 }, deviceScaleFactor: 1.5 });
await shot(p, '01-start');
await grow(p, 90); await grow(p, 135);
await shot(p, '02-two-tries');
for (const a of [120, 150, 157]) await grow(p, a);
await p.locator('.reveal').scrollIntoViewIfNeeded();
await shot(p, '03-every-angle');
await p.getByRole('button', { name: 'The crowd' }).click();
await grow(p, 26.5);
await p.evaluate(() => scrollTo(0, 0));
await shot(p, '04-the-crowd');
await p.getByRole('button', { name: 'Your own' }).click();
await set(p, /Number of leaves/, 16); await set(p, /Angle between/, 99.5); await p.waitForTimeout(900);
await shot(p, '05-your-own-plant', true);
const m = await page({ viewport: { width: 375, height: 760 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await grow(m, 135);
console.log('phone overflow px', await m.evaluate(() => document.documentElement.scrollWidth - innerWidth));
await shot(m, '06-phone', true);
console.log('errors', errors);
await b.close(); local?.close();
process.exit(errors.length ? 1 : 0);
