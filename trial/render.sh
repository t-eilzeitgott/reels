#!/usr/bin/env bash
# reels trial render v1.6.0: renders the video of a decision from trial/next.mjs (variant, extra settings and seed come from the decision).
# usage: trial/render.sh <decision.json> <studio.html> <out.mp4>     SEED=<n> overrides the seed, PREVIEW=1 renders 720p30
# prints one JSON line at the end: seconds, thumb_ms (the cover frame for Instagram), endcard, machine
set -euo pipefail
dec="$(realpath "$1")"; html="$(realpath "$2")"; out="$(realpath -m "$3")"
here="$(cd "$(dirname "$0")" && pwd)"; cd "$here/.."
q() { node -e 'const d=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));const v=d[process.argv[2]];process.stdout.write(typeof v==="object"?JSON.stringify(v):String(v))' "$dec" "$1"; }
mkdir -p node_modules "$(dirname "$out")"
ln -sfn "$(npm root -g)/playwright" node_modules/playwright; ln -sfn "$(npm root -g)/playwright-core" node_modules/playwright-core
rm -f "$out" "${out%.mp4}.json"
VARIANTS_FILE=trial/variants.json VARIANT="$(q variant)" EXTRA="$(q extra)" node render.mjs "$html" "$out" "" "${SEED:-$(q seed)}"
node -e 'const fs=require("fs");const d=JSON.parse(fs.readFileSync(process.argv[1],"utf8"));const r=JSON.parse(fs.readFileSync(process.argv[2],"utf8"));console.log("RENDERED "+JSON.stringify({seconds:r.seconds,thumb_ms:Math.round(r.seconds*1000*d.thumb_frac),endcard:r.endcard===true,machine:r.machine,seed:r.seed}))' "$dec" "${out%.mp4}.json"
