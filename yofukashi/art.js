// 絵：ベクターで描いて、色数を絞ったドット絵に変換する
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function spr(w,h,sc,out,draw){const c=cv(w*sc+2,h*sc+2),x=c.getContext('2d',{willReadFrequently:true}),pal=new Set();
 x.translate(1,1);x.scale(sc,sc);x.lineCap=x.lineJoin='round';
 const p={x,
  f(col,...d){pal.add(col);x.fillStyle=col;x.beginPath();d.forEach(s=>x.fill(new Path2D(s)))},
  s(col,wd,d){pal.add(col);x.strokeStyle=col;x.lineWidth=wd;x.stroke(new Path2D(d))},
  e(col,a,b,r,q=r,rot=0){pal.add(col);x.fillStyle=col;x.beginPath();x.ellipse(a,b,r,q,rot,0,7);x.fill()},
  r(col,a,b,ww,hh){pal.add(col);x.fillStyle=col;x.fillRect(a,b,ww,hh)}};
 draw(p);const im=x.getImageData(0,0,c.width,c.height),d=im.data,P=[...pal].map(hex),W=c.width,H=c.height,m=new Map();
 for(let i=0;i<d.length;i+=4){if(d[i+3]<120){d[i+3]=0;continue}const k=d[i]<<16|d[i+1]<<8|d[i+2];let q=m.get(k);if(!q){let bd=1e9;for(const v of P){const e=(v[0]-d[i])**2+(v[1]-d[i+1])**2+(v[2]-d[i+2])**2;if(e<bd)bd=e,q=v}m.set(k,q)}d[i]=q[0];d[i+1]=q[1];d[i+2]=q[2];d[i+3]=255}
 if(out){const o=hex(out),a=[];for(let i=0;i<W*H;i++)a[i]=d[i*4+3];for(let yy=0;yy<H;yy++)for(let xx=0;xx<W;xx++){const i=yy*W+xx;if(!a[i]&&((xx&&a[i-1])||(xx<W-1&&a[i+1])||(yy&&a[i-W])||(yy<H-1&&a[i+W])))d.set([...o,255],i*4)}}
 x.putImageData(im,0,0);return c}
const SK='#f2c29b',SD='#d08f72',DK='#17112b';
const DRAW={
 gen:[80,72,p=>{ // 人面犬
  p.s('#a8632c',7,'M12 40C2 34 4 20 14 22C20 24 16 31 11 29');
  p.f('#c97f3a','M12 38Q16 30 34 31L58 34L60 52Q40 58 16 54Z');p.f('#f1d9ae','M20 50Q36 57 56 51L56 55Q38 60 20 55Z');
  for(const a of[16,26,45,54]){p.r(a%4?'#a8632c':'#c97f3a',a,50,7,17);p.r('#f1d9ae',a,64,8,4)}
  p.f('#c97f3a','M43 16L46 4L54 12ZM74 16L72 4L64 12Z');p.e('#c97f3a',58,25,18,18);p.e(SK,59,27,14,15);
  p.f('#2b2030','M45 21Q46 9 60 10Q74 10 74 22Q70 15 56 15Q50 17 45 21Z');p.s('#2b2030',1.6,'M50 21L56 22M63 22L69 21');
  p.r('#ffffff',51,24,6,4);p.r('#ffffff',63,24,6,4);p.r(DK,54,24,3,4);p.r(DK,64,24,3,4);p.s(SD,1.4,'M51 30L56 30M63 30L68 30');
  p.e(SD,60,31,3,2.4);p.s('#8d5a52',1.6,'M54 37Q60 34 66 37');p.f('#c9a08a','M52 39Q60 44 68 39Q62 46 56 43Z');
  p.f('#d8362f','M57 44L63 44L62 48L66 60L60 64L55 59L59 48Z')}],
 tomo:[80,72,p=>{ // ターボばあちゃん
  p.s('#f1f1ff',2,'M2 30H16M0 42H12M6 54H16');
  p.s('#4c3a78',8,'M38 48L24 54L14 48');p.s('#4c3a78',8,'M42 48L56 56L58 64');p.f('#ff4b3a','M8 42L18 44L16 53L6 52Z','M54 61H68Q70 68 66 69H54Z');p.r('#ffffff',54,67,14,3);
  p.f('#ffb12e','M4 52L-1 60L8 56L6 65L14 55Z');
  p.f('#8c4fa8','M30 26Q44 18 52 28L50 50Q38 56 30 48Z');p.f('#f6efe2','M38 28L52 28L49 51Q42 54 36 50Z');
  p.s('#8c4fa8',7,'M34 30L24 38L32 44');p.s('#8c4fa8',7,'M48 32L60 38L68 32');p.e(SK,70,30,4);p.e(SK,34,45,4);
  p.e('#e6e3f2',42,11,8);p.e('#e6e3f2',50,18,13,12);p.e(SK,54,20,10,10);p.f('#e6e3f2','M41 16Q48 6 62 11L62 14Q52 13 45 22Z');
  p.s('#2b2030',2,'M42 18L50 18');p.e('#2b2030',53,19,5);p.e('#2b2030',63,19,4.4);p.e('#6ff0dc',53,19,3.4);p.e('#6ff0dc',63,19,3);p.r('#ffffff',51,17,2,2);p.r('#ffffff',61,17,2,2);
  p.s('#8d3a3a',2,'M53 27Q59 31 63 26')}],
 hana:[80,72,p=>{ // 花子さん（紙の羽衣）
  p.s('#ffffff',5,'M10 50Q0 30 14 20Q28 8 40 6Q60 4 70 20Q78 34 66 44');p.s('#c9d4ea',1.4,'M10 50Q0 30 14 20M70 20Q78 34 66 44');
  p.r('#f6efe2',33,58,5,10);p.r('#f6efe2',43,58,5,10);p.r('#ff4b3a',31,66,8,4);p.r('#ff4b3a',42,66,8,4);
  p.f('#ffffff','M29 38H52L55 50H26Z');p.f('#e0322c','M27 47H54L60 60Q40 66 21 60Z');p.f('#a81f2a','M44 48H54L60 60Q52 63 46 63Z');p.r('#e0322c',32,38,4,10);p.r('#e0322c',45,38,4,10);
  p.s('#ffffff',6,'M29 41L16 48');p.s('#ffffff',6,'M52 41L64 46');p.e(SK,13,49,3.6);p.e(SK,67,46,3.6);
  p.f('#221a3c','M20 24Q20 6 40 6Q61 6 61 24L62 40H52L50 30H30L28 40H19Z');p.f(SK,'M27 22H54Q55 38 40 38Q27 38 27 22Z');p.f('#221a3c','M25 24Q28 12 40 14Q54 12 56 24L42 23L40 33Q30 33 26 30Z');
  p.r('#ffffff',45,25,7,6);p.r('#e0322c',48,25,3,6);p.s('#8d3a3a',1.6,'M42 34Q46 36 49 33');p.s('#3d3264',2,'M27 13Q33 9 40 9')}],
 mika:[84,112,p=>{ // 口裂け女
  p.f('#1a1330','M22 26Q20 4 43 3Q66 4 64 28L70 74Q62 80 56 70L30 70Q22 80 15 72Z');
  p.r(SK,34,92,6,12);p.r(SK,47,92,6,12);p.f('#1a1330','M31 103H41V109H27Z','M46 103H56L60 109H46Z');
  p.f('#d8362f','M28 44H58Q68 48 68 62L72 96Q44 102 14 96L18 62Q18 48 28 44Z');p.f('#94182c','M46 46H58Q68 48 68 62L72 96Q60 99 50 99Z');p.f('#ff7a5e','M28 44L43 58L36 62L24 50Z','M58 44L43 58L50 62L62 50Z');
  p.r('#ffd36e',40,66,3,3);p.r('#ffd36e',40,76,3,3);p.r('#1a1330',18,72,51,4);p.r('#ffd36e',40,71,7,6);
  p.s('#d8362f',10,'M22 54L10 74L18 82');p.s('#94182c',10,'M64 54L76 72L70 80');p.e(SK,19,84,4.5);p.e(SK,69,82,4.5);
  p.s('#dfe8f5',3.4,'M18 82L2 104M20 82L10 108');p.s('#7c8fb0',1.4,'M18 86L5 104');p.e('#ffd36e',18,79,3);p.e('#ffd36e',24,81,3);
  p.f(SK,'M30 24Q31 11 43 11Q56 11 57 24Q58 42 43 45Q29 42 30 24Z');p.f('#1a1330','M28 26Q26 8 43 7Q60 7 59 28Q54 24 50 13Q42 24 28 26Z');
  p.r('#ffffff',33,25,8,4);p.r('#ffffff',46,25,8,4);p.r('#c22b3a',37,24,3,5);p.r('#c22b3a',47,24,3,5);p.s('#1a1330',1.6,'M32 24L41 23M46 23L55 24');
  p.f('#f3f6ff','M31 31Q43 28 56 31L54 41Q43 48 33 41Z');p.s('#b9c4dc',1.2,'M34 35H53M35 39H52');p.s('#4a3b74',2,'M27 34L23 62M61 34L64 60')}],
 mika2:[84,112,p=>{DRAW.mika[2](p);p.f(SK,'M31 30H56Q56 43 43 46Q31 43 31 30Z');p.f('#8a1026','M27 31Q43 42 60 31Q55 45 43 45Q32 45 27 31Z');p.f('#ffffff','M31 34L35 40L37 36L40 41L43 37L46 41L49 36L52 40L56 34Q43 42 31 34Z');p.s('#ff4b6a',1.6,'M41 26V31M50 26V30')}],
 sae:[80,84,p=>{ // 五階の女
  p.r('#8d9a94',14,2,52,80);p.r('#cfe6d6',18,4,44,78);p.r('#eefaf0',28,4,20,78);
  p.r(SK,33,62,5,12);p.r(SK,43,62,5,12);p.r('#2b2030',31,73,8,4);p.r('#2b2030',43,73,8,4);p.f('#3b4a78','M29 46H52L50 64H31Z');p.f('#2b3560','M42 46H52L50 64H42Z');
  p.f('#ffffff','M31 32H50L52 48H29Z');p.s('#5a7ab8',7,'M30 36L26 50');p.s('#5a7ab8',7,'M51 36L55 50');p.f('#5a7ab8','M31 32L36 32L34 48H28Z','M50 32L45 32L47 48H53Z');p.s('#ff6b7a',1.6,'M37 32L40 42L44 32');p.r('#ffffff',37,41,7,8);p.r('#8fb0ff',39,43,3,3);p.e(SK,26,52,3);p.e(SK,55,52,3);
  p.r(SK,37,27,7,6);p.f('#2f2440','M24 30Q20 4 40 4Q61 4 57 30L52 32H29Z');p.f(SK,'M29 17H52Q53 30 40 31Q28 30 29 17Z');p.f('#2f2440','M27 20Q28 9 40 10Q53 9 54 20L46 17L41 21L35 17Z');p.r('#2b2030',34,22,2,4);p.r('#2b2030',45,22,2,4);p.r('#ff9a9a',31,26,3,2);p.r('#ff9a9a',47,26,3,2);p.s('#8d3a3a',1.4,'M38 28H42')}],
 hachi:[72,116,p=>{ // 八尺様
  p.r(SK,29,96,4,12);p.r(SK,39,96,4,12);p.r('#d8c8a0',27,107,8,4);p.r('#d8c8a0',38,107,8,4);p.f('#221a3c','M24 18Q18 40 22 66L30 60H42L50 66Q54 40 48 18Z');
  p.f('#ffffff','M28 36L22 42L25 60L14 98Q36 106 58 98L47 60L50 42L44 36Z');p.f('#c4d6ee','M40 36L44 36L50 42L47 60L58 98Q50 102 42 102Z');p.r('#8fb8e6',25,58,22,4);p.s('#c4d6ee',1.6,'M28 66L22 98M36 66V100');
  p.s('#ffffff',6,'M25 42L17 60');p.s('#c4d6ee',6,'M47 42L55 60');p.s(SK,4,'M17 62L15 78');p.s(SK,4,'M55 62L57 78');
  p.r(SK,33,30,6,7);p.f(SK,'M27 16H45Q46 32 36 33Q26 32 27 16Z');p.f('#221a3c','M25 16H47L46 22L42 17L36 20L30 17L26 24Z');p.r('#2b2030',31,22,2,4);p.r('#2b2030',40,22,2,4);p.r('#ff9a9a',28,26,3,2);p.r('#ff9a9a',42,26,3,2);p.s('#8d3a3a',1.4,'M34 29Q36 30 38 29');
  p.e('#f6efe2',36,14,25,5);p.f('#f6efe2','M24 13Q24 1 36 1Q48 1 48 13Z');p.r('#6aa8e0',24,9,24,4);p.f('#d8cdb0','M38 1Q48 2 48 13H42Z')}],
 kune:[72,84,p=>{ // くねくね
  p.s('#ffffff',11,'M34 78Q22 64 36 54Q50 44 36 34');p.s('#c9d4ea',3,'M39 77Q29 64 42 54Q54 44 42 36');p.s('#ffffff',7,'M36 48Q18 50 16 36Q14 24 6 28');p.s('#ffffff',7,'M38 46Q56 44 56 58Q58 68 68 62');p.s('#ffffff',9,'M34 78L24 82M36 76L46 82');
  p.e('#ffffff',36,20,14,16);p.e('#c9d4ea',44,24,5,9);p.e('#ffffff',35,19,12,14);p.r('#2b2030',29,16,3,6);p.r('#2b2030',39,16,3,6);p.r('#ff9a9a',25,23,4,2);p.r('#ff9a9a',41,23,4,2);p.s('#2b2030',1.8,'M32 26Q35 29 38 26')}],
 eki:[84,112,p=>{ // うその駅長
  p.r('#1a1330',30,92,9,14);p.r('#1a1330',46,92,9,14);p.r('#0d0920',27,104,14,5);p.r('#0d0920',44,104,14,5);
  p.f('#2f3f78','M26 42H58Q68 46 68 60L72 94Q44 100 13 94L17 60Q17 46 26 42Z');p.f('#1f2a58','M46 42H58Q68 46 68 60L72 94Q58 98 46 98Z');p.f('#465aa0','M28 42L42 58L34 62L23 48Z','M56 42L42 58L50 62L62 48Z');for(const y of[66,75,84]){p.r('#ffd36e',36,y,4,4);p.r('#ffd36e',46,y,4,4)}p.r('#ffd36e',18,44,10,3);p.r('#ffd36e',57,44,10,3);
  p.s('#2f3f78',10,'M21 52L10 74');p.s('#1f2a58',10,'M64 52L74 74');p.e('#ffffff',9,79,5);p.e('#ffffff',75,79,5);p.s('#5a4b3a',2,'M75 82V88');p.r('#ff4b3a',70,88,11,13);p.r('#ffd36e',73,90,5,8);p.r('#2b2030',69,86,13,3);p.r('#2b2030',69,101,13,3);
  p.e('#2b2030',42,26,19,19);p.e('#fff6d8',42,26,16,16);p.e('#ffffff',39,23,10);for(let i=0;i<12;i++){const a=i*Math.PI/6;p.e('#2b2030',42+13*Math.sin(a),26-13*Math.cos(a),i%3?.8:1.6)}p.s('#ff4b3a',2.4,'M42 26L51 22M42 26L46 34');p.r('#2b2030',34,28,4,5);p.r('#2b2030',47,27,4,5);
  p.f('#1f2a58','M22 16Q24 2 42 2Q60 2 62 16Q42 9 22 16Z');p.f('#0d0920','M20 17Q42 8 64 17L66 22Q42 13 18 22Z');p.r('#ffd36e',38,5,8,6)}],
 tel:[72,72,p=>{ // ひとりでに鳴る電話
  p.s('#176462',4,'M14 56Q0 66 8 70Q20 72 14 62');p.s('#176462',4,'M58 56Q72 62 66 70Q54 72 58 62');
  p.f('#1f7f7a','M14 60Q12 34 26 30H46Q60 34 58 60Z');p.f('#3fb8a6','M18 56Q18 38 28 34H44Q30 38 26 56Z');p.r('#12504f',12,58,48,8);
  p.e('#f6efe2',36,46,12);p.e('#1f7f7a',36,46,7);p.e('#ff4b3a',36,46,4.5);p.e('#ffffff',34,44,1.6);for(let i=0;i<8;i++)p.e('#1f7f7a',36+9.6*Math.cos(i*.785),46+9.6*Math.sin(i*.785),1.5);
  p.f('#1f7f7a','M6 22Q6 8 18 10H54Q66 8 66 22L64 28H50L48 20H24L22 28H8Z');p.f('#8ff0dc','M10 16Q14 11 20 12H50L52 15H22Q14 15 11 20Z')}],
 clk:[72,72,p=>{ // 3時33分の時計
  p.s('#7a4427',5,'M22 54L16 68H10M50 54L56 68H62');p.f('#7a4427','M36 0L60 14V56H12V14Z');p.f('#a9663a','M36 0L12 14V56H18V17L36 7Z');p.e('#f6efe2',36,30,18);p.e('#ffffff',33,27,12);
  p.r('#2b2030',26,24,6,7);p.r('#2b2030',40,24,6,7);p.r('#ff4b3a',28,26,3,4);p.r('#ff4b3a',42,26,3,4);p.s('#ff4b3a',2.6,'M36 32L47 33M36 32L45 39');p.f('#2b2030','M26 39Q36 47 46 39Q42 45 36 45Q29 45 26 39Z');
  p.r('#2b2030',35,14,2,4);p.r('#2b2030',20,29,4,2);p.r('#2b2030',49,29,4,2);p.r('#2b2030',30,50,12,4);p.s('#ffd36e',2,'M36 52V62');p.e('#ffd36e',36,64,5)}],
 hnd:[72,72,p=>{ // 水たまりの白い手
  p.e('#2d3f86',36,62,34,8);p.e('#4b6fd0',36,60,24,5);
  const h=(x,y,s,c)=>{p.s(c,8*s,`M${x} 62Q${x-3} 48 ${x} ${y+8}`);p.e(c,x,y+4,6*s);[-7,-3,2,6].forEach((d,i)=>p.s(c,2.8*s,`M${x+d*.5} ${y+2}L${x+d*s} ${y-(i%3?11:7)*s}`));p.s(c,2.8*s,`M${x+4} ${y+6}L${x+11*s} ${y}`)};
  h(16,38,.8,'#aebbe8');h(57,36,.8,'#aebbe8');h(36,22,1.25,'#eef2ff');p.e(DK,36,26,4,5);p.e('#6ff0dc',36,26,2.4,3);p.s('#c4cff2',1.4,'M33 42V56')}],
 book:[72,72,p=>{p.f('#7d2438','M10 14L38 8L62 16V60L38 66L10 58Z');p.f('#f6efe2','M38 10L60 17V57L38 63Z');p.f('#b23a48','M12 16L37 10V63L12 57Z');p.r('#f6efe2',17,24,14,16);p.s('#2b2030',1.6,'M43 24L55 26M43 32L55 34M43 40L55 41')}]
};
const _c={};
const S_=(id,sc=1)=>_c[id+sc]||(_c[id+sc]=(d=>spr(d[0],d[1],sc,DK,d[2]))(DRAW[id]));
// 歩行キャラ：頭身2の人型。dir 0下 1上 2右(左は反転)
function walker(o){const k=JSON.stringify(o);if(_c[k])return _c[k];const fr=[];for(let d=0;d<3;d++)for(let f=0;f<3;f++)fr.push(spr(16,24,1,DK,p=>{
 const{h='#2b2030',t='#ff4b3a',b='#2f4a9a',s=SK,st=''}=o,L=f==1?-2:0,R=f==2?-2:0,sh='#00000000';
 if(st=='skirt'){p.r(b,4,16,8,4);p.r(s,5,20,2,2+L/2);p.r(s,9,20,2,2+R/2)}else{p.r(b,4,17,3,5+L);p.r(b,9,17,3,5+R);p.r(b,4,16,8,2)}
 p.r('#f6efe2',4,21+L,3,2);p.r('#f6efe2',9,21+R,3,2);
 p.r(t,4,11,8,6);if(d!=2){p.r(t,2,12+(f==1),2,4);p.r(t,12,12+(f==2),2,4);p.r(s,2,16,2,1);p.r(s,12,16,2,1)}else{p.r(s,7+(f==1?2:f==2?-2:0),15,2,2)}
 if(st=='apron')p.r('#ffffff',5,12,6,7);
 p.e(h,8,6.5,6.4,6);if(st=='long'||st=='skirt')p.r(h,2,6,12,d==1?8:6);if(o.rb)p.r('#ff4b3a',d==2?3:10,0,5,4);
 if(d==0){p.r(s,4,6,8,5);p.r(DK,5,7,1,2);p.r(DK,10,7,1,2);p.r(h,4,5,3,1);p.r(h,9,5,3,1)}
 if(d==2){p.r(s,8,6,6,5);p.r(DK,11,7,1,2);p.r(h,8,5,4,1)}
 if(st=='cap'){p.r(t,2,1,12,4);p.r(t,d==2?9:2,4,d==2?7:12,1)}if(st=='bun'){p.e(h,8,1.5,3)}
 if(st=='old'&&d!=1)p.r('#ffffff',5,9,6,2)}));return _c[k]=fr}
// 尾ひれによる見た目の変化つき描画
function kaii(x,id,cx,by,h,tl,t,o={}){tl=tl||[];const s=S_(id),k=h/s.height,w=s.width*k*(o.sx||1),hh=h*(o.sy||1);x.save();x.translate(cx,by);if(o.rot)x.rotate(o.rot);if(o.flip)x.scale(-1,1);x.imageSmoothingEnabled=false;
 if(tl.includes('big'))x.scale(1.22,1.22);
 if(tl.includes('kind')){x.globalAlpha=.3;x.fillStyle='#ffb7d0';x.beginPath();x.arc(0,-hh*.5,hh*.62+Math.sin(t*3)*2,0,7);x.fill();x.globalAlpha=1}
 if(tl.includes('sleep')){x.globalAlpha=.35;x.fillStyle='#7a5cff';x.beginPath();x.ellipse(0,-2,w*.6,h*.12,0,0,7);x.fill();x.globalAlpha=1}
 if(tl.includes('twin')){x.globalAlpha=.55;x.drawImage(s,-w/2+h*.22*Math.cos(t*2),-hh-h*.06,w,hh);x.globalAlpha=1}
 if(tl.includes('echo')){x.globalAlpha=.25;for(const q of[1.12,1.24])x.drawImage(s,-w*q/2,-hh*q,w*q,hh*q);x.globalAlpha=1}
 x.drawImage(s,-w/2,-hh,w,hh);
 if(tl.includes('three')){x.fillStyle='#ffd36e';for(let i=0;i<3;i++){const a=t*2+i*2.09;x.fillRect(Math.cos(a)*w*.55-2,-hh*.6+Math.sin(a)*h*.18-2,4,4)}}
 if(tl.includes('none7')){x.fillStyle='#fff';x.fillRect(-w*.28,-hh*.78,w*.56,h*.09)}
 x.restore()}
