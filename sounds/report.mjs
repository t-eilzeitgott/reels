// reels sounds v1.6.0: numbers for the 6-hour sound plan.
// usage: node sounds/report.mjs links   → [[n, permalink], …] of the posted reels and of plan.extra_links (for the measurement)
//        node sounds/report.mjs         → one JSON object: per reel the numbers closest to 24 h, per sound and per hook the means,
//                                         and (1.6.0, Jerome 17.12.) "compare": Idle to Redline (X2) against V8 (#17) and Day 19 (D19)
//                                         by average watch time and skip rate, not only by views
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const plan = JSON.parse(fs.readFileSync(path.join(here, 'plan.json'), 'utf8'));
const rd = f => fs.existsSync(path.join(here, f)) ? fs.readFileSync(path.join(here, f), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
const hist = rd('history.jsonl').filter(h => h.status === 'posted' && h.permalink), stats = rd('stats.jsonl'), extra = plan.extra_links || [];
if (process.argv[2] === 'links') { console.log(JSON.stringify(hist.map(h => [h.n, h.permalink]).concat(extra))); process.exit(0); }
const near24 = (n, link) => stats.filter(x => x.n === n && x.permalink === link).sort((a, b) => Math.abs(a.age_h - 24) - Math.abs(b.age_h - 24))[0];
const rows = hist.map(h => {
  const s = near24(h.n, h.permalink);
  return { n: h.n, at: h.at, sound: h.sound, hook: h.hook, palette: h.palette, permalink: h.permalink, views: s ? s.views : null, age_h: s ? s.age_h : null, avg_watch_s: s ? s.avg_watch_s : null, skip_rate: s ? s.skip_rate : null, shares: s ? s.shares : null, comments: s ? s.comments : null };
});
const mean = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null;
const mean1 = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length * 10) / 10 : null;
const by = k => {
  const o = {}; for (const r of rows) if (r.views !== null) (o[r[k]] = o[r[k]] || []).push(r);
  return Object.entries(o).map(([key, v]) => ({ [k]: key, mean_views: mean(v.map(r => r.views)), mean_watch_s: mean1(v.filter(r => r.avg_watch_s !== null).map(r => r.avg_watch_s)), mean_skip: mean1(v.filter(r => r.skip_rate !== null && r.skip_rate !== undefined).map(r => r.skip_rate)), runs: v.length })).sort((a, b) => b.mean_views - a.mean_views);
};
const slot = r => r.at.slice(11);
// 1.6.0: Idle to Redline against V8 and Day 19, at about 24 h and as measured last
const compare = (() => {
  const C = plan.compare; if (!C) return null;
  const link = n => { const h = hist.find(x => x.n === n); if (h) return h.permalink; const e = extra.find(x => x[0] === n); return e ? e[1] : null; };
  const pick = s => s ? { age_h: s.age_h, views: s.views, avg_watch_s: s.avg_watch_s, skip_rate: s.skip_rate, likes: s.likes, comments: s.comments, shares: s.shares, saved: s.saved } : null;
  return [C.x].concat(C.against).map(n => {
    const l = link(n), all = stats.filter(x => x.n === n && x.permalink === l).sort((a, b) => a.age_h - b.age_h);
    return { n, permalink: l, near_24h: pick(near24(n, l)), latest: pick(all[all.length - 1]), jerome: (C.jerome || {})[String(n)] || null };
  });
})();
console.log(JSON.stringify({ reels: rows, by_sound: by('sound'), by_hook: by('hook'), by_time: (() => { const o = {}; for (const r of rows) if (r.views !== null) (o[slot(r)] = o[slot(r)] || []).push(r.views); return Object.entries(o).map(([t, v]) => ({ time: t, mean_views: mean(v), runs: v.length })).sort((a, b) => b.mean_views - a.mean_views); })(), best: rows.filter(r => r.views !== null).sort((a, b) => b.views - a.views)[0] || null, compare }, null, 1));
