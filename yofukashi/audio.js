// 音：すべてWeb Audioで合成。リズムの基準時計は A.now()
const A={ctx:null,lat:0,song:null,vol:.8,layer:0,
 init(){if(!this.ctx){const C=window.AudioContext||window.webkitAudioContext;this.ctx=new C({latencyHint:'interactive'});
   const c=this.ctx,cp=c.createDynamicsCompressor();this.m=c.createGain();this.m.gain.value=this.vol;this.m.connect(cp);cp.connect(c.destination);
   const n=c.sampleRate,b=this.nz=c.createBuffer(1,n,n),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
   this.sfx=c.createGain();this.sfx.connect(this.m);setInterval(()=>this.pump(),25)}
   if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{})},
 now(){return this.ctx?this.ctx.currentTime-this.lat:performance.now()/1000},
 // 端末の音の遅れ（音が鳴ってから耳に届くまで）の見積もり
 est(){const c=this.ctx;return c?Math.min(.28,Math.max(c.outputLatency||0,(c.baseLatency||0)+.02)):0},
 sync(){if(!S.opt.lat)this.lat=this.est()},
 setVol(v){this.vol=v;if(this.m)this.m.gain.value=v},
 // 単音 ty:波形 v:音量 d:長さ o:{slide,atk,bus,lp}
 n(t,midi,d,ty='square',v=.1,o={}){const c=this.ctx;if(!c)return;t=Math.max(t,c.currentTime);const s=c.createOscillator(),g=c.createGain(),f=440*2**((midi-69)/12);
  s.type=ty;s.frequency.setValueAtTime(f,t);if(o.slide)s.frequency.exponentialRampToValueAtTime(f*2**(o.slide/12),t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(o.atk||.004));g.gain.exponentialRampToValueAtTime(.0008,t+d);
  s.connect(g);let e=g;if(o.lp){e=c.createBiquadFilter();e.frequency.value=o.lp;g.connect(e)}e.connect(o.bus||this.sfx);s.start(t);s.stop(t+d+.02)},
 z(t,d,v=.1,fr=4000,ty='highpass',bus){const c=this.ctx;if(!c)return;t=Math.max(t,c.currentTime);const s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();s.buffer=this.nz;f.type=ty;f.frequency.value=fr;
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f);f.connect(g);g.connect(bus||this.sfx);s.start(t,Math.random()*.5);s.stop(t+d+.02)},
 kick(t,b,v=.5){this.n(t,48,.16,'sine',v,{slide:-24,bus:b})},
 snare(t,b,v=.22){this.z(t,.13,v,1500,'bandpass',b);this.n(t,55,.08,'triangle',v*.7,{slide:-7,bus:b})},
 hat(t,b,v=.06,d=.04){this.z(t,d,v,8000,'highpass',b)},
 bell(t,m,v=.12,b,d=1.4){this.n(t,m,d,'sine',v,{bus:b});this.n(t,m+12.1,d*.6,'sine',v*.45,{bus:b});this.n(t,m+19.2,d*.3,'sine',v*.25,{bus:b})},
 pluck(t,m,v=.12,b,d=.28){this.n(t,m,d,'sawtooth',v,{bus:b,lp:2600});this.z(t,.02,v*.6,3000,'bandpass',b)},
 play(name,at){this.stop();if(!name||!this.ctx)return;const c=this.ctx,bus=c.createGain();bus.connect(this.m);const d=SONGS[name];this.song={name,d,bus,t0:at??c.currentTime+.08,i:0,st:15/d.bpm};this.pump()},
 stop(f=.25){const s=this.song;this.song=null;if(s){const t=this.ctx.currentTime;s.bus.gain.setValueAtTime(s.bus.gain.value,t);s.bus.gain.linearRampToValueAtTime(0,t+f);setTimeout(()=>s.bus.disconnect(),f*1000+100)}},
 pump(){const s=this.song;if(!s)return;const c=this.ctx.currentTime;
  while(s.t0+s.i*s.st<c+.15){const t=s.t0+s.i*s.st;if(t>c-.05)s.d.f(s.i,t,s.bus);s.i++;if(s.d.len&&s.i>=s.d.len){this.song=null;break}}}
};
const pick=(a,i)=>a[((i%a.length)+a.length)%a.length];
const SONGS={
 day:{bpm:126,f(i,t,b){const c=pick([[48,64,67,72],[45,60,64,69],[41,60,65,69],[43,59,62,67]],i>>4),s=i%16;if(s%8==0)A.kick(t,b,.3);if(s%8==4)A.snare(t,b,.11);if(s%2==0)A.hat(t,b,s%4==2?.045:.02);if([0,6,8,14].includes(s))A.n(t,c[0]-(s==14?5:0),.18,'triangle',.17,{bus:b});if(s%4==2)c.slice(1).forEach(m=>A.n(t,m,.1,'square',.018,{bus:b}));
  const m={0:76,2:79,4:84,7:83,10:79,14:76,16:81,18:79,20:76,23:72,26:76,32:77,34:81,36:84,39:86,42:84,46:81,48:79,51:81,54:83,58:86,64:88,67:84,70:79,74:84,80:81,83:84,86:88,90:84,96:81,99:77,102:81,106:84,112:83,115:79,118:83,122:86}[i%128];if(m)A.pluck(t,m,.055,b,.24)}},
 sad:{bpm:66,f(i,t,b){const c=pick([[41,60,64,69],[43,59,62,67],[40,59,64,67],[45,60,64,69]],i>>4),s=i%16;if(s==0)A.n(t,c[0],3,'triangle',.1,{bus:b,atk:.1});if(s%4==0)piano(t,c[1+(s/4)%3],.045,b);const m={0:76,6:77,8:79,14:76,16:74,22:72,24:74,32:71,38:72,40:74,46:71,48:69,64:76,70:77,72:79,78:84,80:83,86:79,88:74,96:76,102:74,104:71,110:67,112:69}[i%128];if(m)piano(t,m,.085,b)}},
 ura:{bpm:54,f(i,t,b){const s=i%32;if(s==0)[29,36,41.2].forEach(m=>A.n(t,m,6,'triangle',.085,{bus:b,atk:1.4}));if([0,3].includes(s))taiko(t,b,.13);const m={10:65,12:64,22:61,25:60}[s];if(m)A.bell(t,m,.04,b,2.6);if(s==18)A.z(t,1.4,.02,400,'lowpass',b)}},
 dusk:{bpm:80,f(i,t,b){const ch=[[53,60,64,69],[52,59,62,67],[50,57,60,65],[48,58,62,64]],c=pick(ch,i>>4),s=i%16;
  if(s==0)c.forEach((m,k)=>A.n(t+k*.03,m,2.6,'triangle',.05,{bus:b,atk:.06}));
  const m={0:81,3:79,6:76,8:77,12:72,16:79,22:74,24:76,32:77,35:76,38:72,40:74,46:69,48:70,54:72,56:67}[i%64];if(m)A.bell(t,m,.07,b)}},

 night:{bpm:76,f(i,t,b){const ch=[[38,65,69,72,76],[34,62,65,69,72],[43,58,62,65,69],[45,61,64,67,74]],c=pick(ch,i>>4),s=i%16;
  if(s==0)c.slice(1).forEach(m=>A.n(t,m-12,3,'triangle',.035,{bus:b,atk:.4}));
  if(s==0||s==7||s==10)A.n(t,c[0],.5,'triangle',.16,{bus:b});if(s==4||s==12)A.z(t,.05,.05,2500,'bandpass',b);if(s%4==2)A.hat(t,b,.022);
  const m={0:74,6:77,8:76,14:72,18:69,24:72,32:70,38:74,40:77,44:76,50:73,56:69,64:81,70:79,72:77,78:76,84:72,96:74,102:70,104:69,112:73,118:76,124:79}[i%128];if(m)A.bell(t,m,.05,b,1.8)}},

 school:{bpm:66,f(i,t,b){const s=i%32;if(s==0)[38,45,53].forEach(m=>A.n(t,m,4,'triangle',.07,{bus:b,atk:.5}));const m={4:74,7:75,12:81,20:74,23:73,28:68}[s];if(m)A.bell(t,m,.045,b,2.4);if(s%8==0)A.z(t,.03,.05,1800,'bandpass',b)}},

 zako:{bpm:138,f(i,t,b){const s=i%16,r=pick([40,40,43,38],i>>4);if(s%4==0)A.kick(t,b,.38);if(s==4||s==12)A.snare(t,b,.18);if(s%2==0)A.hat(t,b,s%4==2?.07:.035);
  if([0,3,6,10,12].includes(s))A.n(t,r+(s==10?12:s==12?10:0),.16,'square',.085,{bus:b,lp:900});
  const m={0:64,3:67,6:71,8:70,11:67,16:64,19:67,22:74,24:71,32:67,35:71,38:74,40:78,43:74,48:62,51:66,54:69,56:72,60:71}[i%64];if(m)A.pluck(t,m,.055,b);
  if(A.layer>7&&s%2==0)A.n(t,pick([76,79,83,79],s/2),.1,'square',.028,{bus:b});if(A.layer>15&&s%8==6)A.bell(t,88,.05,b,.5)}},

 kisa:{bpm:56,f(i,t,b){const s=i%32;if([0,3,6].includes(s))taiko(t,b,.2-s*.02);if([16,18].includes(s))suzu(t,b,.03);if(s==0)A.n(t,38,5,'triangle',.07,{bus:b,atk:1.2});const m={10:69,13:68,24:64}[s];if(m)piano(t,m,.05,b)}},

 boss:{bpm:140,len:48*16,f(i,t,b){const bar=i>>4,s=i%16,sec=bossSec(bar),r=pick([33,29,31,28],bar),T=B&&B.trio||[];
  if(sec=='in'){if([0,6,12].includes(s))taiko(t,b,.4);if(s==8)suzu(t,b,.07);return}
  if(sec=='brk'){if(s==0)piano(t,57,.12,b);if(s==8)piano(t,56,.1,b);if(s==12)suzu(t,b,.05);return}
  const ch=sec=='cho'||sec=='fin';if([0,3,6,8,11].includes(s))taiko(t,b,s%8?.24:.42);if(s%4==0)A.kick(t,b,.36);if(s==4||s==12)A.snare(t,b,ch?.24:.15);if(s%2==0)A.hat(t,b,s%4==2?.07:.03);if(s==2||s==10)suzu(t,b,ch?.05:.03);
  if(s%2==0||ch)A.n(t,r+(s%8==6?12:0),.1,'sawtooth',.07,{bus:b,lp:ch?1300:560});
  if(sec=='A'){const m={0:69,6:68,12:64,16:65,22:64,28:60,32:67,38:65,44:62,48:68,54:71,60:74}[i%64];if(m)piano(t,m,.08,b)}
  if(sec=='T'&&s%8==0)A.n(t,r+36+(s?1:0),.3,'sine',.05,{bus:b});
  if(ch){if(s==0)[r+24,r+31,r+36].forEach(m=>A.n(t,m,1.5,'sawtooth',.02,{bus:b,lp:1800,atk:.03}));const m={0:81,4:80,6:76,10:77,14:76,16:77,20:76,22:72,28:74,32:79,36:77,38:74,42:76,46:77,48:80,52:83,56:86,60:83}[i%64];if(m){A.pluck(t,m,.07,b,.35);piano(t,m-12,.05,b)}
   if(T.includes('mika')&&s%4==2){A.n(t,98,.05,'square',.03,{bus:b,slide:-6});A.z(t,.04,.07,7000,'highpass',b)}if(T.includes('sae')&&s%4==0)A.bell(t,pick([88,84,81,83],s/4),.04,b,.7);if(T.includes('hachi')&&(s==0||s==8))[57,64,69].forEach(m=>A.n(t,m+(r-33),1,'sine',.035,{bus:b,atk:.08}));if(T.includes('tomo')&&s%8==7)taiko(t,b,.3)}
  if(A.layer>14&&s%4==2)A.n(t,r+48,.07,'square',.022,{bus:b})}}
};
const piano=(t,m,v,b)=>{A.n(t,m,2,'triangle',v,{bus:b,lp:2200});A.n(t,m+12,.9,'sine',v*.3,{bus:b});A.z(t,.015,v*.25,2500,'bandpass',b)};
const taiko=(t,b,v)=>{A.n(t,43,.32,'sine',v,{bus:b,slide:-13});A.z(t,.05,v*.5,420,'lowpass',b)};
const suzu=(t,b,v)=>{for(let k=0;k<3;k++)A.n(t+k*.018,100+k*3.3,.35,'sine',v,{bus:b});A.z(t,.09,v*.8,9000,'highpass',b)};
const bossSec=b=>b<2?'in':b<10?'A':b<16?'cho':b<24?'A':b<30?'cho':b<32?'brk':b<40?'T':b<46?'cho':'fin';
const SE={
 blip(p=72){A.ctx&&A.n(A.ctx.currentTime,p,.035,'square',.025)},
 ok(){const t=A.ctx.currentTime;A.n(t,76,.07,'square',.06);A.n(t+.06,83,.12,'square',.06)},
 get(){const t=A.ctx.currentTime;[72,76,79,84,88].forEach((m,i)=>A.bell(t+i*.09,m,.12,null,.8))},
 hit(g,p=0){const t=A.ctx.currentTime;if(g==2){A.n(t,57+p,.18,'sawtooth',.16,{slide:-20,lp:3500});A.z(t,.16,.32,1800,'bandpass');A.bell(t,81+p,.1,null,.4);A.n(t,40,.2,'sine',.45,{slide:-14})}
  else{A.z(t,.09,.18,1400,'bandpass');A.n(t,50+p,.1,'triangle',.2,{slide:-9})}},
 dodge(g){const t=A.ctx.currentTime;A.z(t,.12,.14,g==2?6000:3000,'bandpass');A.n(t,g==2?86:79,.12,'square',.06,{slide:5})},
 miss(){const t=A.ctx.currentTime;A.n(t,45,.25,'sawtooth',.12,{slide:-8,lp:900})},
 tap(){A.ctx&&A.z(A.ctx.currentTime,.02,.05,3000)},
 big(){const t=A.ctx.currentTime;A.n(t,36,1.2,'sine',.6,{slide:-18});A.z(t,.9,.35,700,'lowpass');A.z(t,.3,.3,3000);[69,76,81,88].forEach((m,i)=>A.bell(t+i*.04,m,.12,null,1.6))},
  chime(){const t=A.ctx.currentTime+.05;[69,65,67,60,0,60,67,69,65].forEach((m,i)=>{if(m){A.bell(t+i*.8,m,.12,null,3.4);A.bell(t+i*.8+.31,m-.12,.045,null,3)}})}
};
