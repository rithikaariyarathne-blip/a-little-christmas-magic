import fs from 'node:fs';
import path from 'node:path';

export const lists = {
  world: 'ridge grove lake garden metro synth reactor clock orbit village forest clearing finale',
  actor: 'walk look reach run jump float none walk-look stand look-up notice turn approach touch open-arms amaze smile admire joy peaceful',
  camera: 'push track crane drift orbit pull dive roll',
  exit: 'cut lift shutter prism flare iris portal', weather: 'snow rain stars sparks embers petals none',
  font: 'serif display', style: 'rise arc slam pulse scatter', score: 'ember drive orbit off',
  type: 'spark bell chime tick kick impact whoosh wind',
  card: 'none emerge float close orbit beside', gift: 'closed countdown open gone', grade: 'cool warm'
};
export function ensure(ok, message) { if (!ok) throw Error(message); }
const finite = Number.isFinite;
const between = (v,a,b) => finite(v) && v>=a && v<=b;
function keys(o, fields, where) {
  ensure(o && typeof o==='object' && !Array.isArray(o), `${where}: expected object`);
  for (const k of Object.keys(o)) {
    ensure(fields.split(' ').includes(k), `${where}: unknown field ${k}`);
    if (Object.hasOwn(lists,k)) ensure(lists[k].split(' ').includes(o[k]), `${where}.${k}: choose ${lists[k]}`);
  }
}
export function mediaFile(file) {
  ensure(typeof file==='string' && /^media\/[^\\/:]+$/u.test(file) && fs.existsSync(file)
    && fs.lstatSync(file).isFile() && !fs.lstatSync('media').isSymbolicLink(), `Expected a local file directly in media/: ${file}`);
  return path.resolve(file);
}
export function validate(raw) {
  const t = structuredClone(raw);
  keys(t,'slug title size fps bpm beatOffset seed score music trim voice voiceAt gain poster scenes hero loop','timeline');
  ensure(typeof t.slug==='string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(t.slug), 'slug: use lowercase-words');
  ensure(typeof t.title==='string' && t.title.trim(), 'title required');
  ensure(Array.isArray(t.size) && t.size.length===2 && t.size.every(x=>between(x,160,4096) && x%2===0),'size: two even integers 160–4096');
  ensure(Number.isInteger(t.fps) && between(t.fps,10,60),'fps: integer 10–60');
  ensure(Number.isSafeInteger(t.seed) && between(t.bpm,30,300),'set integer seed and bpm 30–300');
  ensure(between(t.beatOffset ?? 0,-60,60) && between(t.trim ?? 0,0,86400) && between(t.gain ?? 1,0,2),'invalid beatOffset, trim or gain');
  if (t.music!==undefined) mediaFile(t.music);
  if (t.voice!==undefined) mediaFile(t.voice);
  if (t.hero!==undefined) {
    mediaFile(t.hero);
    ensure(/\.(png|jpe?g|webp)$/i.test(t.hero),'hero: provide a PNG, JPEG or WebP');
  }
  if ('loop' in t) ensure(typeof t.loop==='boolean','loop must be true or false');
  ensure(Array.isArray(t.scenes) && t.scenes.length,'scenes required');
  ensure(t.score && (t.score!=='off' || t.music || t.voice || t.scenes.some(s=>s?.sfx?.length)), 'choose score or supply audio');
  let frames = 0;
  const ids = new Set();
  t.warnings = [];
  for (const [i,s] of t.scenes.entries()) {
    const label = `scene ${i+1}`;
    keys(s,'id length world actor camera exit weather cues sfx palette hero path card gift grade block',label);
    if ('hero' in s) ensure(t.hero && ['spin','land','float'].includes(s.hero),`${label}: set timeline.hero and use spin, land, or float in the shot`);
    if (s.card && s.card!=='none' && !t.hero) t.warnings.push(`${s.id}: card pose ${s.card} needs film-level hero (the artwork image)`);
    if ('path' in s) {
      ensure(Array.isArray(s.path) && s.path.length>=2 && s.path.every((k,j)=>
        Array.isArray(k) && k.length===9 && k.every(finite) && between(k[0],0,1) && (!j || k[0]>s.path[j-1][0]) && between(k[8],15,100) && Math.hypot(k[1]-k[4],k[2]-k[5],k[3]-k[6])>.1
      ) && s.path[0][0]===0 && s.path.at(-1)[0]===1,`${label}: path = ordered [progress, x,y,z, aimX,aimY,aimZ, rollDegrees, fovDegrees] keys spanning 0..1`);
    }
    ensure(typeof s.id==='string' && /^[a-z0-9-]+$/.test(s.id) && !ids.has(s.id),`${label}: invalid or repeated id`);
    ids.add(s.id);
    ensure(s.world && s.camera && between(s.length,0.5,600),`${label}: set world, camera, length >= 0.5s`);
    if ('block' in s) ensure(Array.isArray(s.block) && s.block.length===3 && s.block.every(finite) && Math.abs(s.block[0])<=8 && Math.abs(s.block[1])<=8,`${s.id}: block = [x, z, yaw] finite numbers`);
    if ('palette' in s) ensure(Array.isArray(s.palette) && s.palette.length===5 && s.palette.every(c=>/^#[0-9a-f]{6}$/i.test(c)),`${s.id}: palette needs five #rrggbb colors`);
    s.frames = Math.round(s.length*t.fps);
    ensure(Math.abs(s.length*t.fps-s.frames)<1e-5,`${s.id}: length must span whole frames at ${t.fps} fps`);
    s.first = frames; s.start = frames/t.fps; frames += s.frames;
    s.enter = (i?t.scenes[i-1]:t.loop?t.scenes.at(-1):null)?.exit || 'cut';
    s.cues ??= []; s.sfx ??= [];
    ensure(Array.isArray(s.cues) && Array.isArray(s.sfx), `${label}: cues and sfx must be arrays`);
    let end = 0;
    for (const c of s.cues) {
      keys(c,'at until text font style words color y anchor',`${s.id}.cue`);
      if('anchor' in c) ensure(!('y' in c) && Array.isArray(c.anchor) && c.anchor.length===7 && c.anchor.every(finite) && between(c.anchor[6],.01,20),`${s.id}: use y or anchor [x,y,z,yaw,pitch,roll,scale]`);
      ensure(between(c.at,end,s.length) && between(c.until,c.at+0.35,s.length),`${s.id}: cues must be ordered, disjoint and fit the shot (min .35s)`);
      ensure(typeof c.text==='string' && c.text.length<=150 && c.text.split('\n').length<=3 && c.text.split('\n').every(line=>line.trim()),`${s.id}: set 1–3 nonempty lines`);
      ensure(between(c.y ?? 5.08,0,7) && (!('color' in c) || /^#[a-f0-9]{6}$/i.test(c.color)),`${s.id}: check text y/color`);
      if ('words' in c) ensure(Array.isArray(c.words) && c.words.length===c.text.trim().split(/\s+/).length && c.words.every((v,j)=>between(v,c.at,c.until-.15) && (!j||v>=c.words[j-1])),`${s.id}: words must list one ordered scene time per word`);
      if (c.until-(c.words?.at(-1) ?? c.at)<0.6 || c.text.length/(c.until-c.at)>17) t.warnings.push(`${s.id}: review reading time for ${c.text}`);
      end = c.until;
    }
    for (const e of s.sfx) {
      keys(e,'at type gain pan',`${s.id}.sfx`);
      ensure(e.type && between(e.at,0,s.length) && e.at<s.length && between(e.pan??0,-1,1) && between(e.gain??1,0,3),`${s.id}: check sfx type, at, pan, gain`);
    }
  }
  t.frames = frames; t.duration = frames/t.fps;
  if(t.loop) ensure(t.scenes.at(-1).exit && t.scenes.at(-1).exit!=='cut','Loop needs a non-cut final exit to join the first shot');
  if(t.hero && !t.scenes.some(s=>s.hero || (s.card && s.card!=='none'))) t.warnings.push('No shot uses the supplied hero');
  ensure(t.duration<=600 && frames>=t.fps*3,'film must last 3–600 seconds');
  ensure(between(t.poster ?? 0,0,t.duration-1/t.fps) && between(t.voiceAt??0,0,t.duration-1/t.fps),'poster/voiceAt outside film');
  return t;
}
export function profile(t, name, resolution) {
  const limit = {draft:384, preview:640, standard:Infinity, cinematic:Infinity, ultra:Infinity}[name];
  ensure(typeof limit==='number','profile: draft, preview, standard, cinematic, ultra');
  if (resolution!==undefined) {
    ensure(typeof resolution==='string' && /^[24]k$/i.test(resolution),'--resolution: choose 2k or 4k');
    ensure(limit===Infinity,'--resolution requires standard, cinematic or ultra; draft and preview are capped');
    const [w,h] = t.size;
    ensure(w*9===h*16 || w*16===h*9,'--resolution requires a 16:9 or 9:16 timeline. For other aspect ratios, set the exact size in timeline.json and omit --resolution.');
    resolution = resolution.toLowerCase();
    const [long,short] = resolution==='2k' ? [2560,1440] : [3840,2160];
    const [width,height] = w>h ? [long,short] : [short,long];
    return {width,height,name,fps:t.fps,resolution};
  }
  const scale = Math.min(1,limit/Math.max(...t.size));
  const [width,height] = t.size.map(x=>2*Math.round(x*scale/2));
  return {width,height,name,fps:t.fps};
}
export const outputName = ({name,resolution}) => resolution ? `${name}-${resolution}` : name;
export function readTimeline() { return validate(JSON.parse(fs.readFileSync('timeline.json','utf8').replace(/^\uFEFF/,''))); }
