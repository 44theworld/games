/* ===== めざせ！宇宙猫: ルール =====
   外の敵を倒して素材を集め、好きな順番で道具や施設を作る。真ん中の大仕事が終わるたびに街の時代が進み、いつか宇宙へ行く。
   街の命は「猫」の数。0になれば終わり。資材は全員の共有で、運ばなくていい。
   寿命が来た猫は、箱から次の命として生まれ、道具は形見として受けつがれる。 */
const HD={n:3.3,d:2,eat:.0165,burn:.027,grow:.5,fire:.15,tako:.09,storm:.09,wolf:.05,sick:2.4,bug:1.05,mat:1.5,sl:.2,rf:.2,mob:1.42,boss:1.6,hurt:1.25,ev:.29,gc:1.3,grd:1.8,kw:75,kn:1.6,kai:235,fin:4,lf:100,chd:.045,stp:.09};
export const hard=HD;
export const N=9,YEARS=8,CN=8,MG=8,YT=140,SEA=[38,78,113,140],MAXP=5,LIFE=260,LMAX=8,BT=11;
import{terrain,ter,W,H_,BOSS,dungeon,dOf,DKEY,DTIER,EX}from'./terrain.js';export{terrain,ter,W,H_,BIO,BOSS,dungeon,dOf,DKEY,EX}from'./terrain.js';
/* 施設。6番は街の真ん中のロケット */
export const T=[{k:'箱小屋',c:'#ff9f6a',d:'新しい命が早く生まれる',i:[0,-2],u:['','箱から次の命が生まれる','誕生が早くなる','誕生がとても早くなる']},{k:'畑',c:'#5fdf9b',d:'食をそだてる',i:[2,-1],u:['','食がとれる','食が1.7倍。病気にも強い','食が2.4倍。病気にとても強い']},{k:'工房',c:'#4fc3ff',d:'道具と武器が安く作れる',i:[2,1],u:['','道具の材料が 15%へる','30%へる','45%へる']},{k:'見張り塔',c:'#ab8dff',d:'災いを早く見つけ、敵をうつ',i:[0,2],u:['','敵と嵐を防ぐ','次の災いがいつも見える','敵をどんどんうち払う']},{k:'こたつ',c:'#ff7f73',d:'冬の薪が少なくてすむ。昼寝で寿命が減りにくい',i:[-2,1],u:['','冬の薪が 2割へる。昼寝できる','4割へる','6割へる']},{k:'市場',c:'#ffb93e',d:'敵の素材が増える',i:[-2,-1],u:['','敵の素材が、たまに倍','よく倍になる。釣りの食 +40%','半分は倍になる。釣りの食 +80%']},{k:'大仕事',c:'#fff0a8',d:'街の時代を進める',i:[0,0]},{k:'診療所',c:'#6fe0c0',d:'病気の猫を治す',i:[-3.4,-2.2],u:['','ワクチンを作れる','','']},{k:'大砲',c:'#8fa8d8',d:'かたい殻も、うちくだく',i:[3.4,2.2],u:['','強い弾を撃てる','弾が 2倍強くなる','弾が 3倍強くなる']}];
export const RK=6,KN=['木','石','食','星のかけら','ジェル','キバ','毛皮','甲羅','胞子'],KS=['木','石','食','星','ジェル','キバ','毛皮','甲羅','胞子'],TOP=9,STAGE=['井戸','風車','機関車','自動車','発電所','飛行機','ロケットの胴体','ロケットのエンジン','操縦席と燃料'];
/* 大仕事がひとつ終わるたびに、街ぜんたいが便利になる */
export const GOOD=['','足が軽くなる。畑の収穫 +20%','足がはやくなる。ほうっておいても食がふえる','木と石が、ひとつ多く採れる。遠くまで見わたせる','車で走れる！','工事が 1.5倍はやい','飛行機で、水の上も越えられる！','見わたせる範囲が、いちばん広くなる','',''];
/* 大仕事を始めるわけ。街の猫の困りごとから始まる */
export const WHY=['のどがかわいた。水がほしい','水くみだけで、一日が終わっちゃう','荷物が重くて、腰がいたい','となりの森まで、歩くと遠すぎる','夜はまっくらで、なにもできない','この湖の向こうには、なにがあるんだろう','飛行機でも、星には届かなかった','形はできた。でも、動かない','あとは、乗るだけなのに、イスがない'];
/* 施設は、困りごとが起きてから作れるようになる。1段目は建てる時、2段目からは大きくする時 */
export const NEED=[['','命を待つ箱が足りない','次の命を待つ猫が、列になっている'],['','食べる猫がふえて、畑が足りない','まだ、おなかをすかせた猫がいる'],['道具を作るたび、材料がなくなる','いまの工房では、手間がかかりすぎる','もっといい道具が、安くほしい'],['敵が来るのに、気づくのがおそい','敵が強くなって、見張りが追いつかない','もう、街に近づけたくない'],['冬が寒くて、木がどんどん減る','去年より寒い。こたつに入りきらない','冬の木を、もっと節約したい'],['敵の素材が、なかなか集まらない','素材が、まだまだ足りない','もっと、たくさん素材がほしい'],[],['病気の猫を、助けたい'],['あんなに大きな敵、手だけじゃ勝てない','もっと強い弾がほしい','つぎは、もっと大きいのが来るかもしれない']];
export const wanted=(S,t)=>t!==RK&&(S.nd[t]||0)>S.fc[t].l;
export const era=S=>S.fc[RK].l;
export const RANK=['空き地','猫の集落','猫の村','猫の町','猫の街','猫の都市','空の都','宇宙基地','発射場','宇宙猫'];
export const sx=t=>T[t].i[0],sz=t=>T[t].i[1];
/* 費用の並び: 木 石 食 星 ジェル キバ 毛皮 甲羅 胞子。施設は順番も条件もなく、材料があれば作れる */
const FC=[[0,[12,8,0,0,5,0,0,0,0],[16,14,0,5,0,0,7,0,0]],[0,[12,8,0,0,0,0,0,0,4],[16,12,0,4,6,0,0,0,7]],[[8,8],[10,14,0,0,0,5],[12,20,0,5,0,0,0,7]],[[8,10],[12,14,0,0,0,0,0,4],[14,20,0,5,0,8]],[[12,4],[14,8,0,0,0,0,5],[18,12,0,4,0,0,8]],[[10,6,0,0,3],[14,10,0,0,0,4,4],[16,14,0,5,0,0,0,5,5]]];
const RN=[[8,4],[14,8,0,0,4],[18,16,0,0,5,5],[16,22,0,5,0,7,4],[20,28,0,9,9,0,0,6],[34,22,30,12,0,0,9,0,6],[34,42,0,16,0,10,0,10],[30,46,0,22,12,0,0,0,10],[34,34,50,26,0,10,10,10,10]];
const CC=[[9,11],[20,30,0,9,0,0,8,7],[24,40,0,18,9,0,0,9,10]];
/* 大仕事に欠かせない品。土地ごとのダンジョンの奥にある */
export const KQ=[0,1,2,0,4,3,0,5,0];
const pad=(a,m)=>Array.from({length:9},(_,k)=>a[k]?Math.max(1,Math.round(a[k]*m)):0);
/* 大仕事に必要な、主の部品の数 */
export const RQ=[0,0,0,1,1,2,3,3,4];
/* 道具と武器。一匹ずつ持ち、寿命が来たら次の命が受けつぐ */
export const GEAR=[{k:'剣',d:'まわりの敵を、まとめて切る',c:[[3,4],[4,8,0,0,3,3],[6,8,0,4,0,8],[8,0,0,9,0,9,0,8]]},{k:'弓',d:'遠くから射る',c:[[7],[9,0,0,0,4,2],[12,0,0,4,0,0,7],[12,0,0,9,0,0,9,0,8]]},{k:'ハンマー',d:'重く、ひるませる',c:[[4,6],[4,14,0,0,0,4],[6,18,0,4,0,0,0,7],[8,24,0,9,9,0,0,9]]},{k:'オノ',d:'木を切る。キノコに強い',c:[[3,2],[4,8,0,0,0,2],[4,12,0,3,0,4],[4,12,0,7,0,7]]},{k:'ツルハシ',d:'石と星をほる。かたい敵に強い',c:[[3,2],[4,8,0,0,3],[4,14,0,2,0,0,0,4],[4,14,0,7,0,0,0,7]]},{k:'つりざお',d:'魚を釣る。敵を引きよせ、素材をぬすむ',c:[[4],[7,0,0,0,3],[8,0,0,2,0,0,4],[8,0,0,6,0,0,0,0,6]]},{k:'よろい',d:'けがが軽くなる',c:[[8,4],[6,0,0,0,0,0,5],[6,0,0,3,0,0,0,7],[0,0,0,9,0,0,8,9]]},{k:'くつ',d:'足がはやくなる',c:[[3,0,0,0,3],[4,0,0,0,0,0,4],[4,0,0,3,0,0,5,0,4],[0,0,0,7,0,0,0,0,9]]},{k:'メガホン',d:'街の猫を呼んで、連れて歩く',c:[[5],[8,0,0,0,4],[8,0,0,2,0,5,4],[8,0,0,6,0,0,6,0,6]]}],GT=['','','鉄の','甲羅の','星の'];
export const gname=(g,l)=>['','','強い','名工の','星の'][l]+GEAR[g].k;
export const TL={carry:['拾い上手','拾う木と石 +',1],chop:['採る名人','木と石を採る早さ +',30],fish:['釣り名人','釣った魚の食 +',2],strong:['ちから持ち','攻撃の力 +',24],fast:['はや足','足の速さ +',9],long:['長生き','寿命 +',25],heal:['手当て','消火、看病、修理の力 +',35],farm:['畑じょうず','収穫の食 +',4],lead:['棟梁','工事の早さ +',35]};
/* 得意なことを、ひとことで */
export const TS={carry:'物ひろい',chop:'木と石',fish:'釣り',strong:'戦い',fast:'足の速さ',long:'長生き',heal:'手当て',farm:'畑',lead:'工事'};
export const best=(S,o)=>o.tl.slice().sort((a,b)=>(S.lin[b]||1)-(S.lin[a]||1));
/* その道具が得意か */
export const good=(o,i)=>o.tl.includes(['strong','strong','strong','chop','chop','fish','','',''][i]);
export const TK=Object.keys(TL),amt=(k,l)=>Math.min(l,LMAX)*TL[k][2],tdesc=(k,l)=>TL[k][1]+amt(k,l)+({strong:'%',fast:'%',heal:'%',chop:'%',lead:'%',long:'秒'}[k]||'');
/* 天才。めったに生まれない */
export const RARE=['','めずらしい毛なみ','天才','伝説'],GEN={power:['怪力の天才','攻撃が 2.2倍。一撃で、まわりの敵もまとめて吹きとばす'],speed:['神足の天才','足が 1.6倍、攻撃が 1.7倍はやい'],carry:['拾い物の天才','ひとつ採ると、まわりの同じ物も全部採れる。集める物は 2倍'],hand:['手仕事の天才','工事、世話、畑仕事が 3倍はやい。近くの工事はひとりでに進む'],star:['星よみの天才','敵を倒すたびに星のかけら。採れる星は 3倍']},ODDS=[.13,.028,.004];
export const gn=(o,k)=>o&&(o.rr===3||o.rr===2&&o.gn===k);
export const SKIN=['茶トラ','黒猫','白猫','三毛','はちわれ','サバトラ','シャム','キジトラ','宇宙猫','金の猫'];
export const PK={farm:['実りの春','畑の食 1.5倍'],sea:['大漁の春','釣りの食 1.5倍'],wood:['薪の春','冬の薪が 3割へる'],life:['ながいきの春','みんなの寿命 +25秒'],save:['節約の春','施設の資材が 2割へる'],bag:['狩りの春','敵の素材が ひとつ多い'],fast:['かけっこの春','みんなの足が 1割はやい'],gene:['星うらないの春','次の命に、星のめぐみがある'],power:['ツメとぎの春','攻撃と採る力 +20%'],box:['段ボールの春','次の命が 3割はやく生まれる'],quick:['棟梁の春','工事が 2倍はやい'],guard:['見張りの春','見張り塔の力 1.5倍']};
/* 設計図。節目ごとに3つから1つだけ選べる。全部はそろわないので、街の戦い方が毎回変わる */
export const BP={pit:['落とし穴','街のふちで、敵が落ちて動けなくなる'],thorn:['とげの垣根','街に近づいた敵が、傷つきつづける'],bomb:['火薬ダル','倒した敵がはじけて、まわりも巻きこむ'],cata:['からくり大砲','建てた大砲が、ひとりでに撃つ'],pack:['猫の大行進','連れて歩ける猫 +5匹。力も 1.5倍'],decoy:['はりぼての街','大きな敵が、早くあきらめて帰る'],tide:['ふしぎな網','魚といっしょに、敵の素材も釣れる'],mush:['不思議な畑','収穫のたび、ジェルと胞子も採れる'],drill:['からくりツルハシ','石と星が、ひとりでに貯まる'],saw:['水車のこぎり','木が、ひとりでに貯まる'],glide:['風よみのマント','街の外で、足が 1.3倍はやい'],ember:['たましいの灯','生まれてすぐの 50秒、力がみなぎる'],drum:['いくさ太鼓','仲間がそばにいるほど、攻撃が強い'],scarf:['一匹猫のマフラー','ひとりの時、攻撃 1.5倍で けがも軽い'],bath:['ぽかぽか床','こたつで休むと、寿命がもどる'],nine:['九つの命','寿命が残り少ないほど強い。攻撃 1.7倍']},BPN=5;
export const bp=(S,k)=>S.bp.includes(k);
const offer=S=>{if(S.bp.length+(S.bq||0)<BPN){S.bq=(S.bq||0)+1;S.bqt=3.2}};
function bpStep(S,dt,emit){if(!(S.bq>0)||S.e.length||S.m.some(e=>e.boss&&e.aw&&!(e.of>1)))return;S.bqt-=dt;if(S.bqt>0)return;const A=Object.keys(BP).filter(k=>!bp(S,k)&&(k!=='pack'||S.mg)),L=[...mix(A.filter(k=>!S.bs.includes(k))),...mix(A.filter(k=>S.bs.includes(k)))].slice(0,3);S.bs.push(...L);S.ph='wish';S.tm=20;S.wish={o:L,v:{},bp:1};S.dirty=1;emit({k:'bpo'})}
/* 働く設計図 */
function bpWork(S,dt,emit){S.ba=(S.ba||0)+dt;if(S.ba>=8){S.ba=0;if(bp(S,'saw'))gain(S,0,2);if(bp(S,'drill')){S.st[1]+=2;if(Math.random()<.3)S.st[3]++}}if(!S.e.length)return;const R=rad(S);
 if(bp(S,'thorn')){S.bh=(S.bh||0)+dt;if(S.bh>.6){S.bh=0;for(const e of S.e.slice())if(e.k!=='tako'&&Math.hypot(e.x,e.z)<R+1.6){strike(S,e,(.9+S.y*.25)*(1+S.rk*.15),emit);emit({k:'prick',x:e.x,z:e.z})}}}
 if(bp(S,'pit')&&S.time>(S.bi||0)){const e=S.e.find(e=>e.k!=='tako'&&e.k!=='bug'&&!e.out&&Math.hypot(e.x,e.z)<R+(e.k==='kai'?2.4:1.5));if(e){S.bi=S.time+40;emit({k:'pit',x:e.x,z:e.z});for(const q of S.e.slice())if(H2(q,e)<2.6){if(q.k==='kai'){q.st=Math.max(q.st||0,4.5);strike(S,q,q.mx*.05,emit,null,1)}else{q.sl=6;strike(S,q,5+S.y*2,emit,null,1)}}S.dirty=1}}
 if(bp(S,'cata')&&lv(S,CN)){S.bc=(S.bc||0)-dt;if(S.bc<=0){S.bc=8;if(S.b[0])shell(S,S.b[0],emit)}}}
export const DOOM={hunger:['はらぺこの街','食が尽き、猫たちは旅に出た'],cold:['こたつの消えた街','薪が尽き、雪にうもれた'],fire:['灰になった街','火の手が、街をのみこんだ'],tako:['海にのまれた街','大ダコが、街をさらった'],sick:['くしゃみの止まらない街','猫かぜが、街を静かにした'],storm:['嵐に消えた街','何もかも、風に飛ばされた'],raid:['踏みあらされた街','マモノの群れが、通りすぎた'],wolf:['狼の街','影の狼が、縄張りにした'],wipe:['だれもいない街','最後の一匹が、たおれた'],virus:['裏切りの街','残ったのは、うたがいだけだった'],kai:['踏みつぶされた街','大きな影が、すべてをこわしていった'],bug:['食いつくされた街','いなごの群れが、実りを奪った']};
export const FISH=[['アジ',5,30,'#8fc7e8'],['イワシ',4,30,'#9fb4d8'],['タイ',9,14,'#ff8f8f'],['イカ',8,12,'#ffe3ee'],['カニ',10,9,'#ff6a4d'],['フグ',7,9,'#ffe08a'],['マグロ',18,5,'#4f6fb8'],['クラゲ',2,7,'#c9b4ff'],['星の魚',26,2.2,'#fff3a0'],['湖のぬし',45,.8,'#ffb0d8'],['長ぐつ',0,5,'#8a7a6a'],['宝箱',0,4,'#ffc93d']];
export const EV={fire:['こげくさい匂いがする','施設のそばで待とう','火事だ！','燃える施設に水をかけよう'],tako:['湖に大きな影','湖のほとりへ集まろう','大ダコが来た！','近づいて毛玉を飛ばそう'],sick:['くしゃみをする猫がいる','施設のそばにいよう','猫かぜだ！','紫の施設を看病しよう'],storm:['空がうなっている','街のふちで土のうを積もう','嵐だ！','見張り塔と土のうが街を守る'],raid:['地ひびきがする','街へ、群れが向かっている','マモノの群れだ！','街を守ろう'],wolf:['遠ぼえが近づいてくる','街へ戻って守りをかためよう','影の狼だ！','近づいて追いはらおう'],bug:['羽音が近づいてくる','畑のそばで待とう','いなごの群れだ！','畑の群れをはらおう']};
/* 遺言。寿命が近づくと選べて、全員に見える */
export const WILL=['楽しかったニャ！','みんな、大好きだニャ','おなかいっぱいの夢、みるニャ','ひなたぼっこ、してくるニャー','ぼくのお魚、あげるニャ','もっと、なでてほしかったニャ','お星さまで、お昼寝するニャ','また遊んでニャ！'];
const ri=n=>Math.floor(Math.random()*n),pick=a=>a[ri(a.length)],rnd=(a,b)=>a+Math.random()*(b-a),mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]]}return a},clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),H2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const idx=(x,y)=>x<0||y<0||x>=N||y>=N?-1:y*N+x,px=i=>i%N-4,pz=i=>(i/N|0)-4,at=(x,z)=>idx(Math.round(x)+4,Math.round(z)+4);
export const nb=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)nb.push([idx(x+1,y),idx(x-1,y),idx(x,y+1),idx(x,y-1)].filter(i=>i>=0));
export const LAND=[28,36,44,52,60],rad=S=>Math.sqrt(LAND[S.ld]/3.14)+.45,land=(S,i)=>i>=0&&S.t[i].r<=S.ld;
export const edge=(S,i)=>land(S,i)&&(nb[i].length<4||nb[i].some(j=>!land(S,j)));
export const OLD=[[3.4,0],[-3.4,0],[1.7,-3.1],[-1.7,3.1],[-1.7,-3.1],[1.7,3.1]],isPlot=(x,z)=>OLD.some(q=>Math.hypot(q[0]-x,q[1]-z)<.85)||T.some(q=>Math.hypot(q.i[0]-x,q.i[1]-z)<1.05);
export function world(){const o=[];for(let i=0;i<N*N;i++)o.push([Math.hypot(px(i),pz(i))+Math.random()*.5,i]);o.sort((a,b)=>a[0]-b[0]);const t=Array.from({length:N*N},()=>({r:9,k:0}));let c=0,y=0;for(const[,i]of o){if(y>4)break;t[i].r=y;if(++c>=LAND[y])y++}
 for(let r=0,n=0;r<5;r++)for(const i of mix(t.map((q,i)=>i).filter(i=>t[i].r===r&&!isPlot(px(i),pz(i)))).slice(0,2))t[i].k=1+(n++%2);
 return{sd:1+ri(1e6),t,fc:T.map(()=>({l:0,g:[0,0,0,0],c:0,z:0,d:0,f:0,s:0,h:0,q:0,p:0,cd:0,w:0,wa:0})),m:[],zn:[],rel:{},bon:0,kl:0,ex:new Array(EX*EX).fill(0),pf:{},pc:{},ph:'lobby',y:0,tt:0,time:0,ld:0,rk:0,b:[],nx:[],q:[],gh:{},players:{},order:[],host:'',lin:{},pk:[],bp:[],bs:[],kv:(a=>[a[0],...mix([a[1],0])])(mix([1,2])),wish:null,e:[],w:[],mk:[],hd:[],fo:-1,see:0,fz:0,ev:null,evs:[],deck:[],pop:14,peak:14,food:45,wood:10,rf:0,lt:0,gen:0,id:1,log:[],gz:[],loss:{},sb:0,tm:0,st:[0,0,0,0,0,0,0,0,0],lb:0,key:{},dg:{},kn:0,kt:1e9,nd:[1,1,0,0,0,0,0,0,0],nw:-1,nt:20,mg:0,mc:0,ec:0,calm:0,bt:0,end:null,fs:{}}}
/* ---- 施設と資材 ---- */
export const yy=S=>Math.min(16,S.y*5/(YEARS-1));
/* 動ける猫がいなくなったら、そこで終わり */
function wiped(S,emit){if(S.ph!=='play')return;const v=S.vr&&S.vr.st,L=S.b.filter(o=>!vrOn(S,o));if(L.length||!S.vio)return;S.ph='end';S.end={win:0,why:v&&S.b.length?'virus':'wipe',r:S.rk,y:S.y+1};emit({k:'end'})}
/* 裏切り猫ウイルス: 本人が気づかないうちに進む。まわりには、ときどきせきが見える。
   発症すると操作がきかなくなり、仲間をおそう。診療所のワクチンで治すか、みんなで倒すかを選ぶ。放っておくと、うつる */
export const vrOn=(S,o)=>!!(S.vr&&S.vr.st&&o&&S.vr.ids.includes(o.id));
const VO=(S,id)=>{const o=S.b.find(b=>b.id===id);return o?{p:o.p,id:o.id,nm:o.nm,sk:o.sk,c:o.c,x:o.x,z:o.z}:{}};
const vrOff=(S,id)=>{if(!S.vr)return;S.vr.ids=S.vr.ids.filter(i=>i!==id);if(!S.vr.ids.length)S.vr=null;S.dirty=1};
function vrTurn(S,id,emit,sp){const o=S.b.find(b=>b.id===id);if(!o)return;o.f=null;o.a='';o.gl=null;o.th=0;o.vx=0;o.vh=170;o.life=Math.max(o.life,60);emit({k:'virus',...VO(S,id),sp:sp?1:0});S.dirty=1}
function virus(S,dt,emit){const v=S.vr;if(!v){if(S.y>1&&S.rk>1&&(S.vn||0)<2&&S.tt>15&&S.tt<80&&S.b.length>2&&S.time-(S.vt||0)>200&&Math.random()<dt*.0055){const H=S.b.filter(o=>o.p),L=S.b.filter(o=>o.life>80&&!(o.im>S.time)&&(H.length>1||!o.p));if(!L.length)return;const P=L.filter(o=>o.p),o=P.length&&Math.random()<.75?pick(P):pick(L);S.vr={st:0,ids:[o.id],t:rnd(28,42),ct:7,m:0,vt:{}};S.vn=(S.vn||0)+1;S.vt=S.time;S.dirty=1}return}
 v.ids=v.ids.filter(i=>S.b.some(b=>b.id===i));if(!v.ids.length){S.vr=null;S.dirty=1;if(v.st)emit({k:'vend',w:0});return}v.t-=dt;
 if(!v.st){v.ct-=dt;if(v.ct<=0){v.ct=rnd(6,9);emit({k:'cough',...VO(S,v.ids[0])})}if(v.t<=0&&!S.e.length&&!(S.ev&&S.ev.on)){v.st=1;v.t=95;v.tv=20;S.w=S.w.filter(w=>Math.hypot(w.x-sx(7),w.z-sz(7))>1.3);vrTurn(S,v.ids[0],emit)}return}
 if(!v.m){v.tv-=dt;const H=here(S).filter(p=>{const b=bodyOf(S,p);return!b||!vrOn(S,b)}),n=H.filter(p=>v.vt[p]);if(v.tv<=0||n.length&&n.length===H.length){const a=n.filter(p=>v.vt[p]===2).length;v.m=a>n.length-a?2:1;S.dirty=1;emit({k:'vdec',m:v.m})}}
 if(v.t<=0){v.t=60;const L=S.b.filter(b=>!v.ids.includes(b.id)&&!(b.im>S.time));if(L.length){const o=pick(L);v.ids.push(o.id);vrTurn(S,o.id,emit,1)}}}
export const lv=(S,t)=>S.fc[t].z?0:S.fc[t].l;
/* 共有の資材。0木 と 2食 は別の場所に数えている */
export const stk=(S,k)=>k===0?S.wood:k===2?S.food:S.st[k];
export const gain=(S,k,n)=>{if(k===0)S.wood=Math.min(999,S.wood+n);else if(k===2)S.food+=n;else S.st[k]+=n};
/* 土地の上に見える施設。建てはじめるまでは、ただの原っぱ */
export const known=(S,t)=>t===RK||S.fc[t].l>0||S.fc[t].c>0;
export const relics=S=>Object.keys(S.rel).length,inD=o=>o.x>100;
export const need=(S,t)=>{const l=S.fc[t].l;if(t===7)return l?null:pad([6,6],1);if(t===CN)return l>=3?null:pad(CC[l],HD.mat*(S.nm||1));if(t===RK)return l>=TOP?null:pad(RN[l],HD.mat*(1+l*HD.sl)*(S.nm||1));return l>=3?null:pad(FC[t][l],HD.mat*(S.nm||1)*(S.pk.includes('save')?.8:1))};
export const gneed=(S,o,g)=>{const l=o.eq[g];return l>=4?null:pad(GEAR[g].c[l],[1,.85,.7,.55][lv(S,2)]*(l?HD.gc:1)*(S.pk.includes('save')?.8:1))};
export const can=(S,n)=>!!n&&n.every((v,k)=>!v||stk(S,k)>=v);
export const keyOf=S=>{const k=KQ[S.fc[RK].l]||0;return k&&!S.key[k]?k:0},gate=S=>Math.max(0,(RQ[S.fc[RK].l]||0)-relics(S));
export const isOpen=(S,t)=>{const f=S.fc[t];return!f.z&&!(f.c>0)&&!!need(S,t)&&(t===RK?!(gate(S)||keyOf(S)):wanted(S,t))};
/* 工事の量。手を動かすか、指揮をとらないと、ほとんど進まない */
const bt=(S,t)=>t===7?6:t===CN?8+S.fc[CN].l*3:t===RK?18+S.fc[RK].l*3:12+S.fc[t].l*3;
const pay=(S,n)=>n.forEach((v,k)=>{if(v)gain(S,k,-v)});
/* 作る。どこにいても、材料があれば何からでも */
export function make(S,o,w,t,emit){if(w==='f'){if(!(t>=0&&t<9)||!isOpen(S,t))return false;const n=need(S,t);if(!can(S,n))return false;pay(S,n);const b=S.fc[t];b.c=b.ct=bt(S,t);if(t>6)S.w=S.w.filter(w=>Math.hypot(w.x-sx(t),w.z-sz(t))>1.3);o.v.make=(o.v.make||0)+2;if(t===RK&&b.l===TOP-1&&S.kt>1e8){S.kt=S.time+14;S.fin=1}emit({k:'ready',i:t,p:o.p,nm:o.nm});S.dirty=1;return true}
 if(!(t>=0&&t<8))return false;const n=gneed(S,o,t);if(!can(S,n))return false;pay(S,n);o.eq[t]++;S.mc=(S.mc||0)+1;if(t<3||o.p&&t<6&&o.eq[t]===1)o.wp=t;o.v.make=(o.v.make||0)+1;emit({k:'made',id:o.id,p:o.p,g:t,l:o.eq[t],x:o.x,z:o.z});S.dirty=1;return true}
/* 住人が次に作りたい物。遊ぶ人への案内にも、求められた時だけ使う */
export function target(S,o){const r=S.fc[RK].l,V=[],G=(g,l)=>{if(o.eq[g]<Math.min(4,l))V.push({w:'g',t:g,n:gneed(S,o,g)})},wp=armed(o)?o.wp:o.id%3,tw=1+Math.floor((r+1)/2.4);G(wp,1);if(V.length)return V[0];
 const F=[0,1,2,3,4,5].filter(t=>isOpen(S,t)).sort((a,b)=>S.fc[a].l-S.fc[b].l||(a*7+S.sd)%6-(b*7+S.sd)%6),sum=[0,1,2,3,4,5].reduce((a,t)=>a+S.fc[t].l,0);if(isOpen(S,7)&&S.vr&&S.vr.st&&S.vr.m===1)return{w:'f',t:7,n:need(S,7)};if(isOpen(S,CN))return{w:'f',t:CN,n:need(S,CN)};
 G(4,1);G(3,1);if(V.length)return V[0];G(wp,tw);G(6,tw-1);if(V.length&&(gate(S)||keyOf(S)||tw>o.eq[wp]+1||(o.id+r)%2))return V[0];
 if(F.length&&sum<Math.min(18,2+r*1.75))return{w:'f',t:F[0],n:need(S,F[0])};if(isOpen(S,RK))return{w:'f',t:RK,n:need(S,RK)};if(S.fc[RK].c>0&&F.length)return{w:'f',t:F[0],n:need(S,F[0])};G(wp,tw+1);G(6,tw);G(7,tw-1);G(4,tw-1);return V[0]||(F.length?{w:'f',t:F[0],n:need(S,F[0])}:null)}
export const has=(o,k)=>o&&o.tl&&o.tl.includes(k),pw=(S,o,k)=>has(o,k)?amt(k,S.lin[k]||1):0;
/* 最初の持ち物。能力の差はなく、あとから何でも作れる */
export const ROLE=[{n:'剣',d:'敵と戦う',ic:'g0',g:0},{n:'オノ',d:'木を切る',ic:'g3',g:3},{n:'ツルハシ',d:'石と星をほる',ic:'g4',g:4},{n:'つりざお',d:'魚を釣る',ic:'g5',g:5},{n:'弓',d:'遠くから射る',ic:'g1',g:1}];
const kit=(o,r)=>{o.eq=[0,0,0,0,0,0,0,0,0];o.wp=-1;const g=ROLE[r].g;o.eq[g]=1;o.wp=g};
/* ---- 猫 ---- */
export const here=S=>S.order.filter(p=>S.players[p]&&S.players[p].on),seats=S=>here(S).length>=5?4:3,bodyOf=(S,p)=>S.b.find(o=>o.p===p);
const NM=['モカ','きなこ','ソラ','トラ','こむぎ','ミケ','おはぎ','クロ','まめ','ルナ','むぎ','ポチ'];
export const kid=o=>o.age<12,old=o=>o.life<30;
export const luck=(S,h)=>[1,1,1.5,2][lv(S,0)]*(S.pk.includes('gene')?2:1)*(1+Math.min(1,h&&h.lu||0));
export function roll(S,h){const L=luck(S,h),r=Math.random();return r<ODDS[2]*L?3:r<(ODDS[1]+ODDS[2])*L?2:r<(ODDS[1]+ODDS[2])*L+ODDS[0]*Math.min(2,L)?1:0}
const spare=S=>{const c=[.1,.5,.2,.7,.4];S.b.forEach(b=>c[b.ro]++);return c.indexOf(Math.min(...c))};
export function born(S,p,h,emit,rr=0){S.gen++;const P=S.players[p],mate=pick(S.b.filter(b=>b.sk)),o={id:S.id++,p:p||'',nm:P?P.nm:pick(NM.filter(n=>!S.b.some(q=>q.nm===n))),c:P?P.c:5,gen:h?h.gen+1:1,tl:[],x:rnd(-1.3,1.3),z:.9+Math.random()*.5,dx:0,dz:0,age:h?0:18,a:'',f:null,cd:0,st:0,ro:P&&P.ro>=0?P.ro:h?h.ro:spare(S),v:{},pa:h?h.nm:'',ag:0,rr,gn:'',bf:0};if(h&&h.eq){o.eq=h.eq;o.wp=h.wp}else kit(o,o.ro);
 o.sk=h?[h.sk[0],mate?mate.sk[0]:h.sk[1]]:[P&&P.sk>=0?P.sk:ri(8),0];if(!h)o.sk[1]=o.sk[0];if(h&&P&&P.sk>=0&&!h.p)o.sk[0]=P.sk;if(h){o.x=sx(0)+rnd(-.3,.3);o.z=sz(0)+.85}
 if(h&&h.k){S.lin[h.k]=Math.min(LMAX,(S.lin[h.k]||1)+1+(rr===1?1:0));o.tl.push(h.k)}const w=mix(TK.filter(x=>!o.tl.includes(x)));while(o.tl.length<2)o.tl.push(w.pop());o.tl.forEach(k=>S.lin[k]=S.lin[k]||1);if(rr>=2){o.gn=rr===3?'all':pick(Object.keys(GEN));S.gz.push([o.nm,rr,o.gn])}
 o.max=o.life=LIFE*rnd(.94,1.06)+pw(S,o,'long')+(S.pk.includes('life')?25:0)+(rr===3?60:0)-(h?0:S.b.length*52);if(h&&bp(S,'ember'))o.bf=50;S.b.push(o);if(p){S.q=S.q.filter(x=>x!==p);delete S.gh[p]}emit({k:'born',p:o.p,id:o.id,h:h?h.k:'',l:h?S.lin[h.k]:0,from:h?h.nm:'',gen:o.gen,x:o.x,z:o.z,c:o.c,rr,gn:o.gn,nm:o.nm,sk:o.sk,wl:h&&h.wl>=0?h.wl:-1,f:h&&(S.bn=(S.bn||0)+1)===1?1:0,a:duo(S).filter(q=>q.id!==o.id)});return o}
/* その場面で話す2匹。よく運んだ猫から選ぶ */
const duo=S=>S.b.slice().sort((a,b)=>(b.v.make||0)-(a.v.make||0)).slice(0,2).map(o=>({nm:o.nm,sk:o.sk,c:o.c,id:o.id}));
export function die(S,o,emit,why){S.b=S.b.filter(x=>x!==o);const k=(S.lin[o.tl[0]]||1)>=(S.lin[o.tl[1]]||1)?o.tl[0]:o.tl[1];S.nx.push({p:o.p,eq:o.eq,wp:o.wp,ro:o.ro,k,tl:o.tl,gen:o.gen,nm:o.nm,c:o.c,sk:o.sk,id:o.id,s:0,w:BOX[0],f:BOX[1],a:0,q:0,lu:0,wl:o.wl>=0?o.wl:o.p?-1:ri(WILL.length)});S.dn=(S.dn||0)+1;S.log.push({nm:o.nm,c:o.c,k,gen:o.gen,rr:o.rr,v:o.v});
 if(o.p&&S.players[o.p]){const G_=inD(o)?terrain(S.sd).gates[dOf(o.x)]:o;S.gh[o.p]={x:G_.x,z:G_.z,dx:0,dz:0,cd:2,lu:0};S.q.push(o.p)}S.vio=o.hv&&S.time-o.hv<14?1:0;const e_=S.m.filter(e=>e.boss&&!e.dg&&e.aw&&!e.rg&&!e.rd).sort((a,b)=>H2(a,o)-H2(b,o))[0];if(o.hb&&S.time-o.hb<9&&e_&&H2(e_,o)<9){e_.rg=36;e_.rd=1;e_.of=0;emit({k:'rage',b:e_.k,x:e_.x,z:e_.z,nm:o.nm})}if(vrOn(S,o)){const z=S.vr.ids.length;vrOff(S,o.id);if(why==='beat'){const h=S.nx[S.nx.length-1];S.lin[h.k]=Math.max(1,(S.lin[h.k]||1)-2);S.pop=Math.max(2,S.pop*.88)}emit({k:'vend',w:why==='beat'?3:0,nm:o.nm,left:z-1})}emit({k:'die',p:o.p,id:o.id,nm:o.nm,c:o.c,x:o.x,z:o.z,why:why||'',sk:o.sk,wl:S.nx[S.nx.length-1].wl,f:S.dn===1?1:0,a:duo(S)})}
/* 次の命: 0箱を用意する 1温める 2開ける。放っておいても進むが、とても遅い */
export const BOX=[4,10],BS=['箱を用意する','箱を温める','箱を開ける'],cur=S=>S.nx.find(h=>h.p)||S.nx[0];
export const boxP=h=>h.s===0?.25*(1-(h.w/BOX[0]+h.f/BOX[1])/2):h.s===1?.25+.6*h.q:.85+.15*h.q;
const bx=S=>[1,1,1.25,1.55][lv(S,0)]*(S.pk.includes('box')?1.35:1);
function boxStep(S,dt,emit){if(S.b.length<2)dt*=1.8;const c=cur(S);for(const h of[...S.nx]){h.a+=dt*(h===c?1:.6);if(h.s===0){if(h.a>2&&(h.w>0||h.f>0)&&S.wood>=BOX[0]&&S.food>=BOX[1]+4){S.wood-=BOX[0];S.food-=BOX[1];h.w=h.f=0}if(h.w<=0&&h.f<=0||h.a>34){h.s=1;h.a=h.q=0;S.dirty=1;emit({k:'boxs',s:1,p:h.p,nm:h.nm})}}else if(h.s===1){const n=S.b.filter(o=>Math.hypot(o.x-sx(0),o.z-sz(0))<1.5).length;h.q+=dt*bx(S)*(1/72+(h===c?Math.min(3,n)*.0042:0));if(h.q>=1){h.s=2;h.a=h.q=0;h.rr=roll(S,h);S.dirty=1;emit({k:'boxs',s:2,p:h.p,nm:h.nm})}}else{h.q+=dt/14;if(h.q>=1){S.nx=S.nx.filter(x=>x!==h);if(h.rr>=2)S.fz=3.4;born(S,h.p&&S.q.includes(h.p)?h.p:S.q[0]||'',h,emit,h.rr);S.dirty=1}}}}
export function fill(S,emit){if(S.ph==='lobby'||S.ph==='end')return;const H=here(S);for(const o of S.b)if(o.p&&!H.includes(o.p)){o.p='';o.c=5}S.q=S.q.filter(p=>H.includes(p)&&!bodyOf(S,p));for(const k in S.gh)if(!H.includes(k)||bodyOf(S,k))delete S.gh[k];for(const p of H)if(!bodyOf(S,p)&&!S.q.includes(p))S.q.push(p);
 // 待っている人がいるのに住人が動かしている体があれば、すぐに代わる
 const w=S.q.length-S.nx.length;if(w>0)S.b.filter(o=>!o.p).slice(0,w).forEach(o=>{const p=S.q.shift(),P=S.players[p];o.p=p;o.c=P.c;o.nm=P.nm;if(P.sk>=0)o.sk=[P.sk,o.sk[0]];if(P.ro>=0)o.ro=P.ro;o.age=Math.min(o.age,16);o.life=Math.max(o.life,90);o.max=Math.max(o.max,o.life);delete S.gh[p];emit({k:'born',p,id:o.id,h:'',l:0,from:'',gen:o.gen,x:o.x,z:o.z,c:o.c,rr:0,nm:o.nm,sk:o.sk})});
 while(S.b.length+S.nx.length<seats(S)){const p=S.q[0];born(S,p||'',null,emit)}
 for(const p of S.q)if(!S.gh[p])S.gh[p]={x:rnd(-1,1),z:2,dx:0,dz:0,cd:1,lu:0}}
/* はじまる前の会話と相談の時間。世界は止まっていて、全員が準備よしなら早く始まる */
export const PREP=60;
function prepEnd(S,emit){const H=here(S),c=[0,0,0,0,0];H.forEach(p=>{const r=S.players[p].ro;if(r>=0)c[r]++});const least=()=>{let m=4;for(const r of[0,1,2,3])if(c[r]<c[m])m=r;c[m]++;return m};for(const p of H)if(!(S.players[p].ro>=0))S.players[p].ro=least();for(const o of S.b){o.ro=o.p?S.players[o.p].ro:least();kit(o,o.ro)}S.ph='play';S.rdy=null;S.dirty=1;emit({k:'start'})}
export function begin(S,emit,prep){S.ph=prep?'prep':'play';S.tm=PREP;S.rdy={};S.q=[...here(S)];S.fc[0].l=S.fc[1].l=1;S.fc[1].w=2;S.fc[1].cd=20;S.st[1]=6;crew(S);S.deck=mix(DECK);for(let i=0;i<24;i++)wild(S);for(let i=0;i<125;i++)wild(S,1);for(let i=0;i<8;i++){const q=chest(S);if(q)for(let k=0;k<2;k++)mob(S,[q[0]+(k?1:-1),q[1],q[2]])}lairs(S);for(let i=0;i<64;i++)mob(S);for(let i=0;i<3;i++)hide(S);plan(S);fill(S,emit);tally(S);S.pop=14;emit({k:'year',y:0})}
/* 人数で有利不利が出ないよう、資材の量を年ごとに合わせる */
function crew(S){S.nm=[1,.92,.98,.97,1.02,1.22][Math.min(5,here(S).length)]}
const DECK=['raid','wolf','tako','raid','bug','fire'];
function plan(S){const y=S.y,nx=()=>{if(!S.deck.length)S.deck=mix(DECK);let k=S.deck.pop();if(y===0&&(k==='tako'||k==='fire')){S.deck.unshift(k);return nx()}return k};S.evs=S.y===0?[[rnd(86,98),nx()]]:y%3===2?[[rnd(44,60),nx()]]:[[rnd(20,32),nx()],[rnd(72,86),nx()]]}
const nearB=(S,x,z,r)=>S.b.some(o=>Math.hypot(o.x-x,o.z-z)<r);
const canPut=(S,x,z)=>Math.hypot(x,z)>rad(S)+.35;
function wild(S,far){const L=terrain(S.sd);for(let k=0;k<14;k++){let x,z,t=1;if(far){[x,z,t]=pick(L.free)}else{const a=rnd(0,6.28),q=rnd(rad(S)+.4,11);x=Math.round(Math.cos(a)*q);z=Math.round(Math.sin(a)*q);t=ter(S.sd,x,z)}if(!t||!canPut(S,x,z)||S.w.some(w=>Math.hypot(w.x-x,w.z-z)<.9)||!far&&S.time&&nearB(S,x,z,2)||L.lairs.some(l=>Math.hypot(l.x-x,l.z-z)<2))continue;const u=Math.random();let K=t===1?(u<.48?0:u<.86?1:2):t===2?(u<.55?0:u<.72?2:3):t===3?(u<.45?1:3):t===4?(u<.5?1:u<.92?3:2):(u<.35?0:u<.55?2:3);if(!far){const c=[0,1,2].map(k=>S.w.filter(w=>w.k===k&&Math.hypot(w.x,w.z)<11).length);if(c[0]<7)K=0;else if(c[1]<6)K=1;else if(c[2]<2)K=2}S.w.push({id:S.id++,x,z,k:K,hp:NODE[K][1]});return}}
const calm_=(S,q,r)=>!terrain(S.sd).lairs.some(l=>Math.hypot(l.x-q[0],l.z-q[1])<r);
function chest(S){const L=terrain(S.sd).free.filter(q=>q[2]>1&&Math.hypot(q[0],q[1])>13&&calm_(S,q,5)&&!S.w.some(w=>Math.hypot(w.x-q[0],w.z-q[1])<(w.k===4?4:.8))&&!nearB(S,q[0],q[1],6));if(L.length){const q=pick(L);S.w.push({id:S.id++,x:q[0],z:q[1],k:4,hp:2});return q}}
/* 地面の下の宝。見守り中の猫にだけ見える */
function hide(S){const L=terrain(S.sd).free.filter(q=>{const r=Math.hypot(q[0],q[1]);return r>6.5&&r<24&&calm_(S,q,4.5)&&!S.hd.some(h=>Math.hypot(h.x-q[0],h.z-q[1])<4)&&!S.w.some(w=>w.x===q[0]&&w.z===q[1])});if(L.length){const q=pick(L);S.hd.push({id:S.id++,x:q[0],z:q[1]})}}
/* 野の敵: 縄張りに入ると気づいて追ってくる。遠くへ逃げれば帰る */
export const MOB={slime:[2.2,.95,6,1.5],boar:[4,1.35,10,2.1],yeti:[6,1.0,13,2.6],mummy:[4.5,1.1,10,2.2],shroom:[3.2,0,9,3],crys:[5,0,0,0]};
const BM=[0,'slime','boar','yeti','mummy','shroom'];
function mob(S,at_){const L=at_?[at_]:terrain(S.sd).free.filter(q=>Math.hypot(q[0],q[1])>(q[2]===1?rad(S)+1.6:rad(S)+3)&&calm_(S,q,4.4)&&!nearB(S,q[0],q[1],5.5)&&!S.m.some(e=>Math.hypot(e.x-q[0],e.z-q[1])<1.6));if(!L.length)return;const q=pick(L),k=BM[q[2]],M=MOB[k],R_=Math.hypot(q[0],q[1]),big=!at_&&S.time>20&&Math.random()<.05+R_*.0045+S.y*.012?1:0,hp=M[0]*HD.mob*(1+yy(S)*.17+Math.max(0,R_-10)*.022)*(big?3.2:1);S.m.push({id:S.id++,k,big,x:q[0]+rnd(-.3,.3),z:q[1]+rnd(-.3,.3),hx:q[0],hz:q[1],hp,mx:hp,cd:rnd(1,3),wx:q[0],wz:q[1]})}
function lairs(S){for(const l of terrain(S.sd).lairs)S.m.push({id:S.id++,k:l.k,boss:1,x:l.x,z:l.z,hx:l.x,hz:l.z,hp:46,mx:46,cd:2,n:0})}
const zone=(S,x,z,r,t,d,k)=>{if(ter(S.sd,x,z))S.zn.push({x:R1(x),z:R1(z),r,t,m:t,d,k})},R1=v=>Math.round(v*100)/100;
function wilds(S,dt,emit){for(const e of S.m){e.hit=Math.max(0,(e.hit||0)-dt);e.cd-=dt;const sl=e.sl>0?.25:1;e.sl=Math.max(0,(e.sl||0)-dt);let t=null,d=1e9;for(const o of S.b){const q=Math.hypot(o.x-e.x,o.z-e.z);if(q<d){d=q;t=o}}const hd=Math.hypot(e.x-e.hx,e.z-e.hz),go=(x,z,v,r)=>{const l=Math.hypot(x-e.x,z-e.z);if(l>r){const X=e.x+(x-e.x)/l*v*sl*dt,Z=e.z+(z-e.z)/l*v*sl*dt;if(ter(S.sd,X,Z)&&!shut_(S,X,Z)&&Math.hypot(X,Z)>rad(S)+.7){e.x=X;e.z=Z}}};
  if(e.k==='crys')continue;if(e.boss){boss(S,e,t,d,dt,emit,go);continue}const M=MOB[e.k];
  if(t&&d<M[3]+(e.an?1.6:0)&&hd<(e.dg?8:5.5)){if(!e.an){e.an=1;emit({k:'notice',x:e.x,z:e.z})}if(e.k==='shroom'){if(e.cd<=0){e.cd=3;zone(S,t.x,t.z,.62,1.25,M[2],'spore');emit({k:'lob',x:e.x,z:e.z,tx:t.x,tz:t.z})}}else{if(e.w>0){e.w-=dt;if(e.w<=0){emit({k:'bite',x:e.x,z:e.z});for(const o of S.b)if(Math.hypot(o.x-e.x,o.z-e.z)<(e.k==='yeti'?.95:.72)*(e.big?1.35:1))hurt(S,o,M[2]*(e.big?1.5:1),emit);e.cd=1.7}}else{go(t.x,t.z,M[1],.5);if(d<.62&&e.cd<=0)e.w=e.k==='yeti'?.65:.42}}}
  else{e.an=0;e.w=0;if(hd>3){go(e.hx,e.hz,1.3,.2)}else{if(e.cd<=-1){e.cd=rnd(1.5,4);e.wx=e.hx+rnd(-1.4,1.4);e.wz=e.hz+rnd(-1.4,1.4)}go(e.wx,e.wz,M[1]*.4,.15)}if(hd<1&&e.hp<e.mx)e.hp=Math.min(e.mx,e.hp+dt*.5)}}
 for(const z of S.zn){z.t-=dt;if(z.t<=0){emit({k:'blast',x:z.x,z:z.z,r:z.r,w:z.k});for(const o of S.b)if(Math.hypot(o.x-z.x,o.z-z.z)<z.r+.08){if(z.k!=='spore')o.hb=S.time;hurt(S,o,z.k==='spore'?z.d:z.d*(S.m.some(e=>e.rg>0)?1:1.4),emit)}}}S.zn=S.zn.filter(z=>z.t>0);
 S.mt=(S.mt||0)+dt;if(S.mt>1.8){S.mt=0;const n=S.m.filter(e=>!e.boss&&!e.dg).length;if(n<76){mob(S);S.dirty=1}if(S.w.filter(w=>w.k===4).length<7&&Math.random()<.3){chest(S);S.dirty=1}}
 for(const o of[...S.b,...Object.values(S.gh)]){const G=o.lu!==undefined,a=Math.floor((o.x+H_+2)/4),b=Math.floor((o.z+H_+2)/4),n=G?2:1;for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const X=a+i,Z=b+j;if(X>=0&&Z>=0&&X<EX&&Z<EX&&Math.hypot((X*4-H_)-o.x,(Z*4-H_)-o.z)<(G?6.4:4.6)&&!S.ex[Z*EX+X]){S.ex[Z*EX+X]=1;S.dirty=1}}}}
/* 主: 近づくと目ざめる。赤い輪が満ちる前に、輪の外へ出ればよけられる */
function boss(S,e,t,d,dt,emit,go){if(e.rg>0){e.rg-=dt;e.of=0;const m=liv(S).sort((a,b)=>sd_(e,a)-sd_(e,b))[0],cl=t&&d<3.4,X=cl?t.x:m===undefined?0:sx(m),Z=cl?t.z:m===undefined?0:sz(m),l=Math.hypot(X-e.x,Z-e.z);if(e.rg<=0){e.aw=0;S.dirty=1;emit({k:'calm',b:e.k});return}if(!(e.wt>0)&&!(e.mv>0)&&l>1.5){const v=(Math.hypot(e.x,e.z)>9?2.3:1.1)*dt;e.x+=(X-e.x)/l*v;e.z+=(Z-e.z)/l*v;if(l>4)return}if(!cl&&m!==undefined&&l<2&&e.cd<=0){e.cd=3.4;emit({k:'cast',x:e.x,z:e.z,b:e.k});zone(S,e.x,e.z,1.6,1.1,13,'slam');wreck(S,m,1.5,'wolf',emit);return}}const on=e.rg>0||t&&Math.hypot(t.x-e.hx,t.z-e.hz)<5.2;if(!on){e.of=(e.of||0)+dt;if(e.of>4){if(e.aw){e.aw=0;S.dirty=1}e.hp=Math.min(e.mx,e.hp+dt*5);go(e.hx,e.hz,1.2,.1)}return}e.of=0;if(!e.aw){e.aw=1;const n=S.b.filter(o=>Math.hypot(o.x-e.x,o.z-e.z)<9).length,m=(e.dg?HD.grd*(70+DTIER[e.dg]*62):HD.boss*(80+S.kl*62))*(1+.45*Math.max(0,n-1));e.hp=m*e.hp/e.mx;e.mx=m;e.cd=1.4;emit({k:'wake',b:e.k,dg:e.dg||0,x:e.x,z:e.z});S.dirty=1}
 if(e.mv>0){e.mv-=dt;const v=7;e.x+=e.vx*v*dt;e.z+=e.vz*v*dt;const l=Math.hypot(e.x-e.hx,e.z-e.hz);if(!(e.rg>0)&&l>4||!ter(S.sd,e.x,e.z)||shut_(S,e.x,e.z)){e.mv=0;e.x-=e.vx*v*dt;e.z-=e.vz*v*dt}return}if(e.wt>0){e.wt-=dt;if(e.wt<=0&&e.ch){e.mv=.55;e.ch=0}return}
 if(!t)return;go(t.x,t.z,.75,1.3);if(e.cd>0)return;e.n++;const low=e.hp<e.mx*.5,k=e.n%3,a=Math.atan2(t.z-e.z,t.x-e.x);e.cd=low?2.5:3.2;emit({k:'cast',x:e.x,z:e.z,b:e.k});
 const slam=()=>{zone(S,e.x,e.z,1.55,1.15,15,'slam');if(low)for(let i=0;i<6;i++)zone(S,e.x+Math.cos(i*1.047)*2.5,e.z+Math.sin(i*1.047)*2.5,.6,1.75,12,'slam');e.wt=1.2},rush=()=>{e.vx=Math.cos(a);e.vz=Math.sin(a);for(let i=1;i<6;i++)zone(S,e.x+e.vx*i*.75,e.z+e.vz*i*.75,.62,.95+i*.07,15,'rush');e.wt=.95;e.ch=1},rain=(n,w)=>{for(const o of S.b)if(Math.hypot(o.x-e.x,o.z-e.z)<6.5)zone(S,o.x,o.z,.7,1.25,12,w);for(let i=0;i<n;i++){const q=rnd(0,6.28),l=rnd(1,3.6);zone(S,e.x+Math.cos(q)*l,e.z+Math.sin(q)*l,.62,1.2+i*.1,12,w)}},fan=(n,w)=>{for(let i=0;i<n;i++)for(let j=1;j<5;j++)zone(S,e.x+Math.cos(a+(i-(n-1)/2)*.62)*j*.95,e.z+Math.sin(a+(i-(n-1)/2)*.62)*j*.95,.46,.75+j*.17,12,w)};
 if(e.k==='guard'){const w=['','thorn','thorn','ice','sand','poison'][e.dg];[slam,()=>fan(low?5:3,w),()=>rain(low?8:5,w),rush][e.n%(1+Math.min(3,1+DTIER[e.dg]))]()}if(e.k==='stag')[rush,slam,()=>{rush();if(low)rain(3,'thorn')}][k]();if(e.k==='golem')[slam,()=>rain(low?8:5,'ice'),()=>{for(let i=0;i<9;i++)zone(S,e.x+Math.cos(i*.698)*(low?1.9:2.6),e.z+Math.sin(i*.698)*(low?1.9:2.6),.62,1.35,13,'ice')}][k]();if(e.k==='scorp')[()=>fan(low?5:3,'sand'),rush,slam][k]();if(e.k==='toad')[()=>rain(low?9:6,'poison'),()=>{zone(S,t.x,t.z,1.35,1.3,15,'slam');e.jx=t.x;e.jz=t.z;const l=Math.hypot(t.x-e.x,t.z-e.z)||1;e.vx=(t.x-e.x)/l/7*Math.min(l,3.4)/.55;e.vz=(t.z-e.z)/l/7*Math.min(l,3.4)/.55;e.wt=.75;e.ch=1},()=>fan(low?5:3,'poison')][k]()}
export function tally(S){const l=[0,1,2,3,4,5].map(t=>S.fc[t].f>0||S.fc[t].s>0?0:lv(S,t));S.rf=.25+(S.rk>=2?.35:0)+HD.rf*[0,1,1.7,2.4][l[1]]*(S.pk.includes('farm')?1.5:1);S.lamp=[0,2,4.5,8][l[3]]*1.25*(S.pk.includes('guard')?1.5:1);S.lt=12+l.reduce((a,b)=>a+b*4.5,0)+S.rk*6+S.bon}
const winter=S=>S.tt>=SEA[2];
export const eat=S=>S.pop*HD.eat,burn=S=>S.pop*HD.burn*(1+yy(S)*.09)*(S.y===0?.35:1)*(S.pk.includes('wood')?.7:1)*(S.rel.golem?.7:1)*[1,.8,.6,.4][lv(S,4)];
/* いま何があぶないか。いちばん急ぐ物をひとつ。冬の木は秋の前から分かる */
export const winNeed=S=>Math.ceil(burn(S)*1.15*(S.wn?Math.max(0,YT-S.tt):YT-SEA[2]));
export function pinch(S){if(S.ph!=='play')return null;const F=S.rf*(S.wn?.45:1)-eat(S),sf=F<0?S.food/-F:999,L=[];
 if(S.wn){const s=S.wood/burn(S),left=YT-S.tt;if(S.wood<=0)L.push({p:9,k:'w',t:'寒さで、猫がへっている！',s:'木がない',red:1});else if(s<left)L.push({p:7,k:'w',t:`あと${Math.ceil(s)}秒で、木がなくなる`,s:`春まで${Math.ceil(left)}秒`,red:1})}
 else if(S.tt>45){const n=winNeed(S),d=SEA[2]-S.tt;if(S.wood<n)L.push({p:d<30?6:3,k:'w',t:'冬の木が足りない',s:`木 ${Math.floor(S.wood)}/${n}　冬まで${Math.ceil(d)}秒`,red:d<30?1:0,a:S.wood/n})}
 if(S.food<=0)L.push({p:8.5,k:'f',t:'空腹で、猫がへっている！',s:'食べ物がない',red:1});else if(sf<30)L.push({p:sf<15?7.5:4,k:'f',t:`あと${Math.ceil(sf)}秒で、食べ物がなくなる`,s:'',red:sf<15?1:0});
 return L.sort((a,b)=>b.p-a.p)[0]||null}
function lose(S,n,why,emit){if(S.ph!=='play')return;if(S.rel.toad&&(why==='sick'||why==='bug'))n*=.5;if(why==='sick')n*=[1,.9,.65,.4][lv(S,1)];n=Math.min(n*HD.d,S.pop);S.pop-=n;S.tot=S.tot||{};S.tot[why]=(S.tot[why]||0)+n;S.loss[why]=(S.loss[why]||0)*1+n;S.rec=S.rec||{};S.rec[why]=(S.rec[why]||0)+n;if(S.pop<1){S.pop=0;S.ph='end';const L=Object.entries(S.rec),mx=Math.max(...L.map(q=>q[1])),W=L.filter(q=>q[1]>mx*.3);let z=Math.random()*W.reduce((a,q)=>a+q[1],0),c=W[0][0];for(const q of W){c=q[0];if((z-=q[1])<0)break}S.end={win:0,why:c,r:S.rk,y:S.y+1,ty:c==='kai'?S.kv[Math.max(0,S.kn-1)%3]:-1};emit({k:'end'})}}
/* ---- 施設を使う ---- */
export const crop=(S,o)=>Math.round((13+8*lv(S,1)+pw(S,o,'farm'))*(S.pk.includes('farm')?1.5:1)*(S.rk>=1?1.2:1));
/* 畑はほうっておいても育つ。実ったら収穫できる */
export function use(S,t,o){const b=S.fc[t];if(t!==1&&t!==7&&t!==CN||!b.l||b.z||b.f>0)return null;if(t===CN)return S.e.length?{l:'弾をこめて、撃つ！',n:[1,8,7,6][b.l],ic:'ham',hot:1}:null;if(t===1)return b.w===3?{l:'収穫！',n:2,ic:'crop',hot:1,sub:`食+${o?crop(S,o):''}`}:null;return b.cd>0||o&&o.vx?null:{l:'ワクチンを作る',n:6,f:8,ic:'heart',sub:'食8'}}
export const short=(S,o,u)=>u.f>S.food?['食',Math.ceil(u.f-S.food)]:null;
function work(S,o,t,emit){const b=S.fc[t],u=use(S,t,o);if(!u||short(S,o,u))return;b.p+=(gn(o,'hand')?3:1)*(o.bf>0?1.4:1)/u.n;o.v.use=(o.v.use||0)+.4;emit({k:'a',a:'work',id:o.id,x:o.x,z:o.z,i:t,ic:u.ic});if(b.p<.999)return;b.p=0;let tx='';if(u.f)S.food-=u.f;if(t===CN){shell(S,o,emit);return}if(t===1){const n=crop(S,o);S.food+=n;b.w=2;b.cd=30;tx=`食+${n}`;if(bp(S,'mush')){S.st[4]+=3;S.st[8]+=2;tx+=' ジェル+3 胞子+2'}}else{o.vx=1;b.cd=3;tx='ワクチンができた！'}
 emit({k:'work',id:o.id,p:o.p,i:t,tx,ic:u.ic,w:b.w});S.dirty=1}
/* ---- 触れる物。いちばん近くて大事な物をひとつ ---- */
export const NODE=[['木を切る',3,0,4],['石を割る',3,1,4],['実をつむ',2,2,8],['星を割る',5,3,3],['開ける！',2,-1,0]];
const sd_=(o,t)=>Math.hypot(sx(t)-o.x,sz(t)-o.z);
export function nearF(S,o,r,f){let m=-1,d=r;for(let t=0;t<9;t++)if(f(S.fc[t],t)){const e=sd_(o,t)-(t===RK?.45:0);if(e<d){d=e;m=t}}return m}
/* 武器ごとの間合い、強さ、間隔。何も持っていなければ毛玉を飛ばす */
const WP=[[1.75,1.3,.42],[4.3,.95,.52],[1.7,2.7,.98]],TM=[0,1,1.6,2.35,3.2];
export const armed=o=>o.wp>=0&&o.wp<3;
export const wep=o=>{const l=o.wp>=0?o.eq[o.wp]:0;if(l&&o.wp>2)return o.wp===5?{i:5,r:3.3,d:.55*TM[l],cd:.6}:{i:o.wp,r:1.7,d:(o.wp===MG?.5:.9)*TM[l],cd:.46};if(!l)return{i:-1,r:2,d:.75+(o.eq[3]||o.eq[4]?.2:0),cd:.44};const w=WP[o.wp];return{i:o.wp,r:w[0],d:w[1]*TM[l],cd:w[2]}};
/* 道具ごとの得意な相手 */
const KEEN={shroom:3,mummy:4,scorp:4,golem:4,guard:4,crys:4},keen=(o,e)=>KEEN[e.k]===o.wp?1.9:1;
const foe=(S,o,r)=>{let m=null,d=1e9;for(const e of[...S.e,...S.m]){const q=H2(e,o),l=e.k==='tako'||e.k==='kai'?r+1.6:e.boss?r+.9:r;if(q<l&&q<d){d=q;m=e}}return m};
/* 連れて歩ける猫の数 */
export const cap=(S,o)=>Math.min(Math.max(3,Math.floor(S.pop/3)),7+(gn(o,'hand')?3:0)+(bp(S,'pack')?5:0));
/* 手に持っている道具が、その物に合っているか */
export const fit=(o,k,ai)=>!!ai||(k===0?o.wp===3:k===1||k===3?o.wp===4:true);
export function ctx(S,o,ai){if(!o)return null;let i;const vi=S.vr&&S.vr.st,W_=wep(o);if(vi&&vrOn(S,o)){if(!ai)return{k:'resist',l:'あらがう',sub:'画面をタップ',hot:1};const q=S.b.filter(b=>!vrOn(S,b)&&H2(b,o)<1.5).sort((a,b)=>H2(a,o)-H2(b,o))[0];return q?{k:'claw',l:'ひっかく',e:q.id}:{k:'none',l:''}}
 const tg=ai?null:o.tg,F=tg&&tg.i!==undefined,sh=shore(S,o)[0],fi=(ai||o.wp===5)&&sh&&sh[2]>.02&&{k:'fish',l:'釣る'},cut=w=>w.k===3&&(ai?!o.eq[4]:o.wp!==4)?{k:'no',l:'かたい！',sub:'ツルハシなら',w:w.id}:{k:'chop',l:NODE[w.k][0],w:w.id,sub:fit(o,w.k,ai)?'':`${w.k?'ツルハシ':'オノ'}なら早い`};let w=null,d=1.05;for(const q of S.w){const e=H2(q,o);if(e<d){d=e;w=q}}
 // タップした相手がいれば、それを先に
 if(tg&&!o.f){if(tg.f&&fi)return fi;const q=tg.w&&S.w.find(q=>q.id===tg.w);if(q&&H2(q,o)<1.2)return cut(q)}
 let e=foe(S,o,W_.r);if(tg&&tg.e){const q=S.e.find(q=>q.id===tg.e)||S.m.find(q=>q.id===tg.e);if(q&&H2(q,o)<W_.r+(q.k==='tako'||q.k==='kai'?1.6:q.boss?.9:.15))e=q}if(S.e.length&&sd_(o,CN)<1.25&&!(tg&&tg.e)&&use(S,CN,o))return{k:'use',l:'弾をこめて、撃つ！',i:CN,hot:1};
 // メガホン: 街の猫を呼び、そろったら号令をかける
 if(!o.f&&(ai?o.eq[MG]&&!e&&nearF(S,o,2.1,b=>b.c>0)>=0&&(o.sq||0)<cap(S,o):o.wp===MG&&!F&&!(tg&&tg.g)))return(o.sq||0)<cap(S,o)?{k:'call',l:'猫を呼ぶ',sub:`${o.sq||0}/${cap(S,o)}匹`,hot:1}:{k:'go',l:'いけーっ！',sub:`${o.sq}匹`,hot:1};
 if(!ai&&!F&&!(tg&&!tg.p)){const q=poiAt(S,o);if(q)return q}
 {const g=!ai||o.gl&&/enter|exit/.test(o.gl.k)?door(S,o):null;if(g&&(!tg||tg.g)&&!(e&&(e.an||e.aw)))return g}
 const hit=e&&{k:'hit',l:['切る！','射る！','たたく！','たたく！','たたく！','たたく！'][W_.i]||'毛玉！',e:e.id,hot:1};if(!ai&&!tg&&!o.f&&!(e&&(e.an||e.aw||S.e.includes(e)))){if(o.wp===5&&fi)return fi;if(w&&(o.wp===3&&w.k===0||o.wp===4&&(w.k===1||w.k===3)))return cut(w)}if(hit&&!F&&(tg&&tg.e||!w||e.an||e.aw||H2(e,o)<2||S.e.includes(e)))return hit;
 if((i=nearF(S,o,1.4,b=>b.f>0))>=0)return{k:'water',l:'水をかける',i,hot:1};if(o.f)return o.f.b>0?{k:'pull',l:'引け！',hot:1}:{k:'wait',l:'待つ…'};
 if(vi&&S.vr.m!==2&&!o.vx&&sd_(o,7)<1.25){if(S.fc[7].c>0)return{k:'help',l:'手伝う',i:7,hot:1};const u=use(S,7,o);if(u&&!short(S,o,u))return{k:'use',l:u.l,sub:u.sub,i:7,hot:1}}
 if(vi){const q=S.b.filter(b=>vrOn(S,b)&&H2(b,o)<(S.vr.m===2?Math.max(1.75,W_.r):1.6)).sort((a,b)=>H2(a,o)-H2(b,o))[0];if(q)return o.vx?{k:'vax',l:'ワクチン！',sub:q.nm,e:q.id,hot:1}:S.vr.m===2?{k:'beat',l:'止める！',sub:'裏切り猫',e:q.id,hot:1}:{k:'hold',l:'おさえる',sub:'少し止まる',e:q.id,hot:1}}
 if((i=nearF(S,o,1.2,b=>b.z>0))>=0)return{k:'fix',l:'直す',i};const h=cur(S);if(h&&h.s>0&&sd_(o,0)<1.45)return{k:'box'+h.s,l:h.s===1?'温める':'開ける！',sub:`${h.nm}の次の命`,i:0,hot:1};
 if(w&&!F)return cut(w);
 for(const t of[1,7]){const u=sd_(o,t)<1.15&&use(S,t,o);if(u&&!short(S,o,u))return{k:'use',l:u.l,sub:u.sub,i:t,hot:u.hot}}if((i=nearF(S,o,1.2,b=>b.c>0))>=0)return{k:'help',l:'手伝う',i};
 if(fi&&!F)return fi;if(o.vx&&!vi){const q=S.b.filter(b=>b!==o&&!(b.im>S.time)&&H2(b,o)<1.2)[0];if(q)return{k:'vax',l:'ワクチン',sub:q.nm,e:q.id}}return hit||{k:'none',l:''}}
/* 海に面した向き */
export function shore(S,o){if(inD(o))return[];const L=[],x=Math.round(o.x),y=Math.round(o.z);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(!ter(S.sd,x+a,y+b))L.push([a,b,(o.x-x)*a+(o.z-y)*b]);return L.sort((p,q)=>q[2]-p[2])}
/* 見守り中にできること: 見つける、知らせる、空を読む、応援する。急がなくていい */
export const markName=(S,q)=>q.boss?BOSS[q.k][0].split(' ')[0]:q.hp!==undefined&&q.hx!==undefined?'敵の群れ':q.k===4?'宝箱':q.k===3?'星のかけら':'宝';
export function gctx(S,g){if(!g)return null;if(g.cd>0)return{k:'cd',l:`${Math.ceil(g.cd)}秒`};let m=null,d=1.3;for(const h of S.hd){const e=H2(h,g);if(e<d){d=e;m={k:'dig',l:'照らす',sub:'土の下に何かある',e:h.id,hot:1}}}if(m)return m;d=1.8;const un=q=>!S.mk.some(k=>k.id===q.id||Math.hypot(k.x-q.x,k.z-q.z)<1.6);for(const q of[...S.w.filter(w=>w.k>=3),...S.m.filter(e=>!e.of||!e.aw)]){const e=H2(q,g);if(e<d&&un(q)){d=e;m={k:'mark',l:'照らす',sub:markName(S,q),e:q.id}}}if(m)return m;const h=cur(S);if(h&&h.s>0&&sd_(g,0)<1.9)return{k:'glow',l:'話しかける',sub:'箱の中へ',i:0};const b=S.b.filter(o=>!(o.bf>1)).sort((a,b)=>H2(a,g)-H2(b,g))[0];if(b&&H2(b,g)<1.5)return{k:'cheer',l:'応援する',sub:b.nm,e:b.id};if(!(S.see>0))return{k:'read',l:'空を読む',sub:'次の災いがわかる'};return{k:'none',l:'空の散歩'}}
/* ---- 動く ---- */
export const PACE=[.74,.84,.95,1,1.02,1.06,1.1,1.14,1.18,1.2];
/* 飛行機ができたら、水の上も越えられる */
export const fly=(S,o)=>!!o.p&&S.rk>=6&&!inD(o);
const spd=(S,o)=>PACE[S.rk]*(vrOn(S,o)?.82:1)*(o.age<12?2.7:o.life<30?2.4:3.1)*(1+pw(S,o,'fast')/100)*(gn(o,'speed')?1.6:1)*(1+(o.eq?o.eq[7]:0)*.07)*(S.pk.includes('fast')?1.1:1)*(S.rk>=4?1.2:1)*(o.bf>0?1.15:1)*(bp(S,'glide')&&Math.hypot(o.x,o.z)>rad(S)+.5?1.3:1);
export function move(S,o,dt,g){let{dx,dz}=o;const l=Math.hypot(dx,dz);if(l<.08)return false;if(l>1){dx/=l;dz/=l}const v=(g?5.5:spd(S,o))*dt;if(g){o.x+=dx*v;o.z+=dz*v;const r=29.5,q=Math.hypot(o.x,o.z);if(q>r){o.x*=r/q;o.z*=r/q}return true}const F_=fly(S,o),T_=(x,z)=>(ter(S.sd,x,z)>0||F_&&Math.hypot(x,z)<27)&&!shut_(S,x,z);if(T_(o.x+dx*v+Math.sign(dx)*.1,o.z))o.x+=dx*v;if(T_(o.x,o.z+dz*v+Math.sign(dz)*.1))o.z+=dz*v;const push=(X,Z,r)=>{const a=o.x-X,b=o.z-Z,q=Math.hypot(a,b)||.01;if(q<r){const x=X+a/q*r,z=Z+b/q*r;if(T_(x,z)){o.x=x;o.z=z}}};if(o.p||o.pl){const B=terrain(S.sd).block.get((Math.round(o.z)+H_)*W+Math.round(o.x)+H_);if(B)push(B.x,B.z,.3)}push(0,0,.62);return true}
function hurt(S,o,n,emit){if(o.st>0)return;n=Math.max(1,Math.round(n*HD.hurt*(.72+.07*S.y)*(here(S).length<2?.72:1)*[1,.84,.7,.57,.45][o.eq[6]]*(bp(S,'scarf')&&alone(S,o)?.7:1)));o.hv=S.time;o.life-=n;o.st=1.1;if(o.sq)o.sq=Math.max(0,o.sq-1);o.f=null;o.a='';emit({k:'ouch',id:o.id,x:o.x,z:o.z,n})}
const alone=(S,o)=>!S.b.some(b=>b!==o&&H2(b,o)<6);
export const power=(S,o)=>(bp(S,'drum')?1+.14*Math.min(4,S.b.filter(b=>b!==o&&H2(b,o)<4.2).length):1)*(bp(S,'scarf')&&alone(S,o)?1.5:1)*(bp(S,'nine')&&o.life<70?1.7:1)*wep(o).d*(1+pw(S,o,'strong')/100)*(S.rel.scorp?1.3:1)*(gn(o,'power')?2.2:1)*(S.pk.includes('power')?1.2:1)*(o.bf>0?1.25:1);
const TR=[1,1.6,2.3,3.1,4.2],reap=(S,o,k,ai)=>(fit(o,k===0?0:k===1?1:k===3?3:2,ai)?1:.2)*(1+pw(S,o,'chop')/100)*(k===0?TR[o.eq[3]]**(fit(o,0,ai)?1:0):k===1||k===3?TR[o.eq[4]]**(fit(o,1,ai)?1:0)*(k===3?.8:1):1.2)*(gn(o,'power')?2.2:1)*(S.pk.includes('power')?1.2:1)*(o.bf>0?1.25:1);
function fell(S,o,w,emit,ok){const D=NODE[w.k];if(w.hp<=0){if(w.k<4&&gn(o,'carry'))for(const q of S.w.filter(q=>q!==w&&q.k===w.k&&H2(q,w)<2.9)){const n=NODE[q.k][3]*2;gain(S,NODE[q.k][2],n);S.w=S.w.filter(x=>x!==q);emit({k:'got',id:o.id,p:o.p,x:q.x,z:q.z,n,r:NODE[q.k][2],ch:1})}S.w=S.w.filter(q=>q!==w);S.mk=S.mk.filter(k=>k.id!==w.id);S.dirty=1;o.v.wood=(o.v.wood||0)+1;if(w.k===4)open_(S,o,w,emit);else{let n=ok?D[3]:Math.ceil(D[3]/2);const k=D[2];if(k===3&&S.rk>=6)n++;if(k===3&&gn(o,'star'))n*=3;if(k<2){if(S.rk>=3)n++;n+=pw(S,o,'carry')/2|0;if(ok)n+=o.eq[k?4:3]>>1;if(gn(o,'carry'))n*=2}if(k===0&&S.rel.stag)n+=2;gain(S,k,n);emit({k:'got',id:o.id,p:o.p,x:w.x,z:w.z,n,r:D[2]})}}}
/* 連れている猫たち: 持ち主のそばの敵、工事、木や石に、自分から取りかかる */
function squad(S,o,dt,emit){const n=o.sq||0;if(!n)return;if(o.go>0)o.go-=dt;const gone=o.p?o.wp!==MG:nearF(S,o,3.4,b=>b.c>0)<0;o.sx=gone?(o.sx||0)+dt:0;if(o.sx>5||vrOn(S,o)){o.sq=0;o.sx=0;S.dirty=1;return}o.qt=(o.qt||0)-dt;if(o.qt>0)return;const T_=(gn(o,'hand')?2:1)*(bp(S,'pack')?1.5:1),hit=(m,x,z)=>emit({k:'sq',id:o.id,m,x,z,n});o.qt=o.go>0?.28:.8;
 let e=null,d=3.3;for(const q of[...S.e,...S.m]){const r=H2(q,o)-(q.boss||q.k==='kai'||q.k==='tako'?1:0);if(r<d&&(!q.boss||q.aw)){d=r;e=q}}if(e){hit('e',e.x,e.z);strike(S,e,n*.13*T_*(1+S.rk*.12),emit,o);return}
 let i=nearF(S,o,3,b=>b.f>0);if(i>=0){const b=S.fc[i];b.f-=n*.08*T_;hit('f',sx(i),sz(i));if(b.f<=0){b.f=0;b.h=0;emit({k:'safe',i,w:'fire'});S.dirty=1}return}
 if((i=nearF(S,o,3,b=>b.z>0))>=0){const b=S.fc[i];b.z-=n*.022*T_;hit('b',sx(i),sz(i));if(b.z<=0){b.z=0;emit({k:'safe',i,w:'fix'});S.dirty=1}return}
 if((i=nearF(S,o,3,b=>b.c>0))>=0){const b=S.fc[i];b.c=Math.max(.01,b.c-n*.06*T_);hit('b',sx(i),sz(i));o.v.lead=(o.v.lead||0)+.3;return}
 let w=null;d=2.7;for(const q of S.w)if(q.k<3){const r=H2(q,o);if(r<d){d=r;w=q}}if(w){w.hp-=n*.12*T_;hit('w',w.x,w.z);if(w.hp<=0)fell(S,o,w,emit,1)}}
/* 探検で見つかる場所 */
const PN_={spring:['温泉','つかる'],camp:['迷い猫のたき火','声をかける'],stone:['古い石碑','読む']};
function poiAt(S,o){if(inD(o))return null;const L=terrain(S.sd).poi;for(let i=0;i<L.length;i++){const q=L[i];if(Math.hypot(q.x-o.x,q.z-o.z)<1.3&&(q.k==='spring'?!(S.pc[i]>S.time):!S.pf[i]))return{k:'poi',l:PN_[q.k][1],sub:PN_[q.k][0],n:i,hot:1}}return null}
function poi(S,o,i,emit){const q=terrain(S.sd).poi[i];let t='';S.pf[i]=1;if(q.k==='spring'){S.pc[i]=S.time+75;for(const b of S.b)if(Math.hypot(b.x-q.x,b.z-q.z)<2.4)b.life=Math.min(LIFE,b.life+70);t='体があたたまった。寿命 +70秒'}if(q.k==='camp'){S.pop+=10;S.bon+=6;t='10匹が、街の仲間になった！'}if(q.k==='stone'){const X=Math.floor((q.x+H_+2)/4),Z=Math.floor((q.z+H_+2)/4);for(let a=-3;a<4;a++)for(let b=-3;b<4;b++)if(a*a+b*b<11&&X+a>=0&&Z+b>=0&&X+a<EX&&Z+b<EX)S.ex[(Z+b)*EX+X+a]=1;S.st[3]+=3;t='まわりの地図が分かった。星+3'}emit({k:'poi',id:o.id,p:o.p,w:q.k,x:q.x,z:q.z,t,n:PN_[q.k][0]});S.dirty=1}
export function act(S,o,emit,ai){if(o.cd>0||o.st>.7)return;const c=ctx(S,o,ai);if(!c||c.k==='no'||c.k==='none')return;o.cd=.32;const H=(1+pw(S,o,'heal')/100)*(gn(o,'hand')?3:1),HB=(gn(o,'hand')?3:1)*(o.bf>0?1.4:1),v=(k,n=1)=>o.v[k]=(o.v[k]||0)+n,E=(k,x)=>emit({k:'a',a:k,id:o.id,x:o.x,z:o.z,...x});if(c.k!=='wait'&&c.k!=='pull')o.a='';
 if(c.k==='hit'){const e=S.e.find(e=>e.id===c.e)||S.m.find(e=>e.id===c.e),w=wep(o),n=power(S,o)*rnd(.9,1.12),L=[[e,n]];const K_=keen(o,e);L[0][1]*=K_;if(w.i===5&&!e.boss&&e.k!=='tako'&&e.k!=='kai'&&e.k!=='crys'){const d=H2(e,o)||1,g=Math.max(0,d-1)*.85;e.x+=(o.x-e.x)/d*g;e.z+=(o.z-e.z)/d*g;e.sl=1;e.w=0;e.cd=Math.max(e.cd,.8);if(DR[e.k]&&Math.random()<.35){gain(S,DR[e.k],1);emit({k:'got',id:o.id,p:o.p,x:e.x,z:e.z,n:1,r:DR[e.k],d:1})}}o.cd=w.cd*(gn(o,'speed')?.6:1);if(gn(o,'power')){for(const q of[...S.e,...S.m])if(q!==e&&L.length<9&&H2(q,e)<2.1)L.push([q,n*.8])}else if(w.i===0||w.i===2)for(const q of[...S.e,...S.m])if(q!==e&&L.length<4&&(w.i?H2(q,e)<1.3:H2(q,o)<w.r+.1))L.push([q,n*.7]);E('hit',{tx:e.x,tz:e.z,e:e.id,w:w.i,l:w.i<0?0:o.eq[w.i],gp:gn(o,'power')?1:0,kn:K_>1?1:0,h:L.map(q=>[q[0].id,Math.round(q[1]*10),R1(q[0].x),R1(q[0].z)])});for(const[q,m]of L){if(w.i===2&&!q.boss){q.sl=1.1;q.w=0;q.cd=Math.max(q.cd,.9)}strike(S,q,m,emit,o)}v('hit',L.length);return}
 if(c.k==='resist'){o.st=1.5;o.cd=2.4;emit({k:'a',a:'resist',id:o.id,x:o.x,z:o.z});return}
 if('claw,hold,beat,vax'.includes(c.k)){const q=S.b.find(b=>b.id===c.e);if(!q)return;const X={tx:q.x,tz:q.z};if(c.k==='claw'){o.cd=2;if(!(q.st>0)){hurt(S,q,6,emit);q.st=.5}}if(c.k==='hold'){o.cd=2.6;q.st=3;v('care')}if(c.k==='beat'){o.cd=.45;v('hit');q.vh=(q.vh>0?q.vh:170)-6*Math.min(2.2,power(S,o));q.st=Math.max(q.st,.4);const d=H2(q,o)||1,x=q.x+(q.x-o.x)/d*.2,z=q.z+(q.z-o.z)/d*.2;if(ter(S.sd,x,z)){q.x=x;q.z=z}E('beat',X);if(q.vh<=0)die(S,q,emit,'beat');return}
  if(c.k==='vax'){o.vx=0;o.cd=.8;const on=vrOn(S,q),la=S.vr&&S.vr.ids.includes(q.id);v('care',6);q.im=S.time+240;if(la){const V=VO(S,q.id);if(on){q.st=1;q.gl=null;q.dx=q.dz=0}vrOff(S,q.id);emit({k:'vend',w:2,...V,by:o.nm,left:S.vr?S.vr.ids.length:0})}}E(c.k,X);S.dirty=1;return}
 const b=c.i>=0?S.fc[c.i]:null;
 if(c.k==='water'){b.f-=.9*H*(S.rk>=1?1.5:1);E('water',{i:c.i});v('care');if(b.f<=0){b.f=0;b.h=0;emit({k:'safe',i:c.i,w:'fire'});S.dirty=1}}
 if(c.k==='fix'){b.z-=.16*H;E('help',{i:c.i});v('care');if(b.z<=0){b.z=0;b.d=0;emit({k:'safe',i:c.i,w:'fix'});S.dirty=1}}
 if(c.k==='help'){b.c=Math.max(.01,b.c-.6*HB*(1+pw(S,o,'lead')/100));E('help',{i:c.i});v('help')}
 if(c.k==='call'){o.sq=Math.min(cap(S,o),(o.sq||0)+3);o.sx=0;o.cd=ai?.9:.38;E('call',{n:o.sq});v('lead');S.dirty=1}
 if(c.k==='go'){o.go=2.4;o.qt=0;o.cd=3.2;for(const m of S.b)if(m!==o&&H2(m,o)<3.4)m.bf=Math.max(m.bf||0,5);E('go',{n:o.sq});v('lead');S.dirty=1}
 if(c.k==='poi')poi(S,o,c.n,emit);
 if(c.k==='enter'||c.k==='exit')pass(S,o,c,emit);
 if(c.k==='box1'){const h=cur(S);h.q+=.0056*HB*bx(S);v('bud',.5);E('bud',{i:0,s:1})}
 if(c.k==='box2'){const h=cur(S);h.q+=.09*HB;v('bud');E('bud',{i:0,s:2,q:h.q,r:h.rr})}
 if(c.k==='chop'){const w=S.w.find(w=>w.id===c.w),ok=fit(o,w.k,ai);w.hp-=w.k===4?1.4:reap(S,o,NODE[w.k][2],ai);E('chop',{w:w.id,tx:w.x,tz:w.z,m:w.k,ok:ok?1:0});if(w.hp<=0)fell(S,o,w,emit,ok)}
 if(c.k==='use')work(S,o,c.i,emit);
 if(c.k==='fish'){const q=shore(S,o)[0];o.f={t:rnd(2.2,5.5)*[1,.8,.65,.5,.4][o.eq[5]],b:0,dx:q[0],dz:q[1]};o.a='fish';o.cd=.5;E('cast',{})}
 if(c.k==='pull'){const w=FISH.map(f=>f[2]),s=w.reduce((a,b)=>a+b,0);let r=Math.random()*s,n=0;while((r-=w[n])>0)n++;const F=FISH[n];let g=F[1]?Math.round((F[1]+pw(S,o,'fish'))*(S.pk.includes('sea')?1.5:1)*[1,1,1.4,1.8][lv(S,5)]*[1,1.3,1.6,2,2.5][o.eq[5]]):0;S.food+=g;if(n===11)S.st[3]+=3;if(bp(S,'tide')&&F[1]&&Math.random()<.6){const k=4+ri(5),m=1+(o.eq[5]>>1);S.st[k]+=m;emit({k:'got',id:o.id,p:o.p,x:o.x,z:o.z,n:m,r:k,d:1})}v('fish');S.fs[n]=(S.fs[n]||0)+1;emit({k:'fish',id:o.id,p:o.p,x:o.x,z:o.z,n,g:n===11?3:g});o.f={t:rnd(2.2,5.5)*[1,.8,.65,.5,.4][o.eq[5]],b:0,dx:o.f.dx,dz:o.f.dz};o.cd=.6}}
function open_(S,o,w,emit){mega(S,o,.07,w.x,w.z,emit);const k=ri(5);let t;if(k===0){gain(S,0,8);S.st[1]+=8;t='木+8 石+8'}else if(k===1){S.food+=42;t='食+42'}else if(k===2){S.st[3]+=5;t='星のかけら+5'}else if(k===3){o.life+=35;o.max=Math.max(o.max,o.life);t='寿命+35秒'}else{const q=o.tl[ri(o.tl.length)];S.lin[q]=Math.min(LMAX,(S.lin[q]||1)+1);t=`${TL[q][0]} Lv${S.lin[q]}`}o.v.box=(o.v.box||0)+3;emit({k:'box',id:o.id,p:o.p,x:w.x,z:w.z,t})}
/* メガホンは街にひとつだけ。どこかで見つけた猫の物になり、次の命へ受けつがれる */
function mega(S,o,ch,x,z,emit){if(S.mg||S.rk<1||Math.random()>ch)return;const L=S.b.filter(b=>b.p),q=o&&o.p?o:L.length?pick(L):null;if(!q)return;S.mg=1;q.eq[MG]=1;q.wp=MG;S.dirty=1;emit({k:'mega',id:q.id,p:q.p,nm:q.nm,x,z})}
/* 倒した敵の素材は、そのまま全員の物になる */
const DR={slime:4,boar:5,yeti:6,mummy:7,shroom:8,wolf:5,bug:4,stag:5,golem:6,scorp:7,toad:8};
function drop(S,e,o,emit){const k=e.dg&&e.boss?[0,4,5,6,7,8][e.dg]:DR[e.k];if(!k||e.ch)return;if(o&&gn(o,'star')){S.st[3]++;emit({k:'got',id:o.id,p:o.p,x:e.x,z:e.z+.3,n:1,r:3,d:1})}let n=e.boss?8:e.big?5:1+(Math.random()<.35?1:0);if(!e.boss){if(S.pk.includes('bag'))n++;if(Math.random()<[0,.2,.35,.5][lv(S,5)])n*=2;if(o&&gn(o,'carry'))n*=2}gain(S,k,n);emit({k:'got',id:o?o.id:0,p:o?o.p:'',x:e.x,z:e.z,n,r:k,d:1})}
function strike(S,e,n,emit,o,cn){if(e.hp<=0)return;if(e.k==='kai'&&!cn)n*=vsKai(S,e,o,emit);e.hp-=e.rg>0?n*2.2:n;e.hit=.2;if(e.hp<=0){S.mk=S.mk.filter(k=>k.id!==e.id);const wd=S.m.includes(e);if(wd)S.m=S.m.filter(x=>x!==e);else S.e=S.e.filter(x=>x!==e);emit({k:'slay',e:e.k,x:e.x,z:e.z,b:e.boss?1:0,g:e.big?1:0,id:o?o.id:0});S.dirty=1;S.ks=(S.ks||0)+1;if(e.ch){const q=S.e.find(q=>q.k==='kai');if(q){strike(S,q,q.mx*HD.chd,emit,o,1);q.cd+=1.3}}if(bp(S,'bomb')&&!e.boss&&e.k!=='kai'){emit({k:'blast',x:e.x,z:e.z,r:1.5,w:'bomb'});for(const q of[...S.e,...S.m])if(q.k!=='kai'&&H2(q,e)<1.9)strike(S,q,3+S.y*.7+S.rk*.4,emit,o)}if(o)o.v.kill=(o.v.kill||0)+(e.boss?9:e.big?3:1);drop(S,e,o,emit);if(e.boss)mega(S,o,.22,e.x,e.z,emit);if(e.boss&&e.dg){S.key[e.dg]=1;offer(S);const D=S.dg[e.dg];D.done=1;D.r=9;S.bon+=5;S.food+=20;S.st[3]+=4;S.zn=S.zn.filter(z=>z.x<100);emit({k:'key',b:e.dg,x:e.x,z:e.z})}else if(e.k==='kai'){if(!S.fin)offer(S);S.e=S.e.filter(q=>!q.ch);S.zn=S.zn.filter(z=>z.x>100);S.food+=80;S.bon+=8;S.st[3]+=10;for(let i=4;i<9;i++)S.st[i]+=6;S.wood+=20;S.st[1]+=20}else if(e.k==='crys'){}else if(e.boss){offer(S);S.rel[e.k]=1;S.kl++;S.bon+=8;S.food+=30;S.st[3]+=6;S.zn=[]}else if(e.k==='tako'){S.food+=45;S.st[3]+=4;gain(S,7,4)}else S.food+=e.big?6:2}else if(e.k!=='tako'&&e.k!=='kai'&&e.k!=='crys'&&!e.boss&&o){const d=H2(e,o)||1,f=(wep(o).i===2?.6:.35)*(e.big?.4:1);e.x+=(e.x-o.x)/d*f;e.z+=(e.z-o.z)/d*f}}
/* 大きな敵の型ごとの、効く手。0殻: 大砲、ハンマー、猫の総がかり 1空: 弓と大砲、釣り糸で引きずり落とす 2群れ: 子を倒すと弱る */
const crack=(S,e,v,emit)=>{if(!(e.sh>0))return;e.sh=Math.max(0,e.sh-v);if(e.sh<=0){e.st=5;emit({k:'crack',x:e.x,z:e.z});S.dirty=1}};
function vsKai(S,e,o,emit){const i=o?wep(o).i:-2,l=o&&o.wp>=0?TM[o.eq[o.wp]]:1,no=w=>{if(Math.random()<.35)emit({k:'clang',x:e.x,z:e.z,w})};
 if(e.ty===0&&e.sh>0){if(i===2){crack(S,e,.12*l,emit);e.cd+=.42}else no(0);return e.sh>0?.15:1}
 if(e.ty===1){if(e.st>0)return 1.3;if(i===5){e.pl=(e.pl||0)+.075*l;if(e.pl>=1){e.pl=0;e.st=6.5;emit({k:'fall',x:e.x,z:e.z});S.dirty=1}e.cd+=.2;return .5}if(i===1||i<0){e.cd+=i<0?.1:.24;return i<0?1:1.25}no(1);return .3}
 if(e.ty===2&&S.e.some(q=>q.ch)){no(2);return .5}return 1}
/* 大砲 */
function shell(S,o,emit){const l=S.fc[CN].l,e=S.e.find(e=>e.k==='kai')||S.e.slice().sort((a,b)=>b.hp-a.hp)[0];if(!e)return;emit({k:'boom',i:CN,x:e.x,z:e.z,l});o.v.kill=(o.v.kill||0)+1;if(e.sh>0){crack(S,e,l,emit);S.dirty=1}else if(e.ty===1&&!(e.st>0)){e.pl=(e.pl||0)+.34*l;if(e.pl>=1){e.pl=0;e.st=6.5;emit({k:'fall',x:e.x,z:e.z})}}strike(S,e,16*l*(1+S.rk*.1),emit,o,1);if(e.k!=='kai')for(const q of S.e.slice())if(q!==e&&H2(q,e)<1.8)strike(S,q,9*l,emit,o,1)}
/* ---- ダンジョン ---- */
/* まだ片づいていない部屋の先は、とびらが閉じている */
export function shut_(S,x,z){if(x<100)return false;const b=dOf(x),d=S.dg[b],r=d?d.r:0;if(r>8)return false;const R=dungeon(b).R[r+1];return!!R&&z>R.z0-1.9}
function door(S,o){if(inD(o)){const b=dOf(o.x),D=dungeon(b),d=S.dg[b];if(o.z<1.2||d&&d.done&&Math.abs(o.z-D.R[D.R.length-1].c)<1.4&&Math.abs(o.x-D.x)<1.4)return{k:'exit',l:'外へ出る',g:b,hot:d&&d.done?1:0};return null}const G=terrain(S.sd).gates;for(const b in G)if(!S.key[b]&&Math.hypot(G[b].x-o.x,G[b].z-o.z)<1.15)return{k:'enter',l:'入る',sub:DKEY[b][0],g:+b,hot:1};return null}
function pass(S,o,c,emit){const G=terrain(S.sd).gates[c.g],D=dungeon(c.g),mv=(m,x,z)=>{m.x=x;m.z=z;m.dx=m.dz=0;m.f=null;m.gl=null;m.a='';m.cd=.8;m.th=.3};if(c.k==='enter'){if(!S.dg[c.g])S.dg[c.g]={r:0,on:0,w:0,t:0,done:0};for(const m of S.b)if(!m.p&&m!==o&&!inD(m)&&!vrOn(S,m)&&H2(m,o)<4.5&&m.life>45&&S.b.some(q=>q!==m&&q!==o&&!inD(q)))mv(m,D.x+rnd(-.8,.8),rnd(.2,1));mv(o,D.x,1.4);S.seen=S.seen||{};emit({k:'din',b:c.g,id:o.id,p:o.p,f:S.seen[c.g]?0:1});S.seen[c.g]=1}else{const done=S.key[c.g];if(o.p)for(const m of S.b)if(!m.p&&inD(m)&&dOf(m.x)===c.g)mv(m,G.x+rnd(-.5,.5),G.z+rnd(.3,.9));mv(o,G.x,G.z+.5);if(!ter(S.sd,o.x,o.z))o.z=G.z;emit({k:'dout',b:c.g,id:o.id,p:o.p,x:o.x,z:o.z})}S.dirty=1}
function dstep(S,dt,emit){for(const k in S.dg){const b=+k,d=S.dg[b];if(d.done)continue;const D=dungeon(b),I=S.b.filter(o=>inD(o)&&dOf(o.x)===b);if(!I.length){d.t+=dt;if(d.t>9&&d.on){d.on=0;d.w=0;S.m=S.m.filter(e=>e.dg!==b);S.dirty=1}continue}d.t=0;const R=D.R[d.r];if(!R)continue;const ti=DTIER[b],n=I.length,put=(k,x,z,x_)=>{const M=MOB[k]||[1],hp=M[0]*HD.mob*(1+ti*.34)*(k==='crys'?.9+ti*.3:1)*(x_&&x_.big?3:1);S.m.push({id:S.id++,k,x,z,hx:x,hz:z,wx:x,wz:z,hp,mx:hp,cd:rnd(1,2.4),dg:b,...x_})};
 if(!d.on){if(I.some(o=>o.z>R.z0-.3)){d.on=1;S.dirty=1;emit({k:'droom',b,r:d.r,w:R.k,x:D.x,z:R.c});
   if(R.k==='boss')put('guard',D.x,R.c+1.5,{boss:1,hp:46,mx:46,cd:2,n:0});else if(R.k==='trap'){d.h=1.2;for(const[x,z]of[[-2.4,1.6],[2.4,0],[-2.2,-1.8],[2.2,2.2],[0,2.6]].slice(0,2+Math.ceil(ti/2)+(n>2?1:0)))put('crys',D.x+x,R.c+z)}
   else for(let i=0;i<3+Math.ceil(ti*.7)+Math.max(0,n-1);i++)put(BM[b],D.x+rnd(-2.4,2.4),R.c+rnd(-.5,2.6))}continue}
 if(R.k==='trap'){d.h-=dt;if(d.h<=0){d.h=Math.max(1.25,2-ti*.16);const W_=['','thorn','thorn','ice','sand','poison'][b];for(const o of I)if(o.z>R.z0-1)zone(S,o.x,o.z,.72,1.2,10,W_);const row=ri(7),a=Math.random()<.5;for(let i=-3;i<=3;i++)if(a)zone(S,D.x+i,R.z0+row,.55,1.5,10,W_);else if((i+row)%3)zone(S,D.x+(row%7)-3,R.c+i,.55,1.5,10,W_)}}
 if(!S.m.some(e=>e.dg===b)){if(R.k==='fight'&&d.w<1){d.w=1;S.dirty=1;emit({k:'dwave',x:D.x,z:R.c});for(let i=0;i<2+Math.ceil(ti*.5);i++)put(BM[b],D.x+rnd(-2.4,2.4),R.c+rnd(-2,2.6),i===0?{big:1}:{});continue}d.r++;d.on=0;d.w=0;S.zn=S.zn.filter(z=>dOf(z.x)!==b);const m=[0,4,5,6,7,8][b];S.st[m]+=2+ti;S.st[3]+=1;emit({k:'dopen',b,x:D.x,z:R.z1+1,m,n:2+ti});S.dirty=1}}}
/* ---- 大きな敵。ときが来ると、前ぶれなくやって来る。来るたびに強くなる ---- */
function kaiju(S,dt,emit){const ty=S.kv[S.kn%3];if(S.time>S.kt-42&&!(S.ksg>S.kn)){S.ksg=S.kn+1;S.ka=rnd(0,6.28);S.ksn=0}if(S.ksg>S.kn&&S.time>S.kt-42+(S.ksn||0)*15&&(S.ksn||0)<3){S.ksn=(S.ksn||0)+1;emit({k:'ksign',ty,x:Math.cos(S.ka)*20,z:Math.sin(S.ka)*20,n:S.ksn})}
 if(S.time>S.kt&&!S.e.length&&!(S.ev&&S.ev.on)){const a=S.ka||0,n=S.kn++,q=[1,.95,.97,1.05,1.12,1.18][Math.min(5,here(S).length)],hp=HD.kai*(1+n*HD.kn)*q*[1,.8,1][ty]*(S.fin?HD.fin:1);S.kt=1e9;S.e.push({id:S.id++,k:'kai',ty,n,x:Math.cos(a)*(S.fin?20:27),z:Math.sin(a)*(S.fin?20:27),hp,mx:hp,sh:ty?0:Math.round((2+n*1.5)*Math.max(1,q)),cd:4,lf:(HD.lf+n*18)*(bp(S,'decoy')?.5:1),yl:0});emit({k:'kai',ty,x:Math.cos(a)*27,z:Math.sin(a)*27,n});S.dirty=1}
 const e=S.e.find(e=>e.k==='kai');if(!e)return;const d=Math.hypot(e.x,e.z);if(e.out){e.x+=e.x/(d||1)*2.8*dt;e.z+=e.z/(d||1)*2.8*dt;if(d>29){S.e=S.e.filter(q=>q!==e&&!q.ch);S.dirty=1;emit({k:'kgone',ty:e.ty})}return}if(d<9&&!S.fin)e.lf-=dt;if(e.lf<=0){e.out=1;e.st=0;S.dirty=1;return}if(e.st>0){e.st-=dt;return}
 if(d>1.9){const v=(d>14?1.5:d>7?.85:.42)*(e.ty===1?1.25:1)*dt;e.x-=e.x/d*v;e.z-=e.z/d*v}
 if(e.ty===2){e.bt=(e.bt===undefined?2:e.bt)-dt;const c=S.e.filter(q=>q.ch).length;if(e.bt<=0&&d<17&&c<4+e.n*2){e.bt=3.6;const h=(3+S.y*.8)*(1+S.rk*.12);for(let i=0;i<2;i++)S.e.push({id:S.id++,k:'wolf',ch:1,x:e.x+rnd(-1.2,1.2),z:e.z+rnd(-1.2,1.2),hp:h,mx:h,cd:rnd(1,2)});emit({k:'brood',x:e.x,z:e.z});S.dirty=1}}
 if(e.cd>0||d>6.5)return;e.cd=3.2;e.ak=(e.ak||0)+1;if(e.ty===1&&e.ak%4===0){e.st=2.6;return}const t=S.b.filter(o=>H2(o,e)<4.5),o=t.length?pick(t):null;zone(S,e.x,e.z,1.9,1.3,16,'slam');if(o)zone(S,o.x,o.z,.9,1.3,14,'slam');if(d<3.6){const L=liv(S);if(L.length)wreck(S,pick(L),3,'kai',emit);lose(S,2+S.pop*(HD.stp+e.n*.035)*(S.fin?1.9:1),'kai',emit);emit({k:'stomp',x:e.x,z:e.z})}}
export function gact(S,p,emit){const g=S.gh[p],c=gctx(S,g);if(!c||c.k==='cd'||c.k==='none')return;g.cd=c.k==='dig'||c.k==='mark'?12:c.k==='cheer'?5:2.5;const h=S.nx.find(h=>h.p===p),lu=n=>{g.lu=Math.min(1,(g.lu||0)+n);if(h)h.lu=g.lu};let x=g.x,z=g.z,n='';
 if(c.k==='dig'){const q=S.hd.find(h=>h.id===c.e);S.hd=S.hd.filter(h=>h!==q);const w={id:S.id++,x:q.x,z:q.z,k:4,hp:2};S.w.push(w);S.mk.push({id:w.id,x:q.x,z:q.z,n:'宝箱',p,t:22});x=q.x;z=q.z;n='宝箱';lu(.25)}
 if(c.k==='mark'){const q=S.w.find(w=>w.id===c.e)||S.m.find(e=>e.id===c.e);n=markName(S,q);S.mk.push({id:q.id,x:q.x,z:q.z,n,p,t:18});x=q.x;z=q.z;lu(.15)}if(S.mk.length>6)S.mk.shift();
 if(c.k==='read'){S.see=45;lu(.15)}if(c.k==='glow'){const h=cur(S);h.q=Math.min(1,h.q+.05);lu(.05)}if(c.k==='cheer'){const b=S.b.find(b=>b.id===c.e);b.bf=9;x=b.x;z=b.z;n=b.nm;lu(.08)}emit({k:'g',a:c.k,p,x,z,n});S.dirty=1}
/* 次の災い: 空を読むか、見張り塔Lv2で見える */
export const nextEv=S=>S.evs.length?{k:S.evs[0][1],t:Math.max(0,S.evs[0][0]-S.tt)}:null,seesEv=S=>S.see>0||lv(S,3)>=2;
/* ---- 災い ---- */
const liv=(S,f)=>[0,1,2,3,4,5].filter(t=>lv(S,t)>0&&(!f||f(S.fc[t],t)));
function wreck(S,i,n,why,emit){const b=S.fc[i];if(!b.l||b.z)return;b.d+=n;if(b.d>=3){b.z=1;b.f=b.s=b.h=b.d=b.p=0;S.dirty=1;emit({k:'wreck',i,w:why});lose(S,S.pop*(why==='kai'?.06:HD[why]||.05)+2,why,emit)}else emit({k:'dmg',i,w:why})}
function start(S,emit){const E=S.ev,y=yy(S),n=(1+y*.3+Math.max(0,y-2)*.3)*[.8,.72,.86,.94,1.14,1.42][Math.min(5,here(S).length)]*HD.n*(.9+S.rk*HD.ev+Math.max(0,S.rk-4)*.35),R=rad(S);E.on=1;E.t=26;if(E.k==='raid'||E.k==='wolf'||E.k==='bug'||E.k==='tako')S.ec=(S.ec||0)+1;emit({k:'evon',e:E.k});
 if(E.k==='fire')mix(liv(S,(b,t)=>t!==1&&t!==3)).slice(0,1+Math.round(y*.6)).forEach(i=>{S.fc[i].f=3.6;S.fc[i].h=S.fc[i].q=0});
 if(E.k==='sick')mix(liv(S)).slice(0,1+Math.round(y*.6)).forEach(i=>{S.fc[i].s=3;S.fc[i].q=0});
 if(E.k==='tako'){const a=terrain(S.sd).lake;S.e.push({id:S.id++,k:'tako',x:a.x*.93,z:a.z*.93,hp:22*n,mx:22*n,cd:3});E.t=40}
 const wolfA=rnd(0,6.28);if(E.k==='wolf')for(let i=0;i<Math.round(1.45*n+1.4);i++){const q=wolfA+rnd(-.25,.25);S.e.push({id:S.id++,k:'wolf',x:Math.cos(q)*(R+3),z:Math.sin(q)*(R+3),hp:(3+y*.6)*(1+S.rk*.2),mx:(3+y*.6)*(1+S.rk*.2),cd:rnd(1,3)})}
 if(E.k==='raid'){const q=rnd(0,6.28),K=['slime','boar',...(S.y>1?['mummy','yeti']:[]),...(S.y>3?['yeti','mummy']:[])];for(let i=0;i<Math.round(1.7*n+1.6);i++){const k=pick(K),a=q+rnd(-.35,.35),h=MOB[k][0]*HD.mob*(1+y*.16)*(1+S.rk*.16);S.e.push({id:S.id++,k,x:Math.cos(a)*(R+3),z:Math.sin(a)*(R+3),hp:h,mx:h,cd:rnd(1,3)})}}
 if(E.k==='bug')for(let i=0;i<Math.round(1.6*n+1);i++){const a=rnd(0,6.28);S.e.push({id:S.id++,k:'bug',x:Math.cos(a)*(R+1.8),z:Math.sin(a)*(R+1.8),hp:2+y*.35,mx:2+y*.35,cd:1})}
 if(E.k==='storm'){E.t=13;E.c=1}S.dirty=1}
function events(S,dt,emit){const y=yy(S);if((!S.ev||S.ev.on&&S.ev.t<8)&&S.evs.length&&S.tt>=S.evs[0][0]&&!winter(S)&&!(S.calm>0)&&!S.e.some(e=>e.k==='kai')){const k=S.evs.shift()[1];S.ev={k,t:12+lv(S,3)*4,on:0};emit({k:'omen',e:k});S.dirty=1}
 const E=S.ev;if(E){E.t-=dt;if(!E.on&&E.t<=0)start(S,emit);else if(E.on){if(E.k==='storm'){E.c-=dt;if(E.c<=0){E.c=2.1/(1+y*.16);const i=pick(liv(S)),g=Math.min(.86,S.sb*.05+S.lamp*.05),h=Math.random()>g;if(i!==undefined){emit({k:'bolt',i,h:h?1:0});if(h)wreck(S,i,1.6,'storm',emit)}}if(E.t<=0){S.ev=null;S.sb=0;emit({k:'evok',e:'storm'});S.dirty=1}}
   else{const left=E.k==='fire'?S.fc.some(q=>q.f>0):E.k==='sick'?S.fc.some(q=>q.s>0):S.e.length>0;if(!left){emit({k:'evok',e:E.k});S.ev=null;S.dirty=1}}}}
 for(let i=0;i<6;i++){const b=S.fc[i];if(!b.l)continue;const spread=(k,w)=>{const L=liv(S,b=>!(b[k]>0));if(L.length){const j=pick(L);S.fc[j][k]=3;S.fc[j].h=S.fc[j].q=0;emit({k:'spread',i:j,w});S.dirty=1}};if(b.f>0){b.h+=dt;b.f=Math.min(4.5,b.f+dt*.06);b.q+=dt;if(b.q>8){b.q=0;if(Math.random()<.4+y*.05)spread('f','fire')}if(b.h>18){b.d=0;wreck(S,i,3,'fire',emit)}}
  if(b.s>0){lose(S,dt*(.11+S.pop*.0042)*HD.sick,'sick',emit);b.q+=dt;if(b.q>9){b.q=0;if(Math.random()<.45+y*.05)spread('s','sick')}}}
 for(const e of S.e){e.cd-=dt;e.hit=Math.max(0,(e.hit||0)-dt);if(e.k==='kai')continue;
  if(e.k!=='bug'&&e.k!=='tako'){let t=null,d=1e9;for(const o of S.b){const q=H2(o,e);if(q<1.8&&q<d){d=q;t={x:o.x,z:o.z,o}}}if(!t){for(const i of liv(S)){const q=sd_(e,i);if(q<d){d=q;t={x:sx(i),z:sz(i),i}}}}if(t){const l=H2(t,e);if(l>.6){e.sl=Math.max(0,(e.sl||0)-dt);const v=(.95+y*.05)*(e.sl>0?.2:1)*dt;e.x+=(t.x-e.x)/l*v;e.z+=(t.z-e.z)/l*v}else if(e.cd<=0){e.cd=2.6;emit({k:'bite',x:e.x,z:e.z});if(t.o)hurt(S,t.o,9,emit);else wreck(S,t.i,.5,'wolf',emit)}}}
  if(e.k==='bug'){const t=lv(S,1)?1:lv(S,5)?5:0,l=sd_(e,t);if(l>.45){const v=1.25*dt;e.x+=(sx(t)-e.x)/l*v;e.z+=(sz(t)-e.z)/l*v}else{S.food=Math.max(0,S.food-dt*(.6+y*.2)*HD.bug);lose(S,dt*(S.food<=0?.5+S.pop*.004:.02),'bug',emit)}}
  if(e.k==='tako'&&e.cd<=0){e.cd=Math.max(2.8,4.8-y*.25);const L=liv(S),i=L.length?pick(L):0;S.ink=S.ink||[];S.ink.push({i,t:1.7});emit({k:'ink',i,x:e.x,z:e.z})}}
 if(S.ink)S.ink=S.ink.filter(q=>{q.t-=dt;if(q.t>0)return true;emit({k:'splash',i:q.i});for(const o of S.b)if(sd_(o,q.i)<.9)hurt(S,o,10,emit);if(Math.random()>S.lamp*.04)wreck(S,q.i,1.2,'tako',emit);return false});
 if(S.lamp>0&&S.e.length){S.bt-=dt;if(S.bt<=0){S.bt=2.2;const e=S.e[0];emit({k:'beam',i:3,x:e.x,z:e.z});strike(S,e,.5+S.lamp*.32,emit)}}}
/* ---- 困りごと。街で何かが足りなくなると、猫たちが口にして、その施設を作れるようになる ---- */
const NC=[(S,l)=>(S.dn||0)>=[0,2,7][l],(S,l)=>S.food<S.pop*1.1+12&&S.rf<eat(S)+.1&&S.rk>=[0,1,4][l],(S,l)=>S.mc>=[3,9,16][l]&&S.rk>=[1,3,5][l],(S,l)=>(S.ec||0)>=[1,5,10][l]&&!S.e.length,(S,l)=>S.wn&&S.tt>SEA[2]+3&&S.y>=[0,2,4][l],(S,l)=>{const n=need(S,RK);return(S.ks||0)>=[10,60,140][l]&&S.rk>=[1,3,5][l]&&!!n&&n.some((v,k)=>k>3&&S.st[k]<v)},()=>false,S=>!!(S.vr&&S.vr.st),(S,l)=>S.kn>l];
function needs(S,dt,emit){S.nt-=dt;const W_=[8,7,4,3,1,0,2,5],op=W_.filter(t=>t<7&&wanted(S,t)).length;for(const t of W_){const b=S.fc[t];if(wanted(S,t)||b.c>0||b.z>0||b.l>=(t===7?1:3)||t<7&&(S.nt>0||op>1||S.e.some(e=>e.k==='kai')))continue;if(NC[t](S,b.l)){S.nd[t]=b.l+1;S.nw=t;S.nt=22;S.dirty=1;emit({k:'need',i:t,l:b.l,a:duo(S)});return}}if(S.nw>=0&&!wanted(S,S.nw))S.nw=[8,7,4,3,1,0,2,5].find(t=>wanted(S,t))??-1}
/* ---- 1歩進める ---- */
export function step(S,dt,emit){if(S.ph==='wish'){S.tm-=dt;if(S.tm<=0&&here(S).length>1)wishEnd(S,emit);return}if(S.ph==='prep'){const H=here(S);if(H.length>1)S.tm-=dt;if(S.tm<=0||H.every(p=>S.rdy[p]))prepEnd(S,emit);return}if(S.ph!=='play')return;if(S.fz>0){S.fz-=dt;return}S.time+=dt;S.tt+=dt;const w0=S.wn;S.wn=winter(S)?1:0;if(S.wn&&!w0)emit({k:'winter',y:S.y,a:duo(S)});const ko=lv(S,4)?[sx(4),sz(4)]:[0,1.1];
 for(const o of[...S.b]){o.age+=dt;o.cd-=dt;o.st-=dt;squad(S,o,dt,emit);if(o.bf>0)o.bf=Math.max(0,o.bf-dt);o.life-=dt*(S.vr&&S.vr.st?.25:o.a==='rest'?.3:1);if(!o.p||vrOn(S,o))brain(S,o,dt,emit);if(o.st<=.7&&move(S,o,dt)){o.id_=0;if(o.a==='rest'||o.f){o.a='';o.f=null}}else{o.id_=(o.id_||0)+dt;if(o.a!=='rest'&&!o.f&&o.id_>1.6&&o.cd<-1.2&&Math.hypot(o.x-ko[0],o.z-ko[1])<1.3)o.a='rest'}if(o.f){if(o.f.b>0){o.f.b-=dt;if(o.f.b<=0){o.f.t=rnd(1.5,4);o.f.b=0}}else{o.f.t-=dt;if(o.f.t<=0){o.f.b=1.5;emit({k:'nib',id:o.id,p:o.p,x:o.x,z:o.z})}}}if(!o.o&&o.life<30){o.o=1;emit({k:'old',id:o.id,p:o.p,nm:o.nm})}if(o.a==='rest'&&bp(S,'bath')&&o.life<o.max*.8&&(o.bh||0)<150){o.life+=dt*2;o.bh=(o.bh||0)+dt*2}if(o.life<=0)die(S,o,emit)}
 for(const p in S.gh){const g=S.gh[p];g.cd=Math.max(0,g.cd-dt);move(S,g,dt,1)}boxStep(S,dt,emit);S.calm=Math.max(0,(S.calm||0)-dt);needs(S,dt,emit);
 for(let t=0;t<9;t++){const b=S.fc[t];if(b.c>0){b.c-=dt*((t===RK?.07:.22)+(S.b.some(o=>gn(o,'hand')&&sd_(o,t)<6)?1.1:0))*(S.pk.includes('quick')?1.7:1)*(S.rk>=5?1.3:1);if(t===RK&&b.l===TOP-1&&b.c<1&&(S.kt<1e8||S.e.some(e=>e.k==='kai')))b.c=1;if(b.c<=0){b.c=0;b.l++;b.d=0;S.dirty=1;emit({k:'lvup',i:t,l:b.l,a:duo(S)});if(t===RK){S.rk=b.l;S.calm=b.l<2?0:32;for(const o of S.b)o.bf=Math.max(o.bf,25);if(b.l===3||b.l===5)S.kt=S.time+HD.kw+rnd(0,25);if(b.l===1)offer(S);S.ld=Math.min(4,Math.ceil(b.l/2));S.w=S.w.filter(w=>Math.hypot(w.x,w.z)>rad(S)+.3);if(b.l>=TOP){S.ph='end';S.end={win:2,r:TOP,y:S.y+1};emit({k:'end'});return}}}}if(b.cd>0){b.cd-=dt;if(b.cd<=0){b.cd=0;if(t===1&&b.w===2)b.w=3;S.dirty=1}}else if(t===1&&b.l&&b.w!==3){b.w=2;b.cd=28}}
 S.lb=Math.max(0,S.lb-dt);S.see=Math.max(0,S.see-dt);if(S.mk.length){for(const k of S.mk)k.t-=dt;const n=S.mk.length;S.mk=S.mk.filter(k=>k.t>0);if(n!==S.mk.length)S.dirty=1}tally(S);
 S.wt=(S.wt||0)+dt;if(S.wt>2.4){S.wt=0;const n=S.w.filter(w=>Math.hypot(w.x,w.z)<11).length;if(n<24+S.ld*2){wild(S);S.dirty=1}else if(S.w.length<165){wild(S,1);S.dirty=1}if(S.hd.length<3&&Math.random()<.035){hide(S);S.dirty=1}}
 S.food+=dt*(S.rf*(S.wn?.45:1)-eat(S));if(S.wn)S.wood-=dt*burn(S);{/* 大仕事に要る量は、必ずためられるようにする */const q=need(S,RK);S.food=Math.min(S.food,Math.max(110+S.pop*1.1+S.y*10,q?q[2]*1.25:0))}
 if(S.food<=0){S.food=0;lose(S,dt*(.22+S.pop*.017),S.loss.bug>5&&S.ev&&S.ev.k==='bug'?'bug':'hunger',emit)}if(S.wood<=0){S.wood=0;if(S.wn)lose(S,dt*(.22+S.pop*.014),'cold',emit)}if(S.ph!=='play')return;
 const G=S.lt-S.pop;if(G>0&&S.food>0&&!(S.wn&&S.wood<=0))S.pop+=dt*Math.min(G,(.3+G*.04)*HD.grow);else if(G<0)S.pop+=dt*Math.max(G,-.3+G*.03);S.pop=Math.max(1,S.pop);S.peak=Math.max(S.peak,S.pop);for(const k in S.rec||{})S.rec[k]*=Math.exp(-dt/90);
 wilds(S,dt,emit);dstep(S,dt,emit);events(S,dt,emit);kaiju(S,dt,emit);virus(S,dt,emit);wiped(S,emit);if(S.ph!=='play')return;bpWork(S,dt,emit);bpStep(S,dt,emit);if(S.ph!=='play')return;
 if(S.tt>=YT){S.tt=0;S.wn=0;S.y++;S.dirty=1;crew(S);plan(S);{const L=mix(Object.keys(PK).filter(k=>!S.pk.includes(k))).slice(0,3);emit({k:'spring',y:S.y});if(L.length===3){S.ph='wish';S.tm=20;S.wish={o:L,v:{}}}}}}
function wishEnd(S,emit){const c=[0,0,0];Object.values(S.wish.v).forEach(n=>c[n]++);const m=Math.max(...c),k=S.wish.o[pick([0,1,2].filter(i=>c[i]===m))];if(S.wish.bp){S.bp.push(k);S.bq--;S.bqt=2;S.wish=null;S.ph='play';S.dirty=1;emit({k:'bp',b:k});return}S.pk.push(k);S.wish=null;S.ph='play';if(k==='life')for(const o of S.b){o.life+=25;o.max+=25}S.dirty=1;emit({k:'year',y:S.y,pk:k})}
export function cmd(S,p,c,emit){if(!c||!S.players[p])return;if(c.k==='say'){emit({k:'say',p,n:clamp(c.n|0,0,5)});return}if(S.ph==='wish'&&c.k==='wish'&&S.wish&&here(S).includes(p)){S.wish.v[p]=clamp(c.n|0,0,2);S.dirty=1;if(here(S).every(x=>S.wish.v[x]!==undefined))wishEnd(S,emit);return}if(c.k==='role'&&S.ph==='prep'){S.players[p].ro=clamp(c.n|0,0,4);S.dirty=1;return}if(c.k==='rdy'&&S.ph==='prep'){if(S.players[p].ro>=0)S.rdy[p]=1;S.dirty=1;return}if(S.ph!=='play')return;const o=bodyOf(S,p);
 if(c.k==='a'){if(S.fz>0)return;if(vrOn(S,o)){if(!(S.time<(o.rc||0))){o.rc=S.time+2.4;o.st=1.6;o.dx=o.dz=0;emit({k:'a',a:'resist',id:o.id,x:o.x,z:o.z})}}else if(o){const t=c.t;o.tg=t&&typeof t==='object'?{e:t.e,w:t.w,i:t.i,f:t.f,g:t.g,p:t.p}:null;act(S,o,emit);delete o.tg}else if(S.gh[p])gact(S,p,emit)}if(c.k==='ping'){const i=c.i|0;if(i>=0&&i<N*N)emit({k:'ping',p,i})}if(c.k==='mk'&&o&&!vrOn(S,o))make(S,o,c.w==='f'?'f':'g',c.t|0,emit);if(c.k==='wp'&&o){const t=c.t|0;if((t>=0&&t<6||t===MG)&&o.eq[t]){o.wp=t;S.dirty=1}}if(c.k==='vote'&&S.vr&&S.vr.st&&!S.vr.m&&!vrOn(S,o)){S.vr.vt[p]=c.n===2?2:1;S.dirty=1}if(c.k==='will'){const n=clamp(c.n|0,0,WILL.length-1);if(o)o.wl=n;else{const h=S.nx.find(h=>h.p===p);if(h&&!(h.wl>=0)){h.wl=n;emit({k:'will',p,nm:h.nm,c:h.c,sk:h.sk,wl:n})}}S.dirty=1}if(c.k==='pass'){const h=S.nx.find(h=>h.p===p);if(h&&h.tl.includes(c.t)){h.k=c.t;S.dirty=1;const l=S.log.filter(q=>q.nm===h.nm&&q.gen===h.gen).pop();if(l)l.k=c.t}}
 if(c.k==='mv'){const q=o||S.gh[p],f=v=>Number.isFinite(+v)?clamp(+v,-1,1):0;if(q&&!vrOn(S,o)){q.dx=f(c.x);q.dz=f(c.z)}}}
/* ---- やること。全員の画面で、その人に合う目標をひとつ選ぶ。住人も同じ目標で動く ---- */
const spots=S=>{const T_=terrain(S.sd);return T_.spots||(T_.spots=(()=>{const K=T_.lake,L=[];for(let x=-14;x<15;x++)for(let z=-14;z<15;z++)if(ter(S.sd,x,z)&&Math.hypot(x-K.x,z-K.z)<K.r+1.6&&Math.hypot(x,z)<12.4){const h=shore(S,{x,z})[0];if(h&&!T_.block.has((z+H_)*W+x+H_))L.push({x:x+h[0]*.3,z:z+h[1]*.3})}return L})())};
const MOBN={slime:'スライム',boar:'イノシシ',yeti:'イエティ',mummy:'砂むし',shroom:'キノコ'};
export function goals(S,o){const L=[],D=(x,z)=>Math.hypot(x-o.x,z-o.z),add=(p,k,t,x,z,e={})=>{let q=p-Math.min(3,D(x,z)*.12);for(const b of S.b)if(b.p&&b!==o&&Math.hypot(b.x-x,b.z-z)<2&&D(x,z)>2)q-=.8;L.push({p:q,k,t,x,z,...e})},fk=o.ro,site=f=>{let m=-1,d=1e9;for(let t=0;t<9;t++)if(f(S.fc[t],t)){const e=sd_(o,t);if(e<d){d=e;m=t}}return m};let i;
 if(inD(o)&&!vrOn(S,o))return dgoals(S,o,add,L);if(S.e.some(e=>e.k==='kai')&&S.fc[CN].l>0&&(S.e.find(e=>e.k==='kai').sh>0||o.id%2)&&S.b.filter(b=>b!==o&&b.gl&&b.gl.k==='can').length<2)add(24,'can','大砲を撃てる',sx(CN),sz(CN),{ic:'hit',red:1});
 for(const e of S.e.slice(0,6))add(20,'e',{tako:'大ダコ',kai:'大きな影',wolf:'影の狼',bug:'いなご'}[e.k]||'マモノの群れ',e.x,e.z,{ic:'hit',red:1,id:e.id});if((i=site(b=>b.f>0))>=0)add(20,'fire',`${T[i].k}が燃えている`,sx(i),sz(i),{ic:'drop',red:1});
 if(vrOn(S,o)){const q=S.b.filter(b=>!vrOn(S,b)).sort((a,b)=>D(a.x,a.z)-D(b.x,b.z))[0];return q?[{p:30,k:'claw',t:'体が、いうことをきかない',x:q.x,z:q.z,ic:'hit',red:1,id:q.id}]:[]}
 const V7=S.vr&&S.vr.st&&S.vr.m;if(V7){const q=S.b.filter(b=>vrOn(S,b)).sort((a,b)=>D(a.x,a.z)-D(b.x,b.z))[0];if(q){if(o.vx)add(23,'vax',`${q.nm}へワクチンを`,q.x,q.z,{ic:'heart',red:1,id:q.id});else if(V7===2)add(21,'beat',`裏切り猫の${q.nm}`,q.x,q.z,{ic:'hit',red:1,id:q.id});else if(S.fc[7].l&&!S.b.some(b=>b!==o&&b.vx))add(21,'vac','ワクチンを作れる',sx(7),sz(7),{ic:'heart',red:1});else if(S.fc[7].c>0)add(19,'help','診療所を工事中',sx(7),sz(7),{ic:'ham',red:1})}}
 for(const e of S.m)if(e.rg>0&&(o.p||o.life>45||!S.b.some(b=>b!==o)))add(20.5,'rage',`怒った${BOSS[e.k][0].split(' ')[1]}`,e.x,e.z,{ic:'hit',red:1,id:e.id});
 const nd=k=>{let m=null,d=1e9;for(const w of S.w)if(w.k===k){const e=D(w.x,w.z)+(Math.hypot(w.x,w.z)>9?2:0)+(S.b.some(b=>b!==o&&b.gl&&b.gl.id===w.id)?4:0)-(S.mk.some(q=>q.id===w.id)?5:0);if(e<d){d=e;m=w}}return m},hunt=k=>{let m=null,d=1e9;for(const e of S.m)if(!e.boss&&!e.dg&&(k===0||DR[e.k]===k)&&(!e.big||armed(o)&&o.life>70)){const q=D(e.x,e.z)+(S.b.some(b=>b!==o&&b.gl&&b.gl.id===e.id)?2:0);if(q<d){d=q;m=e}}return m};
 const h=cur(S);if(h&&h.s>0)add((h.p?15:10)+(h.s===2?2:-2.6*S.b.filter(b=>b!==o&&(sd_(b,0)<1.5||b.gl&&b.gl.k==='box')).length),'box',h.s===1?`${h.nm}の次の命を温める`:'箱が開きそう！',sx(0),sz(0),{ic:'heart',a:Math.round(boxP(h)*100),b:100,pc:1});
 if((i=site(b=>b.z>0))>=0)add(14,'fix',`${T[i].k}がこわれている`,sx(i),sz(i),{ic:'ham'});
 const lowF=S.food<S.pop*.4+12&&S.rf<eat(S)+.35,wn=burn(S)*27,cold=S.tt>42&&S.tt<130&&S.wood<wn;
 if(use(S,1,o))add(lowF?14:11.5,'farm','畑が実っている',sx(1),sz(1),{ic:'crop'});if(lowF){const w=nd(2);if(w)add(11.4,'berry','木の実がある',w.x,w.z,{ic:'crop',id:w.id})}
 {const Q=spots(S);if(Q.length){let m=Q[0],d=1e9;for(const q of Q){const e=D(q.x,q.z)+(S.b.some(b=>b!==o&&Math.hypot(b.x-q.x,b.z-q.z)<.8)?3:0);if(e<d){d=e;m=q}}add((lowF?11.2:4)+(fk===3?2:0)+(o.f?.8:0),'fish','湖で釣りができる',m.x,m.z,{ic:'fish'})}}
 if(cold){const w=nd(0);if(w)add(11.5+(fk===1?1.5:0),'cold','冬にそなえて、木がほしい',w.x,w.z,{ic:'wood',id:w.id,a:Math.floor(S.wood),b:Math.ceil(wn)})}
 const tg=target(S,o),n=tg&&tg.n;if(n){const nm=tg.w==='g'?GEAR[tg.t].k:tg.t===RK?STAGE[S.fc[RK].l]:T[tg.t].k;let any=0;n.forEach((v,k)=>{const a=stk(S,k)-(k===0&&S.tt>42?wn*.5:0);if(!v||a>=v)return;any=1;const ot=S.b.filter(b=>b!==o&&b.gl&&b.gl.mt===k).length,e={a:Math.max(0,Math.floor(a)),b:v,to:nm,mt:k};if(k<2||k===3){if(k===3&&!o.eq[4])return;const w=nd(k);if(w)add(9.6-ot*1.3+(fk===k+1?1.4:0),'get'+k,`${nm}に使う${KN[k]}`,w.x,w.z,{ic:['wood','ham','','star'][k],id:w.id,...e})}else if(k===2){const q=spots(S)[0];if(q)add(8.8,'fish2',`${nm}に使う食`,q.x,q.z,{ic:'fish',...e})}else if(o.life>(o.p?34:55)){const m=hunt(k);if(m)add(10.4-ot*1.1+(fk===0?1:0),'hunt'+k,`${MOBN[m.k]}が${KN[k]}を落とす`,m.x,m.z,{ic:'hit',id:m.id,...e})}});if(!any&&o.p)add(12,'make',`${nm}を作れる`,o.x,o.z,{ic:'ham',nf:1})}
 if(o.life>45){const m=hunt(0);if(m)add(7.6+(fk===0?1.5:0),'hunt','敵が素材を持っている',m.x,m.z,{ic:'hit',id:m.id})}
 if((i=site(b=>b.c>0))>=0)add(10.6,'help',`${i===RK?STAGE[S.fc[RK].l]:T[i].k}を工事中`,sx(i),sz(i),{ic:'ham'});
 {const w=nd(4);if(w)add(7.6+(S.mk.some(q=>q.id===w.id)?1.5:0),'chest','宝箱がある',w.x,w.z,{ic:'star',id:w.id})}
 {const pwr=power(S,o)/wep(o).cd;if(armed(o)&&o.life>70&&(gate(S)||pwr>5)){let m=null,d=1e9;for(const e of S.m)if(e.boss&&!e.dg){const q=D(e.hx,e.hz);if(q<d){d=q;m=e}}if(m)add((gate(S)?9:4)+Math.min(4,pwr/(1.6+S.kl*.9))-(pwr<2.6+S.kl*1.1?5:0),'boss',`${BOSS[m.k][0].split(' ')[0]}に主がいる`,m.x,m.z,{ic:'hit',s:`部品 ${relics(S)}/4`,id:m.id})}}
 {const b=keyOf(S),G=b&&terrain(S.sd).gates[b],ti=DTIER[b]||0,pwr=power(S,o)/wep(o).cd;if(G)add(pwr>2.4+ti*1.25&&o.life>120&&armed(o)&&!(S.tt>95&&S.wood<wn)?11.2:5,'dgn',`${DKEY[b][0]}に『${DKEY[b][1]}』がある`,G.x,G.z,{ic:'star'})}
 const seen={};return L.sort((a,b)=>b.p-a.p).filter(g=>g.red&&g.k==='e'||(seen[g.k]?0:seen[g.k]=1))}
function dgoals(S,o,add,L){const b=dOf(o.x),D=dungeon(b),d=S.dg[b]||{r:0},hu=S.b.some(q=>q.p&&inD(q)&&dOf(q.x)===b);if(d.done||!o.p&&!hu||o.life<45&&o.p&&!S.m.some(e=>e.dg===b&&e.boss)){const z=d.done?D.R[D.R.length-1].c:.3;add(20,'exit','外へ出られる',D.x,z,{ic:'star'})}
 for(const e of S.m)if(e.dg===b)add(e.boss?15:16,e.boss?'boss':'hunt','敵',e.x,e.z,{ic:'hit',id:e.id});const R=D.R[d.r];if(R&&!d.done)add(9,'adv','奥へ進める',D.x,R.c,{ic:'star'});return L.sort((a,b)=>b.p-a.p)}
/* ---- 住人の頭 ---- */
function go(o,x,z,r){const d=Math.hypot(x-o.x,z-o.z);if(d<r){o.dx=o.dz=0;return true}o.dx=(x-o.x)/d;o.dz=(z-o.z)/d;if(o.sd_>0){const a=o.dx;o.dx=-o.dz*o.sg;o.dz=a*o.sg}return false}
/* 住人は、余っている材料で自分の道具だけを作る。起きている人がだれもいなければ、街も進める */
function craft(S,o,emit,lead){const wp=o.wp;craft_(S,o,emit,lead);if(o.wp>2&&wp>=0&&wp<3)o.wp=wp}
function craft_(S,o,emit,lead){const g=target(S,o);if(!g||!g.n)return;if(lead||!S.b.some(b=>b.p)){const wn=burn(S)*20;if(can(S,g.n)&&!(g.n[0]&&S.tt>50&&S.wood-g.n[0]<wn*.7&&S.tt<115))make(S,o,g.w==='f'?'f':'g',g.t,emit)}else if(g.w==='g'&&g.n.every((v,k)=>!v||stk(S,k)>=v*(o.eq[g.t]?2:1.5)+(k<2?8:3)))make(S,o,'g',g.t,emit)}
export function brain(S,o,dt,emit,q={}){o.ct=(o.ct||0)-dt;if(o.ct<=0&&!vrOn(S,o)){o.ct=q.w?1.5:4;craft(S,o,emit,q.w)}o.th=(o.th||0)-dt;o.ac=(o.ac||0)-dt;o.sd_=(o.sd_||0)-dt;const press=()=>{if(o.ac<=0){o.ac=q.w||[.42,.42,.5,.58,.66,.7][here(S).length];act(S,o,emit,1)}};
 // 道がふさがっていたら、少し横へよける
 o.pt=(o.pt||0)+dt;if(o.pt>1.2){if((o.dx||o.dz)&&o.lx!==undefined&&Math.hypot(o.x-o.lx,o.z-o.lz)<.35){o.sd_=.9;o.sg=Math.random()<.5?1:-1}o.lx=o.x;o.lz=o.z;o.pt=0}
 const z=S.zn.find(z=>Math.hypot(z.x-o.x,z.z-o.z)<z.r+.25&&z.t<(q.w?.95:.6));if(z){const a=o.x-z.x||.1,b=o.z-z.z||.1,l=Math.hypot(a,b);o.dx=a/l;o.dz=b/l;return}
 if(o.th<=0){o.th=q.w?rnd(.35,.7):rnd(.5,1.2);const me=q.w,hu=!me&&!S.e.length&&S.b.find(b=>b.p&&inD(b)===inD(o)&&Math.hypot(b.x,b.z)>6.5),cl=S.b.filter(b=>b!==o&&b.gl);let L=goals(S,o).filter(g=>me||inD(o)?1:g.k!=='boss'&&g.k!=='dgn'&&Math.hypot(g.x,g.z)<(armed(o)&&o.life>50?17:12));for(const g of L){if(cl.some(b=>b.gl.k===g.k&&(g.id===undefined||b.gl.id===g.id))&&!['box','fire','e','rage','vax','beat','help'].includes(g.k))g.p-=me?1.5:2.6;if(!me)g.p+=rnd(-1.2,1.2);if(o.gl&&o.gl.k===g.k&&o.gl.id===g.id)g.p+=1}L.sort((a,b)=>b.p-a.p);o.gl=L[0]||null;const m=S.m.filter(m=>(!m.boss||m.aw&&(o.life>45||m.rg>0&&o.life>25))&&(m.an||m.boss)&&H2(m,o)<3.2)[0];if(m&&!(o.gl&&/claw|vax|beat|vac/.test(o.gl.k)))o.gl={k:'m',id:m.id};else if(hu&&(o.ro===0||S.m.some(m=>(m.aw||m.an)&&H2(m,hu)<4.5))&&!(o.gl&&o.gl.red))o.gl={k:'fol',id:hu.id}}
 const g=o.gl;if(!g){o.dx=o.dz=0;return}
 if(g.k==='claw'||g.k==='vax'||g.k==='beat'){const e=S.b.find(b=>b.id===g.id);if(!e||!S.vr){o.gl=null;o.dx=o.dz=0;o.th=0;return}if(go(o,e.x,e.z,g.k==='beat'?1.6:1.15))press();return}
 if(g.k==='e'||g.k.startsWith('hunt')||g.k==='m'||g.k==='boss'||g.k==='rage'){const e=S.e.find(e=>e.id===g.id)||S.m.find(e=>e.id===g.id);if(!e){o.gl=null;o.dx=o.dz=0;o.th=0;return}const d=H2(e,o);const R=wep(o).r;if(d<(e.k==='tako'||e.k==='kai'?R+1.3:e.boss?R+.6:R*.88)){o.dx=o.dz=0;if(d<(R>3?2:1)&&!e.boss&&e.k!=='tako'){o.dx=(o.x-e.x)/d;o.dz=(o.z-e.z)/d}press()}else go(o,e.x,e.z,.5);return}
 if(g.k==='fol'){const b=S.b.find(b=>b.id===g.id);if(!b){o.gl=null;return}go(o,b.x+Math.cos(o.id)*.9,b.z+Math.sin(o.id)*.9,.5);return}
 if(g.k==='dgn'){if(go(o,g.x,g.z,.8)){o.gl={...g,k:'enter'};press()}return}if(g.k==='enter'||g.k==='exit'){if(go(o,g.x,g.z,.6))press();return}if(g.k==='adv'){go(o,g.x,g.z,.5);return}
 if(g.k==='fish'||g.k==='fish2'){if(o.f){o.dx=o.dz=0;if(o.f.b>0&&o.f.b<1)press()}else if(go(o,g.x,g.z,.13))press();return}
 if(g.id!==undefined&&!S.w.some(w=>w.id===g.id)){o.gl=null;o.dx=o.dz=0;o.th=0;return}
 if(go(o,g.x,g.z,g.x===0&&g.z===0?1.15:.75)){const c=ctx(S,o,1);if(!c||c.k==='no'||c.k==='none'||c.k==='fish'){o.gl=null;o.th=Math.min(o.th,.2)}else press()}}
