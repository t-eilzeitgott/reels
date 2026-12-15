// reels sounds v1.5.0: decides what one run of the 6-hour plan posts (Jerome, 11.12.2026: new videos with the band sounds, always trial reels).
// usage: node sounds/next.mjs <now YYYY-MM-DDTHH:MM, Europe/Berlin>   prints one JSON decision; {"due": false, ...} when nothing is due
// The decision says everything the run needs: sound, colours, hook, settings for the Studio, seed, caption, cover frame.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const plan = JSON.parse(fs.readFileSync(path.join(here, 'plan.json'), 'utf8'));
const histFile = path.join(here, 'history.jsonl');
const hist = fs.existsSync(histFile) ? fs.readFileSync(histFile, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
const now = process.argv[2];
if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(now || '')) { console.error('usage: node sounds/next.mjs YYYY-MM-DDTHH:MM'); process.exit(2); }
const min = s => { const [d, t] = s.split('T'), [Y, M, D] = d.split('-').map(Number), [h, m] = t.split(':').map(Number); return Date.UTC(Y, M - 1, D, h, m) / 60000; };
const fmt = x => new Date(x * 60000).toISOString().slice(0, 16);
// every slot of the plan, in order
const slots = []; for (let d = min(plan.first.slice(0, 10) + 'T00:00'); d <= min(plan.last.slice(0, 10) + 'T00:00'); d += 1440) for (const s of plan.slots) { const [h, m] = s.split(':').map(Number), at = d + h * 60 + m; if (at >= min(plan.first) && at <= min(plan.last)) slots.push(fmt(at)); }
const t = min(now), done = new Set(hist.map(h => h.at));
const slot = slots.find(s => Math.abs(min(s) - t) <= plan.window_min && !done.has(s));
const later = slots.find(s => min(s) > t + plan.window_min);
if (!slot) { console.log(JSON.stringify({ due: false, next: later || null, finished: !later && t > min(plan.last) + plan.window_min, posted: hist.filter(h => h.status === 'posted').length, of: slots.length })); process.exit(0); }
const n = slots.indexOf(slot) + 1;
// 1.5.0 (Jerome 15.12.): a slot in plan.special gets one of the new sounds, with its own preferred colours and hook
const sp = plan.special && plan.special[slot] ? plan.special[slot] : null;
// the sound: every plan.piano_every-th video the rising piano ("bells", Day 9's sound), otherwise the engine sound used least so far,
// in the order of the plan (so all of them come round before any comes twice)
const piano = plan.piano && n % plan.piano.every === plan.piano.at;
const used = id => hist.filter(h => h.sound === id && h.status !== 'failed').length;
const sound = sp ? plan.new_sounds[sp.sound] : piano ? plan.piano : plan.sounds.slice().sort((a, b) => used(a.id) - used(b.id) || plan.sounds.indexOf(a) - plan.sounds.indexOf(b))[0];
// colours: never one of the last four (a special slot takes its own colours if they are allowed)
const recent = hist.slice(-4).map(h => h.palette), names = Object.keys(plan.palettes).filter(p => !recent.includes(p));
const palette = sp && sp.palette && names.includes(sp.palette) ? sp.palette : names[Math.floor(Math.random() * names.length)], [c1, c2, c3] = plan.palettes[palette];
// the hook: a different one each time, never one of the last two (Jerome 13.12.: always a new seed and a new hook). A hook that a
// special slot among the next two wants is kept free for it, so it is still new there.
const lastHooks = hist.filter(h => h.status === 'posted' || h.status === 'skipped').slice(-2).map(h => h.hook);
const reserved = slots.slice(n, n + 2).map(s => plan.special && plan.special[s] && plan.special[s].hook).filter(Boolean);
let hooks = Object.keys(plan.hooks).filter(h => !lastHooks.includes(h));
const free = hooks.filter(h => !reserved.includes(h)); if (free.length) hooks = free;
const hook = sp && sp.hook && plan.hooks[sp.hook] && !lastHooks.includes(sp.hook) ? sp.hook : hooks[Math.floor(Math.random() * hooks.length)], top = hook === 'top', k = hist.filter(h => h.hook === 'top').length;
const set = Object.assign({}, plan.base, { ropeTone: sound.id, ropeHook: hook, c1, c2, c3 });
if (top) Object.assign(set, { ropeLevels: plan.top.ropeLevels, length: plan.top.length, ropeCeil: plan.top.ceil[k % plan.top.ceil.length], ropeCeilMode: sp && sp.ceil_mode ? sp.ceil_mode : plan.top.modes[k % plan.top.modes.length] });
const seed = 1 + Math.floor(Math.random() * 99999);
const caption = plan.caption.replace('{tags}', sound.tags);
console.log(JSON.stringify({ due: true, n, of: slots.length, at: slot, sound: sound.id, label: sound.name + ' · ' + plan.hooks[hook], hook, plan: plan.version, palette, seed, set, caption, trial: 'SS_PERFORMANCE', thumb_frac: plan.thumb_frac, studio: plan.studio }));
