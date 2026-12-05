#!/usr/bin/env node
// reels trial next v1.6.0: decides what the trial plan posts now. Reads plan.json, variants.json, history.jsonl, stats.jsonl and state.json in this folder.
// usage: node trial/next.mjs <now>            -> one JSON object: the slot that is due now (due: true) or due: false
//        node trial/next.mjs links            -> the posted reels as a Python list [[n, "permalink"], ...] for the measuring cell
//        node trial/next.mjs report-sent <now> -> remembers that the final report went out
//   <now> = local time in Europe/Berlin as YYYY-MM-DDTHH:MM (TZ=Europe/Berlin date +%Y-%m-%dT%H:%M)
// Rules (trial/README.md): the band recipe with the most views after 24 h on average is the regular recipe (Stammrezept); a test changes
// one thing about it; from Wednesday the best other scene gets a second run per day; a reel above 300,000 views in 24 h gets two more
// runs of its recipe; on 2026-12-09 the regular recipe moves to normal reels if the band trial reels stay below half the old median.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const readJson = f => JSON.parse(fs.readFileSync(path.join(here, f), 'utf8'));
const readLines = f => fs.existsSync(path.join(here, f)) ? fs.readFileSync(path.join(here, f), 'utf8').split('\n').filter(x => x.trim()).map(x => JSON.parse(x)) : [];
const plan = readJson('plan.json'), VARS = readJson('variants.json').variants, hist = readLines('history.jsonl'), stats = readLines('stats.jsonl');
const statePath = path.join(here, 'state.json');
const state = fs.existsSync(statePath) ? JSON.parse(fs.readFileSync(statePath, 'utf8')) : {};
const saveState = () => fs.writeFileSync(statePath, JSON.stringify(state, null, 1) + '\n');
const R = plan.rules;
const T = s => Date.parse(s + ':00Z');                       // a local Berlin time, read as if it were UTC (only differences matter)
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const tsd = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const pct = n => n.toFixed(1).replace('.', ',') + ' %';
const vOf = id => { const v = VARS.find(x => x.id === id); if (!v) throw new Error('unknown variant ' + id); return v; };
const keyOf = r => r.base + (r.mods.length ? '+' + r.mods.join('+') : '');
const posted = hist.filter(h => h.permalink && (h.status === 'posted' || h.status === 'normal_fallback'));

const [, , cmd, arg2] = process.argv;
if (cmd === 'links') { console.log(JSON.stringify(posted.map(h => [h.n, h.permalink]))); process.exit(0); }
if (cmd === 'report-sent') { state.report_sent = arg2 || true; saveState(); console.log('ok'); process.exit(0); }
if (!cmd || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(cmd)) { console.error('usage: node trial/next.mjs YYYY-MM-DDTHH:MM | links | report-sent <now>'); process.exit(2); }
const nowStr = cmd, now = T(nowStr);

// the snapshot closest to 24 h, not younger than min_age_h
function v24(e) {
  const s = stats.filter(x => x.n === e.n && x.age_h >= R.min_age_h);
  if (!s.length) return null;
  const b = s.reduce((a, c) => Math.abs(c.age_h - 24) < Math.abs(a.age_h - 24) ? c : a);
  return { views: b.views || 0, skip: b.skip_rate == null ? 100 : b.skip_rate, watch: b.avg_watch_s || 0, age_h: b.age_h };
}
// groups of trial reels of one kind with their 24 h values, best first
function ranking(kind, keyFn) {
  const g = new Map();
  for (const e of posted) {
    if (e.kind !== kind || !e.trial) continue;
    const v = v24(e); if (!v) continue;
    const k = keyFn(e); if (!g.has(k)) g.set(k, { key: k, e, runs: [] }); g.get(k).runs.push(v);
  }
  return [...g.values()].map(x => ({ key: x.key, e: x.e, n: x.runs.length, views: mean(x.runs.map(r => r.views)), skip: mean(x.runs.map(r => r.skip)) })).sort((a, b) => b.views - a.views);
}
function champion() {
  const list = ranking('band', e => keyOf(e.recipe));
  if (!list.length) return { recipe: plan.stamm_start, why: 'Noch keine 24-Stunden-Werte, es gilt das Start-Stammrezept ' + keyOf(plan.stamm_start) + '.' };
  let w = list[0];
  if (list[1] && list[1].views >= (1 - R.tie) * w.views && list[1].skip < w.skip) w = list[1];
  return { recipe: w.e.recipe, why: 'Stammrezept ist ' + keyOf(w.e.recipe) + ': im Schnitt ' + tsd(w.views) + ' Aufrufe nach 24 h bei ' + pct(w.skip) + ' Absprung (' + w.n + (w.n === 1 ? ' Lauf' : ' Läufe') + ').' };
}
function testRecipe(t, champ) {
  if (t === 'retro') return { base: 'retro33', mods: [] };
  const m = plan.mods[t]; if (!m) throw new Error('unknown test ' + t);
  const mods = champ.mods.filter(x => x !== t && !(m.group && plan.mods[x] && plan.mods[x].group === m.group));
  return fixBase({ base: champ.base, mods: [...mods, t] });
}
// Studio 3.3 cannot do the changes that need 4.7: such a recipe runs on the same look in Studio 4.7
function fixBase(r) { return r.base === 'retro33' && r.mods.some(x => plan.mods[x] && plan.mods[x].needs47) ? { base: 'retro47', mods: r.mods } : r; }
function bestOther() {
  const list = ranking('other', e => e.variant), ok = list.filter(x => !(x.views < R.kill_views && x.skip > R.kill_skip));
  if (ok.length) return { variant: ok[0].key, role: 'best', why: 'beste andere Szene bisher: ' + vOf(ok[0].key).name + ' mit im Schnitt ' + tsd(ok[0].views) + ' Aufrufen nach 24 h' };
  const used = new Set(hist.filter(e => e.kind === 'other').map(e => e.variant)), alt = plan.alternates.find(a => !used.has(a));
  if (alt) return { variant: alt, role: 'new', why: 'keine andere Szene hat die Hürde geschafft (unter ' + tsd(R.kill_views) + ' Aufrufe und über ' + R.kill_skip + ' % Absprung), deshalb eine weitere neue Szene: ' + vOf(alt).name };
  if (list.length) return { variant: list[0].key, role: 'best', why: 'alle Szenen liegen unter der Hürde, es läuft die mit den meisten Aufrufen: ' + vOf(list[0].key).name };
  return { variant: plan.alternates[0], role: 'new', why: 'noch keine 24-Stunden-Werte für andere Szenen' };
}
// a reel above boost_views within about a day: its recipe gets boost_slots more runs
function boostFor(kind) {
  for (const e of posted) {
    if (e.kind !== kind || !e.trial || e.role === 'boost') continue;   // a boosted run does not start a boost of its own
    if (!stats.some(s => s.n === e.n && s.age_h <= 26 && (s.views || 0) > R.boost_views)) continue;
    if (hist.filter(h => h.boost_of === e.n).length < R.boost_slots) return e;
  }
  return null;
}
function rule6() {
  if (state.rule6) return state.rule6;
  if (now < T(R.rule6.from)) return null;
  const vals = posted.filter(e => e.kind === 'band' && e.trial).map(v24).filter(Boolean).map(v => v.views);
  if (vals.length < R.rule6.min_n) return null;
  const m = mean(vals), limit = R.rule6.factor * R.rule6.baseline_median;
  state.rule6 = { decided: nowStr, mode: m < limit ? 'normal' : 'trial', mean: Math.round(m), n: vals.length, limit };
  saveState();
  return Object.assign({ fresh: true }, state.rule6);
}

// the slot that is due: not handled yet, from 15 minutes before to 3 hours after its time
const done = new Set(hist.map(h => h.n));
const slot = plan.slots.filter(s => !done.has(s.n) && now >= T(s.at) - 15 * 60000 && now <= T(s.at) + 180 * 60000).sort((a, b) => T(a.at) - T(b.at))[0];
const left = plan.slots.filter(s => !done.has(s.n) && T(s.at) > now).length;
const reportDue = now >= T(R.report_at) && !state.report_sent;
if (!slot) {
  const nxt = plan.slots.filter(s => !done.has(s.n) && T(s.at) > now).sort((a, b) => T(a.at) - T(b.at))[0];
  console.log(JSON.stringify({ due: false, now: nowStr, next: nxt ? { n: nxt.n, at: nxt.at } : null, left, report: reportDue }, null, 1));
  process.exit(0);
}

const r6 = rule6(), boost = boostFor(slot.kind);
const d = { due: true, now: nowStr, n: slot.n, at: slot.at, day: slot.day, kind: slot.kind, role: slot.role, total: plan.slots.length - 1 };
let variant, recipe = null, extra = {}, why;
if (slot.kind === 'band') {
  const ch = champion();
  if (boost) { d.role = 'boost'; d.boost_of = boost.n; recipe = boost.recipe; why = 'Video ' + boost.n + ' hat über ' + tsd(R.boost_views) + ' Aufrufe geholt, deshalb läuft sein Rezept noch einmal frisch (statt: ' + (slot.role === 'test' ? 'Test ' + plan.tests[slot.test] : 'Stammrezept') + ')'; }
  else if (slot.role === 'test') { d.test = slot.test; recipe = testRecipe(slot.test, ch.recipe); why = 'Test „' + plan.tests[slot.test] + '“ als ' + keyOf(fixBase(recipe)) + '. ' + ch.why; }
  else { recipe = ch.recipe; why = ch.why; }
  recipe = fixBase(recipe);
  variant = vOf(recipe.base);
  for (const m of recipe.mods) Object.assign(extra, plan.mods[m].set || {});
  d.recipe = recipe;
  d.label = 'Bänder · ' + (d.role === 'boost' ? 'Nachlegen: ' + keyOf(recipe) : d.role === 'test' ? 'Test: ' + plan.tests[slot.test] : (slot.pilot ? 'Vorab: ' : '') + 'Stammrezept (' + keyOf(recipe) + ')');
} else {
  let pick;
  if (boost) { d.role = 'boost'; d.boost_of = boost.n; pick = { variant: boost.variant, why: 'Video ' + boost.n + ' hat über ' + tsd(R.boost_views) + ' Aufrufe geholt, deshalb läuft die Szene noch einmal frisch' }; }
  else if (slot.role === 'best') { pick = bestOther(); d.role = pick.role; }
  else pick = { variant: slot.variant, why: 'neue Szene laut Plan' };
  variant = vOf(pick.variant); why = pick.why;
  d.label = 'Andere · ' + variant.name + (d.role === 'best' ? ' (beste bisher, neue Fassung)' : d.role === 'boost' ? ' (Nachlegen)' : '');
}
// a new version: always a new seed. Bands: the colours of the day (plan.band_palettes), so that the regular recipe and the test of one day
// differ only in what is tested. Other scenes: from the second run of a scene other colours, the forge scenes switch between glut and plasma.
const runs = hist.filter(h => h.variant === variant.id && h.permalink).length;
let palette = 'Standard';
if (slot.kind === 'band') {
  const pn = (plan.band_palettes || {})[slot.at.slice(0, 10)] || 'Standard', p = plan.palettes.find(x => x[0] === pn);
  if (p) { palette = p[0]; Object.assign(extra, { c1: p[1], c2: p[2], c3: p[3] }); }
} else if (runs > 0 && !variant.fixedColors) {
  const p = plan.palettes[(runs - 1) % plan.palettes.length]; palette = p[0];
  Object.assign(extra, { c1: p[1], c2: p[2], c3: p[3] });
  if (variant.forge) { extra.forgeLook = runs % 2 === 1 ? 'plasma' : 'glut'; palette = extra.forgeLook === 'plasma' ? 'Plasma' : 'Glut'; }
}
const trial = !(d.role === 'stamm' && r6 && r6.mode === 'normal');
const tags = ['#satisfying', '#oddlysatisfying', ...(variant.tags || [])].join(' ');
let caption;
if (slot.kind === 'band') {
  const share = recipe.mods.map(m => plan.mods[m].caption2).filter(Boolean)[0];
  caption = 'Satisfying ' + variant.scene + ' Ball until 2048' + (share ? '\n' + share : '') + '\n\nPlay it yourself👇\nslicer.talfahrt.dev\nLink in Bio ❤️\n\n' + tags;
} else caption = variant.caption1 + '\n' + tags;
Object.assign(d, {
  variant: variant.id, name: variant.name, studio: variant.studio, seed: 1 + crypto.randomInt(99999), palette, extra,
  trial, graduation: trial ? plan.graduation : null, thumb_frac: slot.kind === 'band' ? 0.75 : 0.6,
  caption, caption1: caption.split('\n')[0], why, left
});
if (r6 && r6.fresh) d.rule6 = 'Vergleich mit den normalen Bänder-Reels: ' + r6.n + ' Bänder-Testreels kamen im Schnitt auf ' + tsd(r6.mean) + ' Aufrufe nach 24 h, die Grenze liegt bei ' + tsd(r6.limit) + '. ' + (r6.mode === 'normal' ? 'Das Stammrezept geht ab jetzt als normales Reel raus.' : 'Es bleibt bei Testreels.');
console.log(JSON.stringify(d, null, 1));
