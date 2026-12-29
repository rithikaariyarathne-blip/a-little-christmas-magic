import * as T from 'three';
import { Blocks, group, glow, ring, shade, tau, pi, smooth } from './kit.js';

// Zenith, horizon, foreground, secondary light, accent light.
export const palettes={
  ridge:['#102049','#a46fa3','#243660','#89d9ff','#ffc566'],
  grove:['#061a38','#317678','#092a3b','#41d9bb','#ffc151'],
  lake:['#472670','#ff9872','#372e5d','#f49eab','#ffdb86'],
  metro:['#130e38','#653890','#211634','#24edf4','#ff4777'],
  synth:['#291447','#f82b88','#2b1e53','#39fffc','#ffae45'],
  reactor:['#170c35','#212550','#291842','#fd3a96','#25f9ee'],
  clock:['#090f27','#583234','#422238','#f68744','#ffde84'],
  orbit:['#080e29','#443779','#13123b','#65f6ff','#ffa370'],
  garden:['#316ab1','#f6b0b2','#36325a','#7cdbba','#ffa2b2'],
  // Christmas film worlds: zenith, horizon/fog, ink, rim/cool, accent/warm.
  village:['#050c22','#22386a','#0b1430','#8fc3ff','#ffb347'],
  'village-cool':['#050c22','#22386a','#0b1430','#8fc3ff','#ffb347'],
  'village-warm':['#0a1030','#3a3868','#141235','#a3b9e8','#ffc766'],
  forest:['#030a1c','#142c55','#07111f','#7fb8ff','#ffc25a'],
  'forest-cool':['#030a1c','#142c55','#07111f','#7fb8ff','#ffc25a'],
  'forest-warm':['#0a0f2a','#3b2f52','#10102a','#a2b6e6','#ffcf70'],
  clearing:['#040a1f','#1a305e','#0a1226','#86b8ff','#ffc15e'],
  'clearing-cool':['#040a1f','#1a305e','#0a1226','#86b8ff','#ffc15e'],
  'clearing-warm':['#0c0a28','#5a3552','#170f2c','#ffbe7c','#ffd97a'],
  finale:['#070a26','#3a2c58','#0e0c24','#ffc078','#ffcc66'],
  'finale-warm':['#070a26','#3a2c58','#0e0c24','#ffc078','#ffcc66'],
  'finale-cool':['#050b22','#1c3462','#0a1226','#8fc0ff','#ffc76a']
};

export function sky(scene,colors,world,rng) {
  const [top,haze,,cool,warm]=colors;
  const mat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
    uniforms:{topC:{value:new T.Color(top)},mist:{value:new T.Color(haze)}},
    vertexShader:`varying vec3 ray; void main(){ray=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 ray; uniform vec3 topC,mist;
    void main(){vec3 d=normalize(ray);float h=1.-smoothstep(-.16,.31,d.y);
    vec3 c=mix(topC,mist,h*h*.94);gl_FragColor=vec4(c,1.);}`});
  const sphere=new T.Mesh(new T.SphereGeometry(95,32,16),mat);sphere.renderOrder=-10;scene.add(sphere);
  const stars=new Blocks();
  for(let i=0;i<930;i++) {
    const a=rng()*2.2-1.1, x=Math.sin(a)*47,y=rng()*28-3,z=-Math.cos(a)*47;
    const w=.015+.059*rng(); stars.add(x,y,z,w,w,.04,i%4?cool:warm);
    if(i%29===1) {stars.add(x,y,z,.025,.38,.03,'#fffac4');stars.add(x,y,z,.25,.026,.03,'#ffe4bd');}
  }
  stars.build(scene,false).material.fog=false;
  if(['ridge','lake','synth'].includes(world)) {
    const sun=new Blocks(), steps=38, r=world==='synth'?5:3.5;
    const x=world==='ridge'?-4:world==='lake'?3:0;
    for(let i=0;i<steps;i++) {
      if(world==='synth' && i<21 && i%4===0) continue;
      const h=(2*i+1)/steps-1;
      sun.add(x,3.5+h*r,-28,2*r*Math.sqrt(1-h*h),2.01*r/steps,.4,new T.Color(world==='ridge'?cool:warm).lerp(new T.Color('#fffad4'),(h+1)*.43));
    }
    sun.build(scene,false).material.fog=false;glow(scene,x,3.5,-27,21,world==='ridge'?cool:warm,.72);
  }
  return camera=>sphere.position.copy(camera.position);
}

export function wild(scene,world,colors,rng) {
  const [,haze,ink,cool,warm]=colors, earth=new Blocks(), sparks=new Blocks();
  const lake=world==='lake', forest=world==='grove', snow=world==='ridge';
  // Mountain silhouettes, far to near.
  for(let layer=0;layer<3;layer++) for(let i=-58;i<=58;i++) {
    const x=i*.69, distance=layer*5+9, h=1.5+Math.abs(x)*.16+Math.sin(i*.28+layer*2)*1.24+rng()+layer;
    earth.add(x,h/2-1,-distance,.71,h,1.8,shade(ink,1.1+layer*.2));
    if(snow) earth.add(x,h-1,-distance,.71,.2+rng(),1.84,cool);
  }
  if(lake) {
    earth.add(0,-.68,-10,60,.5,40,'#4c3765');
    for(let i=0;i<650;i++) {
      const x=rng()*28-14,z=-rng()*22+5;
      sparks.add(x,-.409,z,.08+rng()*1.22,.01,.045,Math.abs(x-1)<2&&rng()>.3?warm:shade(cool,.52));
    }
    for(let i=-13;i<=13;i++) {
      earth.add(0,-.14,i*.51,3.6+rng()*.25,.28,.49,shade('#8f5360',.48+rng()*.65));
      if(i%4===0) for(const sign of [-1,1]) {
        earth.add(sign*1.62,.04,i*.51,.24,1.45,.24,ink);
        sparks.add(sign*1.62,.85,i*.51,.19,.22,.19,warm);
      }
    }
  } else {
    for(let i=-18;i<=18;i++) for(let j=-19;j<=10;j++) {
      const x=i*.53,z=j*.53, edge=Math.abs(x) > 1.37+.19*Math.sin(j*.53);
      const h=edge?rng()*.47+.07:0;
      const color=snow?(edge?'#8db1df':'#6578ab'):edge?'#117063':'#546075';
      earth.add(x,h-.61,z,.532,1.2,.532,shade(color,.69+.47*rng()));
      if(edge && rng()<.45) earth.add(x,h+.12,z,.098,rng()*.56,.093,snow?cool:'#67d49f',rng()-.5);
    }
  }
  function pine(x,z,h) {
    earth.add(x,h*.4,z,.22,h,.22,ink);
    for(let j=0;j<8;j++) {
      const w=(8-j)*.037*h, y=h*(.22+.1*j);
      earth.add(x,y,z,w,h*.13,w,shade(forest?'#0f5144':ink,.75+rng()*.54));
      if(snow) earth.add(x,y+h*.057,z,w*1.014,h*.039,w*1.04,shade('#bcdbff',.65+rng()*.26));
    }
  }
  for(const sign of [-1,1]) {
    for(let i=0;i<32;i++) pine(sign*(2.75+rng()*12),-rng()*18,lake?2+rng()*2:rng()*5+2);
    if(!lake) for(let i=0;i<5;i++) {
      const x=sign*(2.23+rng()*.68),z=3-i*2.8, h=1.1+rng()*.83;
      earth.add(x,h*.5,z,.14,h,.14,ink);earth.add(x,h+.38,z,.47,.11,.47,ink);
      sparks.add(x,h+.13,z,.28,.39,.28,warm);glow(scene,x,h+.09,z+.15,2.1,warm,.74);
    }
  }
  if(forest) {
    for(const sign of [-1,1]) {
      earth.add(sign*2.66,3,-4,.45,6.7,.45,'#803834');
      for(let j=0;j<5;j++) earth.add(sign*2.66,1+j,-4,.53,.16,.52,warm);
    }
    for(let j=0;j<3;j++) earth.add(0,6.28+j*.23,-4,6.6+j*.67,.23,1.24, j===1?warm:ink);
    for(let i=-6;i<=6;i++) sparks.add(i*.48,5.69+.011*i*i,-4,.1,.27,.14,warm);
  }
  earth.build(scene);sparks.build(scene,false);
  const comet=group(scene), gem=new Blocks();gem.add(0,0,0,.19,.19,.19,'#fff3a0');gem.build(comet,false);
  glow(comet,0,0,0,1.92,'#ffac30',1);
  const tail=new Blocks();
  for(let i=1;i<=20;i++) tail.add(-i*.068,-.25*Math.sin(i*.16),0,.078-i*.003,.078-i*.003,.04,warm);
  tail.build(comet,false);
  return (t,p)=>{
    comet.position.set(lake?1.12+.3*Math.sin(t*2.2):-1.5+3*p, (lake?1.98:3.25)+.48*Math.sin(t*1.9)+ (snow?smooth((p-.68)/.3)*4:0),lake?.85:-.4);
    comet.rotation.z=.65*Math.cos(t*1.94);comet.scale.setScalar(lake?.52+smooth(p)*.94:.84);
  };
}

export function city(scene,world,colors,rng) {
  const [,,ink,cool,warm]=colors, buildings=new Blocks(),neon=new Blocks(),road=new Blocks();
  for(let sign of [-1,1]) for(let i=0;i<75;i++) {
    const x=sign*(4+rng()*16),z=3-rng()*32,height=2+rng()*11,w=.96+rng()*1.3,c=rng()<.53?cool:warm;
    buildings.add(x,height*.5-1,z,w,height,w,shade(ink,.64+rng()));
    neon.add(x-sign*w*.5,height*.5-1,z+w*.5,.073,height,.077,c);
    for(let j=0;j<height-.8;j+=.55) for(let k=-1;k<=1;k++) if(rng()>.4) neon.add(x+k*.28,j,z+w*.5,.17,.24,.049,shade(c,.25+rng()*.75));
  }
  for(let i=-17;i<=17;i++) for(let j=-26;j<9;j++) {
    buildings.add(i,-.3,j,.997,.58,.997,shade(ink,.85+rng()*.75));
    if(Math.abs(i)<5) {
      neon.add(i,0,j,.018,.01,1,shade(cool,.67));
      road.add(i,0,j,1,.012,.024,shade(warm,.7));
    }
    if(Math.abs(i)===3) neon.add(i,.1,j,.21,.21,1.01,warm);
  }
  buildings.build(scene);neon.build(scene,false);const grid=road.build(scene,false);
  const bars=[];
  for(let i=0;i<22;i++) {
    const x=(i%2?1:-1)*2.55,z=1-Math.floor(i/2)*1.55;
    const b=new Blocks();
    for(let j=0;j<12;j++) b.add(0,.14+j*.3,0,.29,.26,.33,j<9?cool:warm);
    const bar=b.build(scene,false);bar.position.set(x,0,z);bars.push(bar);
  }
  const hoop=ring(scene,3.4,64,ink,cool,.2);hoop.position.set(0,1.65,-5);
  const glowCore=glow(scene,0,1,-7,10,warm,.42);
  return (t,p,beat)=>{
    grid.position.z=t*4%1; hoop.rotation.z=t*.55;glowCore.material.opacity=.38+beat*.3;
    bars.forEach((b,i)=>b.scale.y=.14+beat*.66+.5*(.5+.5*Math.cos(t*4+i*2.3)));
  };
}

export function machine(scene,world,colors,rng,foreground=false) {
  const [,,ink,cool,warm]=colors,clock=world==='clock', orbit=world==='orbit', garden=world==='garden';
  const focus=group(scene,0,world==='reactor'?2.27:3.05,world==='reactor'||foreground?-2.75:-.35),gears=[];
  if(!garden) for(let i=0;i<(orbit?2:5);i++) {
    const r=ring(focus,2.28+i*(orbit?.47:.41),80+i*8,i%2?cool:clock?'#c6873f':ink,warm,i%2?.051:.18);
    r.position.z=-i*.38;r.rotation.x=orbit?1.27:.14*i;r.rotation.y=orbit?.28:.15*i;gears.push(r);
  }
  const model=group(focus), solid=new Blocks(),lit=new Blocks();
  if(orbit) {
    for(let x=-11;x<=11;x++) for(let y=-11;y<=11;y++) for(let z=-11;z<=11;z++) {
      const d=Math.hypot(x,y,z); if(d>11.5 || d<9.6) continue;
      const stripe=Math.sin(y*.53+x*.17+Math.sin(z*.51));
      solid.add(x*.149,y*.149,z*.149,.151,.151,.151,shade(stripe>.72?warm:stripe>-.28?'#de604c':'#a1385d',.75+rng()*.34));
    }
    focus.rotation.z=.31;glow(focus,-.2,.2,-1.3,8,cool,.79);
  } else if(garden) {
    for(let x=-9;x<=9;x++) for(let z=-9;z<=9;z++) {
      const d=Math.hypot(x,z);if(d>9.35) continue;
      const h=.3+(9.5-d)*rng()*.27;
      solid.add(x*.32,-1.06-h*.5,z*.32,.322,h,.322,shade(ink,1+rng()));
      solid.add(x*.32,-.98,z*.32,.322,.19,.322,shade(cool,.57+rng()*.52));
      if(rng()>.78) lit.add(x*.32,-.8,z*.32,.09,.21,.09,rng()>.5?warm:'#fff5b9');
    }
    for(let i=0;i<125;i++) {
      const a=rng()*tau,h=rng()*1.27,r=rng()*(2.5-h);
      solid.add(Math.cos(a)*r,1.13+h,Math.sin(a)*r,.62,.45,.58,shade(i%3?warm:'#d83875',.74+rng()*.55));
    }
    solid.add(0,.27,0,.51,2.6,.45,'#66364d');
    for(const sign of [-1,1]) solid.add(sign*.53,.36,.13,.23,1.82,.32,'#66364d',-sign*.67);
    for(let i=0;i<105;i++) solid.add(rng()*34-17,rng()*5-2,-rng()*14-6,2+rng()*3,.2+rng()*.35,1,'#ffe9d3');
  } else {
    for(let i=0;i<6;i++) {
      const size=1.77-i*.28;
      (i%2?lit:solid).add(0,0,i*.26,size,size,.33,i%2?warm:ink,pi/4);
    }
    glow(focus,0,0,1.76,4.5,warm,.82);
    for(let i=0;i<13;i++) {
      const a=i*tau/13,r=4.9+rng()*3;
      const wheel=ring(scene,1.2+rng()*1.1,48,i%2?ink:cool,warm,.22);
      wheel.position.set(Math.cos(a)*r,3+Math.sin(a)*r,-rng()*5-2);gears.push(wheel);
    }
    if(clock) for(let i=0;i<12;i++) {
      const a=i*tau/12;
      lit.add(1.84*Math.cos(a),1.84*Math.sin(a),0,.35,.055,.074,warm,a);
    }
  }
  solid.build(model);lit.build(model,false);
  return (t,p,beat)=>{
    gears.forEach((g,i)=>g.rotation.z=(i%2?-1:1)*(.22+i*.054)*t);
    model.rotation.y=orbit?t*.46:garden?-.4+t*.22:.42*Math.sin(t*1.6);
    model.rotation.z=garden?0:orbit?.17:clock?Math.floor(t*2)*pi/12:t*.66;
    model.position.y=.13*Math.sin(t*1.8); model.scale.setScalar(1+beat*(orbit||garden?.015:.072));
  };
}
