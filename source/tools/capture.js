import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {ensure,mediaFile,outputName} from './timeline.js';
import {hash,folder,json,load,montage,pictureKey,revision} from './media.js';

// Only serve the engine, the two fonts and Three's ES modules in this page.
// No listener, live CDN or project-wide file server needed.
const launch=()=>chromium.launch({args:['--enable-unsafe-swiftshader']});
export async function webglCheck() {
  const browser=await launch();
  try {
    const p=await browser.newPage();
    const info=await p.evaluate(()=>{
      const gl=document.createElement('canvas').getContext('webgl2');
      if(!gl) return null;
      const ext=gl.getExtension('WEBGL_debug_renderer_info');
      return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'WebGL 2';
    });
    ensure(info,'Chromium could not create a WebGL2 context');return `${browser.version()}, ${info}`;
  } finally { await browser.close(); }
}
export async function open(browser,tl,profile) {
  const page=await browser.newPage({serviceWorkers:'block'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{ if(m.type()==='error') errors.push(m.text()); });
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(url.origin!=='http://film.local') return route.abort();
    const path=url.pathname.slice(1);
    if(path==='hero' && tl.hero) return route.fulfill({path:mediaFile(tl.hero)});
    if(!path) return route.fulfill({contentType:'text/html',body:'<!doctype html><meta charset="utf-8"><script type="importmap">{"imports":{"three":"/three.module.js"}}</script><body></body>'});
    if(/^engine\/[\w-]+\.js$/.test(path)) return route.fulfill({path,contentType:'text/javascript'});
    if(/^three\.(module|core)\.js$/.test(path)) return route.fulfill({path:`node_modules/three/build/${path}`,contentType:'text/javascript'});
    const font=path.match(/^fonts\/(abril-fatface|bebas-neue)\.woff2$/)?.[1];
    if(font) return route.fulfill({path:`node_modules/@fontsource/${font}/files/${font}-latin-400-normal.woff2`,contentType:'font/woff2'});
    return route.fulfill({status:404,body:'Unknown asset'});
  });
  await page.goto('http://film.local/');
  await page.evaluate(async ([t,p])=>(await import('/engine/main.js')).boot(t,p),[tl,profile]);
  return async n=>{
    const result=await page.evaluate(i=>window.frameAt(i),n);
    ensure(!errors.length,errors.join('\n'));
    if(result.clipped) throw Error(`Settled text leaves frame at ${(n/tl.fps).toFixed(3)}s. Adjust camera, y, or line breaks.`);
    const image=Buffer.from(result.image,'base64');
    ensure(image.length>100,`Empty frame ${n}`);
    return image;
  };
}
// Render stills of an arbitrary (validated) timeline to explicit files.
export async function stills(tl,profile,times,prefix) {
  const browser=await launch();
  try {
    const get=await open(browser,tl,profile);
    const out=[];
    for(const at of times) {
      const n=Math.floor(at*tl.fps+1e-6);
      ensure(Number.isFinite(at) && n>=0 && n<tl.frames,`--at ${at} must be inside the film (0..${(tl.duration-1/tl.fps).toFixed(3)}s)`);
      const file=`${prefix}-${String(n).padStart(4,'0')}.png`;
      fs.mkdirSync(path.dirname(file),{recursive:true});
      const t0=Date.now();
      fs.writeFileSync(file,await get(n));
      out.push({n,file,time:n/tl.fps,ms:Date.now()-t0,scene:tl.scenes.find(s=>n>=s.first&&n<s.first+s.frames)?.id});
    }
    return out;
  } finally { await browser.close(); }
}
export async function proof(tl,profile,at,check=false) {
  const browser=await launch();
  try {
    const get=await open(browser,tl,profile);
    if(at!==undefined) {
      const n=Math.floor(at*tl.fps+1e-6);ensure(n>=0 && n<tl.frames,'--at must be inside film');
      const tag=profile.name==='standard'?profile.resolution:outputName(profile);
      const path=`out/still-${n}${profile.resolution?`-${tag}`:''}.png`;
      fs.writeFileSync(path,await get(n));console.log(path);return;
    }
    const samples=[];
    for(const s of tl.scenes) {
      const cues=s.cues.length?s.cues:[{at:0,until:s.length}];
      for(const c of cues) {
        const local=(c.words?.at(-1)??c.at)*.43+c.until*.57;
        samples.push({scene:s.id,frame:s.first+Math.floor(local*tl.fps),time:s.start+local,text:c.text||''});
      }
    }
    folder('out/board');
    const page=browser.contexts()[0].pages()[0];
    for(const [i,s] of samples.entries()) {
      fs.writeFileSync(`out/board/${i}.png`,await get(s.frame));
      if(check && s.text){
        s.ink=await page.evaluate(n=>window.frameAt(n,false,true),s.frame);
        if(!s.ink) console.warn(`${s.scene}: no settled text at board frame ${s.frame}. Check cue timing.`);
        else if(s.ink.blocked>.06) console.warn(`${s.scene}: about ${Math.round(s.ink.blocked*100)}% of sampled ink obscured at frame ${s.frame}. Inspect depth and lettering.`);
      }
    }
    if(check) {
      const first=fs.readFileSync('out/board/0.png');
      ensure(first.equals(await get(samples[0].frame)),'Frames depend on seek order');
      const issues=await page.evaluate(count=>{
        const bad=[];
        for(let n=0;n<count;n++) if(window.frameAt(n,false).clipped) bad.push(n);
        return bad;
      },tl.frames);
      ensure(!issues.length,`Clipped text: frames ${issues.slice(0,10)}`);
      console.log(`Seek order and ${tl.frames} scene transforms checked`);
    }
    json('out/board.json',samples);montage('out/board/%d.png',samples.length,profile,'out/board.jpg');
    console.log('out/board.jpg + out/board.json');
  } finally {await browser.close();}
}
export async function capture(tl,profile,workers,rebuild) {
  const dir=folder(`out/cache/${outputName(profile)}`), index=`${dir}/index.json`;
  const book=!rebuild && fs.existsSync(index)?load(index):{};
  const browser=await launch();
  const rev=revision()+browser.version(), queue=[];
  const art=tl.hero?hash(fs.readFileSync(mediaFile(tl.hero))):'';
  const save=()=>{json(index+'.part',book);fs.renameSync(index+'.part',index);};
  try {
    for(const scene of tl.scenes) {
      const key=pictureKey(tl,profile,scene,rev+(scene.hero?art:''));
      for(let i=0;i<scene.frames;i++) {
        const n=scene.first+i,file=`${dir}/${n}.png`,entry=book[n];
        if(entry?.key===key && fs.existsSync(file) && hash(fs.readFileSync(file))===entry.hash) continue;
        queue.push({n,key,file});
      }
    }
    console.log(`${outputName(profile)}: ${tl.frames-queue.length} reused, ${queue.length} to draw`);
    let done=0, failed;
    const count=Math.min(queue.length,workers);
    async function worker(i) {
      const get=await open(browser,tl,profile);
      const batch=queue.slice(Math.floor(i*queue.length/count),Math.floor((i+1)*queue.length/count));
      for(const {n,key,file} of batch) {
        if(failed) return;
        const bytes=await get(n);
        fs.writeFileSync(`${file}.part`,bytes);fs.renameSync(`${file}.part`,file);
        book[n]={key,hash:hash(bytes)};
        if(++done%30===0) {save();console.log(`${done}/${queue.length}`);}
      }
    }
    await Promise.all(Array.from({length:count},(_,i)=>worker(i).catch(e=>{failed=e;})));
    save(); if(failed) throw failed;
    return `${dir}/%d.png`;
  } finally {await browser.close();}
}
