/* 音。すべてその場で合成する。make(ctx,out) は検査用に別のコンテキストでも鳴らせる */
const SFX=(()=>{
function make(A,out){
  const nb=A.createBuffer(1,A.sampleRate*2,A.sampleRate),nd=nb.getChannelData(0);let sd=7;for(let i=0;i<nd.length;i++){sd=(sd*16807)%2147483647;nd[i]=sd/1073741823.5-1}
  const ir=A.createBuffer(2,A.sampleRate*1.8,A.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=nd[(i*(c?1:3)+c*991)%nd.length]*Math.pow(1-i/d.length,3.2)}
  const rv=A.createConvolver();rv.buffer=ir;const rg=A.createGain();rg.gain.value=.34;rv.connect(rg);rg.connect(out);
  let K=1;const env=(t,d,g,a=.004)=>{g*=K;const n=A.createGain();n.gain.setValueAtTime(.0001,t);n.gain.exponentialRampToValueAtTime(Math.max(.0002,g),t+a);n.gain.exponentialRampToValueAtTime(.0001,t+Math.max(d,a+.01));return n};
  const go=(n,wet)=>{n.connect(out);if(wet){const s=A.createGain();s.gain.value=wet;n.connect(s);s.connect(rv)}};
  /* nz=雑音, tn=音程, fm=金属 */
  const nz=(t,d,{ty='bandpass',f=1000,to=f,q=1,g=.3,a=.004,wet=.15}={})=>{const s=A.createBufferSource();s.buffer=nb;s.loop=true;const b=A.createBiquadFilter();b.type=ty;b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(Math.max(30,to),t+d);const n=env(t,d,g,a);s.connect(b);b.connect(n);go(n,wet);s.start(t,(t*7.13)%1.5);s.stop(t+d+.05)};
  const tn=(t,d,{w='sine',f=440,to=f,g=.2,a=.004,wet=.15,det=0,lp=0}={})=>{const o=A.createOscillator();o.type=w;o.detune.value=det;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);const n=env(t,d,g,a);if(lp){const b=A.createBiquadFilter();b.type='lowpass';b.frequency.value=lp;o.connect(b);b.connect(n)}else o.connect(n);go(n,wet);o.start(t);o.stop(t+d+.05)};
  const fm=(t,d,{f=600,r=2.76,i=3,g=.12,wet=.4}={})=>{const c=A.createOscillator(),m=A.createOscillator(),mg=A.createGain();c.frequency.value=f;m.frequency.value=f*r;mg.gain.setValueAtTime(f*i,t);mg.gain.exponentialRampToValueAtTime(1,t+d);m.connect(mg);mg.connect(c.frequency);const n=env(t,d,g,.002);c.connect(n);go(n,wet);c.start(t);m.start(t);c.stop(t+d+.05);m.stop(t+d+.05)};
  const thud=(t,g=.6,f=130)=>tn(t,.22,{f,to:38,g,wet:.1});
  const S={
    ghost:t=>{for(const d of[-14,9])tn(t,.07,{w:'triangle',f:236,to:204,g:.07,det:d,wet:.7,lp:1200})},
    type:t=>tn(t,.035,{w:'square',f:150,to:138,g:.05,wet:0,lp:900}),
    tap:t=>tn(t,.05,{w:'triangle',f:620,to:430,g:.1,wet:0}),
    combo:(t,n=1)=>{const b=330*Math.pow(1.122,Math.min(9,n));[1,1.25,1.5,2].forEach((k,i)=>tn(t+i*.035,.3,{w:'triangle',f:b*k,g:.13,wet:.4}));thud(t,.8,130)},
    spin:t=>{for(let i=0;i<5;i++)nz(t+i*.045,.03,{ty:'highpass',f:2400,g:.14})},
    rstop:(t,n=0)=>{tn(t,.09,{w:'square',f:[262,330,392][n]||262,g:.09,wet:.1});nz(t,.05,{f:1800,q:2,g:.24})},
    reach:t=>{for(let i=0;i<8;i++)tn(t+i*.085,.07,{w:'triangle',f:i%2?784:622,g:.11,wet:.25})},
    jack:t=>{[523,659,784,1047,784,1047,1319,1568].forEach((q,i)=>tn(t+i*.07,.34,{w:'triangle',f:q,g:.14,wet:.5}));[1976,2637,3136].forEach((q,i)=>fm(t+.5+i*.08,.9,{f:q,r:1.5,i:.8,g:.06,wet:.6}));thud(t,1,140)},
    cut:t=>{nz(t,.15,{f:5200,to:900,q:1.4,g:.42});thud(t+.02,.4,150)},
    heavy:t=>{nz(t,.24,{f:3600,to:240,q:.9,g:.55});thud(t+.03,.8,120);nz(t+.03,.2,{ty:'lowpass',f:900,to:90,g:.5})},
    thin:t=>{nz(t,.09,{f:7600,to:2600,q:2,g:.3});tn(t+.01,.09,{f:220,to:90,g:.24})},
    crit:t=>{fm(t,.9,{f:920,r:1.41,i:4,g:.16});nz(t,.32,{f:7000,to:300,q:.7,g:.5});thud(t,.9,170);tn(t+.02,.5,{w:'sawtooth',f:110,to:52,g:.22,lp:700})},
    fire:t=>{nz(t,.5,{ty:'lowpass',f:2600,to:240,g:.5,a:.03});nz(t+.05,.32,{f:900,to:2400,q:.8,g:.18,a:.05});thud(t,.35,90)},
    poison:t=>{for(let i=0;i<4;i++)tn(t+i*.055,.08,{f:240+i*90,to:520+i*120,g:.13,wet:.3})},
    blood:t=>{nz(t,.18,{f:1500,to:300,q:1.2,g:.42});tn(t,.18,{f:180,to:60,g:.4});nz(t+.09,.16,{ty:'lowpass',f:700,to:160,g:.22})},
    coin:t=>{for(const[i,f]of[1480,1975,2640].entries())fm(t+i*.045,.28,{f,r:1.5,i:.7,g:.06,wet:.3})},
    curse:t=>{for(const d of[-18,0,21])tn(t,.55,{w:'sawtooth',f:92,to:78,g:.11,det:d,lp:620,wet:.5,a:.03});tn(t,.4,{f:740,to:510,g:.05,wet:.6})},
    guard:t=>{fm(t,.34,{f:520,r:2.76,i:2,g:.13});tn(t,.12,{f:260,to:180,g:.2})},
    heal:t=>[523,659,784,1047].forEach((f,i)=>tn(t+i*.055,.32,{f,g:.09,wet:.5,a:.01})),
    miss:t=>nz(t,.2,{f:900,to:4200,q:1.8,g:.24,a:.05}),
    hurt:t=>{thud(t,.9,105);nz(t,.16,{ty:'lowpass',f:1200,to:120,g:.4})},
    buff:t=>{tn(t,.42,{w:'sawtooth',f:98,to:196,g:.16,lp:1100,a:.03,wet:.3});tn(t+.08,.4,{f:392,to:588,g:.08,wet:.5})},
    kill:t=>{nz(t,.75,{f:3200,to:120,q:.6,g:.5,wet:.4});tn(t,.6,{f:170,to:32,g:.7});for(let i=0;i<6;i++)nz(t+.12+i*.06,.05,{f:4200-i*420,q:5,g:.12})},
    finish:t=>{thud(t,1,190);nz(t,.5,{f:6000,to:140,q:.5,g:.6,wet:.5});fm(t+.02,1.3,{f:392,r:2.01,i:2.4,g:.15,wet:.7});tn(t,.9,{f:88,to:30,g:.8})},
    door:t=>{tn(t,.34,{w:'sawtooth',f:86,to:132,g:.09,lp:900,wet:.4});nz(t+.05,.28,{f:420,to:260,q:7,g:.22,wet:.4});thud(t+.3,.8,95)},
    pick1:t=>[440,660].forEach((f,i)=>tn(t+i*.06,.2,{w:'triangle',f,g:.13,wet:.3})),
    pick2:t=>[440,554,659].forEach((f,i)=>tn(t+i*.06,.28,{w:'triangle',f,g:.13,wet:.4})),
    pick3:t=>{[392,494,587,784].forEach((f,i)=>tn(t+i*.065,.5,{w:'triangle',f,g:.13,wet:.6}));fm(t+.2,.8,{f:1568,r:2,i:.6,g:.05,wet:.8})},
    pick4:t=>{[392,523,659,784,1047,1319].forEach((f,i)=>tn(t+i*.06,.9,{w:'triangle',f,g:.12,wet:.7}));fm(t+.3,1.6,{f:2093,r:1.5,i:.8,g:.06,wet:.9});thud(t,.6,110)},
    boss:t=>{for(const[f,d]of[[55,0],[58.3,.02],[82.4,.04]])tn(t+d,1.6,{w:'sawtooth',f,to:f*.97,g:.2,lp:520,a:.12,wet:.5});thud(t,1,80);thud(t+.42,.8,70);nz(t+.42,.8,{ty:'lowpass',f:500,to:60,g:.3,wet:.5})},
    wake:t=>{for(const f of[104,110.4,147,155.6,311])tn(t,1.5,{w:'sawtooth',f:f*.8,to:f*1.25,g:.1,lp:1500,a:.2,wet:.7});nz(t,1.2,{f:300,to:3800,q:.8,g:.3,a:.5,wet:.5});thud(t,1,90)},
    sever:t=>{fm(t,1.5,{f:1760,r:1.34,i:5,g:.17,wet:.8});nz(t,.12,{ty:'highpass',f:7000,to:5000,g:.4});thud(t+.24,1,70);tn(t+.24,1.1,{f:62,to:24,g:.8})},
    gather:t=>{nz(t,1.2,{f:300,to:5200,q:1.6,g:.26,a:.9,wet:.5});tn(t,1.2,{w:'sawtooth',f:70,to:280,g:.12,lp:900,a:.8,wet:.5})},
    crack:t=>{for(let i=0;i<5;i++)nz(t+i*.045,.05,{ty:'highpass',f:3000+i*700,g:.34});thud(t,.8,150)},
    rev1:t=>[523,659,784].forEach(f=>tn(t,.9,{w:'triangle',f,g:.1,a:.01,wet:.7})),
    rev3:t=>{[392,494,587,740,988].forEach((f,i)=>tn(t+i*.03,1.4,{w:'triangle',f,g:.1,a:.01,wet:.8}));thud(t,.9,120)},
    rev4:t=>{[261,392,523,659,784,1047,1319].forEach((f,i)=>tn(t+i*.035,2.2,{w:'triangle',f,g:.09,a:.01,wet:.9}));fm(t+.1,2.4,{f:2637,r:1.5,i:1,g:.05,wet:1});thud(t,1,100);nz(t,1.2,{f:6000,to:400,q:.5,g:.35,wet:.6})},
    creep:t=>{tn(t,1.6,{w:'sawtooth',f:49,to:43,g:.2,lp:260,a:.4,wet:.4});nz(t,1.4,{f:220,to:140,q:3,g:.2,a:.5,wet:.5})},
    dawn:t=>[262,330,392,523,659].forEach((f,i)=>tn(t+i*.12,2.4,{f,g:.08,a:.3,wet:.9}))};
  /* 鳴らし分けの音量をそろえる */
  const LV={tap:2,cut:1.25,thin:1.6,coin:3.2,heal:2.6,poison:2.4,miss:4.5,guard:1.6,buff:2.2,pick1:2.4,pick2:2.4,pick3:2.4,pick4:1.5,gather:2.2,rev1:1.9,curse:1.6,creep:2.2,dawn:2,finish:.78,sever:.85,crit:.95};
  for(const n in S){const f=S[n],k=LV[n]||1;S[n]=t=>{K=k;f(t);K=1}}
  return{S}}
let A=null,mg,mu,E,M,on=false,vol=.7,mvol=.5,cur=null,want=null,lv=0,pin=0,k=0,nt=0,q=.1;const lastT={},pos={};
function init(){if(A)return;const C=self.AudioContext||self.webkitAudioContext;if(!C)return;A=new C();const c=A.createDynamicsCompressor();c.threshold.value=-12;c.ratio.value=5;c.attack.value=.004;c.release.value=.16;c.connect(A.destination);mg=A.createGain();mg.gain.value=vol;mg.connect(c);mu=A.createGain();mu.gain.value=mvol;mu.connect(mg);const fx=A.createGain();fx.gain.value=1.1;fx.connect(mg);E=make(A,fx);M=MUS.make(A,mu);setInterval(tick,60)}
/* 曲が変わるときは頭から。同じ階層に戻ったときは、続きの小節から */
function tick(){if(!on||!A||A.state!='running'||document.hidden)return;const T=A.currentTime;
  if(want!=cur){if(cur){pos[cur]=Math.ceil(k/16)*16;M.close(T+.01)}cur=want;if(cur){M.open(MUS.SONG[cur],T);k=cur[0]=='f'?pos[cur]||0:0;nt=T+.05;q=60/MUS.SONG[cur].b/4}}
  if(!cur)return;if(nt<T-.3)nt=T+.05;
  while(nt<T+.2){M.step(MUS.SONG[cur],lv,pin,k,nt);k++;nt+=q}}
const live=()=>on&&A&&A.state=='running'&&!document.hidden&&cur,now=()=>Math.max(0,k-Math.round((nt-A.currentTime)/q));
return{make,
  set(o,v,w=.5){on=o;vol=v;mvol=w;if(on){init();A?.resume?.();if(mg){mg.gain.value=vol;mu.gain.value=mvol}}else A?.suspend?.()},
  wake(){if(on){init();if(A?.state=='suspended')A.resume()}},
  /* 同じ音が短い間に重なりすぎないよう間引く */
  p(n,d=0){if(!on||!A||A.state!='running'||document.hidden||!E.S[n])return;const t=A.currentTime;if(t-(lastT[n]??-9)<.045)return;lastT[n]=t;try{E.S[n](t+.005+d)}catch(e){}},
  /* 曲と段階。段階は次の16分音符から変わる */
  mood(m,l=0,p=0){want=m;lv=l;pin=p},
  mood2(e,p){if(e<=.5&&lv)lv=2;pin=p<=.3&&p>0?1:0},
  hit(i){if(live()){const t=A.currentTime;if(t-(lastT._h??-9)<.05)return;lastT._h=t;M.hit(MUS.SONG[cur],now(),i,t+.02)}},
  drop(d){if(live())M.drop(A.currentTime+.005,d)},
  win(){if(live()){const t=nt+((4-k%4)%4)*q;M.win(MUS.SONG[cur],k,t)}},
  rise(){if(live())M.rise(A.currentTime+.01)},
  get now(){return{cur,lv,pin,k,state:A?.state}}}
})();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)SFX.wake()});
