// Records the demo from the live site, timed to work/timeline.json.
// Writes work/frames/*.jpg, work/frames.txt (ffmpeg concat list) and work/events.json (sounds).
import { chromium } from '../../twenty-minutes/node_modules/playwright-core/index.mjs';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
const base = process.env.BASE ?? 'https://aayush10shah-tech.github.io/next-leaf/';
const tl = JSON.parse(readFileSync('work/timeline.json', 'utf8'));
const S = Object.fromEntries(tl.scenes.map((s) => [s.scene, s]));
const line = (s, i) => S[s].lines[i].start;
const W = 1536, H = 864, CAP = 92;
rmSync('work/frames', { recursive: true, force: true }); mkdirSync('work/frames', { recursive: true });
const b = await chromium.launch({ channel: 'chrome' });
const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1.25, bypassCSP: true });
const p = await c.newPage();
p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
await p.goto(base); await p.evaluate(() => document.fonts.ready);
await p.addStyleTag({ content: `
  html { overflow: hidden; scroll-behavior: smooth; } body { padding-bottom: 420px; } header, nav, footer { display: none !important; } #root { padding-top: 16px; }
  .specimen { max-height: 440px; } .curve { max-height: 500px; }
  #cap { position: fixed; left: 0; right: 0; bottom: 0; height: ${CAP}px; z-index: 20; background: #24251e; color: #f3eee0; display: flex; align-items: center; justify-content: center; text-align: center; padding: 0 130px; font: 28px/1.22 'EB Garamond'; text-wrap: balance; }
  #card { position: fixed; inset: 0 0 ${CAP}px; z-index: 10; background: #e6dfca; display: grid; place-items: center; }
  #card div { width: 1200px; min-height: 560px; background: #fbf8ee; border: 6px double #24251e; padding: 50px 70px; display: flex; flex-direction: column; justify-content: center; }
  #card h1 { font-size: 132px; margin: 0 0 14px; } #card h2 { font-size: 52px; margin: 0 0 18px; } #card p { font-size: 34px; margin: 0 0 16px; max-width: none; }
  #card pre { margin: 10px 0 0; background: #24251e; color: #f3eee0; font: 19px/1.6 Consolas, monospace; padding: 22px 28px; }
  #tap { position: fixed; z-index: 30; width: 54px; height: 54px; margin: -27px; border-radius: 50%; background: #e0a93199; border: 4px solid #fff; pointer-events: none; opacity: 0; }
  #tap.go { animation: tap .4s; } @keyframes tap { 0% { opacity: 0; transform: scale(1.5); } 25% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(.8); } }` });
await p.evaluate(() => { for (const id of ['cap', 'tap']) { const e = document.createElement('div'); e.id = id; document.body.append(e); } });
const card = (h) => p.evaluate((h) => { document.getElementById('card')?.remove(); if (!h) return; const d = document.createElement('div'); d.id = 'card'; d.innerHTML = `<div>${h}</div>`; document.body.append(d); }, h);
const caption = (t) => p.evaluate((t) => { document.getElementById('cap').textContent = t; }, t);
const events = [], frames = [];
let t0 = 0;
const now = () => (performance.now() - t0) / 1000;
const at = async (t) => { const w = (t - now()) * 1000; if (w > 0) await p.waitForTimeout(w); };
const sound = (kind, gain = 1, t = now()) => events.push({ t: Math.round(t * 1000) / 1000, kind, gain });
const tapOn = async (loc) => {
  const r = await loc.boundingBox();
  await p.evaluate(([x, y]) => { const e = document.getElementById('tap'); e.style.left = `${x}px`; e.style.top = `${y}px`; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }, [r.x + r.width / 2, r.y + r.height / 2]);
  await p.waitForTimeout(120); sound('click', 0.8); await loc.dispatchEvent('click');
};
const button = (name) => p.getByRole('button', { name });
const slider = () => p.locator('#angle');
/** Slides the angle by hand, so the number can be seen moving. */
const slide = async (to, secs = 0.8) => {
  const from = Number(await slider().inputValue()); const n = Math.round(secs * 20);
  for (let i = 1; i <= n; i += 1) { await slider().fill(String(Math.round((from + ((to - from) * i) / n) * 2) / 2)); await p.waitForTimeout(35); }
};
const leaves = (n) => { const t = now(); for (let i = 0; i < n; i += 1) sound('leaf', 0.5, t + i * Math.min(0.09, 1.1 / n)); };
const grow = async (n = 8) => { await tapOn(button(/^Grow it/)); leaves(n); };
const scroll = (y) => p.evaluate((y) => window.scrollTo(0, y), y);
const tab = async (name) => { await p.evaluate((n) => [...document.querySelectorAll('nav button')].find((b) => b.textContent === n).click(), name); await scroll(0); };
const text = (sel) => p.locator(sel).first().innerText();

await card(`<h1>Next Leaf</h1><p>Where would you grow the next leaf?</p><p style="font-size:28px;color:#5d5c4f">CrackleHacks 2026 · theme: Plants · Aayush Shah</p>`);
const cdp = await c.newCDPSession(p);
cdp.on('Page.screencastFrame', (f) => { const file = `frames/${String(frames.length).padStart(5, '0')}.jpg`; writeFileSync(`work/${file}`, Buffer.from(f.data, 'base64')); frames.push([f.metadata.timestamp, file]); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 93, maxWidth: 1920, maxHeight: 1080 });
await p.waitForTimeout(500);
t0 = performance.now(); const wall0 = Date.now() / 1000;
const captions = (async () => { for (const l of tl.scenes.flatMap((s) => s.lines)) { await new Promise((r) => setTimeout(r, Math.max(0, (l.start - 0.05 - now()) * 1000))); await caption(l.text); } })();

// Why it matters: the same eight-leaf plant in the sandbox, so no puzzle tries are used up.
await at(S.why.start - 0.3); await tab('Your own'); await card('');
await at(line('why', 2) - 0.6); await slide(20, 0.6); leaves(8); console.log('20deg', await text('.caught'));
await at(line('why', 3) - 0.6); await slide(180, 0.6); leaves(8); console.log('180deg', await text('.caught'));
// Play, from a fresh start
await at(S.play.start - 0.1); await tab('The rosette'); console.log('log before play', await text('.log'));
await at(line('play', 2)); await p.locator('.bars').evaluate((e) => e.animate([{ outline: '4px solid #e0a931' }, { outline: '4px solid transparent' }], { duration: 3500 }));
await at(line('play', 3) - 0.9); await slide(90); await grow(); console.log('90', await text('.caught'));
await at(line('play', 4) - 0.9); await slide(135); await grow(); console.log('135', await text('.caught'), await text('.target'));
await at(line('play', 5) - 0.9); await slide(157); await grow(); console.log('157', await text('.caught'), await text('.stamp'));

await at(S.curve.start); const y = await p.locator('.reveal').evaluate((e) => e.getBoundingClientRect().top + scrollY - 14); await scroll(y);
await at(line('curve', 3)); await tapOn(button('Grow the golden one'));
await at(line('curve', 3) + 2.0); await scroll(0); leaves(8);

await at(S.crowd.start - 0.2); await tab('The crowd'); await at(S.crowd.start + 1.6); await slide(26.5, 1.2); await grow(21); console.log('crowd', await text('.caught'), await text('.stamp'));

await at(S.own.start - 0.2); await tab('Your own');
const range = (i) => p.locator('.shape input').nth(i);
const drag = async (i, to, step, secs) => { const from = Number(await range(i).inputValue()); for (let k = 1; k <= 12; k += 1) { await range(i).fill(String(Number((Math.round((from + ((to - from) * k) / 12) / step) * step).toFixed(2)))); await p.waitForTimeout((secs * 1000) / 12); } };
await at(S.own.start + 0.8); await drag(0, 16, 1, 1.2); await drag(2, 0.3, 0.05, 1.0);
await at(S.own.start + 4.2); await scroll(500); await drag(4, 0.3, 0.02, 1.8);

await at(S.how.start);
const src = readFileSync('../../next-leaf/src/light.ts', 'utf8').replace(/\r/g, '');
const code = src.slice(src.indexOf('          const k = row * size + col;'), src.indexOf('  const sum =')).split('\n').slice(0, 5).map((l) => l.slice(10)).join('\n');
await card(`<h2>How it works</h2><p>Leaves are flat ovals. The sun is morning, noon and afternoon rays.</p><p>Slide each leaf along the rays onto the ground, top leaf first.</p><pre>// src/light.ts, for every grid cell a leaf covers\n${code.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</pre><p style="margin-top:22px">TypeScript and React, all in your browser.</p>`);
await at(S.limits.start); await card(`<h2>What it is not</h2><p>Real leaves tilt, curl and follow the light.</p><p>Real plants do not calculate angles: auxin at the shoot tip places each leaf (Reinhardt et al., Nature, 2003).</p><p>Is the golden angle special for light? Debated (Strauss et al., New Phytologist, 2020).</p><p style="color:#5d5c4f">The four puzzle plants are invented shapes, not species.</p>`);
await at(S.end.start); await card(`<h1>Next Leaf</h1><p>aayush10shah-tech.github.io/next-leaf</p><p>github.com/aayush10shah-tech/next-leaf</p><p style="font-size:28px;color:#5d5c4f">Made by Aayush Shah with the assistance of Claude Code. The app uses no AI.</p>`); sound('win', 0.5, line('end', 1) + 2.2);
await at(tl.duration + 0.4); await captions;
await cdp.send('Page.stopScreencast');
const end = wall0 + tl.duration + 0.6;
const keep = frames.filter((f, i) => i === frames.length - 1 || frames[i + 1][0] > wall0);
let list = '';
keep.forEach(([t, file], i) => { const a = Math.max(t, wall0), z = i + 1 < keep.length ? keep[i + 1][0] : end; if (z > a) list += `file '${file}'\nduration ${(z - a).toFixed(4)}\n`; });
list += `file '${keep[keep.length - 1][1]}'\n`;
writeFileSync('work/frames.txt', list); writeFileSync('work/events.json', JSON.stringify(events));
console.log('frames', frames.length, 'late by', (now() - tl.duration - 0.4).toFixed(2), 's');
await b.close();
