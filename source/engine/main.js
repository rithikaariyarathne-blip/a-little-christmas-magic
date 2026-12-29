import * as T from 'three';
import {pi,random,smooth,weather} from './kit.js';
import {palettes,sky,wild,city,machine} from './worlds.js';
import {courier} from './actor.js';
import {xmasSky,xmasWeather} from './xmas.js';
import {village} from './village.js';
import {forest} from './forest.js';
import {clearing} from './clearing.js';
import {finale} from './finale.js';
import {protagonist,PROTAGONIST_ACTIONS} from './protagonist.js';
import {stageCard} from './card.js';
import {NEW_WORLDS,LIGHTS} from './anchors.js';
import {typeset,inkVisible,inspectLetters} from './letters.js';
import {compositor} from './post.js';
import {stageHero} from './hero.js';

function followPath(keys,p) {
  const right=Math.max(1,keys.findIndex(k=>k[0]>=p));
  const a=keys[right-1],b=keys[right],u=smooth((p-a[0])/(b[0]-a[0]));
  return a.map((v,i)=>v+(b[i]-v)*u);
}
const gradeOf=s=>s.grade||(s.world==='finale'?'warm':'cool');
const paletteOf=s=>s.palette||palettes[`${s.world}-${gradeOf(s)}`]||palettes[s.world]||palettes.ridge;

export async function boot(tl,spec) {
  for (const [alias,font] of [['Story','abril-fatface'],['Display','bebas-neue']]) {
    const face=new FontFace(alias,`url(/fonts/${font}.woff2)`);
    document.fonts.add(await face.load());
  }
  const {width:w,height:h,name}=spec, aspect=w/h;
  const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true,powerPreference:'high-performance'});
  renderer.setSize(w,h); document.body.appendChild(renderer.domElement);
  if(spec.resolution) {
    const gl=renderer.getContext();
    if(gl.drawingBufferWidth!==w || gl.drawingBufferHeight!==h) {
      throw Error(`WebGL allocated ${gl.drawingBufferWidth}x${gl.drawingBufferHeight} instead of ${w}x${h}. Try one worker or a smaller resolution.`);
    }
    const limit=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
    if(Math.max(w,h)>limit) throw Error(`WebGL render targets are limited to ${limit}px per side. Use a smaller resolution or another GPU.`);
  }
  renderer.debug.onShaderError=(gl,program,v,f)=>{throw Error(gl.getShaderInfoLog(v)+' '+gl.getShaderInfoLog(f));};
  const finish=compositor(renderer,w,h,name);
  const camera=new T.PerspectiveCamera(42,aspect,.1,120);
  const hero=tl.hero?await new T.TextureLoader().loadAsync('/hero'):null;
  if(hero) hero.colorSpace=T.SRGBColorSpace;
  let active;

  function setup(s) {
    const scene=new T.Scene(), colors=paletteOf(s), grade=gradeOf(s);
    const rng=random([...s.id].reduce((a,c)=>Math.imul(31,a)+c.charCodeAt(0),tl.seed));
    const rig=LIGHTS[`${s.world}-${grade}`];
    scene.fog=new T.FogExp2(colors[1],rig?rig.fog:.029);
    if(rig) {
      const key=new T.DirectionalLight(rig.key[0],rig.key[1]); key.position.set(rig.key[2],rig.key[3],rig.key[4]);
      const rim=new T.DirectionalLight(rig.rim[0],rig.rim[1]); rim.position.set(rig.rim[2],rig.rim[3],rig.rim[4]);
      scene.add(new T.HemisphereLight(rig.hemi[0],rig.hemi[1],rig.hemi[2]),key,rim);
    } else {
      const key=new T.DirectionalLight('#ffecd0',2.08);key.position.set(5,9,4);
      const rim=new T.DirectionalLight(colors[3],2.6);rim.position.set(-6,4,-6);
      scene.add(new T.HemisphereLight('#fff2ef','#aca4fa',1.56),key,rim);
    }
    const xmas=NEW_WORLDS.includes(s.world);
    const skyAt=xmas?xmasSky(scene,s.world,colors,rng,{warm:grade==='warm',grade}):sky(scene,colors,s.world,rng);
    const ctx={world:s.world,grade,warm:grade==='warm',length:s.length,card:s.card||'none',gift:s.gift||'closed',id:s.id,block:s.block};
    const construct=xmas?{village,forest,clearing,finale}[s.world]
      :['grove','ridge','lake'].includes(s.world)?wild:['metro','synth'].includes(s.world)?city:machine;
    const set=construct(scene,s.world,colors,rng,s.cues.length>0||!!s.hero,ctx),
      cast=PROTAGONIST_ACTIONS.has(s.actor)?protagonist(scene,s.actor,ctx):courier(scene,s.actor),
      air=xmas?xmasWeather(scene,s.weather,rng,ctx):weather(scene,s.weather,rng), words=typeset(scene,s.cues,aspect);
    scene.traverse(o=>{
      if(o.isInstancedMesh && !o.instanceMatrix.array.every(Number.isFinite)) throw Error(`${s.id}: invalid geometry`);
    });
    const prop=stageHero(scene,hero,s.hero,colors), card=stageCard(scene,hero,s.card,ctx,colors);
    const i=tl.scenes.indexOf(s), prev=tl.scenes[i-1]||(tl.loop?tl.scenes.at(-1):s);
    const incoming=paletteOf(prev)[4];
    function shoot(time,render,inspect) {
      const t=Math.max(0,time-s.start),p=t/s.length, ease=smooth(p);
      const beat=Math.exp(-6*(((time-(tl.beatOffset||0))*tl.bpm/60%1+1)%1));
      let x=0,y=3.62,z=10.85,roll=0,look=2.91;
      switch(s.camera) {
        case 'push': z=11.94-ease*1.93;x=.39-.68*p;break;
        case 'pull': z=9.98+2.23*ease;y+=p*.85;break;
        case 'track': x=-1.76+p*3.52;break;
        case 'orbit': x=5.27*Math.sin(3.6*p-1.8);z=Math.sqrt(121-x*x); y+=1.17*p;break;
        case 'crane': y+=3.2*ease-.44; z+=.6*ease;break;
        case 'dive': z=12-2.18*p-1.1*p**6;roll=.08*Math.cos(pi*p);break;
        case 'roll': roll=.17*Math.sin(pi*2*p);z-=beat*.225;break;
        case 'drift': x=.69*Math.sin(2*p);y+=.4*p;break;
      }
      let aimX=0,aimZ=0,fov=42;
      if(s.path){
        [,x,y,z,aimX,look,aimZ,roll,fov]=followPath(s.path,p);
        roll*=pi/180;
      }
      if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
      camera.position.set(x,y,z);camera.lookAt(aimX,look,aimZ);camera.rotateZ(roll);camera.updateMatrixWorld();
      skyAt(camera);set(t,p,beat);cast(t,p,beat);air(t,p,beat);prop(t,p,beat);card(t,p,beat);
      const live=words(t,p,beat);
      scene.updateMatrixWorld(true);
      scene.traverseVisible(o=>{if(!o.matrixWorld.elements.every(Number.isFinite)) throw Error(`${s.id}: invalid transform at ${time}`);});
      if(!camera.matrixWorld.elements.every(Number.isFinite)) throw Error(`${s.id}: invalid camera`);
      const clipped=!inkVisible(live,camera);
      if(inspect) return inspectLetters(renderer,scene,camera,live,aspect);
      if(!render) return {clipped};
      finish(scene,camera,s,t,tl.loop?1:tl.duration-time,colors[4],incoming);
      if(renderer.getContext().isContextLost()) throw Error('WebGL context lost. Retry with fewer workers or lower profile.');
      return {clipped,image:renderer.domElement.toDataURL('image/png').split(',')[1]};
    }
    function dispose(){
      scene.traverse(o=>{
        if(o.isInstancedMesh) o.dispose();
        o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();
      });
    }
    return {s,shoot,dispose};
  }
  window.frameAt=(n,render=true,inspect=false)=>{
    const s=tl.scenes.find(s=>n>=s.first && n<s.first+s.frames);
    if(!s) throw Error(`Frame ${n} outside timeline`);
    if(active?.s!==s) { active?.dispose(); active=setup(s); }
    return active.shoot(n/tl.fps,render,inspect);
  };
}
