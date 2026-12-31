/* 演出。画面全体に重ねた粗い画素のキャンバスに描く。動いているものが無ければ止まる */
const FX=(()=>{
const SC=2,rm=matchMedia('(prefers-reduced-motion:reduce)').matches,cv=document.getElementById('fx'),x=cv.getContext('2d');let W=0,H=0,L=[],run=0,last=0,hold=0,base=1,rush=1,shk=true;const pend=new Set();
const size=()=>{const r=cv.getBoundingClientRect();W=cv.width=Math.ceil(r.width/SC);H=cv.height=Math.ceil(r.height/SC)};size();addEventListener('resize',size);
const out=t=>1-(1-t)**3,inn=t=>t*t*t,rnd=(a,b)=>a+Math.random()*(b-a),/* 待ち時間。速さの設定と、タップでの早送りが効く */
rate=()=>base*rush,wait=t=>new Promise(r=>{const o={r:()=>{clearTimeout(o.h);pend.delete(o);r()}};o.h=setTimeout(o.r,rm?Math.min(t,60):t/rate());pend.add(o)});
const setRate=v=>{base=v},hurry=()=>{rush=5;hold=0;[...pend].forEach(o=>o.r())},calm=()=>{rush=1},setShake=v=>{shk=v};
function tick(n){const dt=Math.min(40,n-last)*rate();last=n;if(n<hold){requestAnimationFrame(tick);return}
  x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,W,H);
  L=L.filter(o=>{o.t+=dt;if(o.t<0)return true;const p=Math.min(1,o.t/o.d);x.globalAlpha=1;x.globalCompositeOperation=o.add?'lighter':'source-over';o.f(p,dt/16.7);return o.t<o.d});
  if(L.length)requestAnimationFrame(tick);else{run=0;x.clearRect(0,0,W,H)}}
function add(d,f,o={}){if(rm)return;L.push({t:-(o.delay||0),d,f,add:o.add});if(!run){run=1;last=performance.now();requestAnimationFrame(tick)}}
/* 要素の中心を、キャンバス座標で返す */
const at=(el,u=.5,v=.5)=>{const c=cv.getBoundingClientRect(),r=el.getBoundingClientRect();return[(r.left-c.left+r.width*u)/SC,(r.top-c.top+r.height*v)/SC,r.width/SC,r.height/SC]};
/* 三日月形の斬撃 */
function slash(X,Y,{c='#ff6b52',a=rnd(-.9,-.5),len=95,w=9,d=260,bend=.35,delay=0}={}){const ux=Math.cos(a),uy=Math.sin(a),pt=t=>{const s=(t-.5)*len,b=(.42-(2*t-1)**2)*len*bend;return[X+ux*s-uy*b,Y+uy*s+ux*b]};
  add(d,p=>{const h=out(Math.min(1,p*2.4)),t0=inn(p),N=22;for(const[k,col]of[[1,c],[.45,'#fff']]){x.fillStyle=col;x.globalAlpha=k==1?.85*(1-p*.4):1;const A=[],B=[];for(let i=0;i<=N;i++){const t=t0+(h-t0)*i/N,[px,py]=pt(t),q=Math.sin(Math.PI*i/N)**.7*w*k*(1-p*.6)*(.4+.6*i/N);A.push([px+uy*q*.3,py-ux*q*.3]);B.unshift([px-uy*q,py+ux*q])}
    x.beginPath();[...A,...B].forEach(([u,v],i)=>i?x.lineTo(u,v):x.moveTo(u,v));x.fill()}},{delay});
  add(200,p=>{x.globalAlpha=(1-p)*.9;x.strokeStyle='#fff';x.lineWidth=1;x.beginPath();x.moveTo(X-ux*len*(.6+p),Y-uy*len*(.6+p));x.lineTo(X+ux*len*(.6+p),Y+uy*len*(.6+p));x.stroke()},{delay:delay+60})}
/* 火花・しぶき */
function burst(X,Y,c,n=18,{v=3.2,g=.12,s=2,d=520,up=0,line=false,delay=0,add:ad=false}={}){const P=Array.from({length:n},()=>{const a=rnd(0,6.283),q=rnd(.25,1)*v;return{x:X,y:Y,u:Math.cos(a)*q,v:Math.sin(a)*q-up,s:rnd(1,s+1),c:Array.isArray(c)?c[Math.random()*c.length|0]:c,l:rnd(.5,1)}});
  add(d,(p,k)=>{for(const o of P){o.x+=o.u*k;o.y+=o.v*k;o.v+=g*k;o.u*=.97;if(p>o.l)continue;x.globalAlpha=1-p/o.l*.6;x.fillStyle=o.c;if(line){x.strokeStyle=o.c;x.lineWidth=1;x.beginPath();x.moveTo(o.x,o.y);x.lineTo(o.x-o.u*4,o.y-o.v*4);x.stroke()}else{const z=Math.ceil(o.s*(1-p*.5));x.fillRect(o.x|0,o.y|0,z,z)}}},{delay,add:ad})}
function ring(X,Y,c,r=60,{d=380,w=5,delay=0,sq=1}={}){add(d,p=>{x.globalAlpha=1-p;x.strokeStyle=c;x.lineWidth=Math.max(1,w*(1-p));x.beginPath();x.ellipse(X,Y,r*out(p),r*out(p)*sq,0,0,7);x.stroke()},{delay})}
/* 下から立ちのぼる粒 */
function rise(X,Y,c,n=14,{w=40,h=60,d=700,s=2,cross=false,wave=0}={}){for(let i=0;i<n;i++){const a=X+rnd(-w,w),b=Y+rnd(-6,14),z=rnd(1,s+1)|0||1,hh=rnd(.5,1)*h,ph=rnd(0,6),cc=Array.isArray(c)?c[i%c.length]:c;add(rnd(.6,1)*d,p=>{x.globalAlpha=1-p*p;x.fillStyle=cc;const u=(a+Math.sin(ph+p*7)*wave)|0,v=(b-hh*out(p))|0;if(cross){x.fillRect(u-z,v,z*2+1,1);x.fillRect(u,v-z,1,z*2+1)}else x.fillRect(u,v,z,z)},{delay:rnd(0,160)})}}
/* 炎の舌 */
function flames(X,Y,n=16,w=44,h=66,cs=['#8c1f12','#e0531f','#ffb03a','#fff0b0']){for(let i=0;i<n;i++){const a=X+rnd(-w,w),hh=rnd(.5,1)*h,z=rnd(5,11);add(rnd(320,560),p=>{const q=z*(1-p),v=Y-hh*out(p);for(let k=0;k<4;k++){x.globalAlpha=(1-p)*.9;x.fillStyle=cs[k];const r=q*(1-k*.24);x.beginPath();x.moveTo(a+Math.sin(p*9+i)*3,v-r*2.2);x.lineTo(a+r,v+r*.3);x.lineTo(a,v+r);x.lineTo(a-r,v+r*.3);x.fill()}},{delay:rnd(0,140)})}}
function bubbles(X,Y,n=12){for(let i=0;i<n;i++){const a=X+rnd(-40,40),b=Y+rnd(-20,30),r=rnd(2,7);add(rnd(380,680),p=>{x.strokeStyle='#cfe86b';x.fillStyle='#4c6b1e';x.lineWidth=1;const q=p<.75?r*out(p/.75):r*1.3;x.globalAlpha=p<.75?.85:(1-p)*3;x.beginPath();x.arc(a,b-p*26,q,0,7);if(p<.75)x.fill();x.stroke()},{delay:rnd(0,180)})}}
/* 呪印: 回る二重円と楔 */
function sigil(X,Y,c='#cdb0ea',r=44,d=620){add(d,p=>{const q=r*out(Math.min(1,p*2)),a=p*2.4;x.globalAlpha=p<.6?1:(1-p)/.4;x.strokeStyle=c;x.lineWidth=1.5;for(const k of[1,.78]){x.beginPath();x.arc(X,Y,q*k,0,7);x.stroke()}x.beginPath();for(let i=0;i<=5;i++){const t=a+i*2.513;x.lineTo(X+Math.cos(t)*q*.78,Y+Math.sin(t)*q*.78)}x.stroke();x.fillStyle=c;for(let i=0;i<10;i++){const t=-a+i*.628;x.fillRect((X+Math.cos(t)*q*.89)|0,(Y+Math.sin(t)*q*.89)|0,2,2)}})}
/* 六角の盾 */
function shield(X,Y,c='#8fd3e0',r=46){add(460,p=>{const q=r*(.7+.3*out(Math.min(1,p*3)));x.globalAlpha=(1-p);x.strokeStyle=c;x.lineWidth=2;for(const k of[1,.62]){x.beginPath();for(let i=0;i<=6;i++)x.lineTo(X+Math.cos(i*1.047+.52)*q*k,Y+Math.sin(i*1.047+.52)*q*k);x.stroke()}x.globalAlpha=(1-p)*.22;x.fillStyle=c;x.fill();x.globalAlpha=(1-p)*.8;x.fillStyle='#fff';const s=(p*2.4-.7)*r*2;x.beginPath();x.moveTo(X+s-6,Y-r*.6);x.lineTo(X+s+3,Y-r*.6);x.lineTo(X+s-14,Y+r*.6);x.lineTo(X+s-23,Y+r*.6);x.fill()})}
/* 点滅は弱く、間をあける（光に敏感な人への配慮） */
let lastF=-9999;function flash(c='#fff',d=120,a=.75){const n=performance.now();if(c=='#fff'||c[1]>'9'){if(n-lastF<700)return;lastF=n;a=Math.min(a,.32)}add(d,p=>{x.globalAlpha=a*(1-p);x.fillStyle=c;x.fillRect(0,0,W,H)})}
function vignette(c='#b3121f',d=380){add(d,p=>{x.globalAlpha=1-p;const g=x.createRadialGradient(W/2,H/2,H*.28,W/2,H/2,H*.68);g.addColorStop(0,c+'00');g.addColorStop(1,c);x.fillStyle=g;x.fillRect(0,0,W,H)})}
/* 会心: 画面を走る斜めの帯と集中線 */
let lastC=-9999;function crit(X,Y){flash('#fff',90);burst(X,Y,['#fff','#ffd04d','#ff9a5c'],26,{v:6,line:true,g:.02,delay:60});const n=performance.now();if(n-lastC<420)return;lastC=n;add(330,p=>{const q=out(Math.min(1,p*3)),t=1-inn(p),h=30*t;x.save();x.translate(X,Y);x.rotate(-.32);x.globalAlpha=.92;x.fillStyle='#120308';x.fillRect(-W*1.2,-h/2,W*2.4*q,h);x.fillStyle='#ffd04d';x.fillRect(-W*1.2,-h/2-3*t,W*2.4*q,2*t);x.fillRect(-W*1.2,h/2+1,W*2.4*q,2*t);x.fillStyle='#fff';x.fillRect(-W*1.2,-1,W*2.4*q,2);x.restore()});
  add(300,p=>{x.globalAlpha=(1-p)*.8;x.fillStyle='#ffe9a8';for(let i=0;i<22;i++){const a=i*.2856+.1,r=34+p*60+(i*37%19),l=30+(i*53%50);x.beginPath();x.moveTo(X+Math.cos(a)*r,Y+Math.sin(a)*r);x.lineTo(X+Math.cos(a+.02)*(r+l),Y+Math.sin(a+.02)*(r+l));x.lineTo(X+Math.cos(a-.02)*(r+l),Y+Math.sin(a-.02)*(r+l));x.fill()}},{delay:60})}
function coins(X,Y,n=10){burst(X,Y,['#ffe28c','#d39a2e','#fff3c4'],n,{v:3,up:2.4,g:.22,s:2,d:620})}
/* 画像を画素にほどいて消す */
function dissolve(im,c='#ff6b52'){if(rm||!im?.naturalWidth)return;const[cx,cy,w,h]=at(im),ww=Math.round(w),hh=Math.round(h);if(ww<4||hh<4)return;const o=document.createElement('canvas');o.width=ww;o.height=hh;const y=o.getContext('2d');y.imageSmoothingEnabled=false;y.drawImage(im,0,0,ww,hh);const D=y.getImageData(0,0,ww,hh).data,P=[];
  for(let j=0;j<hh;j+=2)for(let i=0;i<ww;i+=2){const k=(j*ww+i)*4;if(D[k+3]>99)P.push({x:cx-w/2+i,y:cy-h/2+j,c:`rgb(${D[k]},${D[k+1]},${D[k+2]})`,s:(j/hh)*.42+Math.random()*.16,u:rnd(.2,1.6),v:-rnd(.3,2)})}
  add(900,(p,k)=>{for(const o of P){if(p>o.s){o.x+=o.u*k;o.y+=o.v*k;o.v-=.03*k}const q=(p-o.s)/.42;if(q>1)continue;x.globalAlpha=q<0?1:1-q;x.fillStyle=q>0&&q<.22?c:o.c;x.fillRect(o.x|0,o.y|0,2,2)}})}
/* 真横に断たれる即死の演出 */
async function sever(){flash('#fff',70,1);add(900,p=>{const y=H*.42,g=out(Math.min(1,p*4));x.globalAlpha=1;x.fillStyle='#fff';x.fillRect(0,y-1,W*g,p<.25?3:1);if(p>.18){const q=inn((p-.18)/.82);x.fillStyle='#0a0305';x.fillRect(0,0,W,y*q);x.fillRect(0,H-(H-y)*q,W,(H-y)*q);x.fillStyle='#c2202e';for(let i=0;i<34;i++){const l=(i*47%31)*q*2.6;x.fillRect(i*W/34|0,y,3,l)}}});await wait(760)}
/* 切れ長の眼を1つ描く。o=ひらき具合 */
function eye(X,Y,r,o,c='#e02c30',a=0,look=0){const h=r*.52*o;x.save();x.translate(X,Y);x.rotate(a);if(h<.7){x.strokeStyle=c;x.globalAlpha*=.7;x.lineWidth=1;x.beginPath();x.moveTo(-r*o,0);x.lineTo(r*o,0);x.stroke();x.restore();return}
  const lid=k=>{x.beginPath();x.moveTo(-r*1.25*k,h*.25);x.quadraticCurveTo(-r*.2,-h*2.1*k,r*1.25*k,-h*.35);x.quadraticCurveTo(r*.1,h*1.7*k,-r*1.25*k,h*.25)};
  x.fillStyle='#050203';lid(1.22);x.fill();x.fillStyle='#3a0a10';lid(1);x.fill();x.clip();const u=look*r*.2;
  x.fillStyle=c;x.beginPath();x.arc(u,-h*.1,r*.5,0,7);x.fill();x.fillStyle='#ffb27a';x.beginPath();x.arc(u,-h*.1,r*.3,0,7);x.fill();x.fillStyle='#050203';x.beginPath();x.ellipse(u,-h*.1,Math.max(.8,r*.1),r*.55,0,0,7);x.fill();x.restore()}
/* 眼がいっせいにひらく。中央の帯は空ける */
function eyes(n=9,d=1100,c='#e02c30'){const Q=[];for(let i=0;i<n*12&&Q.length<n;i++){const X=rnd(.08,.92)*W,Y=(Math.random()<.68?rnd(.05,.4):rnd(.62,.9))*H,s=rnd(9,22);if(Q.every(q=>Math.hypot(q[0]-X,q[1]-Y)>q[2]+s+7))Q.push([X,Y,s,rnd(-.35,.35)])}
  Q.forEach(([X,Y,s,a],i)=>add(d-i*30,p=>{const o=p<.16?out(p/.16):p>.84?(1-p)/.16:p>.46&&p<.52?.15:1;x.globalAlpha=1;eye(X,Y,s,o,c,a,Math.sin(p*9+i))},{delay:i*42}))}
/* 斜めの帯で閉じて開く場面転換 */
async function wipe(mid,c='#07050a'){if(rm){mid();return}const N=9,S=W*1.5/N;let dir=0;const draw=(a,b)=>{x.fillStyle=c;x.globalAlpha=1;for(let i=0;i<N;i++){const q=Math.max(0,Math.min(1,a*1.7-i*.08)),z=S*1.03*q;if(z<=0)continue;const l=b?i*S+S-z:i*S;x.beginPath();x.moveTo(l+0-W*.0,0);x.lineTo(l+z,0);x.lineTo(l+z-W*.4,H);x.lineTo(l-W*.4,H);x.fill()}};
  add(230,p=>draw(p,0));await wait(190);add(130,()=>{x.globalAlpha=1;x.fillStyle=c;x.fillRect(0,0,W,H)});await wait(60);mid();add(250,p=>draw(1-p,1),{delay:40});await wait(150)}
/* 下からのぼる黒い蔓。progress を外から進める */
let tide=0,goal=0,tideOn=0;function creep(g){goal=g;if(g>0&&!tideOn){tideOn=1;tide=0;add(1e9,(p,k)=>{tide+=(goal-tide)*(goal?.03:.13)*k;const o=L.find(o=>o.d==1e9);if(goal==0&&tide<.02){o.d=0;tideOn=0;return}const T=performance.now()/900;for(let i=0;i<26;i++){const a=i/25*W,h=H*tide*(.55+.45*Math.sin(i*2.3)**2),w=7;x.globalAlpha=1;x.fillStyle=i%3?'#0b0508':'#1c0a10';x.beginPath();x.moveTo(a-w,H);x.quadraticCurveTo(a-w+Math.sin(T+i)*9,H-h*.6,a+Math.sin(T*1.3+i*1.7)*12,H-h);x.quadraticCurveTo(a+w+Math.sin(T+i)*9,H-h*.6,a+w,H);x.fill()}for(let i=0;i<9;i++){const u=((i*.618+.13*Math.sin(i*5))%1)*W,v=H-H*tide*(.12+.5*Math.abs(Math.sin(i*2.7))),b=Math.abs(Math.sin(T*.7+i*2))>.13?1:.1;if(tide<.22)continue;x.globalAlpha=1;eye(u,v,6+i%3*2,b,'#c2202e',Math.sin(i*3)*.4,Math.sin(T+i))}})}}
const clear=()=>{L=L.filter(o=>o.d==1e9)};
const shake=(el,a=7,d=260)=>{if(rm||!el||!shk)return;const k=[];for(let i=0;i<9;i++){const q=a*(1-i/9);k.push({transform:`translate(${rnd(-q,q)}px,${rnd(-q,q)}px)`})}k.push({transform:'none'});el.animate(k,{duration:d/rate()})};
const move=(el,k,d,o={})=>{if(!rm&&el)return el.animate(k,{duration:d/rate(),easing:'cubic-bezier(.2,.9,.3,1)',...o})};
const stop=ms=>{if(!rm&&rush==1)hold=performance.now()+ms/base};
/* とどめ: 集中線と衝撃波 */
function finish(X,Y,c='#fff'){add(420,p=>{x.globalAlpha=(1-p)*.95;for(let i=0;i<34;i++){const a=i*.1848+.05*(i%3),r=(30+(i*29%23))*(1+p*1.6),l=70+(i*53%90);x.fillStyle=i%4?'#0a0406':c;x.beginPath();x.moveTo(X+Math.cos(a)*r,Y+Math.sin(a)*r);x.lineTo(X+Math.cos(a+.035)*(r+l*2),Y+Math.sin(a+.035)*(r+l*2));x.lineTo(X+Math.cos(a-.035)*(r+l*2),Y+Math.sin(a-.035)*(r+l*2));x.fill()}});for(let i=0;i<3;i++)ring(X,Y,i?c:'#fff',120+i*50,{delay:i*70,w:9-i*2,d:520});burst(X,Y,[c,'#fff'],34,{v:8,line:true,g:.03,d:700})}
/* 光の柱（レア品） */
function pillar(X,Y,c,n=1){add(700+n*200,p=>{const w=(10+n*7)*(p<.15?p/.15:1-(p-.15)/.85);const g=x.createLinearGradient(0,0,0,Y);g.addColorStop(0,c+'00');g.addColorStop(1,c);x.fillStyle=g;x.globalAlpha=.2;x.fillRect(X-w,0,w*2,Y);x.globalAlpha=.34;x.fillRect(X-w*.35,0,w*.7,Y)},{add:true});ring(X,Y,c,60+n*20,{d:600});rise(X,Y+10,[c,'#fff'],12+n*8,{w:36,h:110,d:900})}
/* 魂が渦をまいて集まる */
function gather(X,Y,c,d=1100,n=46){for(let i=0;i<n;i++){const a=rnd(0,6.283),r=rnd(90,190),s=rnd(1,3)|0||1;let px=null;add(rnd(.62,1)*d,p=>{const q=inn(p),R=r*(1-q),t=a+q*3.4+p,u=X+Math.cos(t)*R,v=Y+Math.sin(t)*R;x.globalAlpha=.35+.65*p;x.strokeStyle=c;x.lineWidth=s;if(px){x.beginPath();x.moveTo(px[0],px[1]);x.lineTo(u,v);x.stroke()}x.fillStyle='#fff';x.fillRect(u|0,v|0,s,s);px=[u-(u-X)*-.05,v-(v-Y)*-.05]},{delay:rnd(0,240)})}
  add(d+200,p=>{x.globalAlpha=1;const r=26*(1-inn(p))+4+Math.sin(p*40)*p*2;x.strokeStyle=c;x.lineWidth=1+p*2;x.beginPath();x.arc(X,Y,r,0,7);x.stroke();x.fillStyle='#050305';x.fill()})}
/* 輪が割れて光がもれる */
function crack(X,Y,c,d=520){const L2=Array.from({length:9},(_,i)=>({a:i*.698+rnd(-.2,.2),l:rnd(60,170),k:rnd(-14,14)}));add(d,p=>{const q=out(Math.min(1,p*1.6));for(const o of L2){const m=o.l*q;x.globalAlpha=1-p*.6;for(const[w,col]of[[5*(1-p)+1,c],[1.4,'#fff']]){x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(o.a)*m*.5-Math.sin(o.a)*o.k,Y+Math.sin(o.a)*m*.5+Math.cos(o.a)*o.k);x.lineTo(X+Math.cos(o.a)*m,Y+Math.sin(o.a)*m);x.stroke()}}})}
/* 日食の輪（タイトル） */
function eclipse(el){const c=document.createElement('canvas'),w=c.width=240,h=c.height=150,y=c.getContext('2d');el.append(c);const P=Array.from({length:34},()=>({a:rnd(0,6.28),r:rnd(44,96),v:rnd(.0007,.002),s:Math.random()<.2?2:1}));const go=n=>{if(!c.isConnected)return;y.clearRect(0,0,w,h);const X=w/2,Y=h/2,R=42;for(let i=0;i<360;i++){const a=i*Math.PI/180,l=.5+.5*Math.cos(a+2.2),th=1+l*l*3.2;y.fillStyle=l>.86?'#fff':l>.5?'#f3ead6':l>.2?'#8d8073':'#3a3230';y.fillRect((X+Math.cos(a)*R)|0,(Y+Math.sin(a)*R)|0,Math.ceil(th),Math.ceil(th))}
  y.fillStyle='#0a0709';y.beginPath();y.arc(X,Y,R-.5,0,7);y.fill();for(const p of P){const a=p.a+(rm?0:n*p.v*.35),u=(n*p.v*.03+p.r)%60;y.globalAlpha=Math.min(1,u/20)*.7;y.fillStyle='#cdbfae';y.fillRect((X+Math.cos(a)*(R+56-u))|0,(Y+Math.sin(a)*(R+56-u)*.92)|0,p.s,p.s)}y.globalAlpha=1;if(!rm)requestAnimationFrame(go)};go(0)}
return{clear,finish,setRate,hurry,calm,setShake,at,slash,burst,ring,rise,flames,bubbles,sigil,shield,flash,vignette,crit,coins,dissolve,sever,eyes,eye,wipe,creep,shake,move,stop,pillar,gather,crack,eclipse,wait,rm,out}})();
