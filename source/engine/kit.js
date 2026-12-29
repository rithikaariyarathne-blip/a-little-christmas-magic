import * as T from 'three';

export const pi = Math.PI, tau = pi*2;
export const clamp = x=>Math.min(1,Math.max(0,x));
export function smooth(x) { x=clamp(x); return x*x*(3-2*x); }
export function random(seed) {
  let n=seed|0;
  return () => ((n=Math.imul(1664525,n)+1013904223|0)>>>0)/4294967296;
}
export const shade = (color, k) => new T.Color(color).multiplyScalar(k);
export function group(parent,x=0,y=0,z=0) {
  const g=new T.Group(); g.position.set(x,y,z); parent.add(g); return g;
}

// A set of rigid blocks costs one draw call per material, not one per voxel.
export class Blocks {
  items=[];
  add(x,y,z,w,h,d,color,rz=0,ry=0) {
    this.items.push([x,y,z,w,h,d,color,rz,ry]);
  }
  build(parent,lit=true) {
    if (!this.items.length) return;
    const geometry=new T.BoxGeometry();
    const mat=lit?new T.MeshLambertMaterial():new T.MeshBasicMaterial();
    const mesh=new T.InstancedMesh(geometry,mat,this.items.length);
    const obj=new T.Object3D();
    this.items.forEach(([x,y,z,w,h,d,color,rz,ry],i)=>{
      obj.position.set(x,y,z); obj.scale.set(w,h,d); obj.rotation.set(0,ry,rz); obj.updateMatrix();
      mesh.setMatrixAt(i,obj.matrix); mesh.setColorAt(i,new T.Color(color));
    });
    parent.add(mesh); return mesh;
  }
}

export function glow(parent,x,y,z,size,color,strength=.55) {
  const canvas=document.createElement('canvas'); canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d'), grad=ctx.createRadialGradient(64,64,0,64,64,64);
  for (const [p,a] of [[0,1],[.09,.86],[.23,.46],[.52,.10],[1,0]]) grad.addColorStop(p,`rgba(255,255,255,${a})`);
  ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
  const sprite=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(canvas),color,transparent:true,
    blending:T.AdditiveBlending,opacity:strength,depthWrite:false,fog:false}));
  sprite.scale.setScalar(size); sprite.position.set(x,y,z); parent.add(sprite); return sprite;
}

export function ring(parent,radius,count,color,accent,thickness=.11,depth=.32) {
  const pivot=group(parent), b=new Blocks(), e=new Blocks();
  for(let i=0;i<count;i++) {
    const a=i*tau/count, x=Math.cos(a), y=Math.sin(a), tooth=i%4===0;
    b.add(x*radius,y*radius,0,thickness*(tooth?2.2:1),radius*tau/count*.97,depth,color,a);
    if(tooth) e.add(x*radius,y*radius,depth*.51,thickness*1.44,.052,.04,accent,a);
  }
  b.build(pivot); e.build(pivot,false); return pivot;
}

export function weather(scene,kind,rng) {
  if(!kind || kind==='none') return ()=>{};
  const rain=kind==='rain', star=kind==='stars', sparks=kind==='sparks', snow=kind==='snow', petal=kind==='petals';
  const data=Array.from({length:star?650:rain?420:220},()=>[rng()*25-12.5,rng()*17,rng()*20-15,rng()*tau,rng()]);
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({
    color:star?'#bcecff':petal?'#ff91bc':snow||rain?'#bfecff':'#ffd472',transparent:true,opacity:rain?.32:.88,depthWrite:false
  }),data.length);
  mesh.frustumCulled=false; scene.add(mesh);
  const obj=new T.Object3D();
  return (t,p,beat)=>{
    data.forEach(([x,y,z,ph,k],i)=>{
      const v=rain?-12:snow||petal?-.84:sparks?2:star?.03:.54;
      const f=star?1:1+.4*Math.sin(t*3+ph);
      const s=(.014+k*.046)*f*(petal?1.65:star?.58:1);
      obj.position.set(x+Math.sin(t+ph)*(star||rain?0:.67),((y+v*t*(.6+k)+17000)%17)-3,z);
      obj.scale.set(rain?.011:s,rain?.36:sparks?s*(1+beat*4):s,s*.55);
      obj.rotation.set(rain?0:ph+t,0,rain?-.16:ph+t*.75); obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);
    });
    mesh.instanceMatrix.needsUpdate=true;
  };
}
