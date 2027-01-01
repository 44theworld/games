/* ===== 島の地形 =====  種の数字だけで、全員の画面に同じ島ができる。
   0海 1草原 2深い森 3雪原 4砂の遺跡 5毒の沼 */
export const W=65,H_=32,EX=17,BIO=['','草原','深い森','雪原','砂の遺跡','毒の沼'],BK=['','','stag','golem','scorp','toad'];
export const BOSS={stag:['森の主 オオツノ','ひのきの操縦かん','採れる木が ふえる'],golem:['雪原の主 ヒョウガ','氷の冷却器','冬の薪が 3割へる'],scorp:['砂の主 アカバリ','太陽の炉','攻撃の力 +40%'],toad:['沼の主 ドクガマ','月の水晶','いなごと猫かぜの害 半分']};
const mem={};
export function terrain(sd){if(mem[sd])return mem[sd];let a=(sd|0)||1;const R=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const p=[R(),R(),R(),R()].map(v=>v*6.283),a0=R()*6.283,ord=[2,3,4,5];for(let i=3;i>0;i--){const j=Math.floor(R()*(i+1));[ord[i],ord[j]]=[ord[j],ord[i]]}
 const la=a0+.05,lake={x:Math.cos(la)*8.8,z:Math.sin(la)*8.8,r:2.5},lairs=ord.map((b,i)=>{const q=a0+(i+.5)*Math.PI/2;return{b,k:BK[b],x:Math.round(Math.cos(q)*24.6),z:Math.round(Math.sin(q)*24.6)}}),pond=[...ord,...ord].map((b,i)=>{const q=a0+(i+.5)*Math.PI/2+((i%2)^(i>3)?.5:-.5),r=i>3?22.4:16.2;return{x:Math.cos(q)*r,z:Math.sin(q)*r,r:1.5+R()*.9}});
 const g=new Uint8Array(W*W),deco=[],free=[];for(let z=-H_;z<=H_;z++)for(let x=-H_;x<=H_;x++){const r=Math.hypot(x,z),q=Math.atan2(z,x),co=28.6+1.5*Math.sin(3*q+p[0])+1*Math.sin(5*q+p[1])+.6*Math.sin(9*q+p[2]);let t=1;if(r>co)t=0;else if(r>5.9){if(Math.hypot(x-lake.x,z-lake.z)<lake.r||pond.some(o=>Math.hypot(x-o.x,z-o.z)<o.r))t=0;else if(r>11.6+1.4*Math.sin(4*q+p[2])+.6*Math.sin(x*1.3+z*.9+p[3])){let u=(q-a0)%6.2832;if(u<0)u+=6.2832;t=ord[Math.min(3,Math.floor(u/1.5708))]}}g[(z+H_)*W+x+H_]=t}
 const T={g,lake,lairs,pond,deco,block:new Map(),free,ord,a0};
 for(let z=-H_;z<=H_;z++)for(let x=-H_;x<=H_;x++){const t=g[(z+H_)*W+x+H_],r=Math.hypot(x,z);if(!t||r<6.4)continue;if(lairs.some(l=>Math.hypot(l.x-x,l.z-z)<2.6))continue;const d=[0,.05,.22,.16,.14,.18][t];if(R()<d){const o={x:x+(R()-.5)*.3,z:z+(R()-.5)*.3,t,v:Math.floor(R()*3),s:.85+R()*.5,r:R()*6.28};deco.push(o);T.block.set((z+H_)*W+x+H_,o)}else free.push([x,z,t])}
 T.gates={};for(const b of[1,...ord]){const i=ord.indexOf(b),q=b===1?a0+3.35:a0+(i+.5)*Math.PI/2+(i%2?-.42:.42),r=b===1?10.2:18.6,X=Math.cos(q)*r,Z=Math.sin(q)*r,L=free.filter(f=>f[2]===b&&!lairs.some(l=>Math.hypot(l.x-f[0],l.z-f[1])<3.4)).sort((a,c)=>Math.hypot(a[0]-X,a[1]-Z)-Math.hypot(c[0]-X,c[1]-Z));if(L.length)T.gates[b]={x:L[0][0],z:L[0][1]}}
 T.free=free.filter(f=>!Object.values(T.gates).some(g=>Math.hypot(g.x-f[0],g.z-f[1])<1.6));
 /* 見つけると良いことがある場所。どこにあるかは、歩いて確かめる */
 T.poi=[];const KP=['spring','camp','stone','camp','spring','stone','camp','stone','spring'];KP.forEach((k,i)=>{const q=a0+(i+R()*.7)*6.283/KP.length,r=i%2?24:15.5,X=Math.cos(q)*r,Z=Math.sin(q)*r,L=T.free.filter(f=>f[2]>1&&!lairs.some(l=>Math.hypot(l.x-f[0],l.z-f[1])<7)&&!Object.values(T.gates).some(g=>Math.hypot(g.x-f[0],g.z-f[1])<2.6)&&!T.poi.some(g=>Math.hypot(g.x-f[0],g.z-f[1])<5)).sort((a,c)=>Math.hypot(a[0]-X,a[1]-Z)-Math.hypot(c[0]-X,c[1]-Z));if(L.length)T.poi.push({k,x:L[0][0],z:L[0][1]})});
 T.free=T.free.filter(f=>!T.poi.some(g=>Math.hypot(g.x-f[0],g.z-f[1])<1.4));
 return mem[sd]=T}
/* ダンジョンは島の外、ずっと東にある一本道の部屋。bは土地の番号 */
export const DX=b=>140+b*40,DKEY={1:['草原の風穴','風の羽根'],2:['森の古い坑道','火の心臓'],3:['氷の洞くつ','空の布'],4:['砂の地下神殿','雷の石'],5:['沼の底の遺跡','星の炉']},DTIER={1:0,2:1,4:2,3:3,5:4};
const DKIND={1:['fight','boss'],2:['fight','trap','boss'],3:['fight','trap','fight','boss'],4:['trap','fight','boss'],5:['trap','fight','trap','boss']},dm_={};
export function dungeon(b){if(dm_[b])return dm_[b];const R=[],W_=[1,1,1];let z=3;for(const k of DKIND[b]){W_.push(1,1);z+=2;const n=k==='boss'?9:7,w=k==='boss'?4:3;R.push({k,z0:z,z1:z+n-1,w,c:z+(n-1)/2});for(let i=0;i<n;i++)W_.push(w);z+=n}return dm_[b]={b,x:DX(b),W:W_,R,len:z}}
export const dOf=x=>x>100?Math.max(1,Math.min(5,Math.round((x-140)/40))):0;
export const ter=(sd,x,z)=>{if(x>100){const b=dOf(x),D=dungeon(b),q=Math.round(z);return q>=0&&q<D.len&&Math.abs(Math.round(x)-D.x)<=D.W[q]?b:0}const a=Math.round(x)+H_,b=Math.round(z)+H_;return a<0||b<0||a>=W||b>=W?0:terrain(sd).g[b*W+a]};
