/* ===== 音: ゆるいコードと、建てるたびに鳴る和音の一音 ===== */
let A=null,out,mus,sfxG,rev,on=true,t0=0,step=0,lay=0;const f=n=>440*2**((n-69)/12);
const CH=[[53,57,60,64,67],[52,55,59,62,67],[50,53,57,60,65],[48,52,55,59,64],[53,57,60,64,69],[55,59,62,65,69],[52,55,59,62,64],[57,60,64,67,71]];let cur=CH[0];
const nz=()=>{const b=A.createBuffer(1,A.sampleRate,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b};let NB;
export function start(){if(A){A.resume();return}try{A=new(window.AudioContext||window.webkitAudioContext)();NB=nz();const c=A.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=5;out=A.createGain();out.gain.value=on?.85:0;out.connect(c);c.connect(A.destination);mus=A.createGain();mus.gain.value=.5;mus.connect(out);sfxG=A.createGain();sfxG.gain.value=.8;sfxG.connect(out);
 const d=A.createDelay(1),fb=A.createGain(),lp=A.createBiquadFilter();d.delayTime.value=.39;fb.gain.value=.36;lp.type='lowpass';lp.frequency.value=2300;rev=A.createGain();rev.gain.value=.4;rev.connect(d);d.connect(lp);lp.connect(fb);fb.connect(d);lp.connect(out);t0=A.currentTime+.1;setInterval(tick,120)}catch(e){A=null}}
export const mute=v=>{on=!v;if(A)out.gain.setTargetAtTime(on?.85:0,A.currentTime,.05)};export const layer=n=>lay=n;
document.addEventListener('visibilitychange',()=>{if(A){if(document.hidden)A.suspend();else A.resume()}});
function tone(n,t,d,v,o={}){const x=A.createOscillator(),g=A.createGain();x.type=o.w||'sine';x.frequency.setValueAtTime(f(n),t);if(o.to)x.frequency.exponentialRampToValueAtTime(f(o.to),t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(o.a||.006));g.gain.exponentialRampToValueAtTime(.0004,t+d);let z=g;if(o.lp){const l=A.createBiquadFilter();l.type='lowpass';l.frequency.value=o.lp;g.connect(l);z=l}x.connect(g);z.connect(o.m?mus:sfxG);if(o.r!==0)z.connect(rev);x.start(t);x.stop(t+d+.05)}
function noise(t,d,v,o={}){const s=A.createBufferSource(),g=A.createGain(),b=A.createBiquadFilter();s.buffer=NB;s.loop=true;b.type=o.ty||'bandpass';b.frequency.setValueAtTime(o.f||2000,t);if(o.to)b.frequency.exponentialRampToValueAtTime(o.to,t+d);b.Q.value=o.q||.8;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(o.a||.004));g.gain.exponentialRampToValueAtTime(.0004,t+d);s.connect(b);b.connect(g);g.connect(o.m?mus:sfxG);if(o.r)g.connect(rev);s.start(t);s.stop(t+d+.05)}
const Q=60/74/4;
function tick(){if(!A||A.state!=='running')return;if(t0<A.currentTime)t0=A.currentTime+.05;while(t0<A.currentTime+.4){const s=step%16,bar=Math.floor(step/16),t=t0+(s%2?Q*.28:0);if(s===0){cur=CH[bar%8];cur.forEach((n,i)=>{tone(n+(i===4?0:0),t+i*.022,3.1,.075,{m:1,a:.03,lp:1500,w:'triangle'});tone(n+12,t+i*.022,1.5,.018,{m:1,lp:3000})});tone(cur[0]-12,t,1.5,.2,{m:1,r:0,a:.02})}if(s===10)tone(cur[0]-12,t,.6,.13,{m:1,r:0});
  if(lay>0){if(s===0||s===7&&bar%2||s===10)tone(40,t,.18,.32,{m:1,r:0,to:26});if(s%4===2||(lay>2&&s%2===1))noise(t,.045,.035,{m:1,ty:'highpass',f:7500})}if(lay>1&&(s===4||s===12)){noise(t,.13,.075,{m:1,f:1900,r:1})}
  if((s%4===2||s===7||s===15)&&Math.random()<.24+lay*.07)tone(cur[1+Math.random()*4|0]+12+(Math.random()<.2?12:0),t,1.1,.05,{m:1});if(s===0&&bar%4===0)noise(t,Q*60,.006,{m:1,ty:'highpass',f:4500,a:1.5});t0+=Q;step++}}
export function sfx(k,n=0){if(!A||A.state!=='running'||!on)return;const t=A.currentTime+.005,c=cur;
 if(k==='ui')tone(c[2]+24,t,.12,.09);
 if(k==='sel')tone(c[n%5]+12,t,.25,.12,{w:'triangle'});
 if(k==='put'){noise(t,.09,.25,{f:500,ty:'lowpass'});tone(38,t,.16,.4,{to:28,r:0});tone(c[n%5]+12,t+.02,.9,.22,{w:'triangle'});tone(c[(n+2)%5]+24,t+.07,.9,.1)}
 if(k==='love')tone(c[(n+1)%5]+24,t+n*.07,.7,.1);
 if(k==='up'){[0,1,2,3,4,0,2,4].slice(0,4+n*2).forEach((i,j)=>tone(c[i]+12+(j>4?12:0),t+j*.065,1.1,.15,{w:'triangle'}));noise(t,.7,.09,{f:700,to:6500,a:.35,r:1});tone(c[0]-12,t+.1,1.3,.3,{r:0})}
 if(k==='baton'){for(let i=0;i<14;i++)tone(c[i%5]+12*(1+Math.floor(i/5)),t+i*.075,1.5,.09);noise(t,1.2,.05,{f:900,to:7000,a:.8,r:1})}
 if(k==='born'){[0,2,4].forEach(i=>tone(c[i]+24,t,1.8,.13));tone(c[0]+36,t+.1,2,.08);tone(38,t,.3,.35,{to:26,r:0})}
 if(k==='winter'){noise(t,4.5,.2,{f:300,to:900,q:2,a:2});tone(41,t,3.8,.22,{a:1});tone(48,t,3.8,.1,{a:1,w:'triangle'})}
 if(k==='spring'){noise(t,1.1,.13,{f:400,to:9000,a:.6,r:1});[53,57,60,64,69,72,76,81].forEach((q,i)=>tone(q+12,t+.25+i*.06,2.2,.12,{w:'triangle'}));tone(41,t+.25,2.4,.4,{r:0});noise(t+.25,.5,.2,{f:3500,r:1})}
 if(k==='fail'){[60,59,55,52].forEach((q,i)=>tone(q,t+i*.18,1.3,.13,{w:'triangle'}))}
 if(k==='bless'){[2,4,3].forEach((i,j)=>tone(c[i]+24,t+j*.08,1.2,.1))}
 if(k==='ping'){tone(c[4]+12,t,.3,.15);tone(c[4]+12,t+.16,.4,.12)}
 if(k==='hit'){noise(t,.08,.22,{f:900});tone(45,t,.1,.25,{to:33,r:0})}
 if(k==='water'){noise(t,.28,.15,{f:1500,to:500})}
 if(k==='ham'){noise(t,.04,.2,{f:2600});tone(c[0]+24,t,.08,.09,{w:'triangle'})}
 if(k==='blip')tone([52,60,69,72][n]+(Math.random()*3|0),t,.05,.09,{w:'square',r:0,lp:2400});
 if(k==='give'){for(let i=0;i<Math.min(7,Math.ceil(n/2));i++)tone(c[i%5]+12*(1+(i/5|0)),t+.2+i*.055,.3,.12,{w:'triangle'})}
 if(k==='purr'){for(let i=0;i<4;i++)tone(38,t+i*.06,.05,.11,{r:0})}
 if(k==='shock'){noise(t,.3,.3,{f:900});[45,51,57].forEach(q=>tone(q,t,.7,.2,{w:'sawtooth',lp:1800}));tone(30,t,.5,.4,{to:22,r:0})}
 if(k==='genius'){tone(30,t,.9,.45,{to:20,r:0});noise(t,1,.2,{f:300,to:9000,a:.7,r:1});const L=n===3?[60,64,67,72,76,79,84,88,91,96]:[60,64,67,72,76,79,84];L.forEach((q,i)=>tone(q,t+.45+i*.075,1.6,.17,{w:'triangle'}));[60,67,72,76].forEach(q=>tone(q+12,t+1.1,2.6,.12));noise(t+1.1,.9,.15,{f:6000,r:1})}
 if(k==='launch'){[72,72,72].forEach((q,i)=>tone(q,t+i*.5,.2,.2,{w:'triangle'}));tone(84,t+1.6,1.2,.22,{w:'triangle'});noise(t+1.5,6,.4,{f:160,to:900,ty:'lowpass',a:.8});tone(28,t+1.5,5,.35,{a:.5,to:40,r:0});[53,57,60,64,69,72,76,81,84,88].forEach((q,i)=>tone(q+12,t+3+i*.16,2.6,.13,{w:'triangle'}))}
 if(k==='cat'){for(let i=0;i<9;i++)tone(36,t+i*.07,.06,.16,{r:0});tone(c[2]+24,t,.6,.08,{to:c[4]+24})}
 if(k==='cast'){noise(t,.25,.1,{f:900,to:3500});noise(t+.35,.12,.12,{f:700})}
 if(k==='nib'){tone(c[4]+24,t,.12,.2);tone(c[4]+24,t+.13,.2,.2)}
 if(k==='hurt'){tone(50,t,.22,.25,{w:'triangle',to:40})}
 if(k==='crash'){noise(t,.4,.3,{f:500,ty:'lowpass'});tone(34,t,.35,.35,{to:22,r:0})}
 if(k==='wing'){for(let i=0;i<3;i++)noise(t+i*.55,.5,.2,{f:180,to:700,q:1.5,a:.25,r:1})}
 if(k==='howl'){[0,.5].forEach((d,i)=>tone(50+i*3,t+d,1.5,.14,{w:'triangle',a:.3,to:57+i*2}));tone(43,t+.2,1.8,.1,{a:.4,to:48})}
 if(k==='omen'){tone(41,t,2.2,.2,{a:.6,w:'triangle'});tone(47,t+.2,2,.1,{a:.6,w:'triangle'})}
 if(k==='alarm'){[72,68,72,68].forEach((q,i)=>tone(q,t+i*.16,.2,.15,{w:'triangle'}));tone(36,t,.5,.35,{to:26,r:0})}
 if(k==='doom'){[57,55,52,48,45,40].forEach((q,i)=>tone(q,t+i*.42,2.4,.15,{w:'triangle',a:.05}));tone(28,t,4,.3,{a:.4})}
 if(k==='say')tone(c[3]+24,t,.18,.09,{to:c[4]+24})}
export const ready=()=>A&&A.state;
