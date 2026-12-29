import * as T from 'three';
import {Blocks,group,glow,smooth,pi} from './kit.js';

// Pip: a hooded courier with a split scarf, lit mask and a hinged lantern.
export function courier(scene,action) {
  if (!action || action==='none') return ()=>{};
  const root=group(scene), torso=group(root,0,.63,0), head=group(torso,0,.72,0);
  const ink='#191831', coat='#ff9216', gold='#ffca3c', fire='#f04130', white='#ffe8a5';
  const body=new Blocks();
  body.add(0,.23,0,.65,.66,.46,coat); body.add(0,-.04,0,.72,.19,.53,gold);
  body.add(0,.57,0,.76,.19,.62,fire); body.add(.22,.36,.26,.13,.31,.1,fire);
  body.add(0,.22,-.29,.51,.53,.21,'#853e38');
  for (const i of [0,.18]) body.add(0,.12+i,.24,.06,.06,.04,ink);
  body.build(torso);
  const hood=new Blocks(), eyes=new Blocks();
  hood.add(0,.32,0,.96,.78,.81,coat);hood.add(0,.77,-.04,.72,.14,.65,gold);
  hood.add(0,.61,.43,1.04,.17,.19,gold);hood.add(0,.28,.42,.76,.51,.1,ink);
  for(const sign of [-1,1]) {
    hood.add(sign*.43,.3,.406,.11,.55,.17,gold);
    eyes.add(sign*.17,.28,.482,.069,.169,.041,white);
  }
  hood.build(head); const face=eyes.build(head,false);
  const legs=[],arms=[];
  for(const sign of [-1,1]) {
    const hip=group(root,sign*.19,.56,0), b=new Blocks();
    b.add(0,-.24,0,.24,.45,.27,'#303054'); b.add(0,-.46,.055,.29,.21,.44,ink);
    b.build(hip); legs.push(hip);
    const shoulder=group(torso,sign*.43,.46,0), a=new Blocks();
    a.add(0,-.21,0,.215,.49,.34,coat); a.add(0,-.47,0,.22,.17,.32,ink);
    a.build(shoulder); arms.push(shoulder);
  }
  const cloth=group(torso,-.31,.55,-.23), ribbon=new Blocks();
  for(let i=0;i<6;i++) ribbon.add(-.16*i,Math.sin(i*1.1)*.07,-.03*i,.17,.175,.082,i===4?'#ff9b48':fire);
  ribbon.build(cloth);
  const lamp=group(arms[1],0,-.54,.06), frame=new Blocks(),glass=new Blocks();
  for(const y of [-.18,-.55]) frame.add(0,y,0,.32,.075,.32,ink);
  frame.add(0,-.11,0,.05,.16,.05,ink); frame.build(lamp);
  glass.add(0,-.36,0,.245,.32,.245,'#fff8a0'); glass.build(lamp,false);
  const light=new T.PointLight('#ffab32',3,3); lamp.add(light); light.position.set(0,-.35,.2);
  glow(lamp,0,-.33,.19,1.64,'#ff9825',.96);
  const shade=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:'#12122e',opacity:.42,transparent:true,depthWrite:false}));
  shade.rotation.x=-pi/2;shade.scale.set(.62,.45,1);scene.add(shade);
  return (t,p)=>{
    const run=action==='run', stride=run||action==='walk', phase=t*(run?13:7), step=stride?Math.sin(phase):0;
    const jump=action==='jump'?Math.sin(pi*smooth((p-.13)/.7)):0, reach=action==='reach'?smooth((p-.08)/.46):0;
    root.position.set(stride?.26*Math.sin(p*4):0,.05+.09*Math.abs(step)+jump*.87+(action==='float'?.45+.21*Math.sin(t*2):0),stride?1.65*(p-.5):.35);
    shade.position.set(root.position.x,.028,root.position.z);
    root.rotation.y=action==='look'?-.4+smooth(p)*.98:stride?.19:-.25;
    head.rotation.set(-.08-.26*smooth(p*2),.17*Math.sin(2*t),.08*Math.cos(t*2));
    face.scale.y=Math.abs(p-.64)<.014?.24:1; face.position.y=.28*(1-face.scale.y);
    torso.rotation.z=step*.047;torso.position.y=.63+Math.sin(3.2*t)*.017;
    cloth.rotation.z=.12+.2*Math.sin(t*4.3); cloth.rotation.y=-.4+.15*Math.sin(3*t);
    legs[0].rotation.x=step*.54+jump*.36; legs[1].rotation.x=-step*.54-jump*.82;
    arms[0].rotation.x=-step*.55-jump; arms[0].rotation.z=-.18-.6*jump;
    arms[1].rotation.z=.38+.33*reach; arms[1].rotation.x=-.63+step*.19-reach*1.34-jump;
    lamp.quaternion.copy(arms[1].quaternion).invert();lamp.rotation.z+=Math.sin(t*5)*.1;
    light.intensity=2.2+.25*Math.sin(5*t)+reach*3;
  };
}
