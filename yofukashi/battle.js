// リズム戦闘：一本指タップ。ノーツの時刻はすべて音の時計(A.now)で管理
const DIF=[{n:'やさしい',w:1.45,a:.5,h:.62},{n:'ふつう',w:1,a:1,h:1},{n:'むずかしい',w:.84,a:1.35,h:1.22}],df=()=>DIF[S.opt.dif??1];
let B=null;const waits=[];
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),until=t=>new Promise(r=>waits.push({t,r}));
const rnd=(a,b)=>a+Math.random()*(b-a),lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const maxHp=()=>70+S.lv*10+25*bn('mx'),has=id=>S.kaii.includes(id),slots=()=>S.lv>=3?2:1,tl=(k,t)=>(S.eq[k]||[]).includes(t);
// ---- 演出 ----
const FX={p:[],r:[],n:[],l:[],big:null,shake:0,flash:0,fc:'#fff',stop:0,heat:0,
 clear(){this.p=[];this.r=[];this.n=[];this.l=[];this.big=null;this.shake=this.flash=this.stop=0},
 burst(x,y,c,n=20,v=380){if(S.opt.soft)n=n*.4|0;for(let i=0;i<n&&this.p.length<420;i++){const a=rnd(0,6.28),s=rnd(.25,1)*v;this.p.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,a:rnd(0,6),w:rnd(-12,12),s:rnd(3,11),l:rnd(.35,.8),m:.8,c:Array.isArray(c)?c[i%c.length]:c})}},
 ring(x,y,c,R=140,w=10,l=.4){this.r.push({x,y,c,R,w,l,m:l})},
 slash(x,y,c,L=300,a=rnd(-.9,.9)){this.l.push({x,y,c,L,a,l:.22,m:.22})},
 num(x,y,s,c,z=26){this.n.push({x:x+rnd(-26,26),y,s,c,z,l:.9,m:.9})},
 hit(x,y,c,g){this.burst(x,y,g==2?[c,'#fff','#e4dfd2']:c,g==2?30:12,g==2?520:300);this.ring(x,y,g==2?'#fff':c,g==2?190:80,g==2?7:3);if(g==2){this.ring(x,y,c,240,5,.55);this.slash(x,y,'#fff');this.slash(x,y,c,380);this.stop=.05;this.zoom=Math.max(this.zoom||0,.03);this.shake=Math.max(this.shake,11);this.flash=.12;this.fc=c}else this.shake=Math.max(this.shake,4)},
 step(dt){if(this.stop>0){this.stop-=dt;return 0}
  for(const o of this.p){o.x+=o.vx*dt;o.y+=o.vy*dt;o.vx*=1-2.4*dt;o.vy=o.vy*(1-2.4*dt)+520*dt;o.a+=o.w*dt;o.l-=dt}
  for(const a of[this.r,this.l,this.n])for(const o of a)o.l-=dt;for(const k of['p','r','n','l'])this[k]=this[k].filter(o=>o.l>0);
  this.shake*=Math.exp(-9*dt);this.zoom=(this.zoom||0)*Math.exp(-8*dt);this.flash=Math.max(0,this.flash-dt*1.4);return dt},
 draw(x){for(const o of this.r){const q=1-o.l/o.m,e=1-(1-q)**3;x.globalAlpha=1-q;x.strokeStyle=o.c;x.lineWidth=o.w*(1-q)+1;x.beginPath();x.arc(o.x,o.y,o.R*e,0,7);x.stroke()}
  for(const o of this.l){const q=o.l/o.m;x.save();x.globalAlpha=1;x.translate(o.x,o.y);x.rotate(o.a);x.fillStyle=o.c;x.beginPath();x.moveTo(-o.L/2,0);x.quadraticCurveTo(-o.L*.1,-16*q,o.L/2,-3*q);x.lineTo(o.L*.46,0);x.quadraticCurveTo(0,7*q,-o.L/2,0);x.fill();x.restore()}
  for(const o of this.p){x.globalAlpha=clamp(o.l*3);x.fillStyle=o.c;const s=Math.max(3,(o.s/3|0)*3);x.fillRect((o.x/3|0)*3,(o.y/3|0)*3,s,s)}
  x.textAlign='center';for(const o of this.n){const q=1-o.l/o.m,k=q<.12?1.6-q*5:1;x.globalAlpha=clamp(o.l*4);text(x,o.s,o.x,o.y-q*46,o.z*k,o.c)}x.globalAlpha=1}
};
RED='#ff4b3a',BONE='#f6efe2';
const GF='DotGothic16,"Hiragino Kaku Gothic ProN",sans-serif',HB=GF;
function text(x,s,X_,Y,z,c=BONE,o='#120d28',f=HB,w=800){x.font=`400 ${z}px ${f}`;x.lineJoin='round';x.lineWidth=Math.max(3,z*.14);x.strokeStyle=o;x.strokeText(s,X_,Y);x.fillStyle=c;x.fillText(s,X_,Y)}
// ---- 背景：流れる書き込みと、連打で昇る赤い円 ----
const bgc=cv(56,110),bgx=bgc.getContext('2d'),bgi=bgx.createImageData(56,110);
function ripple(x,pal,t,heat){const P=pal.map(hex),d=bgi.data;let i=0;for(let y=0;y<110;y++){const wx=Math.sin(y*.13+t*1.3)*5;for(let q=0;q<56;q++){const dx=q-28+wx,dy=(y-40)*.8,r=Math.sqrt(dx*dx+dy*dy);
  let v=Math.sin(r*.42-t*3)+Math.sin((q+y)*.16+t)*.7;v=(v+1.7)/3.4;v=v*(1.9+heat*2.9)-(.15);let k=clamp(v|0,0,4);if(k<4&&v%1>.5&&(q+y)&1)k++;if(k==4&&heat<.55)k=3;const c=P[k],m=y>66?.55:1;d[i++]=c[0]*m;d[i++]=c[1]*m;d[i++]=c[2]*m;d[i++]=255}}
 bgx.putImageData(bgi,0,0);x.imageSmoothingEnabled=false;x.drawImage(bgc,0,0,W,H)}
// ---- 判定 ----
// 実際に叩いた時刻のずれを集め、手の番の前に少しずつ補正する（自分で合わせたときは動かさない）
let TD=[],TN=0;function adapt(){if(S.opt.cal)return;if(!S.opt.lat)A.sync();if(TD.length>=(TN<2?4:8)){const d=[...TD].sort((a,b)=>a-b),m=d[d.length>>1];TD=[];if(Math.abs(m)>.01)A.lat=S.opt.lat=clamp(A.lat+m*(TN<2?.9:.5),.001,.32);TN++}}
function tap(){if(!B)return;const t=A.now();let b=null,bd=.2;for(const n of B.notes)if(!n.done){const d=Math.abs(n.t-t);if(d<bd)bd=d,b=n}{let q=null,e=.3;for(const n of B.notes)if(!n.sd){const d=Math.abs(n.t-t);if(d<e)e=d,q=n}if(q){q.sd=1;TD.push(t-q.t)}}
 B.tapT=1;if(!b){SE.tap();return}b.done=1;const w=df().w*(trt('slow')?1.2:1);res(b,bd<.05*w?2:bd<.108*w?1:0)}
function res(n,g){B.tot++;B.sc+=g==2?1:g==1?.6:0;if(g==2)B.per++;if(g){B.combo++;B.mx=Math.max(B.mx,B.combo)}else B.combo=0;A.layer=B.combo;
 B.word={s:g==2?'ぴったり！':g==1?'いいね':'ずれた',c:g==2?'#fff':g==1?'#6ff0dc':'#8b6f6b',l:.5};B.on(n,g)}
const fxy=()=>[W/2,H*.3],hx=()=>W*.17,ly=()=>H*.565,pw=()=>(W-24-18)/4,px=i=>12+pw()/2+i*(pw()+6),phh=()=>clamp(H*.435-196,56,Math.min(128,H*.17)),py=()=>H*.565+37+phh()*.62;
function foeDraw(x,id,fx,by,h,white){const im=S_(id=='call'?'tel':id),w=im.width*h/im.height;x.imageSmoothingEnabled=false;x.drawImage(im,fx-w/2+(id=='call'?Math.sin(B.vt*46)*4:0),by-h,w,h);if(white){x.save();x.globalCompositeOperation='lighter';x.globalAlpha=white;x.drawImage(im,fx-w/2,by-h,w,h);x.restore()}}
function frameB(dt){const t=A.now();for(const n of B.notes)if(!n.done&&t>n.t+.108*df().w+.02){n.done=1;res(n,0)}
 for(const e of B.ev)if(!e.done&&t>=e.t){e.done=1;e.f()}
 const d=FX.step(dt),x=X;B.vt+=d;B.heat=lerp(B.heat,clamp(B.combo/22),dt*3);
 for(let i=0;i<4;i++)B.jump[i]=Math.max(0,B.jump[i]-dt*3.2);B.fh=Math.max(0,B.fh-d*4.5);B.atk=Math.max(0,B.atk-dt*3);B.tapT=Math.max(0,B.tapT-dt*6);
 x.save();if(!S.opt.soft&&FX.shake>.4)x.translate(rnd(-1,1)*FX.shake,rnd(-1,1)*FX.shake);{const z=1+(S.opt.soft?0:FX.zoom||0);if(z>1.001){x.translate(W/2,H*.3);x.scale(z,z);x.translate(-W/2,-H*.3)}}ripple(x,(FOE[B.id]||FOE.tel).bg,B.vt,B.heat);if(B.heat>.4&&!S.opt.soft){const s=T*14|0;x.fillStyle='#fff';for(let i=0;i<18;i++){const q=(i*2.399+s*1.7)%6.283,a=W/2,c=H*.3,r=W*(.6+((i*7+s*3)%10)*.03);x.globalAlpha=(B.heat-.4)*.5;x.beginPath();x.moveTo(a+Math.cos(q)*r,c+Math.sin(q)*r);x.lineTo(a+Math.cos(q-.014)*H,c+Math.sin(q-.014)*H);x.lineTo(a+Math.cos(q+.014)*H,c+Math.sin(q+.014)*H);x.fill()}x.globalAlpha=1}
 const[fx,fy]=fxy(),bt=A.song?((t-A.song.t0)/(60/A.song.d.bpm)):0,pul=1-(bt%1+1)%1,mob=1,Y=ly();
 // 敵
 const tall=(DRAW[B.id]||[0,0])[1]>95,fh=tall?H*.42:H*.29,by=fy+fh*.5+(tall?6:0);x.fillStyle='#0006';x.beginPath();x.ellipse(fx,by,fh*.32,fh*.06,0,0,7);x.fill();x.save();x.beginPath();x.rect(-30,-30,W+60,Y+4);x.clip();
 if(B.cut){const q=B.cut=Math.min(1,B.cut+d*1.1),e=1-(1-q)**3;for(const s of[-1,1]){x.save();x.globalAlpha=1-q*q;x.translate(s*e*56,s*e*34);x.beginPath();if(s<0){x.moveTo(-W,-H);x.lineTo(W*2,-H);x.lineTo(W*2,fy-W*.62);x.lineTo(-W,fy+W*.62)}else{x.moveTo(-W,fy+W*.62);x.lineTo(W*2,fy-W*.62);x.lineTo(W*2,H*2);x.lineTo(-W,H*2)}x.clip();foeDraw(x,B.id,fx,by,fh,q<.14?1:0);x.restore()}}
 else if(!B.gone){x.save();x.translate(fx+Math.sin(B.vt*70)*B.fh*8,by+B.atk*12-(B.id=='tomo'||B.id=='kune'?Math.abs(Math.sin(bt*3.14))*14:0));x.scale(1+B.fh*.1+B.atk*.08,1-B.fh*.08+pul*.025+B.atk*.05);foeDraw(x,B.id,0,0,fh,B.fh>.6?(B.fh-.6)*1.6:0);x.restore();
  if(B.sh>0){for(let i=0;i<B.sh;i++){const a=i/B.sh*6.283+B.vt*.6;x.fillStyle='#6ff0dc';x.fillRect(fx+Math.cos(a)*W*.36-9,fy+Math.sin(a)*W*.34-9,18,18);x.fillStyle='#120d28';x.fillRect(fx+Math.cos(a)*W*.36-5,fy+Math.sin(a)*W*.34-5,10,10)}}}
 x.restore();
 // 上部
 const top=x.createLinearGradient(0,0,0,86);top.addColorStop(0,'#0d0920');top.addColorStop(1,'transparent');x.fillStyle=top;x.fillRect(-20,-20,W+40,110);
 x.textAlign='left';text(x,B.fn||FOE[B.id]?.n,16,32,18);if(B.hpm)bar(x,16,42,W-32,6,B.hp/B.hpm,RED);else bar(x,16,42,W-32,6,B.sc/B.need,'#6ff0dc');if(B.end){x.textAlign='right';text(x,'のこり '+Math.max(0,Math.ceil(B.end-t))+'秒',W-16,32,15,B.end-t<20?'#ff7a68':BONE)}
 if(B.sh!=null&&!B.gone){x.textAlign='right';text(x,'かべ '+B.sh,W-16,32,15,'#6ff0dc')}
 // レーン
 const L=hx(),sp=(W*.88-L)/(2.2*60/(A.song?A.song.d.bpm:120)),pc=B.phase=='dodge'?RED:B.phase=='call'?'#8a8f8e':BONE;x.fillStyle='#0d0920e0';x.fillRect(-20,Y-29,W+40,58);x.fillStyle=pc;x.fillRect(-20,Y-30,W+40,1.5);x.fillRect(-20,Y+29,W+40,1.5);
 x.strokeStyle='#fff';x.lineWidth=2+B.tapT*4;x.beginPath();x.arc(L,Y,20+pul*3-B.tapT*3,0,7);x.stroke();x.fillStyle='#ffffff55';x.fillRect(L-.6,Y-28,1.2,56);
 for(let i=B.notes.length-1;i>=0;i--){const n=B.notes[i],X0=L+(n.t-t)*sp;if(n.done||X0>W+30||X0<-30)continue;const hide=n.hide??B.hide;x.globalAlpha=hide?clamp((W*hide+L-X0)/40):1;if(!x.globalAlpha)continue;x.fillStyle=n.c||'#fff';x.beginPath();if(n.k=='dodge'){x.moveTo(X0,Y-19);x.lineTo(X0+15,Y);x.lineTo(X0,Y+19);x.lineTo(X0-15,Y);x.closePath();x.fill();x.strokeStyle='#ffd9d2';x.lineWidth=1.5;x.stroke()}else{x.arc(X0,Y,n.fin?22:13,0,7);x.fill();x.fillStyle='#07090d';x.beginPath();x.arc(X0,Y,n.fin?9:5,0,7);x.fill()}}x.globalAlpha=1;
 x.textAlign='center';if(B.phase=='call'&&B.phT)text(x,B.phT,W/2+14,Y+6,17,'#b8bdb8');
 if(B.word&&(B.word.l-=dt)>0)text(x,B.word.s,Math.max(L,46),Y-40-(.5-B.word.l)*14,17,B.word.c);
 if(B.combo>3){x.textAlign='right';text(x,B.combo,W-88,Y-40,26+Math.min(16,B.combo*.4),B.combo>21?'#fff':BONE);text(x,'れんぞく',W-14,Y-41,17,'#d8453a')}
 // 仲間
 const P0=py(),ph=phh();B.mem.forEach((m,i)=>{const j=B.jump[i],hop=Math.sin(j*3.14)*40,sz=Math.min(W*.19,ph*.72),b=P0+ph*.2;x.fillStyle='#0d092088';x.beginPath();x.ellipse(px(i),b,sz*.36,5,0,0,7);x.fill();if(m=='hero'){const s=walker(HERO)[3],h=sz*.95;x.imageSmoothingEnabled=false;x.drawImage(s,px(i)-h*.37,b-h-hop-pul*3,h*.74,h)}else kaii(x,m,px(i),b-hop,sz*(m=='mika'||m=='hachi'?1.22:1),S.eq[m],B.vt,{sy:1+pul*.05,rot:j*.18});x.textAlign='center';text(x,m=='hero'?S.name:KAI[m].nick,px(i),b+17,13)});
 const hy=P0+ph*.38+19;if(B.php!=null){x.textAlign='left';text(x,'体力',14,hy+5,14,BONE,'#120d28',GF,700);bar(x,48,hy-3,W*.38,6,B.php/maxHp(),B.php<maxHp()*.3?'#ff5a48':BONE);text(x,'共鳴',W*.38+66,hy+5,14,BONE,'#120d28',GF,700);bar(x,W*.38+100,hy-3,W-W*.38-116,6,S.gauge/100,S.gauge>=100?'#fff':'#6ff0dc')}
 FX.draw(x);x.restore();
 if(FX.flash>0&&!S.opt.soft){x.globalAlpha=FX.flash;x.fillStyle=FX.fc;x.fillRect(0,0,W,H);x.globalAlpha=1}
 if(FX.big){const b=FX.big;b.t+=dt;const q=clamp(b.t/.14),z=b.z*lerp(1.9,1,1-(1-q)**3);x.globalAlpha=clamp(b.t/.07)*clamp((b.d-b.t)*4);if(b.bg){x.fillStyle=b.bg;const hh=b.z*1.9*q;x.fillRect(0,H*.3-hh/2,W,hh)}x.textAlign='center';text(x,b.s,W/2,H*.3+b.z*.35,z,b.c,b.o||'#07090d');x.globalAlpha=1;if(b.t>b.d)FX.big=null}
 if(B.cap){x.textAlign='center';const l=B.cap.split('\n');x.fillStyle='#07090de8';x.fillRect(0,Y-52-l.length*26,W,l.length*26+16);l.forEach((s,i)=>text(x,s,W/2,Y-30-(l.length-i)*26+16,15.5,BONE,'#120d28',GF,700))}
 if(B.tapz){x.textAlign='center';text(x,'どこでもタップ',W/2,H*.93,15,'#8fa0aa','#120d28',GF,400)}
}
function bar(x,a,b,w,h,q,c){x.fillStyle='#07090d';x.fillRect(a-1,b-1,w+2,h+2);x.fillStyle='#2a3540';x.fillRect(a,b,w,h);x.fillStyle=c;x.fillRect(a,b,w*clamp(q),h)}
const big=(s,o={})=>FX.big={s,t:0,d:o.d||1.1,z:Math.min(o.z||70,W*.86/[...s].length),c:o.c||'#fff',bg:o.bg,o:o.o};
function mk(id,o){FX.clear();A.layer=0;return B=Object.assign({id,notes:[],ev:[],mem:['hero',...S.party],trio:S.party,jump:[0,0,0,0],vt:0,heat:0,combo:0,mx:0,tot:0,sc:0,per:0,fh:0,atk:0,tapT:0,php:S.hp,ward:0,on(){}},o)}
const bt=()=>60/A.song.d.bpm,nextBeat=(m=0)=>{const s=A.song,b=bt(),n=A.now()+m;return s.t0+Math.ceil((n-s.t0)/b)*b},nextHalf=(m=0)=>{const s=A.song,b=bt()*2,n=Math.max(A.now()+m,A.ctx.currentTime+.03);return s.t0+Math.ceil((n-s.t0)/b)*b},nextBar=(m=0)=>{const s=A.song,b=bt()*4,n=Math.max(A.now()+m,A.ctx.currentTime+.03);return s.t0+Math.ceil((n-s.t0)/b)*b};
async function ko(txt){const[x,y]=fxy();B.phase='';SE.big();FX.stop=.16;FX.shake=22;FX.flash=.4;FX.fc='#fff';FX.slash(x,y,'#fff',W*2.2,-.9);await sleep(240);B.cut=B.id=='nana'?0:.01;big(txt,{bg:'#120d28',c:'#fff',o:RED,z:88,d:1.5});for(let i=0;i<3;i++){FX.burst(x+rnd(-60,60),y+rnd(-70,70),['#c4281c','#e4dfd2','#fff','#1c2632'],50,820);FX.ring(x,y,i%2?RED:'#fff',280+i*80,8,.7);await sleep(140)}await sleep(1050);B.gone=1}
function hitFoe(dmg,g,c,p=0){const[x,y]=fxy();if(B.sh>0){B.sh=Math.max(0,B.sh-(trt('brk')?2:1));dmg*=.22;FX.burst(x+rnd(-90,90),y+rnd(-90,90),'#6ff0dc',14,420);if(!B.sh)big('くずれた！',{z:54,d:.6,bg:'#120d28dd',c:'#6ff0dc'})}B.hp=Math.max(0,B.hp-dmg);B.fh=1;SE.hit(g,p);FX.hit(x+rnd(-40,40),y+rnd(-40,50),c,g);FX.num(x,y-20,Math.round(dmg),g==2?'#fff':BONE,g==2?44:26)}
function hurt(d){if(B.ward){B.ward=0;SE.dodge(1);FX.num(W/2,py()-90,'守られた','#6ff0dc',18);return}d*=df().a;if(trt('def'))d*=.8;B.php=Math.max(0,B.php-d);SE.miss();FX.shake=13;FX.num(W/2,py()-80,'-'+Math.round(d),'#ff6a58',30);FX.burst(W/2,py()-50,RED,10,240)}
// 一打の威力。尾ひれの効果はここに集約する
function power(w,g,c){let d=(w=='hero'?6:KAI[w].pow)*(.8+(c.lv??S.lv)*.2)*[.3,1,w!='hero'&&KAI[w].tr=='crit'?1.8:1.6][g]*rnd(.96,1.04);if(!c.raw){d*=1+.15*bn('pw');if(g==2)d*=1+.25*bn('pf');if(bn('ch'))d*=1+Math.min(.45,B.combo*.012)*bn('ch');if(g&&Math.random()<.15*bn('cr')){d*=2.5;FX.num(W/2,H*.2,'ひらめき','#ff6a58',34)}if(bn('ls'))B.php=Math.min(maxHp(),B.php+maxHp()*.006*bn('ls'));for(const t of S.eq[w]||[])d*=1+.08*(tv(t)-1)}if(w=='hero')return d;if(!c.raw){const tr=KAI[w].tr;d*=(1+star(w)*.08)*syn().m*(trt('boost')?1.1:1)*(trt('pair')?1.2:1);if(tr=='combo')d*=1+Math.min(.5,B.combo*.02);if(tr=='first'&&!c.turn)d*=2;if(tr=='grow')d*=1+Math.min(1,c.turn*.12);if(tr=='three'&&c.turn%3==2)d*=2.5;if(tr=='low')d*=1+.8*(1-B.php/maxHp());if(tr=='drain')B.php=Math.min(maxHp(),B.php+Math.min(d*.12,maxHp()*.03));if(tr=='luck'&&g&&Math.random()<.14){d*=3;FX.num(px(B.mem.indexOf(w)),py()-70,'おおあたり！','#ffd36e',24)}if(tr=='stun'&&g==2&&Math.random()<(c.st||.35)*.4*.6**(B.stn||0))B.ward=1}const T=k=>!c.raw&&tl(w,k);
 if(T('big'))d*=1+Math.min(1.2,c.turn*.17);if(T('three'))d*=c.turn%3==2?3:.9;if(T('echo')&&c.prev==2)d*=1.7;if(T('none7'))d*=pick([.7,1,1.4,3],Math.random()*4|0);if(T('edge')){if(g)d*=1.9;else if(!c.raw){B.php=Math.max(1,B.php-5);FX.num(px(B.mem.indexOf(w)),py()-70,'-5','#ff6a58',22)}}
 if(T('kind')){const h=Math.min(d*.22*(c.heal||1),maxHp()*.04);B.php=Math.min(maxHp(),B.php+h);if(h>=1)FX.num(px(B.mem.indexOf(w)),py()-70,'+'+Math.ceil(h),'#c9e4d4',20)}if(T('sleep')&&g==2&&Math.random()<(c.st||.35)*.6**(B.stn||0))B.ward=1;S.gauge=Math.min(100,S.gauge+(c.gz??1)*[0,2,4.5][g]*(trt('gz')?1.5:1)*(1+.5*bn('gz')));return d}
function strike(n,g,c){B.jump[n.i]=1;const d=power(n.who,g,c);if(n.who!='hero'&&tl(n.who,'twin')){hitFoe(d*.66,g,n.c,n.i*2);setTimeout(()=>B&&!B.cut&&hitFoe(d*.66,g,n.c,n.i*2+3),95)}else hitFoe(d,g,n.c,n.i*2)}
// ---- 雑霊との戦い ----
async function zako(id,rank=0,o={}){const f=FOE[id],one=!o.hy&&S.party.length==1,hp=o.mh?f.hp*o.mh:fhp(id,rank)*(o.safe?.4:one?.68:1),am=o.am||1+rank*.24,bs=!!o.boss;mk(id,{fn:(o.hy?`第${KAN(o.hy)}話　`:'')+f.n,hp,hpm:hp,calm:0,turn:0,sh:f.g=='sh'?(one||F().st<10?2:Math.min(6,3+rank)):null,hide:f.g=='hide'?.4:0,crowd:3,ward:bn('wd')||trt('ward')?1:0,lv0:S.lv});if(!A.song||A.song.name!='zako')A.play('zako');let out=null;
 if(o.tut)await tutCap(0);else if(f.g&&!S.met['g_'+f.g]){S.met['g_'+f.g]=1;await cap(f.rule+'\n'+f.hint,2800)}else{big(bs?'もう一度':f.n,{z:bs?70:46,d:.55,bg:'#120d28dd'});await sleep(bs?500:260)}
 while(!out){const c=await cmd();if(c=='run'){out='run';break}
  if(c=='eat'){S.ramune--;const h=Math.round(maxHp()*.5);B.php=Math.min(maxHp(),B.php+h);SE.get();FX.num(W/2,py()-80,'+'+h,'#c9e4d4',32);await sleep(260);continue}
  if(c=='food'){await feed(id,f);continue}
  if(c=='combo'){S.gauge=0;await comboMove();if(B.hp>0){B.turn++;await sleep(60);continue}}
  else{adapt();const b=bt(),t0=nextHalf(b*2+.04+A.lat);[2,1].forEach(q=>{A.n(t0-q*b,q==2?79:84,.07,'triangle',.3);A.z(t0-q*b,.03,.12,3200,'bandpass')});B.phase='atk';B.tapz=1;let prev=0,al=0;
   if(c=='calm'){B.notes=[0,1,1.5,2,3].map(i=>({t:t0+i*b,k:'calm',c:'#6ff0dc'}));B.on=(n,g)=>{B.calm=Math.min(100,B.calm+[0,7,12][g]);const[x,y]=fxy();if(g){SE.dodge(g);FX.ring(x,y,'#6ff0dc',130,4);B.jump[0]=1}else SE.miss()};await until(t0+3.42*b)}
   else{const m=[...B.mem];if(bn('ex'))m.push(m[m.length-1]);B.notes=m.map((w,i)=>({t:t0+(i>3?3.5:i)*b,k:'atk',who:w,i:Math.min(i,B.mem.length-1),c:w=='hero'?BONE:KAI[w].col}));B.on=(n,g)=>{if(g==2)al++;strike(n,g,{turn:B.turn,prev,st:f.g=='hide'?.8:.4});prev=g};
    const e=t0+(m.length>4?3.5:m.length-1)*b;while(A.now()<e+.13&&B.hp>0)await sleep(12);if(B.hp>0){await until(e+.13);if(al==m.length&&al>1)await allOut()}}}
  B.notes=[];B.turn++;if(trt('heal')){const h=maxHp()*.04;B.php=Math.min(maxHp(),B.php+h);FX.num(px(B.mem.findIndex(k=>k!='hero'&&KAI[k].tr=='heal')),py()-60,'+'+Math.ceil(h),'#ffb7d0',18)}if(B.hp<=0){out='win';break}if(B.calm>=100){out='calm';break}
  if(B.ward&&!bn('wd')){B.ward=0;B.stn=(B.stn||0)+1;B.phase='';big('かたまった',{z:54,d:.5,bg:'#120d28dd',c:'#6ff0dc'});await sleep(320);B.tapz=0}
  else{const b=bt(),p=pick(f.pats,B.turn+(Math.random()*2|0)),c0=nextHalf(.05);B.phase='call';B.phT='よく聞いて';B.tapz=1;if(o.tut&&!B.t1){B.t1=1;await tutCap(1)}const c1=o.tut?nextHalf(.05):c0;callAt(c1,p,b);let pf=0;
   B.notes=p.map(q=>({t:c1+(4+q)*b,k:'dodge',c:RED}));B.ev.push({t:c1+3.6*b,f(){B.phase='dodge'}});const dm=f.atk*am*(f.g=='up'?1+(B.crowd-3)*.3:1)*1;
   B.on=(n,g)=>{B.atk=1;if(g){SE.dodge(g);FX.ring(hx(),ly(),'#fff',70,3);if(g==2){pf++;S.gauge=Math.min(100,S.gauge+3*(1+.5*bn('gz')))}if(trt('dodge'))S.gauge=Math.min(100,S.gauge+3);if(trt('dheal'))B.php=Math.min(maxHp(),B.php+maxHp()*.012);const dd=bn('dd')+(trt('ctr')?1:0);if(dd&&B.hp>1){B.hp=Math.max(1,B.hp-est()*.07*dd);B.fh=1;FX.slash(W/2,H*.3,'#fff',W)}}else hurt(dm)};
   await until(c1+(4+p[p.length-1])*b+.2);B.notes=[];B.tapz=0;B.phase='';
   if(pf==p.length&&B.php>0){S.gauge=Math.min(100,S.gauge+8);big('ひらり',{z:60,d:.5,bg:'#120d28dd'});B.sh=B.sh?1:B.sh;hitFoe(est()*.32,2,'#fff',7);await sleep(200);if(B.hp<=0){out='win';break}}}
  if(f.g=='hide'&&B.php>0){const q=5*df().a;B.php=Math.max(0,B.php-q);FX.num(W/2,py()-80,'-'+Math.round(q),'#cfd6d6',24)}
  if(f.g=='sh')B.sh=Math.min(8,B.sh+(S.party.length>1?2:1));if(f.g=='up')B.crowd=Math.min(9,B.crowd+1);if(bs&&id=='hachi')B.hp=Math.min(B.hpm,B.hp+B.hpm*.04);
  if(bs&&id=='eki'&&B.turn>=7&&B.php>0){big('発車',{bg:RED,z:80,d:.7});await sleep(400);hurt(maxHp()*.4/df().a)}if(bs&&id=='sae'&&B.turn%3==0){B.sh=4}
  if(o.tut||o.safe)B.php=Math.max(maxHp()*.3,B.php);if(B.php<=0){out='lose';break}}
 B.tapz=0;B.notes=[];S.st.mx=Math.max(S.st.mx,B.mx);S.hp=Math.max(1,Math.round(B.php));
 if(out=='win')await koFast(bs);if(out=='calm'){B.phase='';SE.get();const[x,y]=fxy();FX.burst(x,y,['#6ff0dc','#fff'],50,260);B.gone=1;big('すっきり',{z:56,d:.6,bg:'#120d28dd',c:'#6ff0dc'});await sleep(520)}
 if(o.hy){B=null;return out=='calm'?'win':out}
 A.stop();if(out=='win'||out=='calm'){S.met[id]=(S.met[id]||0)+1;const e=Math.round((20+f.r*5)*(trt('exp')?1.4:1)),k=Math.round((4+f.r*2)*(trt('coin')?1.5:1));S.ink+=k;const fd=Math.random()<.5?(Math.random()*4|0):-1;if(fd>=0)S.food[fd]++;if(!level(e))toast(`経験+${e}　ビー玉+${k}${fd>=0?'　'+FOOD[fd]+'+1':''}`,1700);if(!o.nofr){const L=B.love||0;B=null;await befriend(id,L)}}
 if(out=='lose'){await say('','目の前が真っ暗になった。\n気がつくと、家のふとんで寝ていた。');S.hp=maxHp()}
 B=null;return out}
async function koFast(l){const[x,y]=fxy();B.phase='';SE.big();FX.stop=.09;FX.shake=20;FX.flash=.3;FX.fc='#fff';FX.zoom=.09;FX.slash(x,y,'#fff',W*2.2,-.9);await sleep(110);B.cut=.01;big(l?'おしまい':'退散',{bg:'#120d28',o:RED,z:l?88:72,d:l?.8:.5});for(let i=0;i<2;i++){FX.burst(x+rnd(-50,50),y+rnd(-60,60),[RED,BONE,'#fff','#1c2632'],48,840);FX.ring(x,y,i?RED:'#fff',280+i*80,8,.55);await sleep(80)}await sleep(l?520:270);B.gone=1}
// 全員ぴったりで追撃
async function allOut(){const cs=B.mem.map(m=>m=='hero'?'#fff':KAI[m].col),n=B.mem.length*2,[x,y]=fxy(),d=est()*(.5+.12*B.mem.length)*(1+.5*bn('cb'));big('いっせい',{z:66,d:.55,bg:RED});FX.zoom=.08;for(let i=0;i<n;i++){B.jump[i%B.mem.length]=1;hitFoe(d/n,2,cs[i%cs.length],i%12);FX.stop=0;FX.slash(x+rnd(-70,70),y+rnd(-80,80),cs[(i+1)%cs.length],W*1.3,rnd(-1.5,1.5));await sleep(48)}FX.burst(x,y,[...cs,RED],50,800);FX.ring(x,y,'#fff',W*.8,10,.5);await sleep(90)}
async function gain(e,it){S.exp+=e;let s=`経験を ${e} 得た。`;if(it){S.ramune++;s+='\n気付け薬をひとつ拾った。'}while(S.exp>=S.lv*30){S.exp-=S.lv*30;S.lv++;S.hp=maxHp();s+=`\nレベル${S.lv}になった。体力が全回復した。`+(S.lv==3?'\n仲間に尾ひれを二つまで付けられるようになった。':'');SE.get()}await say('',s)}
function callAt(t0,p,b){const _t=B.id=='nana'?'mc':(KAI[B.id]||{}).t,c=_t=='mc',w=0,k=_t=='sc',o=_t=='yk';for(const q of p)B.ev.push({t:t0+q*b,f(){B.atk=1;const[x,y]=fxy();FX.ring(x,y,'#fff',110,3)}});for(const q of p){const t=t0+q*b,u=A.song.bus;if(k){A.bell(t,88,.13,u,.4);continue}if(o){A.n(t,50,.16,'sine',.4,{slide:9,bus:u});continue}if(c){suzu(t,u,.1);A.n(t,76,.1,'square',.05,{bus:u});continue}A.n(t,w?90:70,.08,'square',.08,{slide:w?-7:4,bus:u});A.z(t,.06,.2,w?7000:2200,'bandpass',u)}}
async function cap(s,ms){B.cap=s;await sleep(ms);if(B)B.cap=null}
async function comboMove(){const nm=cname(),cs=S.party.map(p=>KAI[p].col);SE.big();big(nm,{bg:RED,z:50,d:.85});FX.zoom=.1;await sleep(620);const[x,y]=fxy(),n=8+S.party.length*4,p=S.party.reduce((a,k)=>a+KAI[k].pow,6);
 for(let i=0;i<n;i++){B.jump[i%B.mem.length]=1;hitFoe(p*(.8+S.lv*.2)*3.2*(1+.5*bn('cb'))*(trt('cbo')?1.5:1)/n,i%3==2?2:1,cs[i%cs.length]||'#fff',i%12);FX.stop=0;FX.slash(x+rnd(-60,60),y+rnd(-70,70),i%2?'#fff':cs[i%cs.length]||RED,W*1.2,rnd(-1.5,1.5));B.combo++;A.layer=B.combo;await sleep(85-i*2)}
 FX.burst(x,y,[...cs,'#fff',RED],90,860);FX.ring(x,y,'#fff',W,12,.6);SE.big();FX.shake=22;await sleep(320)}
function cmd(){return new Promise(r=>{const el=$('cmd'),full=S.gauge>=100;B.phase='';el.innerHTML=`<button data-k="atk" class="main">おどかす<small>画面のタップでも攻撃</small></button><button data-k="combo" class="${full?'ready':''}" ${full?'':'disabled'}>合体技<small>共鳴 ${S.gauge|0}%</small></button><button data-k="food" ${R||B.nofd||!S.food.some(Boolean)?'disabled':''}>おやつ<small>${B.love?'♥'.repeat(Math.ceil(B.love*5)):'なかよし'}</small></button><button data-k="eat" ${S.ramune?'':'disabled'}>ラムネ<small>のこり${S.ramune}</small></button><button data-k="run">にげる<small>${R?'中断・終了':'離れる'}</small></button>`;el.hidden=false;
 const done=k=>{el.hidden=true;el.onclick=null;cmdTap=null;SE.ok();r(k)};setTimeout(()=>{if(!el.hidden)cmdTap=()=>done('atk')},180);el.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;done(b.dataset.k)}})}
// ---- 語り直し：お手本の拍を返す ----
async function duel(id,rounds,need){adapt();mk(id,{fn:'リズム勝負',php:null});let all=0;for(const p of rounds)all+=p.length;need=clamp(need*[.75,1,1.12][S.opt.dif??1]);B.need=all*need;A.play('zako');await cap('お手本のリズムを聞いて、同じリズムで返そう。\n上のゲージがいっぱいになれば成功！',3000);B.tapz=1;const b=bt();
 for(const p of rounds){const c0=nextBar(.05);B.phase='call';B.phT='よく聞いて';callAt(c0,p,b);B.ev.push({t:c0+3.6*b,f(){B.phase='atk'}});B.notes.push(...p.map(q=>({t:c0+(4+q)*b,k:'atk',c:KAI[id].col})));
  B.on=(n,g)=>{B.jump[B.tot%B.mem.length]=1;const[x,y]=fxy();if(g){SE.hit(g,B.combo%8);FX.hit(x+rnd(-60,60),y+rnd(-50,60),KAI[id].col,g);B.fh=.7}else SE.miss()};await until(c0+(4+Math.max(...p))*b+.2)}
 await sleep(300);const ok=B.sc>=B.need;B.tapz=0;B.phase='';A.stop();if(ok){SE.big();FX.shake=16;big('おみごと！',{bg:'#120d28',o:RED,z:60,d:1.5});FX.burst(W/2,H*.3,[KAI[id].col,'#fff',RED],80,700);await sleep(1500)}else await cap('おしい！ もう少し！',1300);B=null;return ok}
// ---- 駅長戦 ----
async function boss(){adapt();mk('nana',{php:maxHp()});A.play('boss',A.ctx.currentTime+.9);const t0=A.song.t0,b=bt(),bar=b*4,N=[],T=S.party;B.tapz=1;B.end=t0+47*bar;
 const P1=[[0,1,2,3],[0,1,1.5,2],[0,.5,1,2.5],[0,1.5,2,3]],P2=[[0,.5,1,2,3],[0,1.5,2,2.5,3],[0,.5,1.5,2,3],[0,1,1.5,2.5,3]],P3=[[0,1.5,3],[0,.5,1,1.5,3],[0,1.5,2,2.5],[0,.5,1,2,2.5,3]];
 [[2,P1],[16,P2],[32,P3]].forEach(([s,P],h)=>P.forEach((p,i)=>{const c=t0+(s+i*2)*bar;callAt(c,p,b);B.ev.push({t:c-.1,f(){B.phase='call';B.phT=h==2?'音だけがたより！':'鈴のリズムを聞いて'}},{t:c+3.6*b,f(){B.phase='dodge'}});for(const q of p)N.push({t:c+bar+q*b,k:'dodge',c:RED,hide:h==2?.3:0})}));
 [[10,6],[24,6],[40,6]].forEach(([s,l],h)=>{B.ev.push({t:t0+s*bar-.25,f(){B.phase='atk';big('反撃',{bg:RED,z:64,d:.7});SE.dodge(2)}});for(let i=0;i<l;i++){const w=T[i%T.length];for(const q of KAI[w].pat)N.push({t:t0+(s+i)*bar+q*b,k:'atk',who:w,i:T.indexOf(w)+1,c:KAI[w].col,turn:h*3+i})}});
 B.ev.push({t:t0+16*bar,f(){bcap('リカ「こないで。……おねがい」')}},{t:t0+30*bar,f(){B.phase='call';B.phT='';big('さがさないで',{bg:'#0a1030',c:'#8fb0ff',z:54,d:3})}},{t:t0+46*bar-.2,f(){B.phase='atk';big('手をのばせ！',{bg:RED,z:70,d:.8})}});
 for(let i=0;i<4;i++)N.push({t:t0+46*bar+i*b,k:'atk',who:B.mem[i],i,c:i?KAI[T[i-1]].col:BONE,turn:8});N.push({t:t0+47*bar,k:'atk',who:'hero',i:0,c:'#fff',fin:1,turn:8});
 for(const[q,s]of[[2,'リカ「どうして来たの。さがさないでって、言ったのに」'],[10.2,'{n}「リカ！ いっしょに帰ろう！」'],[24.2,'{n}「半分こ、したじゃないか！」'],[32.3,'リカ「わたしは、だれでもない。だれにも、さがしてもらえなかった」'],[40.2,'{n}「ぼくが、さがしに来た！」']])B.ev.push({t:t0+q*bar,f(){bcap(s.replace('{n}',S.name))}});
 B.notes=N.sort((a,b)=>a.t-b.t);const lv=clamp(S.lv,3,6);let sum=0;for(const n of N)if(n.k=='atk')sum+=(n.who=='hero'?6:12.5)*(.8+lv*.2)*1.6;B.hp=B.hpm=sum*1.24*Math.max(.7,1-.06*(S.flags.bl||0))*df().h*(S.flags.clear?1.12:1);const gz=S.gauge;let dead=0,prev=0;
 B.on=(n,g)=>{if(n.k=='dodge'){B.atk=1;if(g){SE.dodge(g);FX.ring(hx(),ly(),'#fff',80,3);if(g==2&&B.hp>0){B.hp=Math.max(1,B.hp-B.hpm*.0012)}}else hurt(9)}
  else if(g){strike(n,g,{turn:n.turn,prev,heal:.3,st:.18,gz:0});prev=g}else{B.jump[n.i]=1;SE.miss();prev=0;if(n.who!='hero')power(n.who,0,{turn:n.turn,gz:0})}
  if(B.php<=0)dead=1};
 const end=t0+47*bar+.35;while(A.now()<end&&!dead)await sleep(40);B.tapz=0;B.notes=[];B.phase='';const r={acc:clamp(B.sc/B.tot),mx:B.mx,per:B.per,tot:B.tot,dif:S.opt.dif??1};S.gauge=gz;await sleep(150);
 if(dead||B.hp>0){const q=Math.ceil(B.hp/B.hpm*100);A.stop(.8);big(dead?'目の前が真っ暗':'とどかない',{d:1.8,bg:'#0a1030',z:62});await sleep(1700);if(!S.flags.clear)S.flags.bl=(S.flags.bl||0)+1;B=null;return{fail:dead?'体力がなくなった':'時間が切れた',left:q}}
 A.stop(.1);await ko('つかまえた');r.rank=r.acc>=.92?'S':r.acc>=.82?'A':r.acc>=.68?'B':'C';B=null;return r}
// ---- タイミング合わせ ----
async function calib(){mk('tel',{php:null,mem:['hero'],fn:'音に合わせてタップ',need:1});B.gone=1;B.tapz=1;A.stop();await sleep(200);const t0=A.ctx.currentTime+1,d=[];const old=A.lat;for(let i=0;i<12;i++)A.n(t0+i*.6,i%4?76:84,.06,'square',.15);
 B.cap='画面は見ずに、音だけに合わせてね';calTap=()=>{const t=A.ctx.currentTime,k=Math.round((t-t0)/.6);if(k>1&&k<12){const v=t-t0-k*.6;if(Math.abs(v)<.28)d.push(v)}SE.tap();FX.ring(W/2,H*.31,'#fff',90,6)};
 while(A.ctx.currentTime<t0+7.2)await sleep(50);calTap=null;B=null;d.sort((a,b)=>a-b);if(d.length<5){A.lat=old;return null}S.opt.cal=1;return A.lat=S.opt.lat=clamp(d[d.length>>1],.001,.27)}
let calTap=null,cmdTap=null;
// ---- 着信：最初の操作説明 ----
async function ring(){mk('call',{fn:'電話が鳴っている',php:null,mem:['hero'],need:1});A.stop();await sleep(250);const t0=A.ctx.currentTime+1.7,N=[];B.cap='ベルの音に合わせて、丸が輪に重なったらタップ';B.tapz=1;for(let i=0;i<6;i++){const t=t0+i*.6;N.push({t,k:'atk',c:'#6ff0dc',who:'hero',i:0});for(const q of[0,.09,.18])A.n(t+q,q==.09?88:84,.08,'square',.06)}B.need=6;B.notes=N;B.phase='atk';B.on=(n,g)=>{B.jump[0]=1;const[x,y]=fxy();if(g){SE.dodge(g);FX.ring(x,y,'#6ff0dc',g==2?190:110,4);FX.burst(x,y,['#6ff0dc','#fff'],g==2?20:8,300)}};await until(t0+3.3);B.cap=null;await sleep(200);B=null}

function bcap(s){B.cap=s;const q=B;setTimeout(()=>{if(q==B&&B.cap==s)B.cap=null},2600)}
async function tutCap(n){const l=[['リカ「丸が輪っかに重なったら、画面をタップ！」','リカ「四回つづけて。ぴったりだと、強いよ！」'],['リカ「つぎは、よける番。まず、お手本の音を聞いて」','リカ「それから、同じリズムでタップするの」']][n];for(const s of l)await cap(s,1700)}
// おやつをあげると、なかよし度が上がる
async function feed(id,f){const l=FOOD.map((n,i)=>[n,i]).filter(q=>S.food[q[1]]>0),i=await ask('','どのおやつをあげる？',[...l.map(q=>`${q[0]}（のこり${S.food[q[1]]}）`),'やめる']);if(i>=l.length)return;const k=l[i][1],y=k==KAI[id].f;S.food[k]--;B.love=Math.min(1,(B.love||0)+(y?.45:.16));const[x,h]=fxy();SE.get();FX.burst(x,h,['#ff8fb0','#fff','#ffd36e'],y?50:18,300);FX.num(x,h-60,y?'大好物！':'もぐもぐ','#ff8fb0',y?40:26);if(y)S.fav[id]=1;await sleep(700)}
