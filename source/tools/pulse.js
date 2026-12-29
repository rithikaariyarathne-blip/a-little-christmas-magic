// Positive spectral flux at 100 Hz. A short Hann window limits pitch leakage;
// rectifying each bin separately keeps quiet attacks under a sustained chord.
const N=512,step=80;
const window=Float64Array.from({length:N},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/(N-1)));
const cos=Float64Array.from(window,(_,i)=>Math.cos(2*Math.PI*i/N));
const sin=Float64Array.from(window,(_,i)=>Math.sin(-2*Math.PI*i/N));
const order=Array.from(window,(_,i)=>Number.parseInt(i.toString(2).padStart(9,'0').split('').reverse().join(''),2));
function spectrum(x,y) {
  for(let width=2;width<=N;width*=2) {
    const half=width/2;
    for(let base=0;base<N;base+=width) for(let j=0;j<half;j++) {
      const a=base+j,b=a+half,h=j*N/width;
      const r=x[b]*cos[h]-y[b]*sin[h],i=x[b]*sin[h]+y[b]*cos[h];
      x[b]=x[a]-r; y[b]=y[a]-i;x[a]+=r;y[a]+=i;
    }
  }
}
export function pulse(audio) {
  const prev=new Float64Array(N/2),x=new Float64Array(N),y=new Float64Array(N);
  const signal=[];
  for(let center=0;center<audio.length;center+=step) {
    for(let j=0;j<N;j++) x[order[j]]=window[j]*(audio[center+j-N/2]||0);
    y.fill(0);spectrum(x,y);
    let diff=0;
    for(let j=2;j<N/2;j++) {
      const v=Math.log1p(Math.hypot(x[j],y[j]));
      diff+=Math.max(0,v-prev[j]);prev[j]=v;
    }
    signal.push(diff);
  }
  const onset=signal.map((v,i)=>{
    // Subtract the local background, leaving note changes and transients.
    const a=Math.max(0,i-9),b=Math.min(signal.length,i+10);
    let sum=0;for(let j=a;j<b;j++) sum+=signal[j];
    return Math.max(0,v-1.4*sum/(b-a));
  });
  const total=onset.reduce((a,b)=>a+b*b,0)||1, corr=[];
  for(let lag=0;lag<=402;lag++) {
    let sum=0;
    for(let k=lag;k<onset.length;k++) sum+=onset[k]*onset[k-lag];
    corr.push(sum/total);
  }
  function at(time) {
    const i=Math.floor(time),f=time-i;
    return (1-f)*corr[i]+f*corr[i+1];
  }
  const pool=[];
  for(let q=600;q<=2000;q++) {
    const bpm=q/10,lag=6000/bpm;
    const score=(at(lag)+.66*at(2*lag)+.46*at(3*lag)+.27*at(4*lag))/2.39;
    pool.push({bpm,lag,score});
  }
  pool.sort((a,b)=>b.score-a.score);
  const candidates=[];
  for(const {bpm,lag,score} of pool) {
    if(candidates.some(c=>Math.abs(c.bpm-bpm)<3)) continue;
    candidates.push({bpm,lag:+lag.toFixed(4),score:+score.toFixed(3)});
    if(candidates.length>=5) break;
  }
  const {bpm,lag,score}=candidates[0];
  const grid=new Array(Math.round(lag)).fill(0);
  onset.forEach((v,i)=>grid[Math.round(i%lag)%grid.length]+=v);
  const start=grid.indexOf(Math.max(...grid)), beats=[];
  for(let i=start;i<signal.length;i+=lag) beats.push(+(i/100).toFixed(3));
  const dense=score>.15 && candidates[1].score<score*.92;
  return {bpm,beatOffset:start/100,confidence:dense?'candidate':'weak',candidates,beats};
}
