import fs from 'node:fs';
import {zipSync,unzipSync} from 'fflate';
import {ff,folder,hash,json,montage,probe} from './media.js';
import {ensure} from './timeline.js';

export function audit(file,tl,spec,dir) {
  folder(dir);
  const meta=probe(file), video=meta.streams.find(s=>s.codec_type==='video'),audio=meta.streams.find(s=>s.codec_type==='audio');
  ensure(video?.codec_name==='h264' && audio?.codec_name==='aac','Expected H.264 video and AAC audio');
  ensure(video.width===spec.width && video.height===spec.height && video.r_frame_rate===`${tl.fps}/1`,'Resolution or frame rate differs from timeline');
  ensure(Math.abs(Number(audio.duration)-tl.duration)<.075 && audio.channels===2 && +audio.sample_rate===48000,'Audio length or layout mismatch');
  ensure(video.pix_fmt==='yuv420p' && video.color_range==='tv' && [video.color_space,video.color_transfer,video.color_primaries].every(x=>x==='bt709'),'Incomplete BT.709 conversion');
  const gray=ff(['-xerror','-i',file,'-an','-vf','scale=48:48','-fps_mode','passthrough','-pix_fmt','gray','-f','rawvideo','-']).stdout;
  const stride=48*48, total=gray.length/stride, black=[],duplicates=[],uniform=[];
  ensure(total===tl.frames,`Decoded ${total} frames; expected ${tl.frames}`);
  for(let i=0;i<total;i++) {
    const frame=gray.subarray(i*stride,(i+1)*stride);
    if(i>0 && frame.equals(gray.subarray((i-1)*stride,i*stride))) duplicates.push(i);
    const lo=Math.min(...frame),hi=Math.max(...frame);
    if(hi-lo<=2) uniform.push(i);
    if(hi<12 && i/tl.fps<tl.duration-.32) black.push(i);
  }
  const log=ff(['-xerror','-i',file,'-vn','-af','ebur128=peak=true','-f','null','-'],'info').stderr.toString();
  const summary=log.slice(log.lastIndexOf('Summary:'));
  const lufs=Number(summary.match(/I:\s*([-\d.]+) LUFS/)?.[1]);
  const dbtp=Number(summary.match(/Peak:\s*([-\d.]+) dBFS/)?.[1]);
  // Extract directly from the encoded export. Split long reviews into pages.
  const {selected,sheets}=reviewPlan(tl);
  const width=spec.width>spec.height?320:152,height=2*Math.round(width*spec.height/spec.width/2);
  ff(['-i',file,'-vf',`${selected},scale=${width}:${height}:flags=lanczos,tile=5x5:padding=3:margin=3:color=0x101025`,'-fps_mode','passthrough','-q:v','2',`${dir}/sheet-%03d.jpg`]);
  const report={file:`${tl.slug}.mp4`,profile:spec.name,width:video.width,height:video.height,fps:tl.fps,seconds:tl.duration,frames:total,
    bytes:fs.statSync(file).size,video:'H.264 yuv420p BT.709 limited',audio:'AAC stereo 48 kHz',lufs,dbtp,black,uniform,duplicates,warnings:tl.warnings,sheets};
  json(`${dir}/report.json`,report);
  ensure(sheets.every(s=>fs.existsSync(`${dir}/${s.file}`)),'Missing review sheets');
  ensure(black.length===0,`Unexpected black frames: ${black.slice(0,10)}`);
  ensure(lufs>=-15 && lufs<=-13 && dbtp<=-1,`Inspect mix: ${lufs} LUFS, ${dbtp} dBTP`);
  console.log(`${total} frames, ${lufs} LUFS, ${dbtp} dBTP. Inspect ${dir}/report.json and ${sheets.length} sheets.`);
  return report;
}

export function reviewPlan(tl) {
  const total=tl.frames, indexes=new Set(), pick=i=>indexes.add(Math.max(0,Math.min(total-1,Math.round(i))));
  for(let n=0;n<total;n+=Math.round(tl.fps*.75)) pick(n);
  for(const s of tl.scenes) {
    if(s.first) for(let k=-2;k<=2;k++) pick(s.first+tl.fps*.14*k);
    for(const c of s.cues) for(const f of [.18,.62,.85]) pick(s.first+(c.at+(c.until-c.at)*f)*tl.fps);
  }
  const frames=[...indexes].sort((a,b)=>a-b), sheets=[];
  for(let i=0;i<frames.length;i+=25) sheets.push({file:`sheet-${String(sheets.length+1).padStart(3,'0')}.jpg`,frames:frames.slice(i,i+25)});

  // One exact integer per 48 frames. Even at 600s x 60 fps the balanced lookup
  // is only 10 levels deep and ~24k chars, within the Windows command limit.
  const block=48, masks=Array(Math.ceil(total/block)).fill(0);
  for(const n of frames) masks[Math.floor(n/block)]+=2**(n%block);
  function lookup(lo,hi) {
    if(hi-lo===1) return masks[lo];
    const mid=Math.floor((lo+hi)/2);
    return `if(lt(n,${mid*block}),${lookup(lo,mid)},${lookup(mid,hi)})`;
  }
  // Extract bit n % block arithmetically: FFmpeg's bitand can truncate to 32 bits.
  const selected=`select='mod(floor(${lookup(0,masks.length)}/pow(2,mod(n,${block}))),2)'`;
  return {selected,sheets};
}

export function encode(tl,spec,input,dir) {
  const temp=`${dir}/.candidate.mp4`, final=`${dir}/${tl.slug}.mp4`;
  const crf={draft:24,preview:20,standard:18,cinematic:16,ultra:14}[spec.name];
  const vf='scale=iw:ih:in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv';
  // Closing title card (endcard.png) overlays the final 4 s with a short fade-in.
  const cardAt=111, endcard=fs.existsSync('endcard.png') && tl.duration>cardAt+1;
  const tags='format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv';
  const graph=endcard
    ? `[0:v]${vf}[base];[2:v]scale=${spec.width}:${spec.height}:flags=lanczos:in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuva420p,setpts=PTS-STARTPTS+${cardAt}/TB,fade=t=in:st=${cardAt}:d=0.5:alpha=1[card];[base][card]overlay=enable='gte(t,${cardAt})':format=yuv420:eof_action=pass,${tags}[v]`
    : `[0:v]${vf}[v]`;
  const args=['-framerate',tl.fps,'-i',input,'-i','out/master.wav'];
  if(endcard) args.push('-loop',1,'-framerate',String(tl.fps),'-t',String(Math.ceil(tl.duration-cardAt)+1),'-i','endcard.png');
  args.push('-filter_complex',graph,'-map','[v]','-map','1:a:0','-t',tl.duration,
    '-c:v','libx264','-preset',crf>=20?'veryfast':'medium','-crf',crf,'-profile:v','high',
    '-c:a','aac','-b:a','256k','-metadata',`title=${tl.title}`,'-movflags','+faststart',temp);
  ff(args);
  audit(temp,tl,spec,`${dir}/qa`);
  ff(['-ss',tl.poster??tl.duration*.47,'-i',temp,'-frames:v',1,'-q:v',2,`${dir}/poster.jpg`]);
  fs.renameSync(temp,final);console.log(final);
}

export function pack(tl,includeMedia) {
  const files=['README.md','LICENSE','THIRD_PARTY_NOTICES.md','package.json','package-lock.json','timeline.json'];
  for(const dir of ['tools','engine']) for(const name of fs.readdirSync(dir,{recursive:true})) {
    if(/\.js$/.test(name)) files.push(`${dir}/${name.replaceAll('\\','/')}`);
  }
  for(const name of ['TREATMENT.md','CREDITS.md','REVIEW.md']) if(fs.existsSync(name)) files.push(name);
  const media=[tl.music,tl.voice,tl.hero].filter(Boolean);
  ensure(!media.length||includeMedia,'Source uses external media. Confirm redistribution rights, then --include-media to bundle only those inputs.');
  const data=Object.create(null);
  for(const file of [...files,...media]) {
    ensure(fs.lstatSync(file).isFile(),`Expected file: ${file}`);
    data[`${tl.slug}/${file}`]=new Uint8Array(fs.readFileSync(file));
  }
  const zip=zipSync(data), check=unzipSync(zip);
  ensure(Object.keys(data).every(k=>hash(check[k])===hash(data[k])),'Source archive mismatch');
  const out=`out/${tl.slug}-source.zip`;fs.writeFileSync(out,zip);console.log(out);
}
