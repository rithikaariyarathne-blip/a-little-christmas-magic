import {parseArgs} from 'node:util';
import {checkEncoding,folder,mediaVersion} from './media.js';
import {ensure,outputName,profile,readTimeline} from './timeline.js';
import {capture,proof,webglCheck} from './capture.js';
import {analyze,mix} from './audio.js';
import {roughcut} from './roughcut.js';
import {audit,encode,pack} from './finish.js';

async function main() {
  const string={type:'string'},flag={type:'boolean'};
  const {positionals:[task],values:v}=parseArgs({allowPositionals:true,options:{
    at:string,profile:string,resolution:string,workers:string,rebuild:flag,check:flag,song:string,lyrics:string,'include-media':flag,
    bpm:string,seconds:string,offset:string
  }});
  if(v.resolution!==undefined) ensure(['render','qa','still'].includes(task),'--resolution is only available for render, qa and still');
  if(task==='doctor') {
    const problems=[];
    async function inspect(name,fn) {
      try {console.log(`${name}: ${await fn()}`);}
      catch(e) {problems.push(name);console.error(`${name}: ${e.message}`);}
    }
    await inspect('Node',()=>{const [m,n]=process.versions.node.split('.').map(Number);ensure(m>22||m===22&&n>=20,'Need Node 22.20+');return process.version;});
    for(const bin of ['ffmpeg','ffprobe']) await inspect(bin,()=>mediaVersion(bin));
    await inspect('H.264',checkEncoding);
    await inspect('Chromium / WebGL2',webglCheck);
    await inspect('Timeline',()=>`${readTimeline().duration}s`);
    ensure(!problems.length,`Resolve: ${problems.join(', ')}. See README.md.`);return;
  }
  const t=readTimeline();
  for(const warning of t.warnings) console.warn(warning);
  console.log(`${t.slug}: ${t.duration}s, ${t.frames} frames, ${t.scenes.length} scenes`);
  if(task==='validate') return;
  folder('out');
  if(task==='package') return pack(t,v['include-media']);
  if(task==='analyze') return analyze(t,v.song,v.lyrics);
  if(task==='roughcut') {
    const data=analyze(t,v.song,v.lyrics);
    return roughcut(t,data,v);
  }
  const defaultProfile=v.resolution!==undefined || ['render','qa'].includes(task)?'standard':'preview';
  const spec=profile(t,v.profile??defaultProfile,v.resolution);
  if(spec.resolution) console.log(`${outputName(spec)}: ${spec.width}x${spec.height} at ${spec.fps} fps`);
  if(task==='board') return proof(t,spec,undefined,v.check);
  if(task==='still') return proof(t,spec,Number(v.at??t.poster??0));
  const dir=folder(`out/${outputName(spec)}`);
  if(task==='qa') return audit(`${dir}/${t.slug}.mp4`,t,spec,`${dir}/qa`);
  ensure(['render','preview'].includes(task),'Run npm run for commands');
  const workers=Number(v.workers||1);
  ensure(Number.isInteger(workers)&&workers>=1&&workers<=8,'--workers must be 1–8');
  mix(t);
  const frames=await capture(t,spec,workers,v.rebuild);
  encode(t,spec,frames,dir);
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
