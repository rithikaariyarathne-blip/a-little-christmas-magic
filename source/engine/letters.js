import * as T from 'three';
import {Blocks,group,smooth,clamp,pi} from './kit.js';

// A high-resolution face retains counters; a second mask extrudes the ink in
// horizontal voxel runs. Nothing is composited on top of the camera.
function buildWord(parent,word,font,color) {
  const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d',{willReadFrequently:true});
  const em=144;
  ctx.font=`${em}px ${font}`;
  const size=ctx.measureText(word);
  canvas.width=Math.ceil(size.width+36);canvas.height=212;
  const w=canvas.width,h=canvas.height;
  ctx.font=`${em}px ${font}`;ctx.fillStyle=color;ctx.fillText(word,18,153);
  const shape=group(parent), voxel=new Blocks();
  const pixels=ctx.getImageData(0,0,w,h).data;
  for(let y=0;y<h;y+=4) {
    let start=-1;
    for(let x=0;x<w+4;x+=4) {
      const dyed=x<w && pixels[4*(w*y+x)+3]>100;
      if(dyed && start<0) start=x;
      if(!dyed && start>=0) {
        voxel.add(((start+x)/2-w/2)/em,(h*.5-y-4)/em,-.085,(x-start+1)/em,6/em,.17,'#793449'); start=-1;
      }
    }
  }
  voxel.build(shape);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const plane=new T.Mesh(new T.PlaneGeometry(w/em,h/em),new T.MeshBasicMaterial({map,transparent:true,fog:false,alphaTest:.12}));
  plane.position.z=.006;shape.add(plane);
  return {shape,advance:size.width/em,plane};
}

export function typeset(scene,cues,aspect) {
  const entries=cues.map(c=>{
    const [px,py,pz,yaw,pitch,roll,magnify]=c.anchor??[0,c.y??5.08,.32,0,0,0,1];
    const root=group(scene,px,py,pz), font=c.font==='serif'?'Story':'Display';
    root.rotation.set(pitch*pi/180,yaw*pi/180,roll*pi/180,'YXZ');
    const lines=c.text.trim().split('\n'), parts=[];
    let width=0;
    for(const [row,line] of lines.entries()) {
      const words=line.trim().split(/\s+/).map(w=>buildWord(root,w,font,c.color||'#fff2ba'));
      const span=words.reduce((a,b)=>a+b.advance+.21,-.21);width=Math.max(width,span);
      let x=-span/2;
      for(const word of words) {
        word.x=x+word.advance/2;word.y=((lines.length-1)/2-row)*.94;
        x+=word.advance+.21;parts.push(word);
      }
    }
    const size=Math.min((Math.min(9,5.22*aspect))/(width+.07),2.16/lines.length);
    root.scale.setScalar(size*magnify);
    return {c,root,parts,width};
  });
  return (t,p,beat)=>{
    let live=null;
    for(const {c,root,parts,width} of entries) {
      root.visible=t>=c.at && t<c.until;
      if(!root.visible) continue;
      const style=c.style||'rise', span=c.until-c.at;
      const duration=Math.min(style==='slam'?.19:.36,span*.35);
      const out=1-smooth(1-(c.until-t)/Math.min(.18,span*.2));
      if(!c.anchor){root.rotation.y=.085*Math.sin(t*1.5);root.rotation.x=-.07;}
      live={text:c.text,settled:out===1,planes:[]};
      parts.forEach(({shape,plane,x,y},i)=>{
        const at=c.words?.[i]??c.at+Math.min(.105,span*.33/parts.length)*i;
        const u=clamp((t-at)/duration), v=1-(1-u)**3;
        shape.visible=u>0;
        if(u<1) live.settled=false;
        const arc=style==='arc'?.29*Math.cos(x*pi/width):0;
        const expand=style==='slam'?1+.24*Math.sin(pi*u):style==='pulse'?1+.054*beat:1;
        shape.position.set(x, y+arc+(style==='slam'?1.1:-.42)*(1-v),style==='scatter'?-2*(1-v):0);
        shape.rotation.set((v-1)*.42,style==='scatter'?(v-1)*pi:0,style==='arc'?-x/width*.51:0);
        shape.scale.setScalar(Math.max(.0001,v*expand*out));
        live.planes.push(plane);
      });
    }
    return live;
  };
}

export function inkVisible(live,camera) {
  if(!live?.settled) return true;
  const vec=new T.Vector3();
  for(const plane of live.planes) {
    const {width:w,height:h}=plane.geometry.parameters;
    for (const i of [-1,1]) for (const j of [-1,1]) {
      vec.set((w-.23)*i/2,(h-.49)*j/2,0).applyMatrix4(plane.matrixWorld).project(camera);
      if(Math.abs(vec.x)>.97 || Math.abs(vec.y)>.97 || Math.abs(vec.z)>1) return false;
    }
  }
  return true;
}

// Probe only selected proof frames. The text mesh writes alpha while opaque
// objects write depth only. Compare with the isolated ink, at the same pose.
export function inspectLetters(renderer,scene,camera,live,aspect) {
  if(!live?.settled) return null;
  const w=Math.max(1,Math.round(480*Math.min(1,aspect)));
  const h=Math.max(1,Math.round(480*Math.min(1,1/aspect)));
  const target=new T.WebGLRenderTarget(w,h),buf=new Uint8Array(w*h*4);
  const oldTarget=renderer.getRenderTarget(),alpha=renderer.getClearAlpha();
  const ink=new Set(live.planes), materials=new Map();
  const count=()=>{
    renderer.render(scene,camera);
    renderer.readRenderTargetPixels(target,0,0,w,h,buf);
    let pixels=0;
    for(let i=3;i<buf.length;i+=4) if(buf[i]>96) pixels++;
    return pixels;
  };
  try {
    scene.traverseVisible(o=>{
      if(!o.material || ink.has(o)) return;
      for(const mat of [o.material].flat()) {
        if(!materials.has(mat)) materials.set(mat,[mat.colorWrite,mat.depthWrite]);
        mat.colorWrite=false;
      }
    });
    renderer.setRenderTarget(target); renderer.setClearAlpha(0);
    const visible=count();
    for(const mat of materials.keys()) mat.depthWrite=false;
    const total=count();
    return {visible,total,blocked:total?Math.max(0,Math.round((1-visible/total)*1000)/1000):1};
  } finally {
    for(const [mat,[colorWrite,depthWrite]] of materials) {mat.colorWrite=colorWrite;mat.depthWrite=depthWrite;}
    renderer.setClearAlpha(alpha); renderer.setRenderTarget(oldTarget);target.dispose();
  }
}
