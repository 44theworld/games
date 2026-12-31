/* 曲。楽器の音は起動時に計算で作り、譜面どおりに並べて鳴らす。
   主題「7 8 7 3 2」（3・3・2・4・4拍）が題名画面、1層、最後の主で形を変えて出てくる。
   段階 0=探索 1=戦闘 2=追いこみ。曲を止めずに楽器だけを足し引きする */
const MUS=(()=>{
const R=32000;
/* ---- 譜面 ---- 音は主音からの半音、「音.長さ」（16分音符の数）。r は休み */
const LAST_B=['24.6 22.2 20.4 15.4','22.6 20.2 17.4 14.4','22.3 19.3 14.2 19.4 22.4','19.4 15.4 12.8','17.2 20.2 24.4 22.2 20.2 17.4','17.2 14.2 17.2 22.2 20.4 17.4','19.3 22.3 19.2 15.4 19.4','23.6 19.2 17.2 14.2 11.4'];
const SONG={
/* 題名画面は1層と同じ短調。ただし明るい和音へ何度も抜ける */
title:{b:98,r:293.7,ti:1,ch:'0m 8M 3M 10M 8M 10M 0m 7M 8M 10M 3M 0m 8M 10M 0m 7M',mel:['7.3 10.3 7.2 3.4 5.4','3.3 5.3 3.2 0.4 3.4','7.3 10.3 12.2 15.4 10.4','14.3 12.3 10.2 5.4 10.4','12.3 15.3 14.2 12.4 8.4','14.3 17.3 14.2 10.4 17.4','15.3 14.3 12.2 7.8','14.6 12.2 11.4 14.4',
   '15.6 17.2 20.8','17.6 19.2 22.8','19.6 17.2 15.8','15.6 14.2 12.8','15.4 14.4 12.4 8.4','14.4 17.4 14.4 10.4','15.4 14.4 12.8','11.4 14.4 19.8'],
  k:'x.....x.x.......',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.',ba:'o.....o.o...5...',gt:'',arp:[0,2,1,3,2,4,3,2],pad:'choir'},
dirge:{b:84,ti:1,r:293.7,ch:'0m 8M 5m 7M 0m 8M 10M 0m',mel:['7.6 8.6 7.4','3.8 0.8','5.6 7.6 8.4','7.12 r.4','12.6 14.6 15.4','12.8 8.8','10.6 14.6 17.4','15.6 14.6 12.4'],
  k:'x.......x.x.....',s:'........x.......',h:'x.x.x.x.x.x.x.x.',ba:'o.......o...5...',gt:'',arp:[0,2,3,2,4,3,2,1],pad:'choir'},
f0:{b:128,r:293.7,ch:'0m 8M 5m 7M 0m 8M 5m 7M 8M 10M 7m 0m 8M 10M 7M 7M',mel:['7.3 8.3 7.2 3.4 2.4','3.3 5.3 3.2 0.4 -4.4','5.3 7.3 8.2 12.4 8.4','7.3 8.3 7.2 11.4 14.4','15.3 14.3 12.2 7.4 3.4','12.3 10.3 8.2 3.4 0.4','8.2 7.2 5.2 8.2 12.4 17.4','14.6 11.2 7.2 11.2 14.2 17.2',
   '15.6 12.2 15.2 17.2 19.4','17.6 14.2 17.2 19.2 22.4','22.3 19.3 14.2 19.4 17.4','15.3 14.3 12.2 7.8','8.2 12.2 15.4 14.2 12.2 15.4','17.2 14.2 10.4 14.2 17.2 22.4','23.6 19.2 14.2 19.2 23.4','19.3 20.3 19.2 14.4 11.4'],
  k:'x...x...x...x.x.',s:'....x.......x...',h:'..x...x...x...x.',ba:'o.oOo.oOo.oOo.5O',gt:'#..x..x.#..x..xx',arp:[0,1,2,3,2,1,2,4],pad:'choir'},
f1:{b:138,r:329.6,ch:'0m 10M 8M 7M 0m 10M 8M 7M 5m 10M 3M 8M 1M 7M 0m 7M',mel:['r.2 7.2 12.2 14.2 15.3 14.3 12.2','r.2 10.2 14.2 17.2 14.3 12.3 10.2','r.2 8.2 12.2 15.2 14.3 12.3 8.2','11.3 12.3 14.2 7.8','r.2 7.2 12.2 15.2 19.3 17.3 15.2','r.2 17.2 15.2 14.2 17.3 14.3 10.2','12.3 15.3 20.2 19.4 15.4','19.2 17.2 14.2 11.2 14.2 17.2 19.2 23.2',
   '20.6 19.2 17.4 12.4','17.6 15.2 14.4 10.4','19.6 17.2 15.4 10.4','15.6 14.2 12.4 8.4','13.3 17.3 20.2 17.4 13.4','14.3 17.3 19.2 23.4 19.4','24.6 19.2 15.2 19.2 24.4','23.2 19.2 14.2 19.2 17.2 14.2 11.2 7.2'],
  k:'x...x...x...x...',s:'....x.......x..x',h:'x.x.x.x.x.x.x.x.',ba:'..oO..oO..oO..oO',gt:'..#...#...#...#.',arp:[0,2,1,3,2,4,3,1],pad:'choir'},
f2:{b:150,r:370,ch:'0m 0m 8M 10M 0m 0m 1M 7M 8M 10M 7m 0m 8M 10M 7M 7M',mel:['12.8 15.4 14.4','12.3 7.3 8.2 7.8','8.8 12.4 15.4','14.3 10.3 14.2 17.8','19.8 15.4 19.4','19.3 20.3 19.2 15.4 12.4','13.8 17.4 20.4','19.3 20.3 19.2 14.4 11.4',
   '15.3 15.3 15.2 17.2 15.2 12.4','14.3 14.3 14.2 15.2 17.2 22.4','22.3 19.3 17.2 14.4 10.4','12.3 14.3 15.2 19.8','20.6 19.2 15.4 12.4','22.6 20.2 17.4 14.4','23.4 19.4 14.4 19.4','19.2 20.2 19.2 17.2 14.2 17.2 14.2 11.2'],
  k:'x.xxx.xxx.xxx.xx',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.',ba:'o.ooo.ooo.ooO.o5',gt:'x.xxx.xxx.xx#...',arp:[0,1,2,3,4,3,2,1],pad:'organ'},
mid:{b:144,r:311.1,ch:'0m 1M 0m 7M 0m 1M 5m 7M 3M 10M 5m 0m 8M 10M 7M 7M',mel:['0.2 r.1 0.2 r.1 3.2 7.4 6.4','5.2 r.1 5.2 r.1 8.2 13.4 12.4','12.3 15.3 12.2 7.4 6.2 7.2','11.3 14.3 11.2 7.8','12.2 r.1 12.2 r.1 15.2 19.4 18.4','17.3 20.3 17.2 13.8','17.2 20.2 17.2 12.2 8.2 12.2 17.4','19.2 17.2 14.2 11.2 14.2 17.2 19.2 23.2',
   '19.6 15.2 19.4 22.4','22.3 20.3 17.2 14.8','17.6 12.2 17.4 20.4','19.3 15.3 12.2 7.8','15.4 12.4 15.4 20.4','17.4 14.4 17.4 22.4','23.8 19.4 17.4','14.3 17.3 19.2 23.8'],
  k:'x..x..x.x..x..x.',s:'....x.......x...',h:'x.xxx.xxx.xxx.xx',ba:'o..o..o.o..o..1.',gt:'#..#..x.#..#..xx',arp:[0,3,2,1,4,3,2,1],pad:'organ'},
last:{b:160,r:261.6,ch:'0m 1M 0m 7M 8M 10M 5m 7M 8M 10M 7m 0m 5m 10M 3M 7M',mel:['19.3 20.3 19.2 15.4 14.4','13.3 15.3 17.2 20.4 17.4','19.3 20.3 19.2 24.4 19.4','23.3 19.3 17.2 14.4 11.4','12.3 15.3 20.2 19.4 15.4','14.3 17.3 22.2 20.4 17.4','20.2 19.2 17.2 12.2 17.4 20.4','19.2 20.2 19.2 17.2 14.2 17.2 19.2 23.2',...LAST_B],
  k:'x.x.x.xxx.x.x.xx',s:'....x.......x..x',h:'x.x.x.x.x.x.x.x.',ba:'o.oOo.oOo.oOo.15',gt:'#..xx.xx#..xx.xx',arp:[0,1,2,3,4,3,2,1],pad:'both'},
f3:{b:172,r:220,ch:'0m 1M 0m 1M 8M 7M 1M 7M 8M 10M 7m 0m 5m 10M 3M 7M',mel:['0.2 1.2 0.2 7.2 0.2 8.2 7.4','1.2 5.2 1.2 8.2 5.2 13.2 12.4','12.2 13.2 12.2 19.2 12.2 20.2 19.4','17.3 13.3 8.2 5.4 1.4','15.6 12.2 8.4 15.4','14.6 11.2 7.4 14.4','17.6 13.2 8.4 17.4','19.2 17.2 14.2 11.2 14.2 17.2 19.2 23.2',...LAST_B],
  k:'x.x.......x..x..',s:'....x..x.x..x..x',h:'x.x.x.x.x.x.x.x.',ba:'o.....o.o..O..o1',gt:'#.....x.#..x..x.',arp:[0,3,1,4,2,3,1,2],pad:'both'}};
/* 導入: 題名の主題を、鐘だけでゆっくり */
SONG.intro={...SONG.title,b:74,pad:'choir'};
/* 第二形態: 題名の主題を、最後の戦いの太鼓に乗せる */
{const l=SONG.last;SONG.friend={...SONG.title,b:166,ti:0,k:l.k,s:l.s,h:l.h,ba:l.ba,gt:l.gt,arp:l.arp,pad:'both'}}
for(const n in SONG){const s=SONG[n];s.n=n;s.ch=s.ch.split(' ').map(c=>{const r=parseInt(c),q=c.endsWith('m')?3:4;return{r,t:[r,r+q,r+7]}});
  s.at=s.mel.map(m=>{const o={};let p=0;for(const x of m.split(' ')){const i=x.lastIndexOf('.'),a=x.slice(0,i),l=+x.slice(i+1);if(a!='r')o[p]=[+a,l];p+=l}o.len=p;return o})}
/* 和音の音を下から i 番目まで積む */
const tone=(c,i)=>{const t=c.t.map(x=>x%12).sort((a,b)=>a-b);return t[i%3]+12*Math.floor(i/3)};
/* ---- 楽器 ---- */
const bl=(p,d)=>p<d?(p/=d,p+p-p*p-1):p>1-d?(p=(p-1)/d,p*p+p+p+1):0,saw=(p,d)=>{p-=Math.floor(p);return 2*p-1-bl(p,d)};
const noise=()=>{let s=7;return()=>(s=(s*16807)%2147483647)/1073741823.5-1};
const svf=()=>{let a=0,b=0;return(x,f,q=.8)=>{const g=Math.tan(Math.PI*Math.min(f,R*.45)/R),k=1/q,h=(x-(g+k)*a-b)/(1+g*(g+k)),v=g*h+a;a=g*h+v;const l=g*v+b;b=g*v+l;return{l,b:v,h}}};
const bake=(d,f,fade=.02)=>{const n=Math.floor(d*R),o=new Float32Array(n);let p=0;for(let i=0;i<n;i++){o[i]=f(i/R,i);p=Math.max(p,Math.abs(o[i]))}const e=fade*R;for(let i=0;i<n;i++){o[i]*=.9/p;if(i>n-e)o[i]*=(n-i)/e}return o};
const C5=523.25,C4=C5/2,C3=C5/4,C2=C5/8,TAU=Math.PI*2;
const INS={
kick:()=>{const w=noise();let p=0;return bake(.34,t=>{p+=(46+150*Math.exp(-t*38))/R;return Math.tanh(2.4*Math.sin(TAU*p)*Math.exp(-t*9))+w()*.5*Math.exp(-t*320)})},
snare:()=>{const w=noise(),a=svf(),b=svf();return bake(.3,t=>{const n=w();return a(n,2100,.7).b*1.3*Math.exp(-t*17)+b(n,6200,.7).h*.45*Math.exp(-t*22)+Math.sin(TAU*(188*t-1.1*Math.exp(-t*50)))*.75*Math.exp(-t*26)})},
hat:()=>{const w=noise(),a=svf();return bake(.07,t=>a(w(),8600,.9).h*Math.exp(-t*70))},
ohat:()=>{const w=noise(),a=svf();return bake(.3,t=>a(w(),7600,.9).h*Math.exp(-t*13))},
crash:()=>{const w=noise(),a=svf(),b=svf();return bake(1.9,t=>{const n=w();return(a(n,5200,.6).h+b(n,3300,3).b*.25)*Math.exp(-t*2.6)},.2)},
tom:()=>{let p=0;const w=noise();return bake(.4,t=>{p+=(92+90*Math.exp(-t*20))/R;return Math.sin(TAU*p)*Math.exp(-t*9)+w()*.12*Math.exp(-t*60)})},
heart:()=>bake(.3,t=>Math.sin(TAU*(52*t-.5*Math.exp(-t*40)))*Math.exp(-t*12)),
riser:()=>{const w=noise(),a=svf();return bake(1.6,t=>a(w(),500+6500*(t/1.6)**2,2.2).b*(t/1.6)**1.6,.01)},
bass:()=>{const a=svf();return bake(.9,t=>{const f=C2,x=saw(f*t,f/R)+.7*(saw(f*1.004*t,f/R)-saw(f*1.004*t+.5,f/R))+.9*Math.sin(TAU*f*t);return(Math.tanh(a(x,420+2600*Math.exp(-t*12),1.2).l*2)+.25*Math.tanh(x*3)*Math.exp(-t*14))*Math.exp(-t*1.4)},.04)},
chug:()=>{const a=svf(),b=svf();return bake(.2,t=>{const f=C3/2;let x=saw(f*t,f/R)+saw(f*1.5*t+.3,f*1.5/R)+.8*saw(f*2.006*t+.6,f*2/R);x=Math.tanh(b(x,1500*Math.exp(-t*16)+260,.9).l*5);return a(x,95,.7).h*Math.exp(-t*15)})},
pow:()=>{const a=svf(),b=svf(),c=svf();return bake(1.3,t=>{const f=C3/2;let x=0;for(const[m,d]of[[1,0],[1.004,.3],[1.5,.1],[1.505,.7],[2.003,.5]])x+=saw(f*m*t+d,f*m/R);x=Math.tanh(a(x,130,.7).h*4);return c(b(x,4600,.9).l,800,.8).l*.5+b(x,4600,.9).l*Math.exp(-t*1.7)},.08)},
lead:()=>{const a=svf();const D=[-.0085,-.0045,0,.005,.009];return bake(1.9,t=>{const v=1+.0045*Math.sin(TAU*5.6*t)*Math.min(1,Math.max(0,(t-.16)*5)),f=C5;let x=0;for(let i=0;i<5;i++)x+=saw(f*(1+D[i])*t+i*.21+f*.0045/(TAU*5.6)*(v-1)/.0045*-1,f/R);x+=1.3*(saw(f/2*t,f/2/R)-saw(f/2*t+.5,f/2/R));return Math.tanh(a(x,3200+5200*Math.exp(-t*6),.9).l*.55)},.1)},
harp:()=>bake(1.1,t=>{let x=0;for(let k=1;k<13;k++)x+=Math.sin(TAU*C5*k*t*(1+.0002*k*k))*Math.exp(-t*(3.4+k*1.1))/k**.75;return x},.2),
bell:()=>bake(2.2,t=>Math.sin(TAU*C5*t+1.5*Math.exp(-t*4)*Math.sin(TAU*C5*3.5*t))*Math.exp(-t*2.3)+.3*Math.sin(TAU*C5*2.003*t)*Math.exp(-t*4),.4),
choir:()=>{const F=[[620,7,1],[1080,9,.7],[2500,10,.3]].map(x=>[svf(),...x]),D=[-.007,-.002,.004,.008];return bake(3.1,t=>{let x=0;const f=C4;for(let i=0;i<4;i++)x+=saw(f*(1+D[i])*t+i*.27+.004*Math.sin(TAU*(4.6+i*.3)*t),f/R);let y=x*.05;for(const[s,h,q,g]of F)y+=s(x,h,q*.5).b*g*.4;return y*Math.min(1,t*9)},.5)},
organ:()=>bake(3,t=>{let x=0;for(const[k,g]of[[.5,.5],[1,1],[2,.75],[3,.4],[4,.42],[6,.2],[8,.22]])x+=Math.sin(TAU*C4*k*t+.12*k*Math.sin(TAU*6.2*t))*g;return Math.tanh(x*.6)*Math.min(1,t*60)},.4)};
const BASE={bass:C2,chug:C3/2,pow:C3/2,lead:C5,harp:C5,bell:C5,choir:C4,organ:C4,tom:1};
/* 音量（楽器ごと） */
const VOL={kick:.46,snare:.62,hat:.3,ohat:.3,crash:.4,tom:.4,heart:.5,riser:.2,bass:.25,chug:.27,pow:.17,lead:.27,harp:.22,bell:.24,choir:.12,organ:.075};
function make(A,out,now){
  const B={};const put=n=>{const d=INS[n](),b=A.createBuffer(1,d.length,R);b.getChannelData(0).set(d);B[n]=b};const L=Object.keys(INS);
  if(now)L.forEach(put);else{const go=()=>{if(L.length){put(L.shift());setTimeout(go,12)}};go()}
  /* 響き */
  const SR=A.sampleRate,ir=A.createBuffer(2,SR*1.5|0,SR),w=noise();for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;for(let i=0;i<d.length;i++){l+=(w()-l)*.45;d[i]=l*(1-i/d.length)**3}}
  const rv=A.createConvolver();rv.buffer=ir;const rg=A.createGain();rg.gain.value=.5;rv.connect(rg);rg.connect(out);
  let V=null,LG=1; /* 今の曲の出口: dr=太鼓 ml=旋律（太鼓でへこむ） */
  function open(s,t){close(t);const all=A.createGain(),dr=A.createGain(),ml=A.createGain(),dl=A.createDelay(1),fb=A.createGain(),dg=A.createGain(),wet=A.createGain();
    dl.delayTime.value=60/s.b/4*3;fb.gain.value=.34;dg.gain.value=.26;wet.gain.value=.5;dr.connect(all);ml.connect(all);wet.connect(ml);dl.connect(fb);fb.connect(dl);dl.connect(dg);dg.connect(ml);all.connect(out);const sd=A.createGain();sd.gain.value=.55;wet.disconnect();wet.connect(rv);V={s,all,dr,ml,dl,wet,sd}}
  function close(t){if(!V)return;const o=V;V=null;o.all.gain.setValueAtTime(1,t);o.all.gain.linearRampToValueAtTime(0,t+.18);o.wet.gain.setValueAtTime(.5,t);o.wet.gain.linearRampToValueAtTime(0,t+.18);if(!now)setTimeout(()=>{o.all.disconnect();o.dl.disconnect();o.wet.disconnect()},900)}
  function n(i,t,f,d,g,{pan=0,wet=0,dly=0,dr=0,rel=.05,at=0}={}){if(!B[i]||!V)return;const s=A.createBufferSource(),e=A.createGain();s.buffer=B[i];const r=f?f/BASE[i]:1;s.playbackRate.value=r;g*=VOL[i]*LG;const full=B[i].duration/r;d=Math.min(d||full,full);
    if(at){e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+at)}else e.gain.setValueAtTime(g,t);
    if(d<full-.01){e.gain.setValueAtTime(g,t+Math.max(at,d-rel));e.gain.linearRampToValueAtTime(0,t+d+rel)}
    s.connect(e);let o=e;if(pan&&A.createStereoPanner){o=A.createStereoPanner();o.pan.value=pan;e.connect(o)}
    o.connect(dr?V.dr:V.ml);if(wet)o.connect(V.wet);if(dly)o.connect(V.dl);s.start(t);s.stop(t+Math.min(full,d+rel+.02))}
  const hz=(s,x)=>s.r*2**(x/12);
  function step(s,lv,pin,k,t){const q=60/s.b/4,N=s.ch.length,bar=Math.floor(k/16),i=k%16,b=bar%N,c=s.ch[b],lp=Math.floor(bar/N),end=b%8==7,ti=s.ti,sun=s.n=='title',D={dr:1};LG=lv?1:ti?1.35:1.55;
    /* 太鼓 */
    if(lv){const fill=end&&i>=8&&!ti;
      if(s.k[i]=='x'&&!(fill&&i%4)||(lv>1&&i%4==0)){n('kick',t,0,0,i%4?.75:1,D);if(!ti){const g=V.ml.gain;g.setValueAtTime(.58,t);g.linearRampToValueAtTime(1,t+Math.min(.17,q*1.8))}}
      if(fill){if(i%2==0||i>=12||lv>1)n(i%4<2&&i<14?'tom':'snare',t,i%4<2&&i<14?1.5-(i-8)*.09:0,0,.6+(i-8)*.055,D)}else if(s.s[i]=='x')n('snare',t,0,0,i==4||i==12||ti?1:.38,D);
      if(s.h[i]=='x')n(i%4==2&&!ti?'ohat':'hat',t,0,0,(i%4==0?1:.75)*(ti?.6:1),D);else if(lv>1)n('hat',t,0,0,.6,D);
      if(i==0&&(k==0||b%8==0||(lv>1&&b%4==0)))n('crash',t,0,0,b%8?.6:1,{dr:1,wet:1})}
    else if(!ti){if(i%8==0)n('kick',t,0,0,.5,D);if(i%4==2)n('hat',t,0,0,.8,D);if(i==12)n('snare',t,0,0,.16,{dr:1,wet:1})}
    if(sun&&!lv){if(i%8==0)n('kick',t,0,0,.4,D);if(i%4==2)n('hat',t,0,0,.5,D);if(i==4||i==12)n('snare',t,0,0,.12,{dr:1,wet:1})}
    if(pin&&(i==0||i==3)&&bar%2==0)n('heart',t,0,0,1,D);
    /* 低音 */
    const br=hz(s,(c.r>6?c.r-12:c.r))/4,bp=lv||ti?s.ba[i]:i==0||i==10?'o':'.';if(bp!='.')n('bass',t,br*({o:1,O:2,5:1.4983,1:1.0595}[bp]),q*(lv?1.7:ti?7:5),lv?1:.7);
    /* 刻み */
    if(lv&&s.gt){const g=s.gt[i];if(g=='x')for(const p of[-.45,.45])n('chug',t+(p>0?.007:0),br*(br<75?2:1),0,.72,{pan:p});if(g=='#')for(const p of[-.55,.55])n('pow',t+(p>0?.009:0),br*(br<75?2:1),q*(s.n=='f1'?1.6:2.8),.8,{pan:p})}
    /* 和音 */
    if(i==0)for(let j=0;j<3;j++){const f=hz(s,tone(c,j)),o={wet:1,at:.06,rel:.12,pan:(j-1)*.5};if(s.pad!='organ')n('choir',t,f,q*16,sun?.8:lv>1?1.15:lv||ti?.95:.7,o);if(s.pad!='choir'&&lv)n('organ',t,f,q*16,.9,o)}
    /* 分散和音 */
    if(!lv?i%2==0:lv>1||(ti&&i%2==0)||i%4!=0){const x=tone(c,s.arp[(lv>1?i:i>>1)%8]);n('harp',t,hz(s,x)*(sun||lv>1&&s.r<300?2:1),0,lv?.62:.8,{pan:i%4<2?-.35:.35,wet:1})}
    /* 旋律: 探索では鐘が静かに口ずさみ、戦闘で主役になる */
    const m=s.at[b][i];if(m){const f=hz(s,m[0]),d=q*m[1]*.94;
      if(ti){n('bell',t,f,0,1,{wet:1,dly:1});if(lv)n('lead',t,f,d,.42,{wet:1,dly:1,at:.02})}
      else if(!lv){if(b<8)n('bell',t,f,0,.55,{wet:1,dly:1})}
      else{n('lead',t,f,d,1,{wet:1,dly:1});if(lv>1){let h=0;for(let j=0;j<12;j++){const x=tone(c,j);if(x<=m[0]-3)h=x}n('lead',t,hz(s,h),d,.5,{wet:1,pan:.4});if(m[1]>2)n('bell',t,f,0,.4,{wet:1,pan:-.3})}}}
    if(pin&&lv&&i%2==0)n('harp',t,hz(s,24+(i%4?c.t[1]%12:c.r%12)-(s.r>320?12:0)),0,.45,{pan:.2,wet:1})}
  return{step,open,close,
    /* 連撃の音。今の和音を下から順に上がっていくので、必ず曲に合う */
    hit(s,k,i,t){if(!V)return;LG=1;const c=s.ch[Math.floor(k/16)%s.ch.length],f=hz(s,tone(c,Math.min(i,8)+2));n('harp',t,f,0,2.1,{wet:1,dr:1});n('bell',t,f,0,.5+Math.min(i,8)*.05,{wet:1,dr:1})},
    /* とどめ: 一瞬だけ曲を沈めて、戻るときにシンバル */
    drop(t,d=.32){if(!V)return;for(const g of[V.all.gain]){g.cancelScheduledValues(t);g.setValueAtTime(1,t);g.linearRampToValueAtTime(.16,t+.03);g.setValueAtTime(.16,t+d-.04);g.linearRampToValueAtTime(1,t+d)}},
    win(s,k,t){if(!V)return;LG=1;n('crash',t,0,0,1.1,{dr:1,wet:1});n('kick',t,0,0,1,{dr:1});const c=s.ch[Math.floor(k/16)%s.ch.length];for(let j=0;j<6;j++)n('harp',t+j*.05,hz(s,tone(c,j+1)),0,1.5,{wet:1,dr:1})},
    rise(t){n('riser',t,0,0,1,{dr:1})}}}
return{SONG,INS,VOL,make,tone,R}})();
