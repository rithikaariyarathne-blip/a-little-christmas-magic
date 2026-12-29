import fs from 'node:fs';
import {ff,folder,json,probe} from './media.js';
import {ensure,mediaFile} from './timeline.js';
import {pulse} from './pulse.js';

const sr=48000,tau=Math.PI*2;
const hz=midi=>440*2**((midi-69)/12);
const clamp=x=>Math.max(0,Math.min(x,1));
const stamp=s=>new Date(Math.round(s*1000)).toISOString().slice(11,23).replace('.',',');
const round=x=>Math.round(x*1000)/1000;

function synth(tl,bus) {
  const samples=Math.round(tl.duration*sr), out=new Float32Array(samples*2);
  let seed=tl.seed;
  const noise=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/2147483648-1;
  function voice(at,length,level,pan,wave,attack=.009,release=.14) {
    const start=Math.round(at*sr),n=Math.min(samples-start,Math.round(sr*length));
    const l=level*Math.cos((1+pan)*Math.PI/4),r=level*Math.sin((1+pan)*Math.PI/4);
    for(let i=0;i<n;i++) {
      const t=i/sr, a=wave(t)*clamp(t/attack)*clamp((n-i)/(release*sr));
      out[(start+i)*2]+=l*a;out[(start+i)*2+1]+=r*a;
    }
  }
  const tone=(at,midi,len,gain,pan,decay)=>{
    const w=tau*hz(midi);
    voice(at,len,gain,pan,t=>Math.exp(-t*decay)*(Math.sin(w*t)+.26*Math.sin(w*t*2.004)+.12*Math.sin(w*t*3.005)),decay<1?.14:.007,.19);
  };
  function effect(kind,at,gain=1,pan=0) {
    if(kind==='kick'||kind==='impact') {
      voice(at,.66,.36*gain,pan,t=>(Math.sin(tau*(46*t+3.9*(1-Math.exp(-t*33))))+.16*noise()*Math.exp(-t*53))*Math.exp(-t*9),.002);
    } else if(['spark','bell','chime'].includes(kind)) {
      for(const [j,n] of (kind==='bell'?[81]:kind==='spark'?[81,88,93,100]:[69,76,84,88]).entries()) tone(at+.082*j,n,1.8,.094*gain,pan||Math.sin(j*4)*.51,3.3);
    } else if(kind==='tick') {
      voice(at,.073,.21*gain,pan,t=>(noise()+Math.sin(tau*1320*t))*Math.exp(-102*t),.001,.008);
    } else {
      let low=0;const len=kind==='wind'?1.12:.64;
      voice(at,len,.17*gain,pan,t=>{low+=.077*(noise()-low);return low*Math.sin(t/len*Math.PI)**2;});
    }
  }
  if(bus==='score' && tl.score!=='off') {
    const drive=tl.score==='drive', space=tl.score==='orbit', beat=60/tl.bpm;
    const chords=drive?[33,33,36,31]:space?[38,41,33,36]:[33,29,36,31];
    const melody=drive?[12,24,19,15,12,27,19,24]:space?[24,31,38,31,27,31,38,43]:[24,31,36,31,39,36,31,24];
    for(let k=0;k<tl.duration/beat*2+2;k++) {
      const at=k*beat/2+(((tl.beatOffset||0)%beat)+beat)%beat, root=chords[Math.floor(k/8)%4];
      if(k%8===0) for(const [j,n] of [0,12,19,root===33?27:28].entries()) tone(at,root+n,beat*4.5,.098,Math.sin(j*2)*.6,.27);
      if(k%2===0) tone(at,root,beat*1.16,.17,.06,2.2);
      if(drive||space||k%2===0||k%8===5) tone(at,root+melody[k%8],beat*(drive?.95:3),drive?.126:.089,Math.sin(k*1.54)*.56,drive?6.1:2.55);
      if(drive && k%2===0) effect('kick',at,.85);
      if(drive && k%2) voice(at,.12,.073,.26,t=>noise()*Math.exp(-t*33),.001,.01);
      if(drive && k%4===2) voice(at,.27,.14,-.21,t=>noise()*Math.exp(-t*15),.002,.05);
    }
  }
  if(bus==='effects') for(const s of tl.scenes) for(const e of s.sfx) effect(e.type,s.start+e.at,e.gain,e.pan);
  if(bus==='ambience') for(const s of tl.scenes) for(const pan of [-.84,.84]) {
    let lp=0;
    const k=s.weather==='rain'?.49:s.world==='lake'?.041:.014;
    voice(s.start,s.length,.032,pan,t=>{lp+=k*(noise()-lp);return lp*(.8+.22*Math.sin(t*2+pan));},.25,.28);
  }
  const tmp='out/stems/temp.f32';
  fs.writeFileSync(tmp,out);
  try { ff(['-f','f32le','-ar',sr,'-ac',2,'-i',tmp,'-c:a','pcm_f32le',`out/stems/${bus}.wav`]); }
  finally {fs.unlinkSync(tmp);}
}

function external(tl,key) {
  const file=tl[key] && mediaFile(tl[key]), dest=`out/stems/${key}.wav`;
  const trim=key==='music'?(tl.trim||0):0, delay=key==='voice'?(tl.voiceAt||0):0;
  const args=file?['-ss',trim,'-i',file]:['-f','lavfi','-i','anullsrc=r=48000:cl=stereo'];
  if(file) {
    const p=probe(file), stream=p.streams.find(s=>s.codec_type==='audio');ensure(stream,`No audio in ${file}`);
    const seconds=Number(stream.duration??p.format.duration);
    if(key==='music') ensure(seconds>trim,`trim is beyond ${file}`);
    if(key==='voice') ensure(seconds+delay<=tl.duration+.04,'Voice does not fit timeline');
  }
  ff([...args,'-vn','-af',`aresample=48000,adelay=${Math.round(delay*1000)}:all=1,apad`,'-t',tl.duration,'-ac',2,'-c:a','pcm_f32le',dest]);
}

export function mix(tl){
  folder('out/stems');
  for(const bus of ['score','effects','ambience']) synth(tl,bus);
  for(const key of ['music','voice']) external(tl,key);
  const files=['music','score','effects','ambience','voice'].flatMap(k=>['-i',`out/stems/${k}.wav`]);
  const chain=`[0:a]volume=${tl.gain??1}[song];[song][1:a][2:a][3:a]amix=inputs=4:normalize=0[bed];`+
    '[4:a]asplit=2[key][vox];[bed][key]sidechaincompress=threshold=0.032:ratio=4:attack=14:release=280[duck];'+
    `[duck][vox]amix=inputs=2:normalize=0,afade=t=in:d=0.015,afade=t=out:st=${tl.duration-(tl.loop?.016:.37)}:d=${tl.loop?'0.016':'0.37'}[mix]`;
  ff([...files,'-filter_complex',chain,'-map','[mix]','-c:a','pcm_f32le','out/mix.wav']);
  const target='loudnorm=I=-14:LRA=11:TP=-1.6';
  const log=ff(['-i','out/mix.wav','-af',target+':print_format=json','-f','null','-'],'info').stderr.toString();
  const m=JSON.parse(log.slice(log.lastIndexOf('{'),log.lastIndexOf('}')+1));
  ensure(Number.isFinite(Number(m.input_i)),'Silent mix: supply audible music, voice or score');
  const norm=`${target}:linear=true:measured_I=${m.input_i}:measured_LRA=${m.input_lra}:measured_TP=${m.input_tp}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}`;
  ff(['-i','out/mix.wav','-af',`${norm},aresample=192000,alimiter=limit=0.8:attack=5:release=200:level=disabled:latency=1,aresample=48000`,'-c:a','pcm_s24le','out/master.wav']);
  const lyrics=tl.scenes.flatMap(s=>s.cues.map(c=>({...c,at:c.at+s.start,until:c.until+s.start})));
  fs.writeFileSync('out/lyrics.srt',lyrics.map((c,i)=>`${i+1}\n${stamp(c.at)} --> ${stamp(c.until)}\n${c.text}\n`).join('\n'));
  json('out/events.json',tl.scenes.flatMap(s=>s.sfx.map(e=>({...e,scene:s.id,at:round(e.at+s.start),frame:Math.round((s.start+e.at)*tl.fps),sample:Math.round((s.start+e.at)*sr)}))));
}

// 10 ms energy-onset autocorrelation. Returns candidates, never authoritative lyric alignment.
export function analyze(tl,song,lrc) {
  ensure(song||tl.music,'Supply --song media/track.wav or set timeline.music');
  const offset=tl.trim??0;
  const raw=ff(['-ss',offset,'-i',mediaFile(song||tl.music),'-t',600,'-vn','-ac',1,'-ar',8000,'-f','f32le','-']).stdout;
  const audio=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4), rms=[];
  for(let i=0;i+80<=audio.length;i+=80) {
    let energy=0;for(let j=i;j<i+80;j++) energy+=audio[j]*audio[j];
    rms.push(Math.sqrt(energy/80));
  }
  ensure(rms.some(v=>v>.0001) && rms.length>=250,'Need 2.5s of audible signal after trim');
  const timing=pulse(audio);
  const energy=[];
  for(let i=0;i<rms.length;i+=50){
    const slice=rms.slice(i,i+50), v=slice.reduce((a,b)=>a+b,0)/slice.length;
    energy.push({at:i/100,db:round(20*Math.log10(v+1e-8))});
  }
  const lyrics=[];
  if(lrc) for(const row of fs.readFileSync(mediaFile(lrc),'utf8').split(/\r?\n/)) {
    for(const m of row.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)) {
      const at=round(Number(m[1])*60+Number(m[2])-offset),text=row.replace(/\[.*?\]/g,'').trim();
      if(at>=0 && text) lyrics.push({at,text});
    }
  }
  if(lrc) ensure(lyrics.length, 'No timed LRC lines after trim; use [mm:ss.xx]text');
  const result={...timing,seconds:rms.length/100,energy,lyrics:lyrics.sort((a,b)=>a.at-b.at)};
  json('out/analysis.json',result);console.log(`Proposed ${result.bpm} BPM, offset ${result.beatOffset}s (${result.confidence}). Review out/analysis.json`);
  return result;
}
