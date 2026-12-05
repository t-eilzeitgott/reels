#!/usr/bin/env node
// reels trial report v1.6.0: prints the figures of the trial plan for the final report (and for a quick look in between).
// usage: node trial/report.mjs
// Value of a reel = views in the snapshot closest to 24 h (not younger than 20 h); "latest" = its newest snapshot.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const readJson = f => JSON.parse(fs.readFileSync(path.join(here, f), 'utf8'));
const readLines = f => fs.existsSync(path.join(here, f)) ? fs.readFileSync(path.join(here, f), 'utf8').split('\n').filter(x => x.trim()).map(x => JSON.parse(x)) : [];
const plan = readJson('plan.json'), hist = readLines('history.jsonl'), stats = readLines('stats.jsonl');
const state = fs.existsSync(path.join(here, 'state.json')) ? readJson('state.json') : {};
const R = plan.rules, mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const tsd = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const keyOf = r => r.base + (r.mods.length ? '+' + r.mods.join('+') : '');
const posted = hist.filter(h => h.permalink);
const snap = (e, pick) => { const s = stats.filter(x => x.n === e.n); if (!s.length) return null; return pick(s); };
const v24 = e => snap(e, s => { const o = s.filter(x => x.age_h >= R.min_age_h); return o.length ? o.reduce((a, c) => Math.abs(c.age_h - 24) < Math.abs(a.age_h - 24) ? c : a) : null; });
const latest = e => snap(e, s => s.reduce((a, c) => c.age_h > a.age_h ? c : a));
const rows = posted.map(e => ({ e, v: v24(e), l: latest(e) }));
const done = rows.filter(r => r.v);

console.log('TESTREEL-PLAN ' + plan.slots[0].at.slice(0, 10) + ' bis ' + plan.slots[plan.slots.length - 1].at.slice(0, 10));
console.log('gepostet: ' + posted.length + ' von ' + plan.slots.length + ' (Testreels: ' + posted.filter(e => e.trial).length + ', normale Reels: ' + posted.filter(e => !e.trial).length + '), nicht gepostet: ' + hist.filter(h => !h.permalink).map(h => h.n + ' ' + h.status).join(', '));
console.log('Aufrufe zusammen (neuester Stand): ' + tsd(rows.reduce((a, r) => a + (r.l ? r.l.views || 0 : 0), 0)));
console.log('\nVIDEOS, nach Aufrufen nach 24 h');
for (const r of [...rows].sort((a, b) => ((b.v || b.l || {}).views || 0) - ((a.v || a.l || {}).views || 0))) {
  const x = r.v || r.l;
  console.log([String(r.e.n).padStart(2), r.e.at.slice(5).replace('T', ' '), (r.e.trial ? 'Test' : 'normal').padEnd(6), r.e.label, x ? tsd(x.views) + ' Aufrufe' + (r.v ? '' : ' (erst ' + x.age_h + ' h alt)') + ', Absprung ' + x.skip_rate + ' %, Wiedergabe ' + x.avg_watch_s + ' s, Shares ' + x.shares + ', neuester Stand ' + tsd(r.l.views) : 'keine Messung', r.e.permalink].join(' | '));
}
const group = (list, keyFn) => { const g = new Map(); for (const r of list) { const k = keyFn(r.e); if (!g.has(k)) g.set(k, []); g.get(k).push(r.v); } return [...g.entries()].map(([k, v]) => ({ k, n: v.length, views: mean(v.map(x => x.views || 0)), skip: mean(v.map(x => x.skip_rate || 0)), watch: mean(v.map(x => x.avg_watch_s || 0)) })).sort((a, b) => b.views - a.views); };
const line = x => '  ' + x.k + ': ' + tsd(x.views) + ' Aufrufe im Schnitt, Absprung ' + x.skip.toFixed(1) + ' %, Wiedergabe ' + x.watch.toFixed(1) + ' s (' + x.n + (x.n === 1 ? ' Lauf' : ' Läufe') + ')';
const bandT = done.filter(r => r.e.kind === 'band' && r.e.trial), otherT = done.filter(r => r.e.kind === 'other' && r.e.trial);
console.log('\nBÄNDER-REZEPTE (nur Testreels)'); for (const x of group(bandT, e => keyOf(e.recipe))) console.log(line(x));
console.log('\nBÄNDER-TESTS gegen das Rezept, das zu der Zeit Stammrezept war');
for (const r of bandT.filter(r => r.e.role === 'test')) console.log('  ' + plan.tests[r.e.test] + ' (' + keyOf(r.e.recipe) + '): ' + tsd(r.v.views) + ' Aufrufe, Absprung ' + r.v.skip_rate + ' %');
console.log('\nANDERE SZENEN (nur Testreels)'); for (const x of group(otherT, e => e.name)) console.log(line(x));
console.log('\nUHRZEITEN (Testreels, Aufrufe nach 24 h im Schnitt)');
for (const t of ['02:41', '08:41', '14:41', '20:41']) {
  const b = bandT.filter(r => r.e.at.endsWith(t)), o = otherT.filter(r => r.e.at.endsWith(t));
  console.log('  ' + t + ': Bänder ' + (b.length ? tsd(mean(b.map(r => r.v.views))) + ' (' + b.length + ')' : 'keine') + ', andere ' + (o.length ? tsd(mean(o.map(r => r.v.views))) + ' (' + o.length + ')' : 'keine'));
}
const bandN = done.filter(r => r.e.kind === 'band' && !r.e.trial);
console.log('\nTESTREEL GEGEN NORMALES REEL');
console.log('  Bänder-Testreels: ' + (bandT.length ? tsd(mean(bandT.map(r => r.v.views))) + ' im Schnitt (' + bandT.length + ')' : 'keine') + '; normale Bänder-Reels im Plan: ' + (bandN.length ? tsd(mean(bandN.map(r => r.v.views))) + ' im Schnitt (' + bandN.length + ')' : 'keine') + '; Median der normalen Bänder-Reels vom 24.11. bis 5.12.: ' + tsd(R.rule6.baseline_median));
console.log('  Entscheidung vom ' + R.rule6.from.slice(0, 10) + ': ' + (state.rule6 ? state.rule6.mode + ' (Schnitt ' + tsd(state.rule6.mean) + ' aus ' + state.rule6.n + ', Grenze ' + tsd(state.rule6.limit) + ')' : 'noch keine'));
const top = [...done].sort((a, b) => b.v.views - a.v.views)[0];
if (top) console.log('\nBESTES VIDEO: ' + top.e.label + ' vom ' + top.e.at.replace('T', ' ') + ' mit ' + tsd(top.v.views) + ' Aufrufen nach 24 h (neuester Stand ' + tsd(top.l.views) + '), ' + top.e.permalink);
