// reels sounds v1.0.0: renders the video of a decision from sounds/next.mjs with the Talfahrt Studio (1080 × 1920, 60 fps).
// usage: node sounds/render.mjs <decision.json> <studio index.html> <out.mp4>   [PREVIEW=1 renders 720p30]
// prints "RENDERED {seconds, thumb_ms, endcard}" at the end
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
const [, , decPath, htmlPath, outPath] = process.argv;
const dec = JSON.parse(fs.readFileSync(decPath, 'utf8'));
const preview = process.env.PREVIEW === '1';
const browser = await chromium.launch({ executablePath: fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined, headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 1400 } });
page.on('pageerror', e => console.error('pageerror:', e.message));
await page.goto('file://' + path.resolve(htmlPath));
await page.waitForFunction(() => window.__studio && window.__studio.state() && !window.__studio.broken(), null, { timeout: 120000 });
const res = await page.evaluate(async ({ set, seed, preview }) => {
  const s = window.__studio;
  const vb = document.querySelector('#modes [data-m=video]'); if (vb) { vb.click(); await new Promise(r => setTimeout(r, 300)); }
  await s.set(Object.assign({}, s.state(), set, { seed, sound: true, res: preview ? 720 : 1080, fps: preview ? 30 : 60, quality: 'mid', clip: 0, outMode: 'video' }));
  const st = s.state(); if (st.ropeTone !== set.ropeTone || st.ropeHook !== set.ropeHook) return { err: 'Studio hat die Einstellungen nicht übernommen: ' + st.ropeTone + ' / ' + st.ropeHook };
  const r = await s.exportVideo(); const bl = s.blob(); if (!r || !bl) return { err: (document.getElementById('status') || {}).textContent || 'Export fehlgeschlagen' };
  const u = new Uint8Array(await bl.arrayBuffer()); let bin = ''; for (let i = 0; i < u.length; i += 32768) bin += String.fromCharCode.apply(null, u.subarray(i, i + 32768));
  return { b64: btoa(bin), seconds: r.seconds, endcard: r.endcard };
}, { set: dec.set, seed: dec.seed, preview });
await browser.close();
if (res.err) { console.error('FAIL', res.err); process.exit(1); }
fs.writeFileSync(outPath, Buffer.from(res.b64, 'base64'));
console.log('RENDERED ' + JSON.stringify({ seconds: res.seconds, thumb_ms: Math.round(res.seconds * 1000 * dec.thumb_frac), endcard: res.endcard }));
