import * as T from 'three';
import {Blocks,group,glow,smooth,tau,pi} from './kit.js';

// Original framed relief. The reverse is a geometric insignia, never a claim
// about the actual back of an object photographed from one side.
export function stageHero(scene,texture,pose,colors) {
  if(!pose) return ()=>{};
  const model=group(scene), b=new Blocks(), back=new Blocks();
  const aspect=texture.image.width/texture.image.height;
  const w=Math.min(2.64,2.4*aspect),h=w/aspect;
  const edge=colors[4],ink=colors[2];
  b.add(0,0,0,w+.16,h+.16,.22,ink);
  for (const sign of [-1,1]) {
    b.add(sign*(w/2+.034),0,.073,.063,h+.12,.13,edge);
    b.add(0,sign*(h/2+.034),.073,w+.065,.063,.13,edge);
  }
  b.build(model);
  const side=Math.min(w,h);
  for(let i=0;i<4;i++) {
    const d=side*(.6-.14*i);
    back.add(0,0,-.12-.011*i,d,d,.014,i%2?ink:edge,pi/4);
  }
  back.build(model,false);
  const front=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture.clone(),fog:false,alphaTest:.3}));
  front.material.map.needsUpdate=true;front.position.z=.121;model.add(front);
  const sweep=new T.Mesh(front.geometry,new T.ShaderMaterial({
    uniforms:{phase:{value:0}},blending:T.AdditiveBlending,transparent:true,depthWrite:false,
    vertexShader:`varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v; uniform float phase;
      void main(){float x=v.x-.29*v.y-phase;gl_FragColor=vec4(1.,.86,.61,.4*exp(-99.*x*x));}`
  }));
  sweep.position.z=.126;model.add(sweep);
  const halo=glow(scene,0,2.36,.19,5.1,edge,.36);
  const glint=glow(model,w/2,h/2,.15,.77,'#fff4ac',.75);
  return (t,p,beat)=>{
    const enter=smooth(p/.41), land=pose==='land'?(1-enter)*2.9:0;
    model.position.set(0,2.36+land+.065*Math.sin(t*2.31),1.39);
    model.rotation.set(.07*Math.cos(t*1.7),(pose==='spin'?tau*(1-enter):0)+.26*Math.sin(t*1.81),.052*Math.sin(t*2.14),'YXZ');
    model.scale.setScalar((pose==='float'?1:.21+.79*enter)*(1+.018*beat));
    sweep.material.uniforms.phase.value=-.55+(t*.56+.6)%1*2.32;
    glint.material.opacity=.14+.55*Math.sin(3.7*t)**6;
    halo.material.opacity=.25+.27*beat;
  };
}
