// reels sounds v1.0.0: numbers for the 6-hour sound plan.
// usage: node sounds/report.mjs links   → [[n, permalink], …] of the posted reels (for the measurement)
//        node sounds/report.mjs         → one JSON object: per reel the views closest to 24 h, per sound and per hook the mean
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const rd = f => fs.existsSync(path.join(here, f)) ? fs.readFileSync(path.join(here, f), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
const hist = rd('history.jsonl').filter(h => h.status === 'posted' && h.permalink), stats = rd('stats.jsonl');
if (process.argv[2] === 'links') { console.log(JSON.stringify(hist.map(h => [h.n, h.permalink]))); process.exit(0); }
const rows = hist.map(h => {
  const s = stats.filter(x => x.n === h.n && x.permalink === h.permalink).sort((a, b) => Math.abs(a.age_h - 24) - Math.abs(b.age_h - 24))[0];
  return { n: h.n, at: h.at, sound: h.sound, hook: h.hook, palette: h.palette, permalink: h.permalink, views: s ? s.views : null, age_h: s ? s.age_h : null, avg_watch_s: s ? s.avg_watch_s : null, skip_rate: s ? s.skip_rate : null, shares: s ? s.shares : null, comments: s ? s.comments : null };
});
const mean = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null;
const by = k => { const o = {}; for (const r of rows) if (r.views !== null) (o[r[k]] = o[r[k]] || []).push(r.views); return Object.entries(o).map(([key, v]) => ({ [k]: key, mean_views: mean(v), runs: v.length })).sort((a, b) => b.mean_views - a.mean_views); };
const slot = r => r.at.slice(11);
console.log(JSON.stringify({ reels: rows, by_sound: by('sound'), by_hook: by('hook'), by_time: (() => { const o = {}; for (const r of rows) if (r.views !== null) (o[slot(r)] = o[slot(r)] || []).push(r.views); return Object.entries(o).map(([t, v]) => ({ time: t, mean_views: mean(v), runs: v.length })).sort((a, b) => b.mean_views - a.mean_views); })(), best: rows.filter(r => r.views !== null).sort((a, b) => b.views - a.views)[0] || null }, null, 1));
