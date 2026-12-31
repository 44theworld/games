/* 起動時の導入。絵は160×104のドット絵を、その場で描いて5色にしぼる */
const PRO=[
['cave','山のふもとに、深い洞窟がある。'],
['eye','その底で、災いが眠っているという。'],
['town','災いが目をさますと、畑は枯れ、井戸はにごり、夜が長くなる。'],
['stair','そのたびに、だれかが灯りを持って降り、災いを封じてきた。'],
['stone','入口の石には、災いを封じた者の名前が並んでいる。\nその者たちがどうなったのかは、書かれていない。'],
['go','そして今年も、夜が長くなった。']];
const scenePic=(()=>{const W=160,H=104,PAL=[[9,8,11],[38,32,42],[84,71,76],[150,128,112],[232,217,191]],AMB=[[92,40,20],[196,108,40],[255,214,120]];
const n2=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)},sm=(a,b)=>{const i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j;return(n2(i,j)*(1-u)+n2(i+1,j)*u)*(1-v)+(n2(i,j+1)*(1-u)+n2(i+1,j+1)*u)*v},fb=(a,b)=>sm(a,b)*.6+sm(a*2.3,b*2.3)*.4;
const ridge=(x,b,a,s)=>b-a*fb(x/s,3.1)-a*.4*sm(x/6,9);
const sky=(x,y,mx,my,mr)=>{const d=Math.hypot(x-mx,y-my);if(d<mr)return .86-(fb(x/4,y/4)>.62?.18:0);return .1+.2*Math.max(0,1-d/60)+(n2(x,y)>.994&&y<56?.6:0)};
/* 人: 頭巾と外套。灯りは別に光らせる */
const man=(x,y,k)=>`P${x-4*k},${y},${x-3*k},${y-9*k},${x},${y-13*k},${x+3*k},${y-9*k},${x+4*k},${y}k2 E${x-.5},${y-13*k},${2.4*k},${2.7*k}k2 L${x+2*k},${y-8*k},${x+6*k},${y-8*k},${1.2*k}k2`;
/* base=明るさ、lamp=[x,y,半径] */
const P={
cave:{f:(x,y)=>{const r=34+Math.abs(x-84)*.34-8*fb(x/11,2)-3*sm(x/3,5),g=88+2*fb(x/7,1);if(y>g)return .2+.16*n2(x>>1,y);if(y>r){const e=((x-84)/17)**2+((y-90)/25)**2;if(e<1)return .02;return .24+.3*fb(x/7+y/19,y/9)-(e<1.35?.12:0)+.12*Math.max(-1,Math.min(1,(84-x)/30+fb(x/9,y/9)-.5))-.02}return sky(x,y,126,20,9)},
 s:'L20,90,20,80,1.4k L20,83,15,78,1k L20,82,25,76,1k L142,91,142,79,1.4k L142,83,148,77,1k'},
eye:{f:(x,y)=>{const d=Math.hypot((x-80)/1.7,y-52);const v=Math.abs(Math.sin(Math.atan2(y-52,x-80)*9+fb(x/9,y/9)*5));return d<22?.52+.12*fb(x/5,y/5)-Math.abs(y-46)*.012:Math.max(.02,.26-d*.0045)*(v>.75?1.5:.55)+.08*fb(x/6,y/6)},
 s:'C42,50,80,74,118,50,1.6,1.6k0 '+[0,1,2,3,4,5,6].map(i=>{const x=50+i*10,y=55+(9-((i-3)**2));return`C${x},${y},${x+(i-3)*1.5},${y+5},${x+(i-3)*3},${y+9},1.1,.4k0`}).join(' ')+' C40,46,80,26,120,46,1.2,1.2k0 C50,40,80,24,110,40,.6,.6k0'},
town:{f:(x,y)=>{const g=80+3*fb(x/20,1);if(y>g)return (y-g)%5<1?.12:.27+.12*n2(x>>1,y>>1);const m=ridge(x,66,16,24);return y>m?.36+.1*fb(x/9,y/7)-(y-m)*.003:sky(x,y,80,26,15)},
 s:[[18,82,1],[104,83,1.1],[128,81,.8]].map(([x,y,k])=>`R${x},${y-13*k},${20*k},${14*k}k2 P${x-3},${y-12*k},${x+10*k},${y-24*k},${x+20*k+3},${y-12*k}k1 T${x+4*k},${y-9*k},4,4k0 T${x+12*k},${y-8*k},4,${8*k}k0`).join(' ')+' '+[[58,84],[92,82],[150,86]].map(([x,y])=>`C${x},${y},${x+1},${y-12},${x-1},${y-22},1.5,.6k L${x},${y-13},${x-8},${y-22},.9k L${x},${y-10},${x+8},${y-19},.9k L${x-1},${y-19},${x+4},${y-27},.7k`).join(' ')+' R68,79,12,7k2 L68,79,68,70,1k L79,79,79,70,1k P65,71,74,65,83,71k1'},
stair:{f:(x,y)=>{const st=30+Math.floor(x/12)*9,w=fb(x/12,y/12);if(y>st)return .2+.16*fb(x/5,y/5)+((y-st)<2?.3:0)-(x%12<1?.1:0);return .05+.13*w},lamp:[74,56,50],
 s:man(64,74,1.25)},
stone:{f:(x,y)=>{const g=88+2*sm(x/6,1);if(y>g)return .2+.2*n2(x>>1,y);const in_=x>48&&x<112&&y>14+((x-80)/32)**2*9;if(!in_)return .05+.12*fb(x/14,y/14);let l=.86+.2*fb(x/6,y/6)-(x>108?.22:0)+(x<50?.12:0);
  const row=Math.floor((y-26)/9),u=(y-26)%9,q=x-59;if(row>=0&&u<5&&q>=0){const nch=3+Math.floor(n2(row,4)*3),ch=Math.floor(q/7),a=q%7;if(row<5&&ch<nch&&a<5&&(n2(ch*5+a,row*11+u)>.45||a==2&&u%2==0))l=.1;if(row==5&&q<42&&u==4)l=.4}return l},lamp:[128,84,46],s:'C40,92,38,86,34,82,1,.4k C44,92,45,85,48,81,1,.4k C116,92,117,86,121,83,1,.4k L128,79,128,76,1k'},
go:{f:(x,y)=>{const e=((x-80)/40)**2+((y-92)/74)**2,g=90;if(e<1&&y<g)return .02+.05*Math.max(0,e-.6);if(y>=g){return .24+.16*n2(x>>1,y>>1)-(Math.abs(x-80)<18+(y-g)?.02:.12)}return .2+.34*fb(x/8,y/7)-(e<1.25?.1:0)},lamp:[90,79,60],s:man(80,97,1.45)}};
return k=>toURL(W,H,c=>{const p=P[k],g=paint(W,H,p.s,1,'#050307'),im=c.createImageData(W,H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;let l=p.f(x,y),a=0;if(g[i]){const h=hex(g[i]);l=(h[0]+h[1]+h[2])/765*1.1}
    const fig=g[i]&&p.lamp;if(fig)l*=.55;if(p.lamp){const d=Math.hypot(x-p.lamp[0],y-p.lamp[1]),q=Math.max(0,1-d/p.lamp[2]);if(!fig){l*=.55+q*1.3;l+=q*q*.1}if(d<2.2)l=1.2,a=9;else a=q}
    if(fig&&a<9)a=0;const z=(BAY[(y%4)*4+x%4]/16-.47)*.17,v=Math.max(0,Math.min(.999,l+z)),b=p.lamp&&a+z*2>.42,c3=b?(a>8?AMB[2]:v>.62?AMB[2]:v>.24?AMB[1]:v>.1?AMB[0]:PAL[0]):PAL[Math.floor(v*5)];
    im.data[i*4]=c3[0];im.data[i*4+1]=c3[1];im.data[i*4+2]=c3[2];im.data[i*4+3]=255}c.putImageData(im,0,0)},'pro'+k)})();
