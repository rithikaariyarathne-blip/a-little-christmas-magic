// Validate a timeline JSON (default timeline.json) and render stills at chosen times.
//   node tools/shot.mjs test-timelines/village.json --at 2,6 --out out/shots/village
//   node tools/shot.mjs timeline.json --at 44.5 --2k            # 2560x1440
//   node tools/shot.mjs timeline.json --at 44.5 --size 1920x1080
//   node tools/shot.mjs timeline.json --at 44.5 --profile preview --scale 0.5
import fs from 'node:fs';
import { parseArgs } from 'node:util';
import { validate, profile } from './timeline.js';
import { stills } from './capture.js';

const { positionals: [file = 'timeline.json'], values: v } = parseArgs({
  allowPositionals: true,
  options: {
    at: { type: 'string' }, out: { type: 'string' }, scale: { type: 'string' }, profile: { type: 'string' },
    size: { type: 'string' }, '2k': { type: 'boolean', default: false }
  }
});
const tl = validate(JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')));
for (const w of tl.warnings) console.warn('warning:', w);
console.log(`${tl.slug}: ${tl.duration.toFixed(3)}s, ${tl.frames} frames, ${tl.scenes.length} scenes`);
let spec = profile(tl, v.profile || 'standard');
if (v['2k']) spec = profile(tl, 'standard', '2k');
if (v.size) {
  const m = /^(\d+)x(\d+)$/.exec(v.size);
  if (!m) throw Error('--size expects WIDTHxHEIGHT, e.g. 2560x1440');
  spec = { ...spec, width: Number(m[1]), height: Number(m[2]) };
}
const scale = Number(v.scale || 1);
if (scale !== 1) spec = { ...spec, width: 2 * Math.round(spec.width * scale / 2), height: 2 * Math.round(spec.height * scale / 2) };
console.log(`render ${spec.width}x${spec.height} @ ${spec.fps} fps`);
const times = (v.at ?? String(tl.poster ?? 0)).split(',').map(Number);
const prefix = v.out || `out/shots/${tl.slug}`;
const started = Date.now();
const rendered = await stills(tl, spec, times, prefix);
for (const r of rendered) console.log(`${r.time.toFixed(3)}s [${r.scene}] ${(r.ms / 1000).toFixed(1)}s -> ${r.file}`);
console.log(`total ${((Date.now() - started) / 1000).toFixed(1)}s (incl. browser launch)`);
