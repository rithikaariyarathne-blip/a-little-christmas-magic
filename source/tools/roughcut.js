import {json} from './media.js';
import {ensure,validate} from './timeline.js';

// Generate an editable first pass, not a replacement for the current film.
// Segment on vocal boundaries when available. Without LRC, favour energy
// changes near a four/eight-beat boundary rather than rigidly slicing time.
const settings=[
  ['ridge','snow','push','walk'],['grove','embers','track','look'],['lake','embers','pull','reach'],
  ['orbit','stars','orbit'],['garden','petals','drift'],['clock','embers','push'],
  ['metro','rain','crane','run'],['synth','sparks','dive'],['reactor','sparks','roll']
];
function wrap(text) {
  const words=text.split(/\s+/);
  if(text.length<=15 || words.length<2) return text;
  let cost=Infinity,best=text;
  for(let i=1;i<words.length;i++) {
    const a=words.slice(0,i).join(' '),b=words.slice(i).join(' ');
    if(Math.abs(a.length-b.length)<cost) {best=`${a}\n${b}`;cost=Math.abs(a.length-b.length);}
  }
  return best;
}
export function propose(t,data,options={}) {
  const fps=t.fps, bpm=Number(options.bpm??data.bpm), beatOffset=Number(options.offset??data.beatOffset);
  const seconds=Number(options.seconds??Math.min(data.seconds,60));
  ensure(seconds>=3 && seconds<=data.seconds && seconds<=600,'--seconds must be between 3 and the available track length (max 600)');
  ensure(bpm>=30 && bpm<=300 && Math.abs(beatOffset)<=60,'Check --bpm and --offset');
  const end=Math.floor(seconds*fps+1e-7), beat=fps*60/bpm;
  const timed=data.lyrics.filter(l=>Math.round(l.at*fps)<end);
  ensure(!options.lyrics || timed.length,'No lyric timestamps inside this excerpt');
  const density=data.energy.filter(v=>v.at<seconds).map(v=>v.db);
  const ranked=[...density].sort((a,b)=>a-b);
  const lo=ranked[Math.floor(.12*ranked.length)],hi=ranked[Math.floor(.85*ranked.length)];
  const level=f=>density[Math.max(0,Math.min(density.length-1,Math.floor(f/fps*2)))];
  const energy=f=>Math.min(1,Math.max(0,(level(f)-lo)/Math.max(hi-lo,1)));
  const cuts=[0];
  // Leave a short margin before each sung onset for the world to appear.
  if(timed.length) {
    for(const line of timed) {
      const next=Math.round((line.at-.12)*fps);
      if(next-cuts.at(-1)>=fps*1.65 && end-next>=fps*.88) cuts.push(next);
    }
  } else {
    while(end-cuts.at(-1)>6*fps) {
      const start=cuts.at(-1), step=energy(start)>.64?4:8;
      const goal=Math.max(2*fps,Math.min(4.9*fps,beat*step));
      let best=start+Math.round(goal), cost=Infinity;
      const origin=Math.round(beatOffset*fps);
      for(let b=Math.ceil((start+fps*1.8-origin)/beat);;b++) {
        const frame=origin+Math.round(b*beat);
        if(frame>end-fps*1.25 || frame-start>5.4*fps) break;
        const delta=Math.abs(energy(frame)-energy(frame-.5*fps));
        const merit=Math.abs(frame-start-goal)/fps-.8*delta;
        if(merit<cost){cost=merit;best=frame;}
      }
      cuts.push(best);
    }
  }
  cuts.push(end);
  const scenes=[],warnings=[];
  const starts=timed.map(l=>Math.round(l.at*fps));
  for(let i=0;i<cuts.length-1;i++) {
    const start=cuts[i],stop=cuts[i+1],length=(stop-start)/fps;
    const e=(energy(start)+energy(start+.5*fps)+energy((start+stop)/2))/3;
    const band=e>.7?6:e>.35?3:0;
    const options=timed.length && band===3?[0,1,2]:[band,band+1,band+2];
    const k=(Math.abs(t.seed)+i)%3;
    let choice=options[k];
    if(settings[choice][0]===scenes.at(-1)?.world) choice=options[(k+1)%3];
    const [world,weather,camera,actor]=settings[choice];
    const id=`shot-${String(i+1).padStart(2,'0')}`;
    const s={id,length,world,weather,camera,...(actor?{actor}:{}),cues:[]};
    if(stop<end) s.exit=timed.length?'cut':e>.65?'shutter':i%2?'iris':'lift';
    for(let j=0;j<timed.length;j++) {
      if(starts[j]<start || starts[j]>=stop) continue;
      const at=(starts[j]-start)/fps, until=(Math.min(stop,starts[j+1]??end)-start)/fps;
      ensure(until-at>=.36,`Lines near ${timed[j].at}s are too close for display. Combine them or adjust the excerpt.`);
      if((until-at)<1 || timed[j].text.length>28) warnings.push(`${id}: review line timing and size`);
      s.cues.push({at,until,text:wrap(timed[j].text),font:e<.42?'serif':'display',style:e>.7?'slam':i%2?'arc':'rise'});
    }
    scenes.push(s);
  }
  const timeline={slug:'rough-cut',title:'Rough cut',size:t.size,fps,seed:t.seed,bpm,beatOffset,score:'off',music:options.song||t.music,trim:t.trim||0,scenes};
  return {timeline,warnings};
}
export function roughcut(t,data,options) {
  const {timeline,warnings}=propose(t,data,options);
  const result=validate(timeline);
  json('out/proposal.json',timeline);
  for(const msg of [...warnings,...result.warnings]) console.warn(msg);
  console.log(`${timeline.scenes.length} scenes in out/proposal.json. Review the proposal before replacing timeline.json.`);
}
