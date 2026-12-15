// reels sounds v1.5.0: writes the result of a run to sounds/history.jsonl
// usage: node sounds/log.mjs <decision.json> status=<posted|failed|skipped> [posted=..] [permalink=..] [media_id=..] [seconds=..] [download=..] [note=..]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const dec = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const kv = Object.fromEntries(process.argv.slice(3).map(a => { const i = a.indexOf('='); return [a.slice(0, i), a.slice(i + 1)]; }));
if (kv.seconds) kv.seconds = Number(kv.seconds);
const row = Object.assign({ n: dec.n, at: dec.at, sound: dec.sound, label: dec.label, hook: dec.hook, palette: dec.palette, seed: dec.seed, studio: dec.studio.version, plan: dec.plan, trial: dec.trial }, kv);
fs.appendFileSync(path.join(here, 'history.jsonl'), JSON.stringify(row) + '\n');
console.log(JSON.stringify(row));
