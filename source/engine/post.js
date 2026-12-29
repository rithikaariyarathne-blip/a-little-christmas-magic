import * as T from 'three';
import {smooth} from './kit.js';

const effects=['cut','lift','shutter','prism','flare','iris','portal'];

export function compositor(renderer,w,h,profile) {
  const cinematic=profile==='cinematic'||profile==='ultra';
  const target=new T.WebGLRenderTarget(w,h,{
    type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,
    depthTexture:new T.DepthTexture(w,h),samples:profile==='ultra'?4:cinematic?2:0
  });
  const uniforms={image:{value:target.texture},depth:{value:target.depthTexture},aspect:{value:w/h},
    amount:{value:0},kind:{value:0},fade:{value:1},focus:{value:10},accent:{value:new T.Color()}};
  const shader=new T.ShaderMaterial({uniforms,defines:{TAPS:cinematic?16:profile==='draft'?0:6,DOF:cinematic?1:0},
    vertexShader:`varying vec2 p; void main(){ p=uv;gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader:`varying vec2 p; uniform sampler2D image,depth; uniform float aspect,amount,fade,focus;
    uniform int kind; uniform vec3 accent;
    void main(){
      vec2 uv=p, ratio=vec2(aspect,1.), q=(p-.5)*ratio;
      float r=length(q);float corner=.5*length(ratio);
      if(kind==1)uv.y-=amount*.085;
      if(kind==6)uv=.5+(uv-.5)*(1.-amount*.44);
      vec3 c=texture2D(image,uv).rgb;
      #if TAPS > 0
        vec3 bloom=vec3(0.);
        #if DOF > 0
          float z=texture2D(depth,uv).x;
          float dist=12./(120.-z*119.9);
          float coc=clamp((abs(dist-focus)-3.5)*.00032,0.,.004);
          vec3 field=c;
        #endif
        for(int j=0;j<TAPS;j++){
          float b=float(j)+.5;vec2 v=vec2(sin(b*2.4),cos(b*2.4))*sqrt(b/float(TAPS))/ratio;
          vec3 tap=texture2D(image,uv+v*.013).rgb;
          bloom+=max(tap-.63,0.);
          #if DOF > 0
            field+=texture2D(image,uv+v*coc).rgb;
          #endif
        }
        #if DOF > 0
          c=field/float(TAPS+1);
        #endif
        c+=.43*bloom/float(TAPS);
      #endif
      c*=1.1-.39*smoothstep(.06,.53,dot(p-.5,p-.5));
      c=pow(max(c,vec3(0.)),vec3(1.03));
      float a=amount,edge=0.;vec3 matte=accent;
      if(kind==1){edge=smoothstep(uv.y-.12,uv.y+.06,a*1.34-.2);}
      if(kind==2){edge=smoothstep(fract(p.y*9.+p.x*.42)-.03,fract(p.y*9.+p.x*.42)+.03,a*1.1-.05);}
      if(kind==3){edge=smoothstep(.0,.035,a*1.3-p.x-.1*mod(floor(p.y*13.),3.));}
      if(kind==4){edge=a*a;matte=vec3(1.,.84,.59);}
      if(kind==5||kind==6){float d=kind==5?r:corner-r;
        float k=(1.-a)*(corner+.13)-.07;
        edge=smoothstep(k-.028,k+.022,d);matte=mix(vec3(.018,.01,.052),accent,1.-smoothstep(0.,.06,abs(d-k)));}
      gl_FragColor=vec4(mix(c,matte,edge)*fade,1.);
      #include <colorspace_fragment>
    }`});
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),shader);quad.frustumCulled=false;
  const ortho=new T.OrthographicCamera(-1,1,1,-1,0,2);
  return (scene,camera,s,local,remaining,accent,incoming)=>{
    const arrive=local<s.length/2, effect=arrive?s.enter:s.exit||'cut';
    const width=Math.min(.34,s.length*.32);
    uniforms.amount.value=effect==='cut'?0:smooth(1-(arrive?local:s.length-local)/width);
    uniforms.kind.value=effects.indexOf(effect);uniforms.fade.value=smooth(remaining/.32);
    uniforms.accent.value.set(arrive?incoming:accent);uniforms.focus.value=camera.position.z;
    renderer.setRenderTarget(target);renderer.render(scene,camera);
    renderer.setRenderTarget(null);renderer.render(quad,ortho);
  };
}
