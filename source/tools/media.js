import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import {createHash} from 'node:crypto';
import { ensure } from './timeline.js';

export const hash = data=>createHash('sha256').update(data).digest('hex');
export const json = (file,data)=>fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n');
export const load = file=>JSON.parse(fs.readFileSync(file,'utf8'));
export const folder = dir=>{fs.mkdirSync(dir,{recursive:true});return dir;};
export function command(bin,args,options={}) {
  const p=spawnSync(bin,args.map(String),{windowsHide:true,maxBuffer:256*1024*1024,...options});
  if(p.error) throw Error(`${bin}: ${p.error.message}. Check installation and PATH.`);
  ensure(p.status===0,`${bin} failed: ${p.stderr?.toString().slice(-3500)}`);
  return p;
}

// Also used by the installed skill before any npm dependencies are available.
function checkTool(bin,args) {
  try {return command(bin,args,{timeout:10000});}
  catch(e) {
    throw Error(`Install FFmpeg 5.1+ with libx264 and matching FFprobe. Add their bin directory to PATH and reopen the terminal.\n${e.message.trim()}`);
  }
}
export function mediaVersion(bin) {
  return checkTool(bin,['-version']).stdout.toString().split(/\r?\n/)[0];
}
export function checkEncoding() {
  // Exercise one frame and 40 ms of silence. A version or encoder list alone can miss disabled features.
  checkTool('ffmpeg',['-hide_banner','-nostdin','-loglevel','error','-xerror',
    '-f','lavfi','-i','color=s=16x16:r=25:d=0.04',
    '-f','lavfi','-i','anullsrc=r=48000:cl=stereo:d=0.04',
    '-map','0:v','-map','1:a','-fps_mode','passthrough','-c:v','libx264','-threads:v','1',
    '-af','alimiter=limit=0.8:attack=5:release=200:level=disabled:latency=1','-c:a','aac','-f','null','-']);
  return 'libx264, -fps_mode passthrough, alimiter latency=1';
}

export const ff = (args,level='error')=>command('ffmpeg',['-hide_banner','-nostdin','-nostats','-loglevel',level,'-y',...args]);
export function probe(file){ return JSON.parse(command('ffprobe',['-v','error','-show_streams','-show_format','-of','json',file]).stdout); }
export function montage(input,num,profile,file,cols=3) {
  const {width,height}=profile;
  const w=width>height?400:224, h=2*Math.round(w*height/width/2);
  cols=Math.min(num,cols);
  ff(['-i',input,'-vf',`scale=${w}:${h}:flags=lanczos,tile=${cols}x${Math.ceil(num/cols)}:nb_frames=${num}:padding=4:margin=4:color=0x101127`,'-frames:v','1','-q:v','2',file]);
}
export function pictureKey(tl,profile,scene,revision) {
  const {sfx,...visual}=scene;
  const previous=tl.scenes[tl.scenes.indexOf(scene)-1]??(tl.loop?tl.scenes.at(-1):null);
  return hash(JSON.stringify([profile,visual,previous?.palette,previous?.world,previous?.grade,tl.seed,tl.duration,tl.bpm,tl.beatOffset,tl.loop,revision]));
}
export function revision() {
  const sources=fs.readdirSync('engine',{recursive:true}).filter(f=>fs.statSync('engine/'+f).isFile()).sort();
  return hash(['package-lock.json','tools/capture.js',...sources.map(f=>'engine/'+f)].map(f=>hash(fs.readFileSync(f))).join(''));
}
