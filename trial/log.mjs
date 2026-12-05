#!/usr/bin/env node
// reels trial log v1.6.0: appends the outcome of one run to trial/history.jsonl, from the decision of trial/next.mjs.
// usage: node trial/log.mjs <decision.json> status=posted|normal_fallback|skipped|failed [posted=YYYY-MM-DDTHH:MM] [permalink=URL] [media_id=ID] [seconds=N] [download=URL] [note=TEXT]
//   posted          = went out as decided (a trial reel, or a normal reel where the decision says trial: false)
//   normal_fallback = Instagram refused the trial reel, the band video went out as a normal reel
//   skipped         = Instagram refused the trial reel and the video was not posted (other scenes)
//   failed          = rendering or posting did not work
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const [, , file, ...rest] = process.argv;
if (!file) { console.error('usage: node trial/log.mjs decision.json status=posted permalink=... media_id=... seconds=... download=... posted=...'); process.exit(2); }
const d = JSON.parse(fs.readFileSync(file, 'utf8'));
if (!d.due) { console.error('decision has no due slot'); process.exit(2); }
const a = {}; for (const x of rest) { const i = x.indexOf('='); if (i < 1) { console.error('bad argument', x); process.exit(2); } a[x.slice(0, i)] = x.slice(i + 1); }
const STATUS = ['posted', 'normal_fallback', 'skipped', 'failed'];
if (!STATUS.includes(a.status)) { console.error('status must be one of', STATUS.join(', ')); process.exit(2); }
const live = a.status === 'posted' || a.status === 'normal_fallback';
if (live && !/^https:\/\/www\.instagram\.com\//.test(a.permalink || '')) { console.error('a posted reel needs permalink=https://www.instagram.com/...'); process.exit(2); }
const histPath = path.join(here, 'history.jsonl');
const old = fs.existsSync(histPath) ? fs.readFileSync(histPath, 'utf8').split('\n').filter(x => x.trim()).map(x => JSON.parse(x)) : [];
if (old.some(h => h.n === d.n)) { console.error('slot', d.n, 'is already in history.jsonl'); process.exit(3); }
const e = {
  n: d.n, at: d.at, day: d.day, posted: a.posted || null, kind: d.kind, role: d.role,
  ...(d.test ? { test: d.test } : {}), ...(d.recipe ? { recipe: d.recipe } : {}), ...(d.boost_of != null ? { boost_of: d.boost_of } : {}),
  variant: d.variant, name: d.name, label: d.label, studio: d.studio, seed: d.seed, palette: d.palette, extra: d.extra,
  trial: a.status === 'posted' && d.trial ? d.graduation : null, status: a.status,
  permalink: live ? a.permalink : null, media_id: live ? a.media_id || null : null,
  seconds: a.seconds ? Number(a.seconds) : null, caption1: d.caption1, download: a.download || null, why: d.why,
  ...(a.note ? { note: a.note } : {})
};
fs.appendFileSync(histPath, JSON.stringify(e) + '\n');
console.log('logged slot', e.n, e.status, e.permalink || '');
