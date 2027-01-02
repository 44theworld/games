/* ===== ルールとデータ。SK / GEAR / REL / CLS の並び順は合言葉の番号なので、追加は必ず末尾へ（技40・装備40・遺品30・職業32まで） ===== */
var R=Math.random, ri=(a,b)=>a+Math.floor(R()*(b-a+1)), pick=a=>a[Math.floor(R()*a.length)], fl=Math.floor;
var LAST=18;
const TUNE={sd:.2,se:.5,s0:.22,s0e:.45,sr:.12,sre:.2,lk:.15,abf:.7,abp:.7,abw:.9,abc:2.4,abq:1.28,soft:.16,bp:1.1,hp:39,hpg:1.18,pow:1.18,powg:0.09,elite:1.45,mid:2.6,boss:3,cap:.7,lv:1.05,wake:4,ab:.43,gh2:.5,gp2:.19,ghf:.62,gpf:.17,gev:.35,gpa:.4,gst:.5,nma:1,nsk:.6,ngr:1.4,nlo:.15,gcap:30,disc:.85,rest2:.5};
const FLOOR=['地下墓地','血の礼拝堂','災いの底','奈落'],QN=['','並','希少','秘宝','伝説','深淵'];
const floorOf=r=>Math.min(2,fl((r-1)/6)),posOf=r=>(r-1)%6;

/* 技: b=[威力,回数] pre=攻撃前 f=攻撃後 */
const SK=[
{id:'slash',n:'斬る',t:'',cd:0,b:()=>[8,1],d:'すなおな一撃'},
{id:'guard',n:'盾をかまえる',t:'',cd:1,f:(G,u)=>{block(G,u,13*u.pow)},d:'守り13を得る'},
{id:'full',n:'渾身',t:'',cd:3,b:()=>[24,1],d:'重い一撃'},
{id:'fire',n:'火の玉',t:'火',cd:0,b:()=>[7,1],f:(G,u,t)=>burn(G,t,3),d:'炎+3'},
{id:'mist',n:'こごえる霧',t:'',cd:3,b:()=>[6,1],f:(G,u,t)=>{t.weak=Math.max(t.weak,2)},d:'相手の攻撃を2回弱める'},
{id:'chant',n:'詠唱',t:'',cd:2,f:(G,u)=>{block(G,u,8*u.pow);u.charge=2},d:'守り8。次の攻撃技が2倍'},
{id:'knife',n:'短剣投げ',t:'',cd:0,b:()=>[5.1,2],d:'2回当たる'},
{id:'dodge',n:'身かわし',t:'',cd:4,f:(G,u)=>{u.evade++;cds(u,1)},d:'次の1発をよける。他の技が早く戻る'},
{id:'venom',n:'毒塗り',t:'毒',cd:2,b:()=>[3,1],f:(G,u,t)=>poison(G,t,5),d:'毒+5'},
{id:'bite',n:'蛇のひと噛み',t:'毒',cd:1,b:()=>[7,1],f:(G,u,t)=>poison(G,t,4),d:'毒+4'},
{id:'pop',n:'毒を爆ぜさせる',t:'毒',cd:3,b:(u,t)=>[4+t.poison*2.2,1],f:(G,u,t)=>{t.poison=fl(t.poison/2)},d:'相手の毒が多いほど痛い。毒は半分になる'},
{id:'torch',n:'たいまつ押しつけ',t:'火',cd:2,b:()=>[7,1],f:(G,u,t)=>burn(G,t,6),d:'炎+6'},
{id:'blaze',n:'大炎上',t:'火',cd:3,f:(G,u,t)=>burn(G,t,Math.max(4,t.burn)),d:'相手の炎を2倍にする（最低+4）'},
{id:'oil',n:'油まき',t:'火',cd:2,f:(G,u,t)=>{burn(G,t,5);t.weak=Math.max(t.weak,1);block(G,u,6*u.pow)},d:'炎+5、守り6、相手を1回弱める'},
{id:'blood',n:'血の一閃',t:'血',cd:1,pre:(G,u)=>pay(G,u,.09),b:()=>[23,1],d:'HPを9%払って斬る'},
{id:'suck',n:'すする',t:'血',cd:2,b:()=>[11,1],f:(G,u,t,v)=>heal(G,u,Math.min(v*.6,u.max*.3)),d:'与えた分の6割を回復（最大HPの3割まで）'},
{id:'donate',n:'血をささげる',t:'血',cd:2,f:(G,u)=>{pay(G,u,.12);u.rage+=3;block(G,u,8*u.pow)},d:'HPを12%払い、怒り+3と守り8'},
{id:'slap',n:'金貨の雨',t:'金',cd:1,b:u=>[7+Math.min(u.gold,400)*.105,1],d:'持っている金が多いほど痛い'},
{id:'bribe',n:'買収',t:'金',cd:4,pre:(G,u)=>{u.paid=u.gold>=15;if(u.paid)u.gold-=15},f:(G,u,t)=>{u.paid?stun(G,t):say(G,'金が足りない！')},d:'金15を払い、相手を1回休みにする'},
{id:'invest',n:'墓前の供え',t:'金',cd:2,f:(G,u)=>{gold(G,u,8+fl(u.gold*.1));block(G,u,11*u.pow)},d:'金+8と所持金の1割、守り11。戦闘中に増える金は30まで'},
{id:'point',n:'呪いの指さし',t:'呪',cd:1,b:()=>[15,1],f:(G,u)=>curse(G,u,1),d:'自分に呪い+1'},
{id:'grudge',n:'怨嗟の連撃',t:'呪',cd:2,b:u=>[3.4,Math.min(8,2+fl(u.curse/2))],d:'呪い2つごとに攻撃が1回増える（最大8回）'},
{id:'purge',n:'厄払い',t:'呪',cd:3,f:(G,u)=>{let c=u.curse;u.curse=0;heal(G,u,u.max*Math.min(.6,.08+.05*c))},d:'呪いをすべて消し、その分だけ回復'},
{id:'stab',n:'乱れ突き',t:'',cd:2,b:()=>[4,4],d:'4回当たる'},
{id:'breath',n:'深呼吸',t:'',cd:4,f:(G,u)=>{heal(G,u,u.max*.2);cds(u,1)},d:'HPを20%回復。他の技が早く戻る'},
{id:'defy',n:'居直り',t:'血',cd:2,f:(G,u)=>{block(G,u,6*u.pow+(u.max-u.hp)*.35);u.rage++},d:'減ったHPが多いほど守りを得る。怒り+1'},
{id:'gap',n:'間合い斬り',t:'',cd:0,b:u=>[u.prev&&!SKi[u.prev].b?16:7,1],d:'直前の技が攻撃でなければ2倍以上痛い'},
{id:'bash',n:'盾打ち',t:'',cd:1,b:u=>[7+Math.min(40,(u.kept||0)/u.pow*.9),1],d:'使わずに残った守りを、威力に変える'},
{id:'riposte',n:'返し刃',t:'',cd:2,f:(G,u)=>{block(G,u,9*u.pow);u.counter=7*u.pow},d:'守り9。次の番まで、攻撃されるたび反撃'},
{id:'chase',n:'追い討ち',t:'',cd:1,b:(u,t)=>[t.weak>0||t.stun||t.imm>0?21:9,1],d:'弱体か、休ませた相手に2倍以上痛い'},
{id:'godspeed',n:'神速',t:'',cd:5,f:(G,u)=>{u.cd={};u.used=[];block(G,u,6*u.pow)},d:'守り6。他の技を、すぐまた使えるようにする'},
{id:'edge',n:'蝕む刃',t:'毒',cd:3,b:()=>[6,1],f:(G,u)=>{u.edge++},d:'この戦闘中、攻撃が当たるたび毒+1（重なる）'},
{id:'miasma',n:'腐りの霧',t:'毒',cd:3,f:(G,u,t)=>{poison(G,t,4);t.weak=Math.max(t.weak,1);if(t.poison>=10)stun(G,t)},d:'毒+4、1回弱める。毒10以上なら1回休み'},
{id:'burst',n:'爆炎',t:'火',cd:2,b:(u,t)=>[4+t.burn*3,1],f:(G,u,t)=>{t.burn=0},d:'相手の炎をすべて燃やしつくして大ダメージ'},
{id:'embers',n:'消えずの火',t:'火',cd:4,f:(G,u,t)=>{burn(G,t,4);t.kburn=3},d:'炎+4。3ターンのあいだ炎が減らない'},
{id:'lifeblade',n:'命の刃',t:'血',cd:1,b:u=>[8+(1-u.hp/u.max)*20,1],d:'自分の減ったHPが多いほど痛い'},
{id:'pact',n:'血の盟約',t:'血',cd:4,f:(G,u)=>{pay(G,u,.15);u.charge=1.8;cds(u,2)},d:'HPを15%払う。次の攻撃技1.8倍、待ち時間−2'},
{id:'goldwall',n:'黄金の盾',t:'金',cd:2,f:(G,u)=>block(G,u,(9+Math.min(u.gold,300)*.07)*u.pow),d:'持っている金が多いほど守りを得る'},
{id:'merc',n:'傭兵',t:'金',cd:4,f:(G,u)=>{if(u.gold<20)return say(G,'金が足りない！');u.gold-=20;u.merc=3},d:'金20を払う。3ターンのあいだ、毎ターン斬りかかる'},
{id:'hexthrow',n:'呪い返し',t:'呪',cd:2,b:u=>[5+Math.min(12,u.curse)*2.4,1],f:(G,u)=>{u.curse=fl(u.curse/2)},d:'呪いが多いほど痛い。呪いは半分になる'},
{id:'jab',n:'牽制',t:'',cd:0,b:()=>[3.6,1],d:'気力を使わずに打てる'},
{id:'parry',n:'受け流し',t:'',cd:2,f:(G,u,t)=>{block(G,u,7*u.pow);t.weak=Math.max(t.weak,1)},d:'守り7。相手を1回弱める'},
{id:'cleaver',n:'両断',t:'',cd:2,b:()=>[36,1],d:'すべてをこめた一撃'},
{id:'rally',n:'息つぎ',t:'気',cd:3,f:(G,u)=>{en(G,u,1);},d:'気力+1'},
{id:'wall',n:'鉄壁',t:'',cd:2,f:(G,u)=>block(G,u,27*u.pow),d:'守り27を得る'},
{id:'probe',n:'見きわめ',t:'気',cd:2,f:(G,u)=>{block(G,u,6*u.pow);u.enx=(u.enx||0)+1},d:'守り6。次の番、気力+1'},
{id:'flow',n:'流れ斬り',t:'',cd:1,b:u=>[6+4*(u.used||[]).length,1],d:'この番に使った技が多いほど痛い'},
{id:'sever',n:'断ち切り',t:'',cd:2,b:(u,t)=>[t.hp<t.max*.4?32:15,1],d:'HP40%未満の相手には2倍以上痛い'},
{id:'shove',n:'体当たり',t:'',cd:2,b:()=>[5,1],f:(G,u,t)=>crack(G,t,2),d:'ひび2（受けるダメージ1.35倍）'},
{id:'reckless',n:'捨て身',t:'',cd:1,b:()=>[25,1],f:(G,u)=>crack(G,u,1),d:'自分にひび1。次の敵の攻撃が痛くなる'},
{id:'needle',n:'毒針',t:'毒',cd:1,f:(G,u,t)=>poison(G,t,2),d:'毒+2'},
{id:'corrode',n:'腐食',t:'毒',cd:3,f:(G,u,t)=>{poison(G,t,6);crack(G,t,2)},d:'毒+6とひび2'},
{id:'sip',n:'毒をすする',t:'毒',cd:2,f:(G,u,t)=>{heal(G,u,Math.min(u.max*.14,t.poison*1.3));block(G,u,5*u.pow)},d:'相手の毒が多いほど回復（14%まで）。守り5'},
{id:'spark',n:'火花',t:'火',cd:1,f:(G,u,t)=>burn(G,t,2),d:'炎+2'},
{id:'firewall',n:'炎の壁',t:'火',cd:2,f:(G,u)=>{block(G,u,9*u.pow);u.fwall=1},d:'守り9。次の敵の番、攻撃されるたび相手に炎+3'},
{id:'pyre',n:'火葬',t:'火',cd:3,b:()=>[12,1],f:(G,u,t)=>burn(G,t,11),d:'炎+11'},
{id:'oath',n:'血をわかす',t:'血気',cd:2,f:(G,u)=>{pay(G,u,.05);en(G,u,1)},d:'HPを5%払い、気力+1'},
{id:'gore',n:'血しぶき',t:'血',cd:1,pre:(G,u)=>pay(G,u,.04),b:()=>[4.6,3],d:'HPを4%払って3回斬る'},
{id:'banquet',n:'血の宴',t:'血',cd:3,b:()=>[8,2],f:(G,u)=>heal(G,u,u.max*.09),d:'2回当たり、HPを9%回復'},
{id:'hireling',n:'用心棒',t:'金',cd:2,f:(G,u)=>{if(u.gold<8)return say(G,'金が足りない！');u.gold-=8;block(G,u,13*u.pow)},d:'金8を払い、守り13'},
{id:'gilt',n:'金箔の刃',t:'金',cd:1,b:()=>[9,1],f:(G,u)=>gold(G,u,3),d:'金+3'},
{id:'splurge',n:'大盤ぶるまい',t:'金',cd:2,pre:(G,u)=>{u.paid=u.gold>=20;if(u.paid)u.gold-=20},b:u=>[u.paid||u.gold>=20?33:9,1],d:'金20を払って叩きつける。足りないと弱い'},
{id:'omen',n:'凶兆',t:'呪気',cd:2,f:(G,u)=>{curse(G,u,1);en(G,u,1)},d:'自分に呪い+1、気力+1'},
{id:'jinx',n:'呪縛',t:'呪',cd:3,f:(G,u,t)=>{curse(G,u,1);t.weak=Math.max(t.weak,2);block(G,u,6*u.pow)},d:'自分に呪い+1。相手を2回弱め、守り6'}
,
{id:'surge',n:'気炎',t:'気',cd:4,f:(G,u)=>{en(G,u,2);u.enx=(u.enx||0)-1},d:'気力+2。次の番は−1'},
{id:'focus',n:'集中',t:'気',cd:3,f:(G,u)=>{block(G,u,4*u.pow);u.enx=(u.enx||0)+2},d:'守り4。次の番、気力+2'},
{id:'allout',n:'出しきり',t:'気',cd:1,b:u=>[13*Math.max(1,u.xn||u.en||1),1],show:'気力ごとに13',d:'残りの気力をすべて使う。使った分だけ痛い'},
{id:'stride',n:'連なる歩み',t:'気',cd:2,f:(G,u)=>{block(G,u,6*u.pow);u.disc=1},d:'守り6。次に使う技の気力が1減る'},
{id:'siphon',n:'気を奪う',t:'気',cd:2,b:()=>[8,1],f:(G,u,t)=>{if(t.weak>0||t.crk>0||t.stun||t.open)en(G,u,1)},d:'相手が弱体・ひび・隙のどれかなら、気力+1'},
{id:'furnace',n:'炉心',t:'気',cd:9,f:(G,u)=>{u.enb=Math.min(2,(u.enb||0)+1)},d:'この戦闘中ずっと、毎ターンの気力+1'},
{id:'kindle',n:'種火',t:'火気',cd:2,f:(G,u,t)=>{let k=t.burn>=5;burn(G,t,3);if(k)en(G,u,1)},d:'炎+3。相手の炎が5以上なら、気力+1'},
{id:'highs',n:'毒の昂ぶり',t:'毒気',cd:2,f:(G,u,t)=>{if(t.poison<3)return say(G,'毒が足りない');t.poison-=3;en(G,u,2)},d:'相手の毒を3へらし、気力+2'},
{id:'expose',n:'身をさらす',t:'血',cd:3,f:(G,u)=>{u.charge=Math.max(u.charge||0,2.2);u.exp=1;say(G,`${u.n}は、守りを捨てた`)},d:'【もろ刃】次の攻撃技が2.2倍。次の敵の番、受けるダメージも1.7倍'},
{id:'finale',n:'奥義・連環',t:'',cd:3,b:u=>[10+5*(u.lk||0),1],d:'連鎖1つごとに、威力+5'},
{id:'weakpt',n:'弱り目突き',t:'',cd:2,b:(u,t)=>[5*1.6**[t.poison>0,t.burn>0,t.crk>0,t.weak>0,t.open||t.stun].filter(Boolean).length,1],d:'相手の毒・炎・ひび・弱体・隙、1種類ごとに1.6倍'},
{id:'rampage',n:'血の暴走',t:'血',cd:2,pre:(G,u)=>pay(G,u,.18),b:()=>[30,1],d:'HPを18%払い、力まかせに裂く'},
{id:'overheat',n:'過熱',t:'火気',cd:3,f:(G,u)=>{en(G,u,2);u.burn+=5;ev(G,'st',u,5,'炎')},d:'気力+2。自分に炎+5'},
{id:'fangs',n:'群れる牙',t:'毒',cd:1,b:()=>[2.3,4],d:'4回当たる'},
{id:'whirl',n:'火の輪',t:'火',cd:1,b:()=>[2.3,4],d:'4回当たる'}
];
/* 気力の値段。書いていないものは1 */
const COSTS={n_march:2,r_bet:0,r_pay:2,a_way:2,expose:0,finale:2,overheat:0,surge:0,furnace:3,highs:0,jab:0,rally:0,needle:0,spark:0,oath:0,hireling:0,omen:0,full:2,pop:2,blaze:2,suck:2,bribe:2,grudge:2,stab:2,breath:2,miasma:2,burst:2,wall:2,reckless:2,sever:2,corrode:2,banquet:2,splurge:2,cleaver:3,pyre:3,smite:2,h_eyes:2,snipe:2,trap:2,vital:2,brew:2,bats:2,allin:2,bury:2,waltz:2,cannon:2,verdict:2};
const EN=3,SKMAX=5,costOf=i=>COSTS[i]??1,en=(G,u,n)=>{if(u!==G.p){if(u.ghost)u.en=Math.max(0,(u.en??EN)+n);return}u.en=Math.max(0,(u.en??EN)+n);if(G.e)ev(G,'en',u,u.en,n)};
/* いま払う気力。「連なる歩み」の割引と、すべて使う技を見る。enMax=毎ターンもらえる気力 */
const ecost=(u,i)=>i=='allout'?Math.max(1,u.en??EN):Math.max(0,costOf(i)-(u.disc||0)),enMax=u=>EN+stat(u,'enmax')+(u.enb||0);
/* ひび: 受けるダメージが増える。自分の番のはじめに1減る */
function crack(G,t,n){t.crk=Math.max(t.crk||0,n);ev(G,'st',t,n,'ひび')}
/* 型: 技の組み合わせで効く。装備と同じ仕組みで働く */
const isGuard=s=>!!s.f&&/block\(/.test(s.f);
const STYLE=[
{id:'s毒',n:'毒の型',d:'毒を与えるたび、さらに+1',c:'毒の技を2つ以上',ok:(c)=>c.毒>=2,pplus:1},
{id:'s火',n:'火の型',d:'炎を与えるたび、さらに+1',c:'火の技を2つ以上',ok:(c)=>c.火>=2,bplus:1},
{id:'s血',n:'血の型',d:'HPを払う量が半分になる',c:'血の技を2つ以上',ok:(c)=>c.血>=2,thrift:.5},
{id:'s金',n:'金の型',d:'毎ターン金+2。金が多いほどダメージ（50ごとに+5%）',c:'金の技を2つ以上',ok:(c)=>c.金>=2,turn:(G,u)=>gold(G,u,2),add:u=>fl(Math.min(u.gold,400)/50)*.05},
{id:'s呪',n:'呪の型',d:'呪いで受けるダメージが増えない',c:'呪の技を2つ以上',ok:(c)=>c.呪>=2,holy:1},
{id:'s守',n:'守の型',d:'守りの3割が、次の番に残る',c:'守りを得る技を2つ以上',ok:(c,l)=>l.filter(isGuard).length>=2,keepb:.3},
{id:'s連',n:'連撃の型',d:'ダメージ+18%',c:'攻撃技を4つ以上',ok:(c,l)=>l.filter(s=>s.b).length>=4,add:()=>.18},
{id:'s気',n:'気の型',d:'戦闘の最初の番、気力+2',c:'気の技を2つ以上',ok:c=>c.気>=2,start:(G,u)=>en(G,u,2)},
{id:'s変',n:'変幻の型',d:'技の待ち時間が1短くなる（2以上のもの）',c:'しるしを4種類以上（無印も1種）',ok:(c,l)=>new Set(l.map(s=>s.t[0]||'無')).size>=4,quick:1}
];
const _st={};
function styles(sk){let k=sk.join();if(_st[k])return _st[k];let l=sk.map(i=>SKi[i]).filter(s=>s&&!/^e_|^punch/.test(s.id)),c={毒:0,火:0,血:0,金:0,呪:0,気:0};for(const s of l)for(const x of s.t)c[x]++;return _st[k]=STYLE.filter(s=>s.ok(c,l))}
/* 職業だけが使う技。合言葉には職業として入るので、ここは自由に足してよい */
const CSK=[
{id:'smite',n:'聖なる一撃',t:'',cd:2,b:()=>[13,1],f:(G,u)=>heal(G,u,u.max*.07),d:'HPも7%回復'},
{id:'pray',n:'祈りの壁',t:'',cd:2,f:(G,u)=>{block(G,u,16*u.pow);u.poison=u.burn=0},d:'守り16。毒と炎を消す'},
{id:'arrow',n:'連射',t:'',cd:0,b:()=>[3.2,3],d:'3回当たる'},
{id:'snipe',n:'狙い撃ち',t:'',cd:2,pre:(G,u,t)=>{t.block=0},b:()=>[18,1],d:'相手の守りを砕いて射る'},
{id:'trap',n:'骨ばさみ',t:'',cd:4,b:()=>[6,1],f:(G,u,t)=>stun(G,t),d:'相手を1回休みにする'},
{id:'bonehit',n:'骨の槍',t:'',cd:0,b:()=>[8,1],d:'まっすぐ貫く'},
{id:'raise',n:'屍の招集',t:'呪',cd:3,f:(G,u)=>{if(u.tr=='necro'){let m=u.mem||0,z=u.m0??m;/* 粘って増やせないよう、戻せるのは戦闘開始時の数+2まで */u.mem=Math.max(m,Math.min(z+2,m+2+Math.ceil(z*.25)));ev(G,'arm',u,u.mem,1)}block(G,u,(8+Math.min(60,u.mem||0)*.15)*u.pow)},d:"くずれた骸骨を呼びもどす。守りも得る"},
{id:'axe',n:'大斧',t:'',cd:0,b:()=>[9,1],d:'力まかせの一撃'},
{id:'roar',n:'雄叫び',t:'血',cd:3,f:(G,u)=>{pay(G,u,.06);u.rage+=4},d:'HPを6%払い、怒り+4'},
{id:'shadowcut',n:'影打ち',t:'',cd:0,b:()=>[7.2,1],d:'影からの一撃'},
{id:'vital',n:'急所突き',t:'',cd:2,pre:(G,u)=>{u.sure=1},b:()=>[10,1],d:'かならず会心になる'},
{id:'vanish',n:'影に潜む',t:'',cd:4,f:(G,u)=>{u.evade++;u.charge=1.7},d:'次の1発をよけ、次の攻撃技が1.7倍'},
{id:'flask',n:'薬瓶投げ',t:'毒火',cd:0,b:()=>[6.6,1],f:(G,u,t)=>{poison(G,t,1);burn(G,t,1)},d:'毒+1と炎+1'},
{id:'brew',n:'調合',t:'毒火',cd:3,f:(G,u,t)=>{poison(G,t,Math.max(3,Math.ceil(t.poison*.5)));burn(G,t,Math.max(3,Math.ceil(t.burn*.5)));block(G,u,6*u.pow)},d:'相手の毒と炎を1.5倍に（最低+3）。守り6'},
{id:'coinhit',n:'銭投げ',t:'金',cd:0,b:()=>[7,1],f:(G,u)=>gold(G,u,1),d:'金+1'},
{id:'hexbolt',n:'呪詛',t:'呪',cd:0,b:()=>[7.2,1],d:'言葉で刺す'},
{id:'claw',n:'血の爪',t:'血',cd:0,b:()=>[8,1],d:'裂いて、すする'},
{id:'bats',n:'蝙蝠の群れ',t:'血',cd:3,b:()=>[3.4,5],d:'5回当たる'},
{id:'dice',n:'運命の賽',t:'',cd:0,b:()=>[ri(1,6)*3,1],show:'3〜18',d:'出た目の3倍の威力'},
{id:'allin',n:'オールイン',t:'',cd:3,b:()=>R()<.5?[44,1]:[1,1],show:'44か1',d:'半々で、大当たりか大はずれ'},
{id:'flip',n:'裏か表か',t:'',cd:3,f:(G,u)=>{R()<.55?heal(G,u,u.max*.28):curse(G,u,3)},d:'55%でHPを28%回復。はずれると呪い+3'},
{id:'peck',n:'つつく',t:'',cd:0,b:()=>[4.8,2],d:'2回当たる'},
{id:'crow',n:'鬨の声',t:'',cd:3,f:(G,u,t)=>{u.rage+=2;t.weak=Math.max(t.weak,2)},d:'怒り+2。相手の攻撃を2回弱める'},
{id:'nest',n:'卵を守る',t:'',cd:2,f:(G,u)=>block(G,u,(9+(u.mem||0)*2)*u.pow),d:'卵が多いほど守りを得る'},
{id:'shovel',n:'円匙',t:'',cd:0,b:()=>[8.4,1],d:'掘るように打つ'},
{id:'bury',n:'生き埋め',t:'',cd:4,b:()=>[17,1],f:(G,u,t)=>{t.weak=Math.max(t.weak,3)},d:'相手の攻撃を3回弱める'},
{id:'waltz',n:'剣の舞',t:'',cd:2,b:()=>[3.1,5],d:'5回当たる'},
{id:'cogfist',n:'歯車の拳',t:'',cd:0,b:()=>[7,1],d:'過充電をのせて殴れる'},
{id:'over',n:'過充電',t:'',cd:1,f:(G,u)=>{block(G,u,7*u.pow);u.charge=Math.min(4,(u.charge||1)*1.6)},d:'守り7。次の攻撃技が1.6倍。重ねるほど伸びる（4倍まで）'},
{id:'cannon',n:'腕砲',t:'火',cd:3,b:()=>[19,1],f:(G,u,t)=>burn(G,t,3),d:'炎+3'},
{id:'chop',n:'首切り刀',t:'',cd:0,b:()=>[9.2,1],d:'25%以下の敵を落とす'},
{id:'verdict',n:'判決',t:'',cd:3,b:(u,t)=>[13+(1-t.hp/t.max)*24,1],d:'相手の減ったHPが多いほど痛い'},
{id:'grope',n:'たぐりよせる',t:'',cd:0,b:u=>[4+Math.min(24,Object.values(u.rel).filter(n=>n>0).length*1.3),1],d:'遺品の種類が多いほど痛い'},
{id:'shed',n:'ぬぎすてる',t:'',cd:3,f:(G,u)=>{block(G,u,(8+Object.values(u.rel).reduce((a,n)=>a+n,0)*.8)*u.pow);u.weak=0},d:'遺品の数だけ守りを得る'},
{id:'h_eat',n:'むさぼる',t:'血',cd:0,b:()=>[8,1],f:(G,u,t,v)=>heal(G,u,Math.min(v*.25,u.max*.08)),d:'与えたダメージの25%を回復'},
{id:'h_eyes',n:'無数の眼',t:'呪',cd:3,b:()=>[3.4,5],f:(G,u,t)=>{t.weak=Math.max(t.weak,1)},d:'5回当たる。相手の攻撃を1回弱める'},
{id:'h_grin',n:'不敵な笑み',t:'呪',cd:3,f:(G,u)=>{block(G,u,(8+(u.mem||0)*.6)*u.pow);u.charge=Math.max(u.charge||0,1.6);curse(G,u,1)},d:'守り8（取り込んだ影の数で増える）。次の攻撃技が1.6倍。呪い+1'},
{id:'a_rush',n:'六腕乱打',t:'',cd:0,b:()=>[1.7,6],d:'6回当たる'},
{id:'a_step',n:'見切りの舞',t:'',cd:2,f:(G,u)=>{u.evade=(u.evade||0)+1;if(u.tr=='asura'){u.mem=Math.min(99,(u.mem||0)+4);ev(G,'cmb',u,u.mem,0)}},d:'次の1発をよける。連撃+4'},
{id:'a_way',n:'修羅道',t:'',cd:3,b:u=>[2.3,Math.max(6,Math.min(20,fl((u.tr=='asura'?u.mem||0:20)/2)))],f:(G,u)=>{if(u.tr=='asura')u.mem=fl((u.mem||0)/2)},d:'連撃2ごとに1回殴る（6〜20回）。連撃が半分になる'},
{id:'n_march',n:'亡者の行軍',t:'呪',cd:3,b:u=>[10+(u.tr=='necro'?u.mem||0:12)*TUNE.nma,1],f:(G,u)=>{if(u.tr=='necro'&&u.mem){u.mem-=Math.ceil(u.mem*.1);ev(G,'arm',u,u.mem,-1)}},d:'骸骨すべてで踏みつぶす。骸骨が1割くずれる'},
{id:'r_pull',n:'レバーを打つ',t:'',cd:0,b:()=>[8,1],f:(G,u)=>spin(G,u,1),d:'殴って、リールをもう1回まわす'},
{id:'r_bet',n:'命を賭ける',t:'血',cd:2,f:(G,u)=>{pay(G,u,.1);spin(G,u,4)},d:'HPを10%払ってまわす。大当たり率4倍'},
{id:'r_pay',n:'総払い出し',t:'金',cd:2,b:u=>[u.fev>0?34:15,1],d:'確変のあいだは、威力が2倍をこえる'}
];
const ESK=[
{id:'punch',n:'なぐる',t:'',cd:0,b:()=>[5,1],d:'ただなぐる'},
{id:'e_bite',n:'襲いかかる',t:'',cd:0,b:()=>[8,1]},{id:'e_flurry',n:'めった打ち',t:'',cd:2,b:()=>[4,3]},
{id:'e_heavy',n:'叩きつけ',t:'',cd:3,b:()=>[17,1]},{id:'e_guard',n:'身を固める',t:'',cd:3,f:(G,u)=>block(G,u,11*u.pow)},
{id:'e_spore',n:'毒の胞子',t:'毒',cd:2,b:()=>[3,1],f:(G,u,t)=>poison(G,t,3)},{id:'e_wax',n:'鬼火',t:'火',cd:2,b:()=>[4,1],f:(G,u,t)=>burn(G,t,3)},
{id:'e_cry',n:'血の涙',t:'呪',cd:3,b:()=>[5,1],f:(G,u,t)=>curse(G,t,2)},{id:'e_steal',n:'かすめ取り',t:'金',cd:2,b:()=>[6,1],f:(G,u,t)=>{let g=Math.min(8,t.gold);t.gold-=g;say(G,`金${g}を盗まれた`)}},
{id:'e_drain',n:'血吸い',t:'血',cd:2,b:()=>[9,1],f:(G,u,t,v)=>heal(G,u,Math.min(v,u.max*.12))},{id:'e_twin',n:'二段斬り',t:'',cd:3,b:()=>[7,2],f:(G,u,t)=>{t.weak=Math.max(t.weak,1)}},
{id:'e_seal',n:'断罪',t:'呪',cd:4,b:()=>[20,1],f:(G,u,t)=>curse(G,t,1)},{id:'e_king',n:'むさぼる口',t:'呪',cd:3,b:()=>[6,4]},{id:'e_rage',n:'怒りをためる',t:'',cd:4,f:(G,u)=>{u.rage+=3;block(G,u,8*u.pow)}},
{id:'e_bind',n:'影ぬい',t:'呪',cd:3,b:()=>[7,1],f:(G,u,t)=>{let l=t.sk.filter(i=>!(t.cd[i]>1));if(!l.length)return;let x=pick(l);t.cd[x]=3;say(G,`「${SKi[x].n}」が影にぬいつけられた。2ターン使えない`)},d:'技を1つ、2ターン使えなくする'},
{id:'e_chain',n:'重い鎖',t:'',cd:3,b:()=>[9,1],f:(G,u,t)=>{t.enx=(t.enx||0)-1;say(G,'体が重い。次の番、気力−1')},d:'次の番の気力を1減らす'},
{id:'e_crack',n:'ひび割り',t:'',cd:3,b:()=>[9,1],f:(G,u,t)=>crack(G,t,2),d:'ひび。次に受けるダメージが1.35倍になる'},
{id:'e_wind',n:'身をしずめる',t:'',cd:3,f:(G,u)=>{u.q=['e_smash'];block(G,u,6*u.pow);say(G,`${u.n}が、力をためている。次の一撃は重い`)},d:'次の番に、重い一撃が来る',warn:1},
{id:'e_smash',n:'叩きつぶす',t:'',cd:0,b:()=>[27,1],d:'重い一撃',warn:2},
{id:'e_exec',n:'首を落とす',t:'',cd:0,f:(G,u,t)=>{if(t.evade>0){t.evade=0;ev(G,'miss',t);say(G,'刃が空を切った！');u.doom=4}else{say(G,'刃がふりおろされた');if(!slay(G,t,`${u.n}に首を落とされた`))G.instant=true;ev(G,'dmg',t,999,'即死');u.doom=4}}}
];
/* 装備: q=レア度1-4。フックは (G,持ち主,相手,重なり数,値,種類) */
const GEAR=[
{id:'fang',q:1,n:'毒牙の指輪',t:'毒',d:'攻撃が当たるたび毒+1',hit:(G,u,t,n)=>poison(G,t,n)},
{id:'miser',q:2,n:'屍守りの兜',t:'毒金',d:'毒がダメージを与えるたび金+4',tick:(G,u,t,n,v,k)=>k=='毒'&&gold(G,u,4)},
{id:'apron',q:3,n:'腐王の外套',t:'毒',d:'相手の毒が自然に減らなくなる',keep:1},
{id:'vial',q:2,n:'疫病医の仮面',t:'毒',d:'毒の相手へのダメージ+45%',add:(u,t)=>t.poison?.45:0},
{id:'snake',q:2,n:'蛇皮の財袋',t:'毒金',d:'戦闘開始時、毒+2と金15ごとに毒+1（最大12）',start:(G,u,t)=>poison(G,t,Math.min(12,2+fl(u.gold/15)))},
{id:'glove',q:1,n:'焦げた籠手',t:'火',d:'攻撃が当たるたび炎+1',hit:(G,u,t,n)=>burn(G,t,n)},
{id:'match',q:1,n:'火種の壺',t:'火',d:'戦闘開始時、炎+7',start:(G,u,t)=>burn(G,t,7)},
{id:'candle',q:3,n:'聖燭台',t:'火',d:'炎のダメージが1.7倍',fire:.7},
{id:'gauze',q:2,n:'灰の包帯',t:'火血',d:'炎が与えたダメージの25%を回復',tick:(G,u,t,n,v,k)=>k=='火'&&heal(G,u,Math.min(v*.25,u.max*.12))},
{id:'mirror',q:3,n:'ひび割れた手鏡',t:'血',d:'HPが半分以下のとき、ダメージ+45%',add:u=>u.hp<=u.max/2?.45:0},
{id:'leech',q:2,n:'ヒルの首飾り',t:'血',d:'与えたダメージの10%を回復',hit:(G,u,t,n,v)=>heal(G,u,Math.min(v*.1,u.max*.1))},
{id:'red',q:2,n:'血の契約書',t:'血',d:'HPを払うたび怒り+2',pay:(G,u)=>{u.rage+=2}},
{id:'pack',q:2,n:'脈打つ心臓',t:'血',d:'最大HP+30%',maxhp:.3},
{id:'sword',q:3,n:'黄金の剣',t:'金',d:'金10ごとにダメージ+4%（最大+80%）',add:u=>fl(Math.min(u.gold,200)/10)*.04},
{id:'purse',q:1,n:'墓守りの財布',t:'金',d:'毎ターン金+3',turn:(G,u)=>gold(G,u,3)},
{id:'hammer',q:1,n:'盗掘者の槌',t:'金',d:'攻撃が当たるたび金+2',hit:(G,u)=>gold(G,u,2)},
{id:'coin',q:2,n:'渡し賃の銀貨',t:'金',d:'戦闘開始時、金10を払って相手を1回休みにする',start:(G,u,t)=>{if(u.gold>=10){u.gold-=10;stun(G,t)}}},
{id:'straw',q:2,n:'藁人形',t:'呪',d:'呪い1つごとにダメージ+5%（最大+60%）',add:u=>Math.min(12,u.curse)*.05},
{id:'beads',q:2,n:'黒い数珠',t:'呪',d:'戦闘開始時に呪い+2。受けるダメージ−20%',start:(G,u)=>curse(G,u,2),dr:.2},
{id:'receipt',q:2,n:'怨みの碑文',t:'呪金',d:'呪いを受けるたび金+5と守り4',cursed:(G,u)=>{gold(G,u,5);block(G,u,4*u.pow)}},
{id:'crown',q:3,n:'呪われた王冠',t:'呪',d:'ダメージ+60%。ただし毎ターン呪い+1',add:()=>.6,turn:(G,u)=>curse(G,u,1),bad:1},
{id:'armor',q:2,n:'泣く鎧',t:'呪血',d:'毎ターン守り10。ただし回復が半分になる',turn:(G,u)=>block(G,u,10*u.pow),half:1,bad:1},
{id:'staff',q:3,n:'双頭の杖',t:'',d:'25%で、使った技がもう一度出る',again:.25},
{id:'plate',q:1,n:'鉄の胸当て',t:'',d:'毎ターン守り5',turn:(G,u)=>block(G,u,5*u.pow)},
{id:'dagger',q:1,n:'鋭い短剣',t:'',d:'会心率+15%（会心は2倍）',crit:.15},
{id:'shield',q:1,n:'騎士の盾',t:'',d:'戦闘開始時、守り20',start:(G,u)=>block(G,u,20*u.pow)},
{id:'viper',q:4,n:'蛇王の牙',t:'毒',d:'毒のダメージが2倍。当たるたび毒+1',venom:1,hit:(G,u,t)=>poison(G,t,1)},
{id:'phoenix',q:4,n:'不死鳥の羽根',t:'火',d:'炎のダメージが2倍。毎ターン炎+3',fire:1,turn:(G,u,t)=>burn(G,t,3)},
{id:'scythe',q:4,n:'死神の鎌',t:'血',d:'攻撃後、HP25%以下の敵を即死させる（ボスは除く）。ダメージ+30%',reap:1,add:()=>.3},
{id:'chalice',q:4,n:'強欲の杯',t:'金',d:'金40ごとにダメージ+20%（最大+100%）',add:u=>.2*Math.min(5,fl(u.gold/40))},
{id:'saint',q:4,n:'聖者の首',t:'呪',d:'呪い1つごとにダメージ+7%（最大+84%）。呪いで受ける痛みが増えない',add:u=>Math.min(12,u.curse)*.07,holy:1,start:(G,u)=>curse(G,u,2)},
{id:'bellheart',q:4,n:'ウツロの心臓',t:'',d:'毎ターン怒り+1。戦闘中ずっと強くなる',turn:(G,u)=>{u.rage++}},
{id:'shoes',q:1,n:'軽業師の靴',t:'気',d:'気力0で技を使うたび、相手に5の追いうち',used:(G,u,t)=>{if(u===G.p?u.cc===0:R()<.4)raw(G,t,5*u.pow,'軽業')}},
{id:'chime',q:2,n:'空の風鈴',t:'気',d:'気力を使いきって番を終えると、守り12',empty:(G,u)=>block(G,u,12*u.pow)},
{id:'belt',q:2,n:'大力の帯',t:'気',d:'気力2以上を払う技のダメージ+40%',add:u=>u.cc>=2?.4:0},
{id:'drum',q:3,n:'早鐘の太鼓',t:'気',d:'戦闘の最初の番、気力+3',start:(G,u)=>en(G,u,3)},
{id:'jar',q:3,n:'気だめの壺',t:'気',d:'残した気力のうち1つが、次の番に持ちこされる',carry:1},
{id:'wick',q:4,n:'尽きない灯心',t:'気',d:'毎ターンの気力+1',enmax:1},
{id:'links',q:2,n:'連環の腕輪',t:'気',d:'連鎖の伸びが1.7倍になる',lkp:.7},
{id:'gsword',q:3,n:'硝子の大剣',t:'',d:'【もろ刃】ダメージ2倍。受けるダメージも1.6倍',risk:1,frail:.6,mul:()=>2},
{id:'bare',q:2,n:'無防備の面',t:'血',d:'【もろ刃】ダメージ1.7倍。守りを得られない',risk:1,nob:1,mul:()=>1.7},
{id:'brink',q:4,n:'死線の首輪',t:'血',d:'【もろ刃】HPが30%以下のとき、ダメージ2.3倍。戦闘中は回復しない',risk:1,noheal:1,mul:u=>u.hp<=u.max*.3?2.3:1},
{id:'sprint',q:3,n:'早仕掛けの沓',t:'気',d:'【もろ刃】はじめの2ターン、ダメージ2.2倍。3ターン目からは0.6倍',risk:1,mul:u=>(u.tn||1)<=2?2.2:.6},
{id:'loan',q:4,n:'命の前借り',t:'血',d:'【もろ刃】ダメージ2倍。毎ターン、HPを12%払う',risk:1,mul:()=>2,turn:(G,u)=>pay(G,u,.12)},
{id:'loaded',q:3,n:'勝負師の賽',t:'',d:'【もろ刃】会心率+30%、会心は3.5倍。会心でない攻撃は0.6倍',risk:1,crit:.3,cm:1.5,dull:1},
{id:'fuse',q:3,n:'爆ぜる手甲',t:'火',d:'【もろ刃】攻撃技が当たると、相手の炎をすべて爆発させる（1つにつき8）。自分にも炎+2',risk:1,blow:(G,u,t)=>{if(t.burn<1)return;let n=t.burn;t.burn=0;u.burn+=2;raw(G,t,n*8*u.pow*linkMul(u),'爆発')}},
{id:'lance',q:3,n:'膿裂きの針',t:'毒',d:'【もろ刃】攻撃技が当たると、相手の毒の半分をはじけさせる（1つにつき10）。自分にも毒+1',risk:1,blow:(G,u,t)=>{let n=fl(t.poison/2);if(n<1)return;t.poison-=n;u.poison+=1;raw(G,t,n*10*u.pow*linkMul(u),'破裂')}},
{id:'wedge',q:3,n:'呪いの楔',t:'呪',d:'【もろ刃】技を使うたび、自分に呪い+1。呪い1つごとに、ダメージの倍率+7%',risk:1,used:(G,u)=>curse(G,u,1),mul:u=>1+Math.min(12,u.curse)*.07}
];
/* 遺品: いくつでも重なる。f=二つ名（n=数） */
const J=n=>'〇一二三四五六七八九'[n]||n;
const REL=[
{id:'tooth',q:1,n:'折れた牙',t:'',d:'攻撃が当たるたび、1の追いかみ',hit:(G,u,t,n)=>raw(G,t,1*n*u.pow,'折れた牙'),f:n=>`${J(n)}の牙をもつ`},
{id:'buckler',q:1,n:'欠けた盾',t:'',d:'戦闘開始時、守り6',start:(G,u,t,n)=>block(G,u,6*n*u.pow),f:n=>`${J(n)}重の守りの`},
{id:'duel',q:1,n:'決闘の手袋',t:'',d:'戦闘で最初の攻撃技のダメージ+35%',add:(u,t,n)=>u.first?.35*n:0,f:n=>`一撃にかける`},
{id:'finger',q:2,n:'盗人の指',t:'',d:'会心率+5%（会心は2倍）',crit:.05,f:n=>`${J(5+n)}本指の`},
{id:'doll',q:3,n:'身代わり人形',t:'',d:'死ぬとき、1つ使ってHP25%で踏みとどまる。即死も防ぐ',f:n=>`死にぞこないの`},
{id:'ember',q:1,n:'燃えさし',t:'火',d:'戦闘開始時、炎+2',start:(G,u,t,n)=>burn(G,t,2*n),f:n=>`${J(n)}つの火をともす`},
{id:'herb',q:1,n:'毒草の束',t:'毒',d:'戦闘開始時、毒+2',start:(G,u,t,n)=>poison(G,t,2*n),f:n=>`毒草をまとう`},
{id:'silver',q:2,n:'墓の銀貨',t:'金',d:'戦闘後に金+4。まれに金+77',end:(G,u,t,n)=>{for(let i=0;i<n;i++)gold(G,u,R()<.12?77:4)},f:n=>`墓をあばく`},
{id:'shadow',q:3,n:'ゆらぐ影',t:'',d:'7%で、使った技がもう一度出る',again:.07,f:n=>`${J(n+1)}つの影をもつ`},
{id:'bone',q:1,n:'巨人の骨',t:'',d:'最大HP+5%',maxhp:.05,f:n=>`巨人の血をひく`},
{id:'wafer',q:1,n:'聖餅',t:'',d:'戦闘後、HPを4%回復',end:(G,u,t,n)=>heal(G,u,u.max*.04*n),f:n=>`祈りつづける`},
{id:'crystal',q:3,n:'闘気の結晶',t:'',d:'ダメージ+9%',add:(u,t,n)=>.09*n,f:n=>`${J(n)}重の闘気をまとう`},
{id:'moon',q:4,n:'双子月の欠片',t:'',d:'ダメージ+18%',add:(u,t,n)=>.18*n,f:n=>`${J(n+1)}つの月に選ばれし`},
{id:'drop',q:2,n:'血の誓い',t:'血',d:'減ったHP10%ごとにダメージ+3%',add:(u,t,n)=>fl((1-u.hp/u.max)*10)*.03*n,f:n=>`血に誓いし`},
{id:'pot',q:2,n:'強欲の小壺',t:'金',d:'金40ごとにダメージ+4%',add:(u,t,n)=>fl(Math.min(u.gold,400)/40)*.04*n,f:n=>`強欲なる`},
{id:'charm',q:2,n:'破れた護符',t:'呪',d:'戦闘開始時に呪い+1。ダメージ+7%',start:(G,u,t,n)=>curse(G,u,n),add:(u,t,n)=>.07*n,f:n=>`封を解かれし`},
{id:'boots',q:3,n:'風の靴',t:'',d:'6%で、技を使ったあと気力が1戻る',extra:.06,f:n=>`風より速き`},
{id:'eye',q:1,n:'怯えた目玉',t:'',bad:1,d:'6%で、攻撃をためらう',hes:.06,f:n=>`おびえる`},
{id:'seal',q:1,n:'徴税の印',t:'金',bad:1,d:'戦闘後、金−4',end:(G,u,t,n)=>{u.gold=Math.max(0,u.gold-4*n)},f:n=>`税に追われる`},
{id:'rubble',q:1,n:'墓石のかけら',t:'',bad:1,d:'最大HP+4%、ダメージ−5%',maxhp:.04,add:(u,t,n)=>-.05*n,f:n=>`墓石を背負う`},
{id:'whisper',q:1,n:'怨霊のささやき',t:'呪',bad:1,d:'戦闘開始時に呪い+1',start:(G,u,t,n)=>curse(G,u,n),f:n=>`ささやきに憑かれし`},
{id:'catico',q:4,n:'黒猫',t:'',w:0,d:'毎ターン、40%で相手を3ひっかく',turn:(G,u,t,n)=>{if(R()<.4)raw(G,t,3*n*u.pow,'黒猫')},f:n=>`黒猫を連れた`},
/* 形見: 亡霊だけが持っている。倒した相手から受け継ぐ（祭壇にも戦利品にも出ない） */
{id:'k_lamp',q:4,w:0,k:1,n:'消えない灯り',t:'',d:'3ターンごとに、相手を1回弱める',turn:(G,u,t)=>{if(G.turn%3==0){t.weak=Math.max(t.weak,1);say(G,'消えない灯りが、相手の目をくらませた')}},f:n=>`友の灯りを継ぐ`},
{id:'k_letter',q:4,w:0,k:1,n:'出せなかった手紙',t:'',d:'技を使うたび、守り1',used:(G,u,t,n)=>block(G,u,1*n*u.pow),f:n=>`友の手紙を抱く`},
{id:'k_knot',q:4,w:0,k:1,n:'ほどけない結び目',t:'',d:'守りが、次の番に25%残る',keepb:.25,f:n=>`友と結ばれし`},
{id:'k_mask',q:4,w:0,k:1,n:'半分の仮面',t:'血',d:'HPが半分以下のとき、ダメージ+20%',add:(u,t,n)=>u.hp<=u.max/2?.2*n:0,f:n=>`友の顔をもつ`},
{id:'k_bell',q:4,w:0,k:1,n:'帰らずの鈴',t:'毒火',d:'相手が毒か炎に苦しむ間、毎ターンHPを2%回復',turn:(G,u,t,n)=>{if(t.poison>0||t.burn>0)heal(G,u,u.max*.02*n)},f:n=>`友の鈴を鳴らす`},
{id:'k_ring',q:4,w:0,k:1,n:'名を彫った指輪',t:'',d:'4ターンごとに、すべての技の待ちが1早まる',turn:(G,u)=>{if(G.turn%4==0)cds(u,1)},f:n=>`友の名を刻む`},
{id:'k_feather',q:4,w:0,k:1,n:'折れた羽',t:'',d:'守りのない相手へのダメージ+12%',add:(u,t,n)=>t&&!t.block?.12*n:0,f:n=>`友の羽をまとう`},
{id:'k_sand',q:4,w:0,k:1,n:'帰り道の砂',t:'毒火',d:'戦闘開始時、毒2・炎2・守り4',start:(G,u,t,n)=>{poison(G,t,2*n);burn(G,t,2*n);block(G,u,4*n*u.pow)},f:n=>`友の帰り道を知る`},
{id:'prayer',q:1,n:'気の数珠',t:'気',d:'番を終えるとき、残した気力1つにつき守り3',keepen:3,f:n=>`気をめぐらす`},
{id:'salts',q:2,n:'気つけ薬',t:'気',d:'戦闘の最初の番、気力+1',start:(G,u,t,n)=>en(G,u,Math.min(2,n)),f:n=>`目のさめた`},
{id:'stub',q:3,n:'短いろうそく',t:'気',d:'3ターンごとに、気力+1',turn:(G,u)=>{if(G.turn%3==0)en(G,u,1)},f:n=>`灯りをたやさぬ`}
];
const KEEP=REL.filter(r=>r.k).map(r=>r.id);
/* tr=特性（装備と同じ仕組みで効く） q=ガチャでの格。pw=はじめの力。自動プレイで勝率をそろえてある */
const CLS=[
{id:'warrior',n:'戦士',pw:1.276,hp:86,sk:['slash','guard','full'],d:'丈夫。守りながら重い一撃をねらう',td:'特性なし。すなおで扱いやすい'},
{id:'mage',n:'魔法使い',pw:1.368,hp:70,sk:['fire','mist','chant'],d:'炎を重ね、詠唱で一気に決める',td:'特性なし。詠唱の使いどころがすべて'},
{id:'thief',n:'盗賊',pw:0.789,hp:74,sk:['knife','dodge','venom'],gold:15,d:'手数と毒。当たるたび起きる効果と好相性',td:'金15を持ってはじめる'},
{id:'lost',n:'わすれもの',q:4,pw:0.938,hp:60,sk:['grope','shed'],d:'だれにも思い出されない何か。すべてが運まかせ',td:'戦闘に勝つたび、敵の持ち物を中身不明のまま奪う（まれに2つ）。3つめの技は毎回変わる',tr:{end:(G,u)=>{if(u!==G.p)return;for(let i=0;i<(R()<.35?2:1);i++)find(G,relic(G,R()<.3?'elite':'fight',1))}}},
{id:'paladin',n:'聖騎士',q:3,pw:1.044,hp:92,sk:['slash','pray','smite'],d:'守りを積み上げて、じわじわ押し勝つ',td:'守りが次の番に半分残る',tr:{keepb:.5}},
{id:'hunter',n:'狩人',q:2,pw:0.951,hp:70,sk:['arrow','snipe','trap'],d:'先に射て、近づかせない',td:'戦闘開始時、相手に6の矢を放ち、1回弱める',tr:{start:(G,u,t)=>{raw(G,t,6*u.pow,'狩人の矢');t.weak=Math.max(t.weak,1)}}},
{id:'necro',n:'死霊術師',q:3,pw:1,hp:68,sk:['bonehit','raise','n_march'],d:'倒した敵を、しもべに変える。軍勢は、ふくらみつづける',td:'戦闘に勝つたび、骸骨が1.4倍になり、さらに+1。上限なし。毎ターン、骸骨の群れが攻撃する。敵の攻撃で傷つくと、骸骨の15%がくずれる（1ターンに1度）',mem:'骸骨',tr:{start:(G,u)=>{u.m0=u.mem||0},end:(G,u)=>{if(u!==G.p)return;let m=u.mem||0;u.mem=Math.min(999,fl(m*TUNE.ngr)+1);if(!G.note)G.note=`骸骨が${m}体から${u.mem}体に増えた。`},turn:(G,u,t)=>{if(u.mem)raw(G,t,TUNE.nsk*u.mem*u.pow,'骸骨の群れ')}}},
{id:'berserk',n:'狂戦士',q:2,pw:1,hp:98,sk:['axe','blood','roar'],d:'傷つくほど強くなる',td:'減ったHP10%ごとにダメージ+8%',tr:{add:u=>fl((1-u.hp/u.max)*10)*.08}},
{id:'assassin',n:'暗殺者',q:3,pw:1.278,hp:58,sk:['shadowcut','vital','vanish'],d:'もろいが、会心ですべてを終わらせる',td:'会心率+14%。会心のダメージが2.4倍',tr:{crit:.14,cm:.4}},
{id:'alchem',n:'錬金術師',q:2,pw:0.592,hp:72,sk:['flask','brew','breath'],d:'毒と炎を同時に育てる',td:'技を使うたび、毒か炎のどちらか+1',tr:{used:(G,u,t)=>R()<.5?poison(G,t,1):burn(G,t,1)}},
{id:'merchant',n:'豪商',q:2,pw:0.85,hp:70,sk:['coinhit','slap','bribe','invest'],gold:30,d:'金で殴り、金で止める',td:'金30を持ってはじめる。手に入る金が1.2倍',tr:{greed:.2}},
{id:'hexer',n:'呪術師',q:3,pw:1.153,hp:64,sk:['hexbolt','point','grudge'],d:'呪いをためこみ、力に変える',td:'戦闘後も、呪いが7割残る（ほかの職業は5割）',tr:{keepc:.7}},
{id:'countess',n:'吸血姫',q:3,pw:0.913,hp:66,sk:['claw','suck','bats'],d:'傷を負っても、すすって立ち直る',td:'与えたダメージの5%を回復。たき火では眠れない',nosleep:1,tr:{hit:(G,u,t,n,v)=>heal(G,u,Math.min(v*.05,u.max*.06))}},
{id:'gambler',n:'賭博師',q:2,pw:1.196,hp:78,sk:['dice','allin','flip'],d:'すべてはサイコロ次第',td:'与えるダメージが、毎回0.5〜2.2倍にばらつく',tr:{gamble:1}},
{id:'jester',n:'道化師',q:3,pw:0.95,hp:70,sk:['slash','knife','stab'],d:'次に何が出るか、本人も知らない',td:'毎ターン、技5つがでたらめに入れ替わる。待ち時間もないが、ダメージ−20%',tr:{add:()=>-.2,turn:(G,u)=>{let l=[...SK].sort(()=>R()-.5).slice(0,5);if(!l.some(s=>s.b))l[0]=SKi.stab;u.sk=l.map(s=>s.id);u.cd={}}}},
{id:'chicken',n:'にわとり',q:4,pw:0.847,hp:60,sk:['peck','nest','crow'],d:'にわとり。なぜここにいるのかは、だれも知らない',td:'戦闘に勝つたび卵+1。5つたまると、何かがかえる',mem:'卵',tr:{end:(G,u)=>{u.mem=(u.mem||0)+1;if(u.mem==5)G.note='卵が割れた。中から出てきたものが、にわとりと混ざりあった！'},mul:u=>(u.mem||0)>=5?2.1:1}},
{id:'digger',n:'墓掘り',q:2,pw:1.059,hp:76,sk:['shovel','guard','bury'],d:'死者の持ち物に、だれより詳しい',td:'戦闘に勝つたび、30%で遺品を1つ余分に掘り出す',tr:{end:(G,u)=>{if(u===G.p&&R()<.3)find(G,relic(G,'fight'))}}},
{id:'dancer',n:'踊り子',q:3,pw:1.021,hp:66,sk:['knife','waltz','dodge'],d:'止まらない。止まれない',td:'10%で、技を使ったあと気力が1戻る',tr:{extra:.1}},
{id:'puppet',n:'からくり人形',q:3,pw:1.232,hp:80,sk:['cogfist','over','cannon'],d:'力をためて、ためて、撃つ',td:'戦闘開始時、守り8。回復が半分になる',tr:{half:1,start:(G,u)=>block(G,u,8*u.pow)}},
{id:'headsman',n:'処刑人',q:3,pw:1.203,hp:84,sk:['chop','guard','verdict'],d:'弱った首を、のがさない',td:'攻撃後、HP25%以下の敵を即死させる（ボスは除く）',tr:{reap:1}},
{id:'hollow',n:'ウツロ',secret:1,pw:.9,hp:80,sk:['h_eat','h_eyes','h_grin'],d:'災禍そのもの。倒した者を、取り込んでいく',td:'敵を倒すたび、影を1つ取り込む（15まで）。影1つにつきダメージ+3%',mem:'影',tr:{end:(G,u)=>{u.mem=Math.min(15,(u.mem||0)+1)},add:u=>(u.mem||0)*.03}},
{id:'asura',n:'修羅',q:4,pw:.8,hp:60,sk:['a_rush','a_step','a_way'],d:'三つの顔、六本の腕。殴るほど、止まらなくなる',td:'攻撃が当たるたび連撃+1（99まで）。1つにつきダメージ+1.2%、10ごとに修羅の一撃。敵の攻撃で傷つくと、連撃が半分になる',mem:'連撃',tr:{start:(G,u)=>{u.mem=0},mul:u=>1+(u.mem||0)*.012,hit:(G,u,t)=>{u.mem=Math.min(99,(u.mem||0)+1);if(u.mem%10==0||u.mem==99){ev(G,'cmb',u,u.mem,1);raw(G,t,9*u.pow*(1+u.mem*.012),'修羅の一撃')}}}},
{id:'reel',n:'骨回し',q:4,pw:.66,hp:62,sk:['r_pull','r_bet','r_pay'],d:'腹に骨のリールをかかえた男。そろうまで、やめない',td:'毎ターン、リールが回る。2つそろえば小当たり、3つで大当たり。大当たりすると4ターンの確変（ダメージ1.6倍、気力+1、さらに当たりやすい）。はずれが6回たまると、次は必ず大当たり',mem:'はずれ',tr:{mul:u=>u.fev>0?1.6:1,turn:(G,u)=>{if(u.fev>0){u.fev--;if(u.fev>0)en(G,u,1)}spin(G,u,1)}}}
];
/* 骨のリール。k=大当たりの出やすさの倍率。u.mem=はずれの数（天井6） u.fev=確変の残り */
const REEL=['骨','炎','血','金','眼'],CEIL=6;
function spin(G,u,k){if(u.tr!='reel'||G.e.hp<=0||u.hp<=0)return;let t=foeOf(G,u),z=ri(0,4),top=(u.mem||0)>=CEIL,win=top||R()<Math.min(.8,(u.fev>0?.16:.06)*k),two=!win&&R()<.5,r;
  if(win)r=[z,z,z];else{let y=(z+ri(1,4))%5;if(two)r=pick([[z,z,y],[z,y,z],[y,z,z]]);else{let l=[0,1,2,3,4].sort(()=>R()-.5);r=l.slice(0,3)}}
  let was=u.fev>0;if(win){u.mem=0;u.fev=Math.min(7,(u.fev||0)+(was?3:4))}else if(!two)u.mem=(u.mem||0)+1;ev(G,'reel',u,r,win?(was?3:2):two?1:0);
  if(!win&&!two)return;let q=win?3:1;
  if(z==0)block(G,u,7*q*u.pow);if(z==1)burn(G,t,3*q);if(z==2)heal(G,u,u.max*.06*q);if(z==3){gold(G,u,4*q);raw(G,t,4*q*u.pow,'骨貨')}if(z==4)u.charge=Math.max(u.charge||0,win?2.5:1.5);
  if(win){en(G,u,1);if(t.hp>0)raw(G,t,14*u.pow,'大当たり')}}
const HOLLOW=20,ALLC=CLS.length-1;
/* 5段階の目安（職業の並び順）。体力・火力は、はじめの技だけで同じ的を打って測った値。守りは技と特性の中身から。
   安定感は自動プレイ300回で2層の主を越えた割合（<60:1 <72:2 <80:3 <88:4）。運まかせの職業は3まで。
   難易度は自動プレイの勝率（>=17:1 >=12:2 >=8:3 他:4）に、特性を使いこなす手間を0〜2足したもの。戦士だけは素直なので1 */
const AXIS=['体力','火力','守り','安定感','難易度'],RATE=['44441','34343','32323','11213','52544','32344','22324','55152','14242','33325','32433','24142','22433','45233','34134','12323','32433','23334','44352','43442','43442','14233','14332'];
/* f=階層 */
const FOES=[
{id:'bones',f:0,n:'骸骨兵',hp:.95,sk:['e_bite','e_guard','e_wind']},{id:'rat',f:0,n:'墓荒らしの大ねずみ',hp:.85,sk:['e_bite','e_steal','e_crack']},
{id:'candle',f:0,n:'燭台の亡者',hp:.95,sk:['e_bite','e_wax','e_crack']},{id:'shade',f:0,n:'さまよう影',hp:.9,sk:['e_bite','e_cry','e_bind']},
{id:'fungus',f:1,n:'屍茸',hp:1.05,sk:['e_chain','e_spore','e_flurry','e_bite']},{id:'armor',f:1,n:'さまよう鎧',hp:1.15,sk:['e_bite','e_guard','e_wind']},
{id:'beetle',f:1,n:'黄金虫',hp:.95,sk:['e_flurry','e_steal','e_bite'],g:20},{id:'saint',f:1,n:'血を流す聖像',hp:1.05,sk:['e_cry','e_crack','e_heavy']},{id:'vamp',f:1,n:'吸血伯',hp:1,sk:['e_drain','e_bind','e_flurry']},
{id:'headless',f:2,n:'首なし騎士',hp:1.1,sk:['e_twin','e_crack','e_wind']},{id:'witch',f:2,n:'枯れ指の魔女',hp:.95,sk:['e_wax','e_spore','e_cry','e_bind']},
{id:'flesh',f:2,n:'肉塊の巨人',hp:1.2,sk:['e_chain','e_heavy','e_rage','e_wind']},{id:'reaper',f:2,n:'死神',hp:.9,sk:['e_bite','e_cry','e_bind'],doom:7}
];
const SPEC={exec:{id:'exec',n:'断頭人',hp:1.25,sk:['e_bite','e_guard'],doom:6},mimic:{id:'mimic',n:'人食い箱',hp:1.25,sk:['e_heavy','e_flurry','e_bite'],g:25}};
const BOSS=[{id:'golem',n:'墓守りの巨骨',hp:.8,sk:['e_heavy','e_guard','e_bite','e_flurry']},{id:'priest',n:'血の司祭',hp:1,sk:['e_seal','e_drain','e_cry','e_bite','e_flurry']},{id:'utsuro',n:'災禍ウツロ',hp:1.05,sk:['e_king','e_rage','e_heavy','e_bite','e_seal','e_drain']}];

/* だれでも使える「身がまえる」。敵の大技をしのぐための手 */
ESK.push({id:'brace',n:'身がまえる',t:'',cd:0,f:()=>{},d:'残った気力1で25%、2で50%、3で70%、次に受けるダメージを減らす'});
/* 主だけの手 */
ESK.push({id:'b_raise',n:'腕をふりあげる',t:'',cd:0,f:(G,u)=>say(G,`${u.n}が、腕を高くふりあげた。次の一撃は重い`),d:'次の番に、すさまじい一撃が来る',warn:1},
{id:'b_slam',n:'墓石くだき',t:'',cd:0,b:()=>[38,1],f:(G,u)=>{u.open=1;say(G,`${u.n}の体勢がくずれた。隙だらけだ`)},d:'重い一撃。直後に隙ができる',warn:2},
{id:'b_maw',n:'大口をひらく',t:'',cd:0,f:(G,u)=>say(G,`${u.n}が、大きく息を吸いこんだ。次の一撃は重い`),d:'次の番に、すべてを呑みこむ',warn:1},
{id:'b_eat',n:'呑みこむ',t:'',cd:0,b:()=>[40,1],f:(G,u)=>{u.open=1;say(G,`${u.n}の喉が、むき出しになった`)},d:'重い一撃。直後に隙ができる',warn:2},
{id:'b_mirror',n:'血の鏡',t:'',cd:0,f:(G,u)=>{u.mir=1;say(G,`${u.n}が血の鏡をはった。攻撃技は、はね返される`)},d:'次の番まで、受ける攻撃技の威力を半分にし、痛い反撃をする。毒と炎は通る',warn:1},
{id:'b_rite',n:'再生の儀式',t:'',cd:0,f:(G,u)=>{if(u.dealt>=u.max*RITE){u.open=1;say(G,'儀式をくずした！ 隙だらけだ')}else{heal(G,u,u.max*.14);u.rage+=2}},d:'この番のうちに最大HPの9%以上を削らないと、14%回復して怒り+2',warn:1});
const SKi={},Gi={},Ri={};[...SK,...CSK,...ESK].forEach(s=>SKi[s.id]=s);GEAR.forEach(s=>Gi[s.id]=s);REL.forEach(s=>Ri[s.id]=s);
const CLi={};CLS.forEach(c=>CLi[c.id]=c);
const items=u=>[...styles(u.sk||[]).map(s=>[s,1]),...(u.tr&&CLi[u.tr].tr?[[CLi[u.tr].tr,1]]:[]),...u.gear.map(i=>[Gi[i],1]),...Object.entries(u.rel).filter(e=>e[1]>0).map(([i,n])=>[Ri[i],n])];
const stat=(u,k)=>items(u).reduce((a,[i,n])=>a+(i[k]||0)*n,0);
const foeOf=(G,u)=>u===G.p?G.e:G.p;
/* 戦闘後に余分に見つけた遺品 */
function find(G,id){addRel(G,id);(G.found??=[]).push(id)}
function fire(G,u,k,v,x){if(!G.e)return;if(++G.chain>60)return;let t=foeOf(G,u);for(const[i,n]of items(u))if(i[k]&&(u.hp>0||k=='end'))i[k](G,u,t,n,v,x)}
function ev(G,k,u,v,x){G.ev.push({k,me:u===G.p,v,x,php:G.p.hp,ehp:G.e?G.e.hp:0,mm:G.p.mem||0,fv:G.p.fev||0})}
function say(G,t){G.ev.push({k:'say',v:t,php:G.p.hp,ehp:G.e?G.e.hp:0,mm:G.p.mem||0,fv:G.p.fev||0})}
function unit(o){return Object.assign({pow:1,gold:0,gear:[],rel:{},sk:[],cd:{}},fresh(),{curse:0,doom:0},o)}
function fresh(){return{poison:0,burn:0,block:0,evade:0,rage:0,weak:0,charge:0,stun:0,imm:0,first:true,took:0,edge:0,kburn:0,merc:0,counter:0,kept:0,prev:'',brace:0,open:0,mir:0,amp:1,dealt:0,en:EN,enx:0,used:[],lastT:[],enb:0,disc:0,cc:null,xn:0,crk:0,fwall:0,tt:0,q:[],cyc:0}}
/* 効果の倍率。きたえた技の守り・毒・炎も伸びる */
const ampBy=(G,t)=>G.e?foeOf(G,t).amp||1:1;
/* 亡霊は1ターンに何度も技を使うので、毒と炎は半分にする */
const dim=(G,t,n)=>t===G.p&&G.e?.ghost&&n>0?Math.max(1,Math.round(n*TUNE.gst)):n;
function poison(G,t,n){n=Math.round(n*ampBy(G,t));if(G.e)n+=stat(foeOf(G,t),'pplus');n=dim(G,t,n);t.poison+=n;ev(G,'st',t,n,'毒')}
function burn(G,t,n){n=Math.round(n*ampBy(G,t));if(G.e)n+=stat(foeOf(G,t),'bplus');n=dim(G,t,n);t.burn+=n;ev(G,'st',t,n,'炎')}
function curse(G,u,n){u.curse+=n;ev(G,'st',u,n,'呪い');fire(G,u,'cursed',n)}
function block(G,u,n){if(stat(u,'nob'))return;n*=u.amp||1;u.block+=Math.round(n);ev(G,'blk',u,Math.round(n))}
/* 戦闘中に増える金には上限がある（長引かせて稼ぐのを防ぐ）。勝ったときの金は別 */
function gold(G,u,n){if(n>0)n=Math.round(n*(1+stat(u,'greed')));if(n>0&&u===G.p&&G.scene=='battle'&&G.e?.hp>0){let l=Math.max(0,TUNE.gcap-(G.e.gg||0));if(n>l){n=l;if(!G.e.gx){G.e.gx=1;say(G,'この戦いでは、もう金は増えない')}}G.e.gg=(G.e.gg||0)+n}if(!n)return;u.gold+=n;if(G.e&&n>0)ev(G,'gold',u,n)}
function stun(G,t){if(t.imm>0)say(G,`${t.n}は動じない`);else{t.stun=1;say(G,`${t.n}は1回休み`)}}
function cds(u,n){for(const k in u.cd)u.cd[k]=Math.max(0,u.cd[k]-n)}
function heal(G,u,v){if(G.scene=='battle'&&G.e?.hp>0&&stat(u,'noheal'))return;v*=u.amp||1;if(u===G.p&&hot(G,9))v*=.7;if(items(u).some(i=>i[0].half))v/=2;if(u.ghost)v*=TUNE.gev;v=Math.min(u.max-u.hp,Math.round(v));if(v>0){u.hp+=v;ev(G,'heal',u,v)}}
function pay(G,u,p){p*=1-Math.min(.8,stat(u,'thrift'));if(u.ghost)p*=TUNE.gev;let v=Math.min(u.hp-1,Math.ceil(u.max*p));u.hp-=v;ev(G,'pay',u,v);fire(G,u,'pay',v)}
/* 死ぬか、身代わり人形で耐えるか。耐えたら true */
function slay(G,t,why){if(t.rel.doll>0){t.rel.doll--;t.hp=Math.ceil(t.max*.25);say(G,`身代わり人形がくだけ、${t.n}は踏みとどまった`);return true}t.hp=0;if(t===G.p)G.cause=why;return false}
/* もろ刃: 大きな力と引きかえの弱み。持つほど主にも深く通り、かわりに「1ターンに受ける痛みの上限」がなくなる */
const risk=u=>stat(u,'risk')+(u.exp?1:0),capOf=u=>risk(u)?1:TUNE.cap;
/* 連鎖: 同じ番に技をつなぐたび+1。直前の技と同じしるしなら、さらに+1 */
const linkOf=(u,id)=>{let l=u.used||[];if(!l.length)return 0;let a=SKi[l.at(-1)]?.t||'',b=SKi[id]?.t||'';return(u.lk||0)+1+([...a].some(c=>b.includes(c))?1:0)},linkMul=u=>1+TUNE.lk*(u.lk||0)*(1+stat(u,'lkp'));
function lose(G,t,v,why){
  v=Math.max(0,Math.round(v));
  if(t===G.p&&G.e){v=Math.min(v,Math.max(0,Math.ceil(t.max*capOf(t))-t.took));t.took+=v}
  if(t===G.e&&(t.boss||t.ghost)){let dot=why=='毒'||why=='炎',k=dot?0:risk(G.p),L=t.max*(dot?TUNE.sd:TUNE.s0+TUNE.sr*k),a=Math.max(0,L-(t.tt||0)),w=v<=a?v:Math.round(a+(v-a)*(dot?TUNE.se:Math.min(.9,TUNE.s0e+TUNE.sre*k)));t.tt=(t.tt||0)+v;v=w}
  if(t.tr=='necro'&&v>0&&t.mem>0&&why!='毒'&&why!='炎'&&t.cut!==G.turn){t.cut=G.turn;t.mem=Math.max(0,t.mem-Math.max(1,Math.round(t.mem*TUNE.nlo)));ev(G,'arm',t,t.mem,-1)}
  if(t.tr=='asura'&&v>0&&t.mem>0&&why!='毒'&&why!='炎'&&t.cut!==G.turn){t.cut=G.turn;t.mem=fl(t.mem/2);ev(G,'cmb',t,t.mem,-1)}
  t.hp-=v;if(t===G.e)t.dealt=(t.dealt||0)+v;if(t.hp<=0)slay(G,t,why);return v}
function raw(G,t,v,why){if(t.hp<=0)return;v=lose(G,t,v,why);if(t===G.e)G.max=Math.max(G.max,v);ev(G,'dmg',t,v,why)}
/* 加算と乗算を分けて返す（画面の内訳にも使う） */
function power(u,t){let a=1+u.rage*.1+Math.min(12,u.curse)*.03,m=1;for(const[i,n]of items(u)){if(i.add)a+=i.add(u,t,n);if(i.mul)m*=i.mul(u,t,n)}if(a>2.4)a=2.4+(a-2.4)*.5;if(u.ghost)m=Math.sqrt(m);return{a:Math.max(.2,a),m}}
/* 技ごとの倍率: きたえた段階、見切り（主は直前と同じ技を見切る）、反射のかまえ */
function skMul(u,t,s){return(1+.25*upOf(u,s.id))*(t.wise&&(u.lastT||[]).includes(s.id)?.6:1)*(t.mir?.5:1)}
const BRC=[1,.75,.5,.3];
function calc(u,t,base){let{a,m}=power(u,t);if(u.charge)m*=u.charge;if(u.lk)m*=linkMul(u);if(t.exp)m*=1.7;m*=1+stat(t,'frail');if(t.brace)m*=BRC[Math.min(3,t.brace)];if(t.open)m*=t.op||1.5;if(t.crk>0)m*=1.35;if(u.weak>0)m*=.65;
  return Math.max(1,base*u.pow*a*m*(1+(stat(t,'holy')?0:t.curse*.04))*Math.max(.3,1-stat(t,'dr')))}
function strike(G,u,t,base,why){
  if(t.hp<=0||u.hp<=0)return 0;
  if(R()<Math.min(.5,stat(u,'hes'))){say(G,`${u.n}は怯えて手を止めた`);return 0}
  if(t.evade>0){t.evade--;ev(G,'miss',t);return 0}
  let v=calc(u,t,base)*(.9+R()*.2),c=u.sure||R()<.05+stat(u,'crit');if(c)v*=2+stat(u,'cm');if(!c&&stat(u,'dull'))v*=.6;if(stat(u,'gamble'))v*=.5+R()*1.7;v=Math.round(v);
  if(u===G.p)G.max=Math.max(G.max,v);
  let b=Math.min(t.block,v);t.block-=b;
  let d=b<v?lose(G,t,v-b,why):0;ev(G,'dmg',t,u===G.p&&!(t.boss||t.ghost)?v-b:d,c?'会心':b&&!d?'守り':'');
  if(u.edge&&t.hp>0)poison(G,t,u.edge);if(t.fwall&&t.hp>0)burn(G,u,3);if(t.counter&&t.hp>0&&u.hp>0){let w=lose(G,u,t.counter,`${t.n}の反撃`);if(t===G.p)G.max=Math.max(G.max,w);ev(G,'dmg',u,w,'反撃')}
  fire(G,u,'hit',v);
  if(u===G.p&&!t.boss&&!t.ghost&&t.hp>0&&t.hp<=t.max*.25&&stat(u,'reap')){t.hp=0;say(G,'死神の鎌が、魂を刈り取った');ev(G,'reap',t)}
  return v}
function cast(G,u,id,rep){
  let s=SKi[id],t=foeOf(G,u),sum=0;
  ev(G,'use',u,s.n+(rep?'（もう一度）':''),id);fire(G,u,'used');
  if(s.pre)s.pre(G,u,t);
  if(s.b){let[b,h]=s.b(u,t),q=skMul(u,t,s);if(t.wise&&(u.lastT||[]).includes(id)&&!rep)G.mk=(G.mk||0)+1,say(G,`${t.n}に、動きを見切られた`);for(let i=0;i<h;i++)sum+=strike(G,u,t,b*q,`${u.n}の「${s.n}」`);u.charge=0;u.sure=0;u.first=false;if(u.weak>0)u.weak--}
  if(s.b&&t.hp>0&&u.hp>0)fire(G,u,'blow',sum);
  if(s.b&&t.mir&&u.hp>0){let w=lose(G,u,t.pow*15,`${t.n}の反射`);ev(G,'dmg',u,w,'反射')}
  if(s.f&&u.hp>0){u.amp=1+.25*upOf(u,id);s.f(G,u,t,sum);u.amp=1}
  if(!rep&&t.hp>0&&u.hp>0&&R()<Math.min(.75,stat(u,'again')))cast(G,u,id,1)}
function use(G,u,id){G.chain=0;if(u===G.p||u.ghost){u.lk=linkOf(u,id);if(u.lk&&u===G.p){ev(G,'lk',u,u.lk,linkMul(u));G.lkm=Math.max(G.lkm||0,u.lk)}}cast(G,u,id);u.prev=id;let c=SKi[id].cd;if(c>1)c-=Math.min(1,stat(u,'quick'));if(c>1&&upOf(u,id)&&!SKi[id].b)c--;if(c)u.cd[id]=c+1}
/* 敵は待ち時間だけ、自分は気力と「1ターンに1回」も見る */
function ready(u,me){if(!me){let a=u.sk.filter(i=>!(u.cd[i]>0));return a.length?a:['punch']}
  let ok=i=>!(u.cd[i]>0)&&!(u.used||[]).includes(i),a=u.sk.filter(i=>ok(i)&&ecost(u,i)<=(u.en??EN));if(!u.sk.some(ok)&&ok('punch')&&u.en>0)a.push('punch');return[...a,'brace']}
function begin(G,u){
  G.chain=0;u.fwall=0;if(u.crk>0)u.crk--;if(u===G.p){u.lk=0;u.exp=0;u.tn=(u.tn||1)+1;u.lastT=u.used||[];u.used=[];u.en=Math.max(1,enMax(u)+(u.enx||0));u.enx=0;u.disc=0;ev(G,'en',u,u.en,'turn')}u.brace=0;u.open=0;u.mir=0;let t=foeOf(G,u);u.kept=u.block;u.counter=0;u.block=fl(u.block*Math.min(.8,stat(u,'keepb')));cds(u,1);if(u.imm>0)u.imm--;if(u===G.p)u.took=0;
  if(u.poison>0){let v=lose(G,u,u.poison*.78*(1+(t.pow-1)*.7)*(1+stat(t,'venom')),'毒');if(u===G.e)G.max=Math.max(G.max,v);ev(G,'dmg',u,v,'毒');if(!stat(t,'keep'))u.poison--;fire(G,t,'tick',v,'毒')}
  if(u.hp>0&&u.burn>0){let v=lose(G,u,u.burn*1.5*(1+(t.pow-1)*.7)*(1+stat(t,'fire')),'炎');if(u===G.e)G.max=Math.max(G.max,v);ev(G,'dmg',u,v,'炎');if(u.kburn>0)u.kburn--;else u.burn=fl(u.burn*.6);fire(G,t,'tick',v,'火')}
  if(u.hp<=0||t.hp<=0)return false;
  fire(G,u,'turn');if(u.merc>0&&t.hp>0){u.merc--;raw(G,t,11*u.pow,'傭兵')}if(t.hp<=0)return false;
  if(u.stun){u.stun=0;u.imm=3;say(G,`${u.n}は動けない`);return false}
  return true}
/* 主の手順。かたまりごとに順番が変わる。大技の前には必ず予告があり、あとには隙ができる */
const CYC={golem:[[['e_crack','b_raise','b_slam'],['e_flurry','b_raise','b_slam'],['e_guard','e_chain','b_raise','b_slam']]],
priest:[[['b_mirror','e_drain','b_rite'],['e_bind','b_mirror','b_rite'],['b_mirror','e_cry','e_flurry','b_rite']]],
utsuro:[[['e_crack','b_maw','b_eat','b_mirror'],['b_mirror','e_seal','b_maw','b_eat'],['e_bind','b_rite','b_maw','b_eat']],[['e_king','b_maw','b_eat','b_mirror'],['b_rite','e_chain','b_maw','b_eat'],['b_mirror','e_seal','b_maw','b_eat','e_king']]],
core:[[['e_king','b_maw','b_eat','b_mirror'],['b_rite','b_maw','b_eat','e_seal']],[['b_mirror','e_king','b_maw','b_eat'],['b_rite','b_maw','b_eat','e_king']]]};
const RITE=.09;
function plan(G){let u=G.e;if(u.doom==1){u.next='e_exec';return}
  if(u.ghost){u.plan=ghostPlan(G);u.next=u.plan[0]||'punch';return}
  let C=CYC[u.id];if(C){if(!u.q?.length){if(u.cyc)u.rage++;u.cyc=1;let L=C[u.awake&&C[1]?1:0],j;do j=ri(0,L.length-1);while(L.length>1&&j===u.lastq);u.lastq=j;u.q=[...L[j]]}let x=u.q.shift();if(x){u.next=x;u.dealt=0;return}}
  else if(u.q?.length){u.next=u.q.shift();return}
  let a=ready(u).filter((i,_,l)=>l.length<2||!/^(rally|surge|focus|furnace|highs|oath|omen|stride|probe)$/.test(i));if(!a.length)a=['punch'];if(G.turn<2)a=a.filter(i=>i!='e_bind').concat(a.length<2?a:[]);
  if(u.hp>u.max*.7)a=a.filter(i=>!['purge','breath'].includes(i));
  if(!G.p.burn)a=a.filter(i=>i!='blaze');if(G.p.poison<3)a=a.filter(i=>i!='pop');if(u.gold<20)a=a.filter(i=>i!='bribe'&&i!='merc');if(G.p.burn<4)a=a.filter(i=>i!='burst');if(u.curse<3)a=a.filter(i=>i!='hexthrow');
  if(!a.length)a=['punch'];
  let big=a.filter(i=>SKi[i].cd>0);u.next=big.length&&R()<.65?pick(big):pick(a)}
/* ---- 亡霊の番 ---- その人の技を、その人の気力で、遊ぶ人と同じ決まりでつなぐ。余った気力では身がまえる */
function ghostReady(u){u.en=Math.max(1,enMax(u)+(u.enx||0));u.enx=0;u.disc=0;u.lk=0;u.exp=0;u.used=[]}
function ghostUse(G,id){let u=G.e;if(u.hp<=0||G.p.hp<=0||u.cd[id]>0||(u.used||[]).includes(id))return false;let c=ecost(u,id);if(c>u.en)return false;u.cc=c;u.xn=id=='allout'?u.en:0;u.en-=c;u.disc=0;use(G,u,id);u.cc=null;u.xn=0;u.used.push(id);if(R()<Math.min(.6,stat(u,'extra')))en(G,u,1);return true}
function ghostTurn(G){let u=G.e;for(const id of u.plan?.length?u.plan:['punch'])ghostUse(G,id);if(u.hp>0&&G.p.hp>0){if(u.en>0){u.brace=Math.min(3,u.en);if(G.ev)ev(G,'use',u,'身がまえる','brace')}else fire(G,u,'empty')}u.lk=0;u.exp=0}
/* つなぎ方をいくつか頭の中で試し、よいものを選ぶ。本気になると、よく考える */
function ghostPlan(G){let best=[],bs=-1e9,n=G.e.awake?10:4,src={...G,log:[],ev:[],seen:[],ghost:null,opts:null,ab:G.ab&&{t:G.ab.t}};
  for(let k=0;k<n;k++){let H=structuredClone(src),u=H.e,p=H.p,seq=[];p.block=0;p.brace=0;p.took=0;cds(u,1);ghostReady(u);let h0=u.hp,p0=p.hp;
    for(let j=0;j<8&&u.hp>0&&p.hp>0;j++){let a=u.sk.filter(i=>!(u.cd[i]>0)&&!u.used.includes(i)&&ecost(u,i)<=u.en);if(!a.length){if(!seq.length&&!u.used.includes('punch')&&u.en>0)a=['punch'];else break}let id=pick(a);if(!ghostUse(H,id))break;seq.push(id)}
    let v=Math.min(1.2,(p0-p.hp)/p.max)*1.3+(u.hp-h0)/u.max*1.5+((p.poison-G.p.poison)*.05+(p.burn-G.p.burn)*.035)*u.pow+(u.block/p.max)*.25+(u.rage-G.e.rage)*.04+(u.charge?.15:0)+(u.evade?.12:0)+(p.stun?.3:0)+u.en*.05+R()*.12;
    if(v>bs){bs=v;best=seq}}
  return best}
/* 画面の予告に使う、次の番の痛みの見こみ（brace=身がまえる気力） */
function ghostHit(G,brace){let a=0,N=6;for(let k=0;k<N;k++){let H=structuredClone({...G,log:[],ev:[],seen:[],ghost:null,opts:null,ab:G.ab&&{t:G.ab.t}}),p=H.p,h=p.hp;p.brace=brace;if(p.rel.doll)p.rel.doll=0;cds(H.e,1);ghostReady(H.e);ghostTurn(H);a+=h-Math.max(0,p.hp)}return Math.round(a/N)}
/* 技を使う。気力か打てる技がなくなると、残りの気力で身がまえて敵の番になる */
function act(G,id){let p=G.p;p.en??=EN;
  if(G.scene!='battle'||!ready(p,1).includes(id))return;G.ev=[];
  if(id!='brace'){let c=ecost(p,id);p.cc=c;p.xn=id=='allout'?p.en:0;p.en-=c;p.disc=0;ev(G,'en',p,p.en,-c);use(G,p,id);p.cc=null;p.xn=0;(p.used??=[]).push(id);if(over(G))return;
    if(R()<Math.min(.6,stat(p,'extra'))){say(G,'風のように動く');en(G,p,1)}
    if(ready(p,1).length>1)return}
  if(p.en>0){let k=stat(p,'keepen');if(k)block(G,p,k*p.en*p.pow);if(stat(p,'carry'))p.enx=(p.enx||0)+1;p.brace=Math.min(3,p.en);if(id=='brace')G.br=(G.br||0)+1;ev(G,'use',p,'身がまえる','brace');ev(G,'blk',p,0)}else fire(G,p,'empty');p.en=0;foeTurn(G)}
function foeTurn(G){
  for(let k=0;k<4;k++){let e=G.e,big=e.boss||e.ghost;
    G.turn++;if(G.turn>(big?12:5)){e.rage++;if(G.turn==(big?13:6))say(G,e.ghost?`${whoOf(G).name}の息が、荒くなっていく。怒りが増しつづける`:big?'地の底でウツロがうめく。敵の怒りが増しつづける':`${e.n}がいらだっている。怒りが増しつづける`)}
    if(G.ab&&G.ab.t>=5&&G.turn>10)e.rage++;
    if(begin(G,e)){if(e.ghost){ghostReady(e);ghostTurn(G)}else use(G,e,e.next);if(e.doom>1)e.doom--}else if(e.hp>0&&e.q?.length&&/^(b_raise|b_maw|e_wind)$/.test(e.next)){e.q.shift();say(G,'大技の構えがくずれた')}
    if(over(G))return;e.tt=0;
    if(e.fin&&!e.awake&&e.hp<=e.max/2){e.awake=1;e.q=[];ev(G,'wake',e);e.rage+=e.ghost?2:TUNE.wake;e.weak=0;if(!e.ghost&&!e.sk.includes('e_king'))e.sk.push('e_king');
      say(G,e.ghost?`${whoOf(G).name}が、本気を出した！`:e.id=='core'?'輪が、内側へひらいた！':'ウツロの眼が、すべてひらいた！')}
    plan(G);chatter(G);
    if(begin(G,G.p))return;
    if(over(G))return}}
function over(G){
  if(G.p.hp<=0){finish(G,false);return true}
  if(G.e.hp<=0){if(G.e.fin&&!G.ab)G.bt=(G.bt||0)+G.turn;win(G);return true}
  if(G.turn>60){G.cause='闇に飲まれた';G.p.hp=0;finish(G,false);return true}
  return false}
function recalc(u){let m=Math.round(u.base*(1+stat(u,'maxhp')));if(m>u.max)u.hp+=m-u.max;u.max=m;u.hp=Math.min(u.hp,m)}

/* ---- 画面に出す強さ ---- */
const DUMMY={poison:0,burn:0,curse:0,hp:100,max:100,gear:[],rel:{},block:0};
function sheetOf(p){let q={...p,rage:0,charge:0,weak:0,first:false,lk:0,exp:0,tn:1},{a,m}=power(q,DUMMY);
  return{atk:Math.round(10*p.pow*a*m),hp:p.max,crit:Math.round(5+stat(p,'crit')*100),guard:Math.round(Math.min(.7,stat(p,'dr'))*100),base:p.pow,add:a,mul:m,again:Math.round(Math.min(.75,stat(p,'again'))*100),extra:Math.round(Math.min(.6,stat(p,'extra'))*100)}}
/* 報酬を取ったあとの強さ（slot=入れ替える場所） */
function after(G,o,slot){let p=structuredClone(G.p);if(o.k=='relic')p.rel[o.id]=(p.rel[o.id]||0)+(o.n||1);else if(o.k=='gear'){if(slot!=null)p.gear[slot]=o.id;else if(p.gear.length<3)p.gear.push(o.id);else return null}else return null;recalc(p);return sheetOf(p)}
function threat(G){let t=G.e.max/Math.max(1,calc({...G.p,charge:0,weak:0,lk:0},{...G.e,block:0},10));return G.e.doom?['即死の刃',3]:t<2.5?['格下',0]:t<6?['互角',1]:t<11?['格上',2]:['強大',3]}

/* ---- 進行 ---- */
/* ---- 災禍の刻 ---- 封じるたびに1つ上がひらく。決まりは下から順に積み重なる */
const HEAT=['敵の体力+10%','たき火で眠っても、HPは25%しか戻らない','強敵の二つ名が1つ増える','敵の攻撃+8%','主の大技のあとの隙が、1.5倍から1.25倍に縮む','はじめのHP−15%','戦利品の選択肢が1つ減る','主の体力がさらに+20%','HPの回復が、すべて3割減る','災禍ウツロが、はじめから目覚めている'];
const hot=(G,n)=>!G.ab&&(G.heat||0)>=n;
/* ---- 別の流儀 ---- その職業で封じるとひらく、もうひとつの初期技。数字は力の補正 */
const ALT={asura:[['fangs','a_step','a_way'],1],reel:[['r_pull','invest','r_pay'],1],warrior:[['bash','riposte','guard'],1.082],mage:[['fire','oil','burst'],0.758],thief:[['gap','dodge','chase'],1.205],lost:[['grope','defy','donate'],1.037],paladin:[['smite','pray','bash'],0.975],hunter:[['bite','trap','chase'],0.842],necro:[['bonehit','raise','hexthrow'],1.087],berserk:[['axe','pact','lifeblade'],1.06],assassin:[['shadowcut','gap','dodge'],0.935],alchem:[['flask','pop','blaze'],1.362],merchant:[['coinhit','slap','goldwall'],1.111],hexer:[['hexbolt','point','hexthrow'],1.169],countess:[['claw','suck','lifeblade'],0.937],gambler:[['dice','stab','defy'],0.836],chicken:[['peck','nest','godspeed'],1.093],digger:[['shovel','bury','miasma'],0.863],dancer:[['gap','waltz','dodge'],1.062],puppet:[['cogfist','cannon','bash'],1.026],headsman:[['chop','bash','chase'],1.021]};
function newGame(cls,name,ghost,o={}){let c=CLS[cls],alt=o.sty&&ALT[c.id];if(alt)c={...c,sk:alt[0],pw:c.pw*alt[1]};if(o.heat>=6)c={...c,hp:Math.round(c.hp*.85)};
  let p=unit({pow:c.pw||1,tr:c.id,n:name||'ななし',base:c.hp,hp:c.hp,max:c.hp,sk:[...c.sk],gold:c.gold||0});if(c.id=='lost')p.sk.push(pick(SK).id);
  let G={v:2,cls,p,e:null,room:0,log:[],max:0,kills:0,ev:[],chain:0,turn:0,ghost:ghost||null,scene:'reward',cause:'',seen:[],used:[],deaths:[],will:'',heat:o.heat||0,sty:alt?1:0,br:0,mk:0,sl:0,bt:0};
  G.skin='';G.head='洞窟の入口';G.sub='先に降りた者の装備が残っている。';G.opts=offers(G,'chest');return G}
/* ---- 店 ---- 品は6つ、ほかに手当てなど。値段は階層ごとに上がる */
const PRICE={gear:[0,16,28,52,92],relic:[0,11,18,32,55],skill:20},SERV=[['heal','手当て','HPを35%回復',16],['drill','技の師匠','持っている技を1つ選び、1段階きたえる',26],['forge','炉をかりる','一番格の低い装備を、1つ上の格に替える',30],['purge','厄おとし','呪いと、足を引っぱる遺品をすべて捨てる',10]];
const EITEM={gear:['shoes','shoes','chime','chime','belt','belt','drum','drum','jar','jar','wick'],relic:['prayer','salts','stub'],skill:SK.filter(x=>x.t.includes('気')).map(x=>x.id)};
const cut=(G,c)=>Math.max(1,Math.round(c*(1+.3*floorOf(G.room))*(CLS[G.cls].id=='merchant'?TUNE.disc:1)));
function stock(G){let p=G.p,o=[],add=(k,id)=>{if(!id||o.some(x=>x.id==id)||p.gear.includes(id)||p.sk.includes(id))return false;let q=(k=='gear'?Gi:Ri)[id]?.q||1;o.push({k,id,n:1,c:cut(G,k=='skill'?PRICE.skill:PRICE[k][q])});return true},T=tags(p);
  let gear=()=>{let q=rollQ(G,'elite');return pick(GEAR.filter(g=>g.q==q)).id},skill=()=>{let l=SK.filter(x=>[...x.t].some(c=>T.includes(c)));return pick(R()<.5&&l.length?l:SK).id};
  let ek=pick(['gear','skill','skill','relic']);for(let i=0;i<20&&!add(ek,pick(EITEM[ek]));i++);
  for(const[k,f]of[['gear',gear],['gear',gear],['skill',skill],['skill',skill],['relic',()=>relic(G,'elite')]])for(let i=0;i<20&&!add(k,f());i++);return o}
function openShop(G){G.shop={goods:stock(G),serv:{},re:0};G.scene='shop'}
const servCost=(G,k)=>cut(G,SERV.find(x=>x[0]==k)[3]),reCost=G=>cut(G,6+6*G.shop.re);
/* 買う。枠がいっぱいなら入れ替えへ進み、やめれば返金 */
function getWare(G,o,c){let p=G.p;if(o.k=='relic'){addRel(G,o.id,1);o.sold=1;return}let arr=o.k=='gear'?p.gear:p.sk,m=o.k=='gear'?3:SKMAX;if(arr.length<m){arr.push(o.id);recalc(p);o.sold=1;return}G.swap={k:o.k,id:o.id,n:1};G.back={c,o};G.scene='swap'}
function buy(G,i){let o=G.shop?.goods[i];if(G.scene!='shop'||!o||o.sold||G.p.gold<o.c)return false;G.p.gold-=o.c;getWare(G,o,o.c);return true}
function steal(G,i){let o=G.shop?.goods[i];if(G.scene!='shop'||!o||o.sold||CLS[G.cls].id!='thief'||G.shop.th)return null;G.shop.th=1;if(R()<.65){getWare(G,o,0);return'店主は、まだ気づいていない。'}let v=hurtP(G,.3);G.shop.shut=1;return`腕をつかまれた。HPを${v}失い、店を追い出された。`}
const servOk=(G,k)=>!G.shop.serv[k]&&G.p.gold>=servCost(G,k)&&(k=='heal'?G.p.hp<G.p.max:k=='drill'?canUp(G.p).length>0:k=='forge'?G.p.gear.some(i=>Gi[i].q<4):G.p.curse>0||REL.some(x=>x.bad&&G.p.rel[x.id]>0));
function serve(G,k){if(G.scene!='shop'||!servOk(G,k))return null;let c=servCost(G,k);G.p.gold-=c;G.shop.serv[k]=1;
  if(k=='heal')return`HPが${healP(G,.35)}回復した。`;if(k=='drill'){drill(G);G.back={c,s:k};return''}
  if(k=='forge'){let f=forge(G);if(!f){G.p.gold+=c;G.shop.serv[k]=0;return'これ以上は打てないらしい。'}return`${f[0]}が、${f[1]}になった。`}
  G.p.curse=0;for(const x of REL)if(x.bad)delete G.p.rel[x.id];recalc(G.p);return'体が軽くなった。'}
function restock(G){let c=reCost(G);if(G.scene!='shop'||G.p.gold<c)return false;G.p.gold-=c;G.shop.re++;G.shop.goods=stock(G);return true}
/* 店から来た選択なら店へ、それ以外は次の扉へ。やめたときは返金 */
function onward(G,no){let b=G.back;if(!b)return doors(G);G.back=null;if(no){G.p.gold+=b.c;if(b.s)G.shop.serv[b.s]=0}else if(b.o)b.o.sold=1;G.scene='shop'}
function kind(){let r=R();return r<.4?'fight':r<.56?'elite':r<.67?'chest':r<.84?'event':r<.94?'rest':r<.97?'shop':'fog'}
function doors(G){if(G.ab)return abyssNext(G);G.scene='route';G.e=null;G.room++;let q=posOf(G.room);
  if(q==5){G.doors=['boss'];return}
  let a=kind(),b;if(q==0)a='fight';if(q==3)a='death';if(q==4)a='rest';if(q==2&&G.room>6)a='shop';
  do b=kind();while(b==a||(G.room==1&&(b=='elite'||b=='fog'))||(b=='shop'&&G.room<4)||(q==3&&b=='fog'));
  if(q==4&&b=='fight')b='elite';if(G.room==5)b='shop';
  if(G.next){if(G.next.length==2)[a,b]=G.next;else if(a!='rest'&&b!='rest')b=G.next[0];G.next=null}
  G.doors=[a,b].sort(()=>R()-.5)}
function enter(G,i){let k=G.doors[i];G.ev=[];
  if(k=='boss'){G.log.push(G.room==LAST&&G.ghost?'ghost':'boss');return battle(G,boss(G))}
  G.log.push(k);
  if(k=='fog')k=pick(['fight','elite','chest','chest','event','event','rest','death']);
  if(k=='fight'||k=='elite')return battle(G,foe(G,k=='elite'));
  if(k=='chest'){if(R()<.14)return battle(G,special(G,'mimic'));G.head='宝物庫';G.sub='';G.opts=offers(G,'chest');G.scene='reward';return}
  if(k=='shop')return openShop(G);
  let id;
  if(k=='death'){let new_=l=>l.filter(x=>!G.deaths.includes(x)),q=new_(RIDDLE),l=new_(['rope','blade','exec']);id=q.length&&(R()<.45||!l.length)?pick(q):pick(l.length?l:['rope','blade']);G.deaths.push(id);if(RIDDLE.includes(id))riddle(G,id);if(id=='rope')G.pull=0}
  else if(k=='rest')id='rest';
  else{let pool=['altar','bet','smith','grave','well','glass','library','captive','feast','scales','maiden','colossus','seer','stage','spring'],left=pool.filter(e=>!G.used.includes(e));id=R()<.08?'cat':pick(left.length?left:pool);G.used.push(id)}
  G.evt=id;G.res=null;G.scene='event'}
const hpAt=r=>TUNE.hp*Math.pow(TUNE.hpg,r-1),powAt=r=>TUNE.pow+TUNE.powg*(r-1);
const AFX=[['血に飢えた','leech','与えた傷で回復する'],['鉄肌の','plate','毎ターン守りを張る'],['毒をおびた','fang','当たるたび毒'],['燃える','glove','当たるたび炎'],['急所を狙う','dagger','会心が出やすい'],['呪われた','straw','呪いで強くなる']];
function foe(G,el){let fr=floorOf(G.room),l=[...AFX].sort(()=>R()-.5).slice(0,el?(fr==2?2:1)+(hot(G,3)?1:0):R()<.12+fr*.14?1:0),af=l.length?[l.map(a=>a[0]).join(''),l.map(a=>a[1]),l.map(a=>a[2]).join('・')]:null;let r=G.room,f=pick(FOES.filter(f=>f.f==floorOf(r))),h=Math.round(hpAt(r)*f.hp*(el?TUNE.elite:1));
  let ab=G.ab;if(ab)h=Math.round(h*TUNE.abf*tierHp(ab.t));return unit({id:f.id,skin:ab?'abyss':'',n:(ab?'堕ちた':'')+(af?af[0]:'')+f.n,gear:af?af[1]:[],afx:af?af[2]:'',curse:af&&af[1].includes('straw')?3:0,hp:h,max:h,pow:powAt(r)*(el?1.18:1)*(ab?tierPow(ab.t)*TUNE.abp:1),sk:[...f.sk],bonus:f.g||0,elite:el,doom:f.doom||0})}
function special(G,id){let f=SPEC[id],h=Math.round(hpAt(G.room)*f.hp);return unit({id,n:f.n,hp:h,max:h,pow:powAt(G.room)*1.05,sk:[...f.sk],bonus:f.g||0,special:id,doom:f.doom||0})}
/* 合言葉の格。装備のレア度・覚えた技・遺品・到達度から決まる */
function score(g){let a=g.gear.reduce((t,i)=>t+Gi[i].q,0)+g.sk.filter(i=>SK.some(s=>s.id==i)&&!CLS[g.cls].sk.includes(i)).length*1.2+(g.rel[0]?Ri[g.rel[0][0]].q:0)+Math.max(0,Math.min(4,(g.st-2)*.32));return Math.min(1,a/21)}
const RANK=[['S',.93,30],['A',.8,22],['B',.62,15],['C',.4,9],['D',-1,5]],rankOf=g=>RANK.find(r=>score(g)>=r[1]);
const INVADE=['staff','leech','plate','dagger','beads','mirror'];
/* h=体力 pw=攻撃力。奈落の連戦（o.ab）だけ、足りない格のぶんの装備と力をウツロが埋める */
/* 友達の亡霊が持つ形見。形見を持って終えた人はそれを、ほかの人は記録から決まる1つを持つ */
function keepOf(g){let a=g.rel.find(x=>Ri[x[0]]?.k);if(a)return a[0];let h=g.cls*7+g.st*3+(g.hp||0)+Math.round((g.pow||0)*50);for(const i of[...g.gear,...g.sk])for(const c of i)h=(h*31+c.charCodeAt(0))%9973;return KEEP[h%KEEP.length]}
/* 遺言を、句点や改行で区切って順番に話す */
const HUSH=['……おそかったね','もう、灯りを消してもいいよ','そこは、さむいでしょう','……まだ、名前をおぼえてる？','あと、すこしだけ、いっしょに'];
function lines(g){let w=(g.will||'').trim();if(!w)return HUSH;let l=w.match(/[^。！!？?…\n]+[。！!？?…]*/g)||[w];return l.map(x=>x.trim()).filter(Boolean)}
const whoOf=G=>G.ab?G.ab.list[G.ab.i]:G.ghost;
function talk(G){let e=G.e,l=lines(whoOf(G));e.ti=(e.ti??0)+1;ev(G,'talk',e,l[e.ti%l.length])}
function chatter(G){let e=G.e;if(!e.ghost||e.hp<=0||G.p.hp<=0)return;e.tk??={};let on=(k,c)=>{if(c&&!e.tk[k]){e.tk[k]=1;return true}};
  if(on('low',e.hp<=e.max*.25)||on('half',e.hp<=e.max*.5)||on('you',G.p.hp<=G.p.max*.3)||G.turn%5==0)talk(G)}
function wraith(G,g,h,pw,o){let z=o.ab?score(g):1,lack=1-z,gear=[...g.gear],k=0;
  while(o.ab&&gear.length<3+(lack>.55?1:0)&&k<INVADE.length){let i=INVADE[(k+++g.cls)%INVADE.length];if(!gear.includes(i))gear.push(i)}
  h=Math.round(h*(1+lack*.5));let u=unit({id:'ghost',tr:CLS[g.cls].id,cls:g.cls,skin:g.skin||'',n:g.name+'の亡霊',hp:h,max:h,base:h,pow:pw*(1+lack*.4),sk:[...g.sk],gear,gold:Math.min(300,60+8*([...g.sk.map(i=>SKi[i]?.t),...gear.map(i=>Gi[i].t),...g.rel.map(x=>Ri[x[0]]?.t)].filter(t=>t?.includes('金')).length)),ghost:true,mem:CLS[g.cls].id=='necro'?(g.won?20:9):5,inv:lack,up:{...g.up},...o});
  for(const[i,n]of g.rel)u.rel[i]=Math.min(n,i=='doll'?1:3);if(lack>.35)u.rel.crystal=(u.rel.crystal||0)+1;if(!o.ab)u.rel[keepOf(g)]=1;return u}
/* 使っていたHPと力を、同じ強さの人の平均とくらべて反映する */
const bodyOf=g=>{let c=(v,a,b)=>Math.max(a,Math.min(b,v));return[g.hp?c((g.hp/(78+g.st*5))**.6,.75,1.35):1,g.pow?c((g.pow/(1.05+g.st*.09))**.4,.85,1.2):1]};
function boss(G){let r=G.room,fin=r==LAST,h=hpAt(r)*(fin?TUNE.boss:TUNE.mid),pw=powAt(r),g=G.ghost;
  if(r==12&&g&&!g.won){let[a,b]=bodyOf(g);return wraith(G,g,h*TUNE.gh2*1.07**(g.st-6)*a,pw*TUNE.gp2*1.04**(g.st-6)*b,{boss:true,mid:1})}
  let b=BOSS[floorOf(r)];h=Math.round(h*b.hp);return unit({id:b.id,n:fin&&G.cls==HOLLOW?'ウツロの抜け殻':b.n,hp:h,max:h,pow:pw*TUNE.bp,sk:[...b.sk],boss:true,fin:fin?1:0,wise:fin?1:0})}
/* 災禍ウツロの第二形態: 封じて取りこまれた友達の姿になる */
function phase2(G){let g=G.ghost,r=G.room,[a,b]=bodyOf(g),p=G.p;G.ph=1;G.log.push('ghost');p.hp=Math.min(p.max,p.hp+Math.round(p.max*TUNE.rest2));ev(G,'phase',p);
  battle(G,wraith(G,g,hpAt(r)*TUNE.boss*TUNE.ghf*1.075**(g.st-8)*a,powAt(r)*TUNE.gpf*1.04**(g.st-8)*b,{fin:1,friend:1}))}
/* ---- 奈落の連戦 ---- */
const NEED=3,MOST=5;
/* 段階ごとに、敵が強くなり決まりごとが増える */
const TRULE=[[2,'亡霊が、装備をもう1つ持つ'],[3,'奈落のふちでの回復が半分になる'],[4,'相手は怒り+3ではじまる'],[5,'14ターンを過ぎると、相手が荒れくるう']];
const tierHp=t=>1+.15*(t-1),tierPow=t=>1+.05*(t-1),tierSoul=t=>1+.5*(t-1);
/* 取り込まれた先代たち。石碑の並びと同じ番号。[亡霊になって口にすること]。3番（初代）は、ここにはいない */
const ELDER=['強いだけでは、足りなかった。お前はどうだ？','記録せよ。あれは、獣ではない！','金目のものなら、もう何もないぜ。……出口もな',null,'名を、呼びつづけなさい。手が、ゆるむから','十六人目だ。数えまちがいでは、ない','ここに死者はいない。みんな、立っている','弟は、となりにいる。だから、ここでいい','刺したら、いたい、と言ったんだ','この水、しょっぱいでしょう？','橋は、まだ落ちていないか？','かけた者のいない呪いなの。だから、解けない','わたしの名前……なんだったかしら','当たりを引いたのは、おれだ。文句はない','笑ってくれたんだ。子どもみたいに！','コケッ。……コッコッコ','あの墓だけ、空だった','歌の続きを、あの子は知っていたの','ナマエ、モラッタ。ナナ。……ナナ','連れていったのは、わたしだ。だから、来た'];
/* 先代は、職業の技と、その場で選んだ装備をまとって立つ */
function elder(i){let c=CLS[i],T=c.sk.map(k=>SKi[k].t).join(''),g=[];for(let k=0;k<90&&g.length<3;k++){let x=pick(GEAR.filter(x=>x.q==(g.length?3:4)));if(!g.includes(x.id)&&(k>50||!x.t||[...x.t].some(t=>T.includes(t))))g.push(x.id)}
  return{cls:i,won:true,sk:[...new Set([...c.sk,...(ALT[c.id]?.[0]||[])])].slice(0,5),up:{[c.sk[0]]:1},gear:g,rel:[['crystal',2]],skin:'',st:9,hp:c.hp+60,pow:2,name:STONE[i][1],gen:STONE[i][0],will:ELDER[i]}}
/* 顔ぶれ: 友達の合言葉 → 過去に取り込まれた自分（2人まで） → 石碑の先代。3人に足りないぶんを順に埋める */
function abyssList(friends,past){let l=(friends||[]).slice(0,MOST),me=[...past||[]].sort(()=>R()-.5).slice(0,2);for(const g of me)if(l.length<NEED)l.push({...g,me:1});let e=ELDER.map((x,i)=>i).filter(i=>ELDER[i]).sort(()=>R()-.5);while(l.length<NEED)l.push(elder(e.pop()));return l}
/* 部屋を3つ進み、取り込まれた者たちと連戦し、いちばん奥で真核と戦う */
const ABR=3;
function abyssStart(G,list,tier){G.ab={t:tier||1,list:abyssList(list).sort((a,b)=>score(a)-score(b)),i:0,s:0};G.sealed=true;G.evt=null;G.next=null;G.p.hp=Math.min(G.p.max,G.p.hp+Math.round(G.p.max*.6));abyssNext(G)}
function abyssNext(G){G.ab.s??=ABR;let{list,i,t}=G.ab,n=list.length,H=tierHp(t),W=tierPow(t),rg=t>=4?3:0;G.ev=[];
  if(G.ab.s<ABR){let k=++G.ab.s;G.e=null;G.scene='route';G.doors=(k==1?['fight','elite']:k==2?['elite',R()<.5?'chest':'event']:['rest','shop']).sort(()=>R()-.5);return}
  if(i<n){let h=hpAt(LAST)*TUNE.ab*TUNE.abw*(.8+.14*i)*H;G.log.push('ghost');let u=wraith(G,list[i],h,powAt(LAST)*(.52+.04*i)*W*TUNE.gpa,{ab:1,awake:1,rage:1+rg});if(t>=2)u.gear.push(INVADE.find(g=>!u.gear.includes(g))||'plate');return battle(G,u)}
  let h=Math.round(hpAt(LAST)*TUNE.ab*TUNE.abc*(1.7+.12*n)*H),sk=['e_king','e_seal',...list.map(g=>g.sk.at(-1))];G.log.push('core');
  battle(G,unit({id:'core',n:'ウツロの真核',hp:h,max:h,pow:powAt(LAST)*.85*TUNE.abq*W,rage:rg,sk:[...new Set(sk)],gold:60,boss:true,fin:1,ab:1,wise:1}))}
function battle(G,e){G.e=e;
  if(G.heat&&!G.ab){let m=1+(hot(G,1)?.1:0)+(e.boss||e.ghost?(hot(G,8)?.2:0):0);e.hp=e.max=Math.round(e.max*m);if(hot(G,4))e.pow*=1.08;if(hot(G,5))e.op=1.25;if(hot(G,10)&&e.fin&&!e.friend){e.awake=1;e.rage+=TUNE.wake;e.sk=[...new Set([...e.sk,'e_king'])]}}
  G.scene='battle';G.turn=1;G.chain=0;Object.assign(G.p,fresh(),{lk:0,exp:0,tn:1});G.p.cd={};if(e.ab)e.rage=e.rage||0;if(!G.seen.includes(e.id))G.seen.push(e.id);
  say(G,e.id=='core'?'輪の中で、何かが目をさました':e.ghost?`${whoOf(G).name}「${lines(whoOf(G))[0]}」`:e.id=='utsuro'?`${e.n}が、すべての口をひらいた`:e.special=='mimic'?'宝箱が牙をむいた！':e.doom?`${e.n}は、あと${e.doom}ターンで首を落とす`:`${e.n}があらわれた`);
  fire(G,e,'start');G.chain=0;fire(G,G.p,'start');plan(G);if(!over(G)){G.chain=0;fire(G,G.p,'turn');over(G)}}
function win(G){let p=G.p,e=G.e,fin=G.room==LAST;G.kills++;
  if(G.ab&&e.ab){say(G,`${e.n}を倒した`);G.ab.i++;if(e.id=='core'){G.trueEnd=true;finish(G,true);return}p.curse=fl(p.curse*(stat(p,'keepc')||.5));G.chain=0;fire(G,p,'end');G.evt='breath';G.res=null;G.got=[];G.scene='event';return}
  (G.tl??=[]).push([{golem:'g',priest:'p',utsuro:'u'}[e.id]||'n',G.turn]);
  if(e.ghost)G.fr=1;if(fin&&e.id=='utsuro'&&G.ghost?.won)return phase2(G);
  if(fin&&(e.boss||e.ghost)){G.won=true;if(G.key){G.scene='gate';say(G,`${e.n}を倒した`)}else finish(G,true);return}
  let k=e.boss?'boss':e.special=='exec'?'death':e.elite||e.special?'elite':'fight';
  say(G,`${e.n}を倒した`);let g=7+G.room+(e.bonus||0)+(k!='fight'?12:0);gold(G,p,g);G.chain=0;G.found=[];G.note='';fire(G,p,'end');
  p.base+=4;recalc(p);p.hp=Math.min(p.max,p.hp+Math.round(p.max*(e.boss?.2:0)));p.pow=+(p.pow*TUNE.lv).toFixed(3);p.curse=fl(p.curse*(stat(p,'keepc')||.5));
  G.head=e.boss?`${FLOOR[floorOf(G.room)]}を突破`:'戦利品';G.sub=`金+${g}。力と体力が上がった。`+(G.found.length?`見つけた遺品：${G.found.map(i=>Ri[i].n).join('、')}。`:'')+(G.note||'');G.opts=offers(G,k);if(e.ghost){G.head=`${G.ghost.name}を解き放った`;G.sub=`金+${g}。${G.ghost.name}が持っていたものを、1つ受け継ぐ。`;G.opts=legacy(G)}G.scene='reward'}
/* 友達から受け継ぐ: 形見・装備・技 */
function legacy(G){let g=G.ghost,p=G.p,o=[{k:'relic',id:keepOf(g),n:1}],a=g.gear.filter(i=>!p.gear.includes(i)).sort((x,y)=>Gi[y].q-Gi[x].q)[0],b=g.sk.filter(i=>SK.some(s=>s.id==i)&&!p.sk.includes(i)).sort((x,y)=>upOf(g,y)-upOf(g,x))[0],f=offers0(G,'boss');o.push(a?{k:'gear',id:a,n:1}:f[0]);if(b)o.push({k:'skill',id:b,n:1});else if(canUp(p).length)o.push({k:'up',id:pick(canUp(p))});return o}
function tags(p){return[...p.sk.map(i=>SKi[i].t),...p.gear.map(i=>Gi[i].t),...Object.keys(p.rel).filter(i=>p.rel[i]>0).map(i=>Ri[i].t)].join('')}
/* レア度の出やすさ [並,希少,秘宝,伝説] */
const ODDS={fight:[[62,30,7,1],[44,37,16,3],[28,38,27,7]],elite:[[25,48,23,4],[15,43,33,9],[8,35,40,17]],chest:[[45,40,13,2],[22,44,27,7],[12,36,37,15]],boss:[[0,30,52,18],[0,20,50,30],[0,0,60,40]],death:[[0,0,60,40],[0,0,45,55],[0,0,30,70]]};
function rollQ(G,k){let o=ODDS[k][floorOf(Math.max(1,G.room))],x=R()*100;for(let i=0;i<4;i++)if((x-=o[i])<0)return i+1;return 2}
function relic(G,k,bad){let q=rollQ(G,k||'fight'),l=REL.filter(r=>r.w!==0&&r.q==q&&(!r.bad||bad));return pick(l).id}
function offers(G,k){let o=offers0(G,k);if(hot(G,7)&&o.length>2)o.splice(ri(0,o.length-1),1);return o}
function offers0(G,k){let p=G.p,T=tags(p),o=[],mode=k=='relic'?'elite':k;
  let one=kd=>{for(let i=0;i<60;i++){let id,t;
    if(kd=='gear'){let q=rollQ(G,mode),g=pick(GEAR.filter(g=>g.q==q));id=g.id;t=g.t;if(p.gear.includes(id))continue}
    else if(kd=='skill'){let s=pick(SK);id=s.id;t=s.t;if(p.sk.includes(id))continue}
    else{id=relic(G,mode);t=Ri[id].t}
    if(o.some(y=>y.id==id))continue;
    if(kd=='skill'&&i<40&&R()<.3&&p.sk.length<SKMAX&&styles([...p.sk,id]).length<=styles(p.sk).length)continue;
    if(![...t].some(c=>T.includes(c))&&i<40&&R()<.35)continue;
    let n=1;if(kd=='relic'){let q=Ri[id].q;n=q==1&&mode!='fight'?2:1}
    o.push({k:kd,id,n});return}};
  if(k=='chest'||k=='death'||k=='boss'||k=='elite2'){one('gear');one('gear');if(k=='boss'&&canUp(p).length)o.push({k:'up',id:pick(canUp(p))});else one(k=='death'&&R()<.5?'relic':'gear');return o}
  if(k=='relic'){one('relic');one('relic');one('relic');return o}
  /* 1枠目=技をきたえるか新しい技、2枠目=装備か技、3枠目=遺品など */
  let up=canUp(p);if(up.length&&R()<(p.sk.length<SKMAX?.3:.6))o.push({k:'up',id:pick(up)});else one('skill');
  one(R()<(k=='elite'?.8:.5)?'gear':'skill');if(R()<.15)o.push({k:'pack'});else one(R()<.7?'relic':'gear');
  return o}
function addRel(G,id,n){G.p.rel[id]=(G.p.rel[id]||0)+(n||1);recalc(G.p)}
function result(G,head,txt,got){G.evt=null;G.head=head;G.res=txt;G.got=got||[];G.scene='event'}
function take(G,i){let o=G.opts[i],p=G.p;
  if(!o){if(G.back)return onward(G,1);p.gold+=10;return doors(G)}
  if(o.k=='relic'){addRel(G,o.id,o.n);return doors(G)}
  if(o.k=='up'){(p.up??={})[o.id]=upOf(p,o.id)+1;return onward(G)}
  if(o.k=='pack'){let l=[relic(G,'elite',1),relic(G,'fight',1)];l.forEach(a=>addRel(G,a));return result(G,'包みの中身','布をほどくと、中から出てきたのは——',l)}
  let arr=o.k=='gear'?p.gear:p.sk,m=o.k=='gear'?3:SKMAX;
  if(arr.length<m){arr.push(o.id);recalc(p);return doors(G)}
  G.swap=o;G.scene='swap'}
function swap(G,i){let p=G.p,o=G.swap;if(i>=0){(o.k=='gear'?p.gear:p.sk)[i]=o.id;recalc(p)}else if(!G.back)p.gold+=10;G.swap=null;onward(G,!(i>=0))}
function hurtP(G,p){let v=Math.min(G.p.hp-1,Math.ceil(G.p.max*p));G.p.hp-=v;return v}
function healP(G,p){let v=Math.min(G.p.max-G.p.hp,Math.round(G.p.max*p*(hot(G,9)?.7:1)));G.p.hp+=v;return v}
/* 即死判定。死んだら null（リザルトへ）、人形で耐えたらその文 */
function deathly(G,why){G.ev=[];G.instant=true;if(slay(G,G.p,why)){G.instant=false;return'死んだ——はずだった。身代わり人形がくだけ、HP25%で目がさめた。'}finish(G,false);return null}
function loot(G,k,head,sub){G.head=head;G.sub=sub||'';G.opts=offers(G,k);G.scene='reward';return null}
/* ---- 知恵の試練 ---- どれも、手がかりだけで答えが1つに決まる問題だけを出す。奥へ行くほど選択肢と手がかりが増える
   G.q={id,x:問い,o:[[ラベル,説明]],a:正解の番号,why:[外したときの説明]} */
const RIDDLE=['cups','witness','coffin','scale','lock'];
const shuf=l=>{l=[...l];for(let i=l.length-1;i>0;i--){let j=ri(0,i);[l[i],l[j]]=[l[j],l[i]]}return l};
const NUM=['一','二','三','四','五','六'];
/* 本当とうそ: 1人（1杯）に1つずつ文がある。文は答えaで真偽が決まり、ほかの文の真偽に触れるものもある */
function truth(n,N,W,lv){for(let t=0;t<4000;t++){let want=ri(0,n-1),M=lv?ri(1,Math.min(2,n-2)):ri(0,1),meta=shuf([...Array(n).keys()]).slice(0,M),st=[];
    for(let i=0;i<n;i++){if(meta.includes(i)){let l=[...Array(n).keys()].filter(j=>j!=i&&!meta.includes(j)),j=pick(l),y=R()<.4;st.push({z:['m',j,+y],t:W.meta(N[j],y),k:'m'+j+y,f:a=>st[j].f(a)==y});continue}
      let k=R(),x=ri(0,n-1);if(k<.3)st.push({z:['i',x],t:x==i?W.me:W.is(N[x]),k:'i'+x,f:a=>a==x});else if(k<.68)st.push({z:['n',x],t:x==i?W.notme:W.not(N[x]),k:'n'+x,f:a=>a!=x});else{let y=(x+ri(1,n-1))%n,[p,q]=[x,y].sort((a,b)=>a-b);st.push({z:['o',p,q],t:W.or(N[p],N[q]),k:'o'+p+q,f:a=>a==p||a==q})}}
    if(new Set(st.map(x=>x.k)).size<n)continue;
    let T=a=>st.map(x=>x.f(a)),cnt=a=>T(a).filter(Boolean).length,k=ri(1,n-1),rule=pick([{z:k,t:W.k(k),ok:a=>cnt(a)==k},{z:k,t:W.k(k),ok:a=>cnt(a)==k},{z:'1',t:W.only1,ok:a=>cnt(a)==1&&T(a)[a]},{z:'0',t:W.only0,ok:a=>cnt(a)==n-1&&!T(a)[a]}]),ok=[...Array(n).keys()].filter(rule.ok);
    if(ok.length!=1||ok[0]!=want)continue;
    /* 名前の出た回数を数えるだけで当たる問題は捨てる */
    let men=N.map((x,i)=>st.filter((y,j)=>y.t.includes(x)||(j==i&&[W.me,W.notme].includes(y.t))).length),rank=men.filter(c=>c==men[want]).length;if(rank<2&&R()<.5)continue;
    let li=a=>{let l=T(a).map((b,i)=>b?N[i]:0).filter(Boolean);return l.length?l.join('・'):'なし'};
    return{v:{N,st:st.map(x=>x.z),r:rule.z,rt:rule.t},rule:rule.t,o:st.map((x,i)=>[N[i],x.t]),a:want,why:N.map((x,i)=>`正解は${N[want]}。このとき${W.v}は「${li(want)}」で、決まりに合う。\n${x}が答えだとすると「${li(i)}」になり、「${rule.t}」と合わない。`)}}}
const CUPW={v:'本当の碑文',is:x=>`生は${x}の杯`,not:x=>`${x}の杯は死`,me:'この杯が生',notme:'この杯は死',or:(x,y)=>`生は${x}か${y}`,meta:(x,y)=>`${x}の碑文は${y?'本当':'うそ'}`,k:k=>`本当の碑文は、${k}つだけ。`,only1:'本当の碑文は、生の杯のものだけ。',only0:'うその碑文は、生の杯のものだけ。'};
const WITW={v:'本当のことを言っている者',is:x=>`裏切り者は${x}だ`,not:x=>`${x}は裏切っていない`,me:'わたしが裏切った',notme:'わたしは裏切っていない',or:(x,y)=>`${x}か${y}が裏切った`,meta:(x,y)=>`${x}は${y?'本当のことを言っている':'うそをついている'}`,k:k=>`本当のことを言っているのは、${k}人だけ。`,only1:'本当のことを言っているのは、裏切り者だけ。',only0:'うそをついているのは、裏切り者だけ。'};
/* 棺の並び: 手がかりはすべて本当。王の位置だけが1つに決まる */
const perms=l=>l.length<2?[l]:l.flatMap((x,i)=>perms([...l.slice(0,i),...l.slice(i+1)]).map(p=>[x,...p]));
function coffins(n){const P=['王','王妃','騎士','司祭','道化'].slice(0,n),A=perms([...Array(n).keys()]),at=(p,x)=>p.indexOf(x);for(;;){let sol=pick(A),C=[],put=(q,z)=>{q.z=z;C.push(q)};
    for(let x=0;x<n;x++){put([`${P[x]}は、端にいない`,p=>at(p,x)>0&&at(p,x)<n-1,x],'in');put([`${P[x]}は、どちらかの端にいる`,p=>at(p,x)==0||at(p,x)==n-1,x],'end');for(let i=0;i<n;i++)if(x)put([`左から${i+1}番目は、${P[x]}ではない`,p=>p[i]!=x,x],'no'+i);
      for(let y=0;y<n;y++)if(x!=y){put([`${P[x]}は、${P[y]}より左にいる`,p=>at(p,x)<at(p,y),x,y],'lt');put([`${P[x]}は、${P[y]}のすぐ右にいる`,p=>at(p,x)==at(p,y)+1,x,y],'nx');if(x<y){put([`${P[x]}と${P[y]}は、隣どうし`,p=>Math.abs(at(p,x)-at(p,y))==1,x,y],'ad');put([`${P[x]}と${P[y]}は、隣どうしではない`,p=>Math.abs(at(p,x)-at(p,y))>1,x,y],'na')}}}
    let kings=c=>new Set(A.filter(p=>c.every(q=>q[1](p))).map(p=>at(p,0))),use=[];for(let q of shuf(C.filter(q=>q[1](sol)))){use.push(q);if(kings(use).size==1)break}
    for(let q of[...use])if(kings(use.filter(z=>z!=q)).size==1)use=use.filter(z=>z!=q);
    let direct=use.filter(q=>q.slice(2).includes(0)).length;if(kings(use).size!=1||use.length<3||use.length>4||direct>2)continue;
    let a=at(sol,0),ex=A.find(p=>use.every(q=>q[1](p)));return{v:{N:P,n,c:use.map(q=>[q.z,q[2],q[3]??-1,q[0]])},x:'棺が'+NUM[n-1]+'つ、横にならんでいる。中にいるのは、'+P.join('・')+'。\n'+use.map(q=>'・'+q[0]).join('\n')+'\n王の棺だけが、宝を抱いている。',o:[...Array(n)].map((_,i)=>[`左から${i+1}番目`,'']),a,why:[...Array(n)].map((_,i)=>`正解は左から${a+1}番目。たとえば「${ex.map(x=>P[x]).join('・')}」の順なら、すべての手がかりに合う。\n王が左から${i+1}番目だと、残りをどう並べても、手がかりのどれかに合わない。`)}}}
/* 頭蓋の天秤: 1つだけ重さがちがう（重いか軽いかは分からない） */
function weigh(n){for(;;){let o=ri(0,n-1),h=R()<.5?1:-1,W=[],res=(w,o,h)=>w[0].includes(o)?h:w[1].includes(o)?-h:0,k=ri(2,3);for(let i=0;i<k;i++){let z=ri(1,Math.floor(n/2)),l=shuf([...Array(n).keys()]);W.push([l.slice(0,z).sort(),l.slice(z,z*2).sort()])}
    let R0=W.map(w=>res(w,o,h)),fit=(x,g)=>W.every((w,i)=>res(w,x,g)==R0[i]),ok=[...Array(n).keys()].filter(x=>fit(x,1)||fit(x,-1));if(ok.length!=1||R0.filter(Boolean).length<(k>2?2:1)||new Set(W.map(String)).size<k)continue;
    let L=l=>l.map(x=>NUM[x]).join('・'),bad=(x,g)=>W.findIndex((w,i)=>res(w,x,g)!=R0[i])+1,hv=fit(o,1)&&fit(o,-1)?'':fit(o,1)?'（重い）':'（軽い）';
    return{v:{n,w:W.map((w,i)=>[w[0],w[1],R0[i]])},x:`頭蓋が${NUM[n-1]}つ。1つだけ、重さがちがう。重いのか軽いのかは、分からない。＞は左が重い、＝はつりあう。\n`+W.map((w,i)=>`${i+1}回目：${L(w[0])}　${R0[i]>0?'＞':R0[i]<0?'＜':'＝'}　${L(w[1])}`).join('\n')+'\n重さのちがう頭蓋だけが、空ではない。',o:[...Array(n)].map((_,i)=>[`頭蓋${NUM[i]}`,'']),a:o,why:[...Array(n)].map((_,i)=>`正解は頭蓋${NUM[o]}${hv}。\n頭蓋${NUM[i]}が重いなら${bad(i,1)}回目、軽いなら${bad(i,-1)}回目の結果と合わない。`)}}}
/* 印の錠: 前に挑んだ者の跡から、正しい並びを当てる。選択肢はどれも、手がかりの1つには合う */
function lock(n,m){const Y=['月','星','炎','骨','眼'];for(let t=0;;t++){let g=()=>shuf(Y).slice(0,m),hit=(a,b)=>a.filter((x,i)=>x==b[i]).length,near=(a,b)=>a.filter(x=>b.includes(x)).length-hit(a,b),sol=g(),k=3,T=[...Array(k)].map(g),J=T.map(x=>[hit(x,sol),near(x,sol)]),fit=c=>T.map((x,i)=>hit(x,c)==J[i][0]&&near(x,c)==J[i][1]);
    if(J.some(j=>j[0]==m)||new Set(T.map(String)).size<k)continue;let seen=new Set([String(sol)]),w=[];for(let i=0;i<400&&w.length<n-1;i++){let c=g(),f=fit(c).filter(Boolean).length;if(seen.has(String(c))||f==k||f<1||(w.length<2&&f<2))continue;seen.add(String(c));w.push(c)}if(w.length<n-1)continue;
    let O=shuf([sol,...w]),a=O.indexOf(sol);return{v:{t:T.map((x,i)=>[x,...J[i]]),o:O},x:`扉に、${NUM[m-1]}つの印をはめる穴がある。床に、先に挑んだ者たちの跡。\n○は位置も印も正しい数、△は印だけ正しい数。\n`+T.map((x,i)=>`・${x.join('')}　○${J[i][0]}　△${J[i][1]}`).join('\n'),o:O.map(c=>[c.join('・'),'']),a,why:O.map(c=>{let i=fit(c).indexOf(false);return i<0?'':`正解は${sol.join('')}。\n選んだ${c.join('')}が正しいなら、${T[i].join('')}の跡は「○${hit(T[i],c)}　△${near(T[i],c)}」になるはずで、合わない。`})}}}
function riddle(G,id){let v=Math.min(3,floorOf(G.room)+((G.heat||0)>=5?1:0)),q;
  if(id=='cups'){q=truth([3,4,4,5][v],['金','銀','銅','骨','鉄'].slice(0,[3,4,4,5][v]),CUPW,v);q.x='生の杯は1つ。残りは、すべて死の杯。\n'+q.rule;q.o.forEach(o=>{o[0]+='の杯を飲む';o[1]=`碑文「${o[1]}」`})}
  if(id=='witness'){let n=[3,4,4,5][v];q=truth(n,shuf(['騎士','修道女','猟師','道化','商人']).slice(0,n),WITW,v);q.x='仲間を売った裏切り者が、この中に1人いる。名指しすれば、残りの者が礼をくれる。まちがえれば、全員に喰われる。\n'+q.rule;q.o.forEach(o=>{o[0]+='を名指しする';o[1]=`「${o[1]}」`})}
  if(id=='coffin')q=coffins([4,4,5,5][v]);if(id=='scale')q=weigh([4,5,6,6][v]);if(id=='lock')q=lock([4,4,5,6][v],[3,3,4,4][v]);
  delete q.rule;G.q={id,s:QT[id][v],...q};return G.q}
/* 制限時間（秒）。階層が深いほど問題も大きくなるので、少しだけ延びる。end=締め切りの時刻。閉じても止まらない */
const QT={cups:[30,40,40,50],witness:[30,40,40,50],coffin:[40,40,55,55],scale:[30,35,45,45],lock:[30,35,45,50]};
const quizGo=(G,k=1)=>{let q=quiz(G);if(!q.end)q.end=Date.now()+Math.round(q.s*k)*1000;return q},quizOut=G=>{let q=quiz(G),y='時間切れ。\n'+q.why[q.a?0:1].split('\n')[0],x=deathly(G,RT[q.id][0]+'の刻限に、間に合わなかった');if(x)G.res=x+'\n\n'+y;else{G.lesson=y;G.lt=EVT[q.id].n}};
const quiz=G=>G.q&&G.q.id==G.evt?G.q:riddle(G,G.evt);
const RT={cups:['三つの杯','死の杯を飲みほした','生の杯','HPが全回復した。杯の底に、宝が沈んでいる。'],witness:['亡者の証言','亡者たちに喰われた','裏切り者の遺したもの','裏切り者はちりになり、残りの者が道をあけた。'],coffin:['ならんだ棺','棺の中へ引きずりこまれた','王の棺','王は眠ったまま、宝から手をはなした。'],scale:['頭蓋の天秤','空の頭蓋にかみ砕かれた','重さのちがう頭蓋','中に、宝がつまっていた。'],lock:['印の錠','扉の刃に落とされた','印の扉の奥','錠が、ひとつずつ外れていく。']};
/* 選択肢は6つまで。足りないぶんは出さない（o[5]） */
const ask=i=>[G=>quiz(G).o[i][0],G=>quiz(G).o[i][1],G=>{let q=quiz(G),t=RT[q.id];if(i==q.a){if(q.id=='cups')healP(G,1);return loot(G,'death',t[2],t[3])}let y=q.why[i],x=deathly(G,t[1]);if(x)return x+'\n\n'+y;G.lesson=y;G.lt=EVT[q.id].n;return null},null,null,G=>i<quiz(G).o.length];
const quizEvt=(id,leave,bye)=>({n:RT[id][0]=='三つの杯'?'死の杯':RT[id][0],danger:1,quiz:1,x:G=>quiz(G).x,o:[...[0,1,2,3,4,5].map(ask),[leave,'何も起きない',()=>bye]]});
const PULL=[6,5,4,3];
const gain=(G,l)=>{l.forEach(a=>addRel(G,a));G.got=l;return null};
/* 一番格の低い装備を、1つ上の格に替える */
function skills(G,head,sub){G.head=head;G.sub=sub||'';G.opts=[];while(G.opts.length<3){let s=pick(SK);if(!G.p.sk.includes(s.id)&&!G.opts.some(o=>o.id==s.id))G.opts.push({k:'skill',id:s.id})}G.scene='reward';return null}
/* 技をきたえる: 1段階ごとに威力と効果+25%（3段階まで） */
const upMax=i=>SKi[i].b||/block\(|poison\(|burn\(|heal\(/.test(SKi[i].f||'')?3:1,upOf=(u,i)=>(u.up&&u.up[i])||0,canUp=p=>p.sk.filter(i=>upOf(p,i)<upMax(i)),upText=i=>SKi[i].b?'威力と効果+25%':upMax(i)>1?'効果+25%、待ち−1（はじめの1段階）':'待ち−1';
function drill(G){G.head='技をきたえる';G.sub='何度もくり返した動きが、体にしみこんでいく。';G.opts=canUp(G.p).map(id=>({k:'up',id}));G.scene='reward';return null}
function forge(G){let p=G.p;if(!p.gear.length)return null;let i=p.gear.map((g,j)=>[Gi[g].q,j]).sort((a,b)=>a[0]-b[0])[0][1],o=Gi[p.gear[i]],T=tags(p),l=GEAR.filter(g=>g.q==Math.min(4,o.q+1)&&!p.gear.includes(g.id)),m=l.filter(g=>[...g.t].some(c=>T.includes(c)));if(!l.length)return null;let n=pick(m.length?m:l);p.gear[i]=n.id;recalc(p);return[o.n,n.n]}
/* 出来事: n=名前 x=文 o=[ラベル, 説明, 実行→結果文（null=別画面）, 条件, その職業だけの選択肢] danger=即死あり */
const EVT={
rest:{n:'消えないたき火',x:'だれが火を守っているのか。ここだけは、下からのうめき声が遠い。',o:[
 ['眠る',G=>`HPを${hot(G,2)?25:50}%回復`,G=>`HPが${(G.sl=1,healP(G,hot(G,2)?.25:.5))}回復した。夢は見なかった。`,G=>!CLS[G.cls].nosleep],
 ['技をきたえる','持っている技を1つ選び、1段階きたえる（攻撃は威力+25%、補助は効果+25%か待ち−1）',G=>drill(G),G=>canUp(G.p).length>0],
 ['技を見直す','技を3つから1つ選ぶ',G=>skills(G,'火のそばで','火を見つめていると、忘れていた動きを思い出す。')],
 ['厄を燃やす','呪いと、足を引っぱる遺品をすべて捨てる',G=>{G.p.curse=0;for(const r of REL)if(r.bad)delete G.p.rel[r.id];recalc(G.p);return'紫の煙が立ちのぼった。体が軽い。'}]]},
breath:{n:'奈落のふち',x:G=>G.ab.i<G.ab.list.length?`取り込まれた者が、あと${G.ab.list.length-G.ab.i}人。息をととのえる時間が、わずかにある。`:'もう、だれも立ちはだからない。奥で、何かが脈を打っている。これが最後の休息になる。',o:[
 ['傷をふさぐ',G=>`HPを${G.ab.t>=3?22:45}%回復`,G=>`HPが${healP(G,G.ab.t>=3?.22:.45)}回復した。`],
 ['形見をひろう','秘宝か伝説の宝を1つ選ぶ',G=>loot(G,'death','亡霊の形見')],
 ['いかりを燃やす','ずっとダメージ1.12倍',G=>{G.p.pow*=1.12;return'胸の奥で、火がついた。'}]]},
cat:{n:'黒猫',x:'墓石の上で、黒猫がこちらを見ている。この階で、ただひとつの生きものだ。',o:[
 ['手をのばす','黒猫がついてくる',G=>{addRel(G,'catico');G.log.push('cat');G.got=['catico'];return'猫はひと声鳴いて、足もとについてきた。'}],
 ['目で見送る','HPを25%回復',G=>{healP(G,.25);return'生きている者がほかにもいる。それだけで力がわいた。'}]]},
shop:{n:'墓場の行商人',x:'「死人に金はいらん。生きてるうちに使いな」',o:[
 ['商談をする','金15で、希少以上が出やすい装備を3つから選ぶ',G=>{G.p.gold-=15;return loot(G,'elite2','とっておきの品')},G=>G.p.gold>=15,'merchant'],
 ['ふところに入れる','70%でただで装備を3つから選ぶ。失敗するとHPを30%失う',G=>R()<.7?loot(G,'chest','くすねた品','行商人は、まだ気づいていない。'):`腕をつかまれた。HPを${hurtP(G,.3)}失った。`,0,'thief'],
 ['装備を見る','金25を払い、装備を3つから選ぶ',G=>{G.p.gold-=25;return loot(G,'chest','行商人の品')},G=>G.p.gold>=25],
 ['遺品を見る','金20を払い、遺品を3つから選ぶ',G=>{G.p.gold-=20;return loot(G,'relic','行商人の品')},G=>G.p.gold>=20],
 ['立ち去る','何も起きない',()=>'「また来な。来られるならな」']]},
altar:{n:'血の祭壇',x:'祭壇の頭蓋骨が言う。「おまえの血には、いくらの値がつく？」',o:[
 ['呪いをそそぐ','呪い+4。希少以上が出やすい遺品を3つ得る',G=>{G.p.curse+=4;gain(G,[0,1,2].map(()=>relic(G,'elite')));return'祭壇は、血よりもそれを喜んだ。'},0,'hexer'],
 ['血をささげる','HPを25%失い、希少以上が出やすい遺品を2つ得る',G=>{let v=hurtP(G,.25);G.got=[relic(G,'elite'),relic(G,'elite')];G.got.forEach(a=>addRel(G,a));return`HPを${v}失った。血の底から、遺品が浮かんできた。`}],
 ['供物をうばう','金+35、呪い+3',G=>{G.p.gold+=35;G.p.curse+=3;return'頭蓋骨は笑っている。背中が重い。'}]]},
bet:{n:'骨の賭博師',x:'「丁か半か。命も金も、ここではただの札だ」',o:[
 ['いかさまをする','85%で金が2倍になり、金+20',G=>{if(R()<.85){G.p.gold=G.p.gold*2+20;return`袖から札がすべり出た。金は${G.p.gold}になった。`}G.p.gold=0;return'見破られた。金をすべて取られた。'},0,'gambler'],
 ['全額かける','50%で金が2倍。負けると0',G=>{if(R()<.5){G.p.gold*=2;return`勝った！ 金は${G.p.gold}になった。`}G.p.gold=0;return'負けた。賭博師の歯がカタカタ鳴る。'},G=>G.p.gold>0],
 ['血をかける','50%でずっとダメージ1.12倍。負けるとHPを40%失う',G=>{if(R()<.5){G.p.pow*=1.12;return'勝った！ 体の奥から力がわく。'}return`負けた。HPを${hurtP(G,.4)}失った。`}],
 ['かけない','金+5',G=>{G.p.gold+=5;return'「つまらん客だ」小銭を投げられた。'}]]},
smith:{n:'鍛冶屋の亡霊',x:'「剣はもう打ち飽きた。おまえを打たせろ。少し縮むがな」',o:[
 ['部品を替える','ずっとダメージ1.1倍、最大HP+6%',G=>{G.p.pow*=1.1;G.p.base=Math.round(G.p.base*1.06);recalc(G.p);return'歯車がかみ合う音がした。前より静かに、速く動ける。'},0,'puppet'],
 ['打ち合う','ずっとダメージ1.1倍。最大HPは減らない',G=>{G.p.pow*=1.1;return'剣と槌が三度ぶつかった。亡霊は満足そうにうなずいた。'},0,'warrior'],
 ['装備をきたえ直す','金20を払い、一番格の低い装備を1つ上の格に替える',G=>{G.p.gold-=20;let f=forge(G);return f?`${f[0]}は炉にとけ、${f[1]}になって出てきた。`:'亡霊は首をふった。これ以上は打てないらしい。'},G=>G.p.gold>=20&&G.p.gear.length>0],
 ['打ってもらう','ずっとダメージ1.1倍。最大HP−5%',G=>{G.p.pow*=1.1;G.p.base=Math.round(G.p.base*.95);recalc(G.p);return'カン、カン、と澄んだ音がした。自分の体から。'}],
 ['火にあたる','HPを15%回復',G=>{healP(G,.15);return'炉のそばで、少し休んだ。'}]]},
grave:{n:'自分の墓',x:'墓石に、自分の名前が彫ってある。日付は今日だ。',o:[
 ['手なれた手つきで掘る','呪いを受けずに、装備を3つから選ぶ',G=>loot(G,'elite2','墓の中','土の具合で、だいたいわかる。'),0,'digger'],
 ['話を聞く','骸骨+4。装備を3つから選ぶ',G=>{G.p.mem=(G.p.mem||0)+4;return loot(G,'elite2','墓の主のおくりもの','墓の主は、話し相手を待っていた。')},0,'necro'],
 ['掘りかえす','呪い+4。装備を3つから選ぶ',G=>{G.p.curse+=4;return loot(G,'elite2','墓の中')}],
 ['手を合わせる','呪いが消え、HPを20%回復',G=>{G.p.curse=0;healP(G,.2);return'自分に祈られるのは、悪くない。'}]]},
glass:{n:'黒い鏡',x:'映っているのは自分だ。ただし、鏡の中の自分だけが笑っている。',o:[
 ['何も映らない','秘宝以上が出やすい遺品を2つ得る',G=>{gain(G,[relic(G,'death'),relic(G,'elite')]);return'鏡は困ったように曇り、かわりに何かを吐き出した。'},0,'lost'],
 ['背後にまわる','ずっとダメージ1.12倍',G=>{G.p.pow*=1.12;return'鏡の中の自分が、先に刺された。'},0,'assassin'],
 ['手をとる','ずっとダメージ1.12倍。最大HP−7%',G=>{G.p.pow*=1.12;G.p.base=Math.round(G.p.base*.93);recalc(G.p);return'冷たい手だった。はなしたとき、少しだけ軽くなっていた。'}],
 ['割る','呪い+2。希少以上が出やすい遺品を1つ得る',G=>{G.p.curse+=2;gain(G,[relic(G,'elite')]);return'破片のなかに、何かがまぎれていた。'}],
 ['目をそらす','何も起きない',()=>'背中に、視線だけが残った。']]},
library:{n:'灰の書庫',x:'本はどれも、開いた瞬間にくずれはじめる。読めるのは1冊だけだ。',o:[
 ['読み解く','技を1つ選び、ずっとダメージ1.06倍',G=>{G.p.pow*=1.06;return skills(G,'灰の書庫','文字の並びに、見おぼえがある。')},0,'mage'],
 ['技の書をひらく','技を3つから1つ選ぶ',G=>skills(G,'灰の書庫')],
 ['火にくべる','HPを35%回復',G=>`よく燃えた。HPが${healP(G,.35)}回復した。`]]},
captive:{n:'鎖の囚人',x:'「たのむ、はずしてくれ。礼はする」目の奥が、妙に明るい。',o:[
 ['罪を裁く','秘宝以上が出やすい宝を選ぶ',G=>loot(G,'death','囚人の隠し持ち','首が落ちるとき、囚人は礼を言った。'),0,'headsman'],
 ['鎖をはずす','60%で遺品を3つ得る。40%で襲ってくる',G=>{if(R()<.6){gain(G,[0,1,2].map(()=>relic(G,'fight')));return'囚人は深く頭を下げ、持っていたものをすべて置いていった。'}battle(G,foe(G,true));return null}],
 ['金目のものを取る','金+25、呪い+1',G=>{G.p.gold+=25;G.p.curse++;return'「そうか。そういうやつか」'}]]},
feast:{n:'亡者の晩餐',x:'骨たちが食卓をかこんでいる。ひとつだけ、椅子が空いていた。',o:[
 ['ついばむ','HPを60%回復し、卵+2',G=>{G.p.mem=(G.p.mem||0)+2;return`だれもにわとりを気にしない。HPが${healP(G,.6)}回復した。`},0,'chicken'],
 ['獲物を分ける','HPを50%回復し、最大HP+8%',G=>{G.p.base=Math.round(G.p.base*1.08);recalc(G.p);return`いい肉だと、骨たちが笑った。HPが${healP(G,.5)}回復した。`},0,'hunter'],
 ['席につく','HPが全回復する。呪い+3',G=>{G.p.curse+=3;return`味はしなかった。HPが${healP(G,1)}回復した。`}],
 ['銀の皿をぬすむ','金+40、HPを15%失う',G=>{G.p.gold+=40;return`フォークが飛んできた。HPを${hurtP(G,.15)}失った。`}]]},
scales:{n:'魂の天秤',x:'皿の片方に羽根がのっている。もう片方が、何かを待っている。',o:[
 ['装備をのせる','一番格の低い装備が、1つ上の格の装備に変わる',G=>{let f=forge(G);return f?`${f[0]}がしずみ、${f[1]}が浮かびあがった。`:'天秤は動かなかった。'},G=>G.p.gear.length>0],
 ['血をのせる','HPを20%失い、希少以上が出やすい遺品を2つ得る',G=>{let v=hurtP(G,.2);gain(G,[relic(G,'elite'),relic(G,'elite')]);return`HPを${v}失った。羽根のほうが、軽くなった。`}],
 ['金をのせる','金30を払い、ずっとダメージ1.08倍',G=>{G.p.gold-=30;G.p.pow*=1.08;return'天秤がつりあった。体の芯が熱い。'},G=>G.p.gold>=30]]},
maiden:{n:'祈る聖女像',x:'石の目が、緑に光っている。だれかが、いまもロウソクを替えている。',o:[
 ['ともに祈る','最大HP+9%、HPを40%回復し、呪いが消える',G=>{G.p.curse=0;G.p.base=Math.round(G.p.base*1.09);recalc(G.p);healP(G,.4);return'石の手が、一瞬だけあたたかかった。'},0,'paladin'],
 ['祈る','最大HP+6%。呪いが消える',G=>{G.p.curse=0;G.p.base=Math.round(G.p.base*1.06);recalc(G.p);return'胸の奥が、少し広くなった気がした。'}],
 ['目の宝石をえぐる','金+60、呪い+4',G=>{G.p.gold+=60;G.p.curse+=4;return'宝石は、手の中でまばたきをした。'}]]},
colossus:{n:'巨人の頭蓋',x:'廊下いっぱいに、巨大な頭蓋骨がはまっている。眼の奥で、何かが光った。',o:[
 ['眼の奥へ手をのばす','装備を3つから選ぶ。HPを12%失う',G=>{hurtP(G,.12);return loot(G,'elite2','頭蓋の奥')}],
 ['骨をけずりとる','巨人の骨を2つ得る（最大HP+10%）',G=>{gain(G,['bone','bone']);return'巨人は、何も言わなかった。'}],
 ['口をくぐる','ずっとダメージ1.05倍、HPを15%回復',G=>{G.p.pow*=1.05;healP(G,.15);return'のみこまれる夢を見た。生きて出てくる夢も。'}]]},
seer:{n:'水晶の占い師',x:'「この先に何があるか、見てやろう。見たものは、もう変えられないがね」',o:[
 ['宝の道を占う','金15。次の扉が、宝物庫と強敵になる',G=>{G.p.gold-=15;G.next=['chest','elite'];return'「金の光と、血の匂い。好きなほうへ」'},G=>G.p.gold>=15],
 ['安らぎの道を占う','次の扉のどちらかが、たき火になる',G=>{G.next=['rest'];return'「あたたかい火が見える。急ぎなさい」'}],
 ['自分の死を占う','身代わり人形を1つ得る。呪い+3',G=>{G.p.curse+=3;gain(G,['doll']);return'「見えたよ。……だから、これを持っておいき」'}]]},
stage:{n:'だれもいない劇場',x:'客席には骨がならんでいる。幕があがり、すべての眼窩がこちらを向いた。',o:[
 ['十八番を見せる','ずっとダメージ1.1倍、金+25',G=>{G.p.pow*=1.1;G.p.gold+=25;return'割れるような拍手。骨だけに、何本か折れていた。'},0,'jester'],
 ['踊りきる','ずっとダメージ1.08倍、風の靴を1つ得る',G=>{G.p.pow*=1.08;gain(G,['boots']);return'最後の一歩まで、客席は息をしなかった。もともとしていないが。'},0,'dancer'],
 ['即興で演じる','55%で遺品を3つ得る。すべるとHPを20%失う',G=>{if(R()<.55){gain(G,[0,1,2].map(()=>relic(G,'fight')));return'喝采とともに、いろいろなものが投げこまれた。'}return`石が飛んできた。HPを${hurtP(G,.2)}失った。`}],
 ['客席で休む','HPを25%回復',G=>`筋はよくわからなかった。HPが${healP(G,.25)}回復した。`]]},
spring:{n:'血の泉',x:'湧いているのは水ではない。それでも、傷ついた体には、あまい匂いがする。',o:[
 ['飲みほす','HPが全回復し、最大HP+6%',G=>{G.p.base=Math.round(G.p.base*1.06);recalc(G.p);healP(G,1);return'ひさしぶりに、まともな食事だった。'},0,'countess'],
 ['頭からかぶる','HPを30%失い、ずっとダメージ1.15倍',G=>{let v=hurtP(G,.3);G.p.pow*=1.15;return`HPを${v}失った。怒りだけが、はっきりと残った。`},0,'berserk'],
 ['身をひたす','最大HP+10%、呪い+2',G=>{G.p.curse+=2;G.p.base=Math.round(G.p.base*1.1);recalc(G.p);return'他人の鼓動が、自分のものに重なった。'}],
 ['手をすすぐ','HPを30%回復',G=>`赤く染まった手が、もう痛まない。HPが${healP(G,.3)}回復した。`]]},
well:{n:'しゃべる井戸' ,x:'「落として。何か、落として」',o:[
 ['水を調べる','HPを30%回復し、ずっとダメージ1.06倍',G=>{G.p.pow*=1.06;return`底の泥から、いい薬がとれた。HPが${healP(G,.3)}回復した。`},0,'alchem'],
 ['金を落とす','金15を失い、HPを45%回復',G=>{G.p.gold-=15;return`「おいしい」HPが${healP(G,.45)}回復した。`},G=>G.p.gold>=15],
 ['身を投げる','HPを15%失い、技を1つ拾う',G=>{hurtP(G,.15);return skills(G,'井戸の底')}],
 ['無視する','何も起きない',()=>'後ろで、舌打ちが聞こえた。']]},
cups:quizEvt('cups','飲まずに去る','頭蓋骨は、つまらなそうに目を閉じた。'),
witness:quizEvt('witness','だれも名指ししない','亡者たちは、また言い争いをはじめた。'),
coffin:quizEvt('coffin','開けずに去る','背後で、どれかのふたが、少しだけ動いた。'),
scale:quizEvt('scale','さわらずに去る','天秤は、だれもいないのにゆれている。'),
lock:quizEvt('lock','扉をあきらめる','刃は、次のだれかを待っている。'),rope:{n:'封印の鎖',danger:1,x:G=>G.pull?`鎖を${G.pull}回引いた。${G.msg}`:'ウツロの一部が、鎖でつながれている。引くたび力がもれ出すが、目を覚ませば死ぬ。',o:[
 ['鎖を引く',G=>`即死 ${Math.round(100/PULL[G.pull])}%。得るもの：${['ずっとダメージ1.07倍','希少以上が出やすい遺品を2つ','ずっとダメージ1.15倍','秘宝か伝説の宝を選ぶ'][G.pull]}`,G=>{let n=G.pull;if(R()<1/PULL[n])return deathly(G,'ウツロの欠片に喰われた');G.pull++;
   if(n==0){G.p.pow*=1.07;G.msg='体に力がみちる。'}if(n==1){let l=[relic(G,'elite'),relic(G,'elite')];l.forEach(a=>addRel(G,a));G.msg=l.map(a=>Ri[a].n).join('と')+'が落ちてきた。'}if(n==2){G.p.pow*=1.15;G.msg='体のどこかで、知らない眼がひらいた。'}
   if(n==3)return loot(G,'death','欠片の腹の中','ウツロの欠片は動かなくなった。腹に宝がある。');return null}],
 ['手をはなす','ここでやめる',G=>G.pull?'鎖の先で、何かが寝返りをうった。':'鎖には触れずに、先へ進んだ。']]},
blade:{n:'断頭台の回廊',danger:1,x:'細い廊下に、巨大な刃が落ちては上がる。向こう側で宝が光っている。',o:[
 ['一気に走る','即死 25%。抜ければ秘宝か伝説の宝',G=>R()<.25?deathly(G,'断頭台の刃に落とされた'):loot(G,'death','回廊の先','刃が、髪を数本切っていった。')],
 ['血をまいて刃を鈍らせる','HPを35%失い、即死 5%。抜ければ同じ宝',G=>{hurtP(G,.35);return R()<.05?deathly(G,'鈍った刃に落とされた'):loot(G,'death','回廊の先','血にぬれた刃は、途中で止まった。')}],
 ['引き返す','何も起きない',()=>'刃の音が、背中を追ってくる。']]},
exec:{n:'断頭人の間',danger:1,x:'大男が斧をといでいる。6ターンのうちに倒さなければ、首が落ちる。',o:[
 ['戦う','倒せば秘宝か伝説の宝。回避か1回休みで、刃をしのげる',G=>{battle(G,special(G,'exec'));return null}],
 ['そっと戻る','何も起きない',()=>'斧をとぐ音は、ずっと同じ調子で続いている。']]}
};
ODDS.elite2=ODDS.elite;
const txt=(f,G)=>typeof f=='function'?f(G):f;
const mine=(G,o)=>(!o[4]||o[4]==CLS[G.cls].id)&&(!o[5]||o[5](G));
function choose(G,i){let o=EVT[G.evt].o[i];if(!o||!mine(G,o)||(o[3]&&!o[3](G)))return;G.got=[];let r=o[2](G);if(r!=null)G.res=r}
function finish(G,w){G.won=w||!!G.sealed;G.scene='result';G.reach=G.room}

/* ---- 合言葉: 名前＋ひらがな8文字（48ビット） ----
   職業32 × 強さ16 × 装備3つの組み合わせ × あとから覚えた技2つの組み合わせ × 代表の遺品31 × スキン16 × 検算。
   上限は装備40・技40・遺品30。並び順を変えると古い合言葉が別人になる。7文字と15文字は旧版で、読み取りだけ残す */
const KANA='あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんがぎぐげござじずぜぞだでどばびぶべぼ',CODELEN=15,SHORT=8,OLD7=7;
const CAP=40,choose2=(n,k)=>{let r=1;for(let i=0;i<k;i++)r=r*(n-i)/(i+1);return Math.round(r)},setN=k=>{let t=0;for(let i=0;i<=k;i++)t+=choose2(CAP,i);return t},NG=setN(3),NS=setN(2),NR=31,TOP=32*4*NG*NS*NR,TOP8=TOP*16,NC8=fl(2**48/TOP8),TOP9=TOP8*4,NC9=fl(2**48/TOP9),NC=fl(2**42/TOP),NC0=fl(2**42/(16*4*NG*NS*NR));
/* 番号の組（0はじまり）と通し番号の行き来 */
const rank=a=>{a=[...a].sort((x,y)=>x-y);let t=0;for(let i=0;i<a.length;i++)t+=choose2(CAP,i);return a.reduce((v,x,i)=>v+choose2(x,i+1),t)};
const unrank=v=>{let k=0;while(v>=choose2(CAP,k)){v-=choose2(CAP,k);k++}const a=[];for(;k>0;k--){let x=k-1;while(choose2(x+1,k)<=v)x++;a.push(x);v-=choose2(x,k)}return a.reverse()};
const MIX=1181783497277n,M42=(1n<<42n)-1n,M48=(1n<<48n)-1n,inv=M=>{let y=1n;for(let i=0;i<7;i++)y=y*(2n-MIX*y)&M;return y},INV=inv(M42),INV8=inv(M48);
function relTop(p){return Object.entries(p.rel).filter(e=>e[1]>0&&!Ri[e[0]].bad).sort((a,b)=>b[1]*Ri[b[0]].q-a[1]*Ri[a[0]].q).slice(0,3)}
function check(b){let h=77;for(const c of b)h=(h*33+(c=='1'?7:2))%1021;return h}
const chk=(v,m)=>Number(BigInt(v)*2654435761n%1000003n%BigInt(m||NC));
/* 終わった時点の強さ 0〜15。攻撃力とHPから決め、1つ上がるごとに約1.4倍。亡霊の体力と攻撃力になる */
function mightOf(p){let q=sheetOf({...p,hp:p.max});return Math.max(0,Math.min(15,Math.floor(Math.log2(q.atk*(1+.3*p.sk.reduce((n,i)=>n+upOf(p,i),0)/5)*Math.sqrt(p.max/100)/9)*3.6+2)))}
/* 14文字=84ビット。封じたか2×職業24×スキン16×装備(3つまで)×技(5つまで)×鍛錬4^5×遺品と個数91×最大HP32段×力32段＋検算。
   使っていた状態を、そのまま亡霊にするための中身。8・7・15文字の旧版も読む */
const LEN=14,M72=(1n<<72n)-1n,INV12=inv(M72),SU=46,rankN=(a,N)=>{a=[...a].sort((x,y)=>x-y);let t=0;for(let i=0;i<a.length;i++)t+=choose2(N,i);return a.reduce((v,x,i)=>v+choose2(x,i+1),t)},setsN=(N,k)=>{let t=0;for(let i=0;i<=k;i++)t+=choose2(N,i);return t},
unrankN=(v,N)=>{let k=0;while(v>=choose2(N,k)){v-=choose2(N,k);k++}const a=[];for(;k>0;k--){let x=k-1;while(choose2(x+1,k)<=v)x++;a.push(x);v-=choose2(x,k)}return a.reverse()};
const skU=(c,n=72)=>[...SK.slice(0,n).map(x=>x.id),...new Set([...CLS[c].sk,...(ALT[CLS[c].id]?.[0]||[])].filter(i=>!SK.some(x=>x.id==i)))];
const VER=(()=>{const f=(len,su,k,n)=>{let rad=[2,24,16,NG,setsN(su,k),4**k,91,32,32],top=rad.reduce((a,b)=>a*BigInt(b),1n),M=(1n<<BigInt(len*6))-1n,nc=(M+1n)/top;return{len,su,k,n,rad,top,M,nc,inv:inv(M),chk:v=>(v%1000003n*2654435761n+v/1000003n%1000033n*48271n+77n)%nc}};return{12:f(12,46,4,40),13:f(13,70,5,64),14:f(14,78,5,72)}})();
const lvHp=v=>Math.max(0,Math.min(31,Math.round(Math.log(v/40)/Math.log(1.08)))),lvPow=v=>Math.max(0,Math.min(31,Math.round(Math.log(v/.6)/Math.log(1.07))));
const VS=(()=>{let rad=[2,24,16,setsN(64,3),setsN(118,5),4**5,121,32,32];return{su:118,k:5,n:110,g:64,rl:40,rad,top:rad.reduce((a,b)=>a*BigInt(b),1n)}})(),VSB=VS.top.toString(2).length;
function encV(G,V=VER[LEN]){let p=G.p,ix=(L,i)=>L.findIndex(x=>x.id==i),U=skU(G.cls,V.n),sk=[...new Set(p.sk)].map(i=>U.indexOf(i)).filter(i=>i>=0).slice(0,V.k).sort((a,b)=>a-b),t=Object.entries(p.rel).filter(e=>e[1]>0&&!Ri[e[0]].bad&&ix(REL,e[0])<(V.rl||30)).sort((a,b)=>b[1]*Ri[b[0]].q-a[1]*Ri[a[0]].q)[0],up=sk.reduce((a,i,k)=>a+Math.min(3,upOf(p,U[i]))*4**k,0);
  let D=[G.won||G.ph?1:0,G.cls,SKINS.indexOf(G.skin)+1,V.g?rankN(p.gear.map(i=>ix(GEAR,i)),V.g):rank(p.gear.map(i=>ix(GEAR,i))),rankN(sk,V.su),up,t?ix(REL,t[0])*3+Math.min(3,t[1]):0,lvHp(p.max),lvPow(p.pow)],v=0n;D.forEach((d,i)=>v=v*BigInt(V.rad[i])+BigInt(d));return v}
function encode(G){let V=VER[LEN],v=encV(G),z=(v*V.nc+V.chk(v))*MIX&V.M,o='';for(let i=0;i<V.len;i++){o=KANA[Number(z&63n)]+o;z>>=6n}return o}
function decode12(c){let V=VER[[...c].length],R=V.rad,z=0n;for(const k of c){let i=KANA.indexOf(k);if(i<0)return null;z=z<<6n|BigInt(i)}z=z*V.inv&V.M;let v=z/V.nc;if(v>=V.top||V.chk(v)!=z%V.nc)return null;return decV(V,v)}
function decV(V,v){let R=V.rad;
  let D=[];for(let i=R.length-1;i>=0;i--){D[i]=Number(v%BigInt(R[i]));v/=BigInt(R[i])}let[won,cls,sn,g,k,u,rl,h,w]=D;if(!CLS[cls]||sn>SKINS.length)return null;
  let U=skU(cls,V.n),si=unrankN(k,V.su),gi=V.g?unrankN(g,V.g):unrank(g),ri=rl?Math.floor((rl-1)/3):-1;if(si.some(i=>!U[i])||gi.some(i=>!GEAR[i])||(rl&&!REL[ri]))return null;
  let up={};si.forEach((x,i)=>{let n=Math.floor(u/4**i)%4;if(n)up[U[x]]=n});let d={cls,won:!!won,sk:si.map(i=>U[i]),up,gear:gi.map(i=>GEAR[i].id),rel:rl?[[REL[ri].id,(rl-1)%3+1]]:[],skin:sn?SKINS[sn-1]:'',hp:Math.round(40*1.08**h),pow:+(.6*1.07**w).toFixed(2)};
  if(!d.sk.length)d.sk=['punch'];d.st=mightOf(ghostBody(d));return d}
const ghostBody=d=>unit({tr:CLS[d.cls].id,base:d.hp,max:d.hp,hp:d.hp,pow:d.pow,sk:d.sk,up:d.up||{},gear:d.gear,rel:Object.fromEntries(d.rel)});
function decodeS(c){let z=0n;for(const k of c){let i=KANA.indexOf(k);if(i<0)return null;z=z<<6n|BigInt(i)}let sn=0;z=z*(c.length==SHORT?INV8:INV)&(c.length==SHORT?M48:M42);
  let v,ok=0,m9=0;for(const m of c.length==SHORT?[NC9,NC8]:[NC,NC0]){v=Number(z/BigInt(m));m9=m==NC9;if(v<(m==NC9?TOP9:m==NC8?TOP8:m==NC?TOP:TOP/2)&&chk(v,m)==Number(z%BigInt(m))){ok=1;break}}if(!ok)return null;if(c.length==SHORT){sn=v%16;v=fl(v/16);if(sn>SKINS.length)return null}
  let rl=v%NR;v=fl(v/NR);let sk=unrank(v%NS);v=fl(v/NS);let g=unrank(v%NG);v=fl(v/NG);let k=m9?16:4,lv=v%k,cls=fl(v/k),st=m9?lv:[2,5,7,9][lv];
  if(!CLS[cls]||sk.some(i=>!SK[i])||g.some(i=>!GEAR[i])||(rl&&!REL[rl-1]))return null;
  return{cls,st,won:m9?st>=8:lv==3,sk:[...CLS[cls].sk,...sk.map(i=>SK[i].id)],gear:g.map(i=>GEAR[i].id),rel:rl?[[REL[rl-1].id,st>=12?3:st>=7?2:1]]:[],skin:sn?SKINS[sn-1]:''}}
const cleanName=s=>[...String(s).replace(/[\s【】「」・]/g,'')].slice(0,8).join('');
const nameOf=a=>cleanName(a.join('').replace(/^.*合言葉[:：]?/,''))||'名もなき者';
function decode1(s){s=[...s.replace(/[\s【】]/g,'')];let k=s.lastIndexOf('・'),n=k<0?0:s.length-k-1;
  for(const L of[14,13,12])if(s.length>=L&&n!=CODELEN&&(k<0||n==L)){let c=s.slice(-L).join(''),d=decode12(c);if(d)return{...d,name:nameOf(s.slice(0,-L)),code:c}}
  for(const L of[SHORT,OLD7])if(s.length>=L&&n!=CODELEN&&(k<0||n==L)){let d=decodeS(s.slice(-L));if(d)return{...d,name:nameOf(s.slice(0,-L))}}
  if(s.length<CODELEN)return null;
  let c=s.slice(-CODELEN),b='';for(const x of c){let i=KANA.indexOf(x);if(i<0)return null;b+=i.toString(2).padStart(6,'0')}
  if(parseInt(b.slice(80),2)!=check(b.slice(0,80)))return null;
  let p=0,rd=n=>parseInt(b.slice(p,p+=n),2),get=(L,i)=>L[i-1]?.id;if(rd(2)!=1)return null;
  let cls=rd(4),room=rd(5),sk=[],gear=[],rel=[],bad=!CLS[cls],won=room==31;if(won)room=LAST;let st=won?9:[2,5,7][floorOf(Math.max(1,room))];
  for(let i=0;i<4;i++){let v=rd(6);if(v)get(SK,v)?sk.push(get(SK,v)):bad=1}for(let i=0;i<3;i++){let v=rd(6);if(v)get(GEAR,v)?gear.push(get(GEAR,v)):bad=1}
  for(let i=0;i<3;i++){let v=rd(6),n=rd(3);if(v)get(REL,v)?rel.push([get(REL,v),n]):bad=1}
  if(bad||room<1||room>LAST||!sk.length)return null;
  return{cls,st,won,sk,gear,rel,name:nameOf(s.slice(0,-CODELEN))}}
/* 遺言の暗号: 文字数は変えず、同じ種類の文字の中でずらす。鍵は合言葉なので、人ごと・冒険ごとに変わる。
   見ただけでは読めないようにする目かくしで、本格的な暗号ではない */
const WSET=[[0x3041,83],[0x30A1,86],[0x4E00,20902],[0x21,94],[0xFF10,10],[0xFF21,26],[0xFF41,26],[0x1F300,848]],WP=[...'、。！？…〜ー♪☆★'];
function veil(t,key,dir){let h=2166136261;for(const c of key)h=Math.imul(h^c.codePointAt(0),16777619)>>>0;return[...t].map(c=>{h=(Math.imul(h,1664525)+1013904223)>>>0;let k=h>>>8,p=WP.indexOf(c),o=c.codePointAt(0),m=(v,n)=>((v+dir*(k%n))%n+n)%n;if(p>=0)return WP[m(p,WP.length)];for(const[a,n]of WSET)if(o>=a&&o<a+n)return String.fromCodePoint(a+m(o-a,n));return c}).join('')}
const trimW=w=>[...w.replace(/\s+/g,' ').trim()].slice(0,40).join('');
function willOf(rest,d){let m=rest.match(/遺言[:：]?\s*〔([^〕]*)〕/);if(m&&d.code)return trimW(veil(m[1].replace(/\s+/g,' ').trim(),d.code,-1));m=rest.match(/遺言[:：]?\s*「([\s\S]*?)」/);return m?trimW(m[1]):''}
/* メッセージ全体でも、合言葉だけでも読める。会話に何人ぶんあっても、すべてひろう */
/* ---- 封じ文 ---- 構成・名前・遺言をまとめて1つのひらがなの列にする。
   中身から作った4文字の印を鍵にして全体をかき混ぜるので、1文字違うだけで全部が別の並びになる。
   長さは6文字きざみにそろえ、名前や遺言の長さも読めなくする */
const CH2=[...'ぁぃぅぇぉっゃゅょゎぢづぱぴぷぺぽゔー、。！？!?…「」『』（）()・～〜 　♪☆★♥0123456789０１２３４５６７８９abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZァアィイゥウェエォオカガキギクグケゲコゴサザシジスズセゼソゾタダチヂッツヅテデトドナニヌネノハバパヒビピフブプヘベペホボポマミムメモャヤュユョヨラリルレロワヲンヴ'].slice(0,256),VB=VER[14].top.toString(2).length;
const mixH=(a,n,k)=>{let h=(0x9e3779b9^Math.imul(k+1,0x5bd1e995)^n)>>>0;for(const x of a){h=Math.imul(h^x,0x01000193)>>>0;h=(h^h>>>13)>>>0;h=Math.imul(h,0x5bd1e995)>>>0}h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;return(h>>>0)&0xffffff};
const flood=(k,n)=>{let h=(k*2654435761+0x6d2b79f5)>>>0,o=[];for(let i=0;i<n;i++){h=(h+0x9e3779b9)>>>0;let z=h;z=Math.imul(z^z>>>16,0x85ebca6b);z=Math.imul(z^z>>>13,0xc2b2ae35);o.push((z^z>>>16)>>>7&63)}return o};
function sealUp(G){let b='001'+encV(G,VS).toString(2).padStart(VSB,'0'),put=(t,w)=>{let a=[...t];b+=bits(a.length,w);for(const c of a){let i=KANA.indexOf(c),j=CH2.indexOf(c),p=c.codePointAt(0);b+=i>=0?'0'+bits(i,6):j>=0?'10'+bits(j,8):p>=0x4e00&&p<0xcc00&&p<0xa000?'110'+bits(p-0x4e00,15):'111'+bits(p,21)}};
  put([...G.p.n].slice(0,8).join(''),4);put([...trimW(G.will||'')].slice(0,40).join(''),6);
  let n=Math.ceil(b.length/6),L=Math.max(20,Math.ceil((n+4)/6)*6-4),a=[];b=b.padEnd(n*6,'0');for(let i=0;i<n;i++)a.push(parseInt(b.slice(i*6,i*6+6),2));while(a.length<L)a.push(0);
  let t=mixH(a,L,1),f=flood(t,L),c=a.map((x,i)=>x^f[i]),m=(t^mixH(c,L,2))&0xffffff;return[18,12,6,0].map(s=>m>>s&63).concat(c).map(i=>KANA[i]).join('')}
function unseal(str){let q=[...str].map(c=>KANA.indexOf(c));if(q.length<24||q.length%6||q.includes(-1))return null;let c=q.slice(4),L=c.length,m=q[0]<<18|q[1]<<12|q[2]<<6|q[3],t=(m^mixH(c,L,2))&0xffffff,f=flood(t,L),a=c.map((x,i)=>x^f[i]);if(mixH(a,L,1)!=t)return null;
  let b=a.map(x=>bits(x,6)).join(''),p=0,get=w=>{let v=parseInt(b.slice(p,p+w),2);p+=w;return v};let kind=get(3);if(kind>1)return null;let V=kind?VS:VER[14],B=kind?VSB:VB,v=BigInt('0b'+b.slice(p,p+B));p+=B;if(v>=V.top)return null;
  let txt=w=>{let n=get(w),o='';while(n-->0){if(!get(1))o+=KANA[get(6)];else if(!get(1))o+=CH2[get(8)]||'';else if(!get(1))o+=String.fromCodePoint(0x4e00+get(15));else o+=String.fromCodePoint(Math.min(0x10ffff,get(21)||32))}return o},name=txt(4),will=txt(6),d=decV(V,v);if(!d)return null;return{...d,name:cleanName(name)||'名もなき者',will:trimW(will),code:str,raw:`合言葉【${str}】`}}
function decodeAll(str){let s=String(str).normalize('NFC'),out=[],seen=new Set(),M=[...s.matchAll(/【([^【】]*)】/g)],add=(c,rest)=>{let z=[...c.replace(/\s/g,'').replace(/^.*合言葉[:：]?/,'').replace(/[【】]/g,'')],long=z.length>19&&z.every(x=>KANA.includes(x)),nw=long?unseal(z.join('')):null,d=long?nw:decode1(c);if(!d)return;let k=[d.cls,d.sk,d.gear,d.rel,d.hp,d.pow,d.won].join('|');if(seen.has(k))return;seen.add(k);if(nw){out.push(d);return}d.will=willOf((rest||'').split('【')[0],d);
    let q=[...c.replace(/\s/g,'')],n=q.length-q.lastIndexOf('・')-1,code=d.code||q.slice(-([CODELEN,OLD7].includes(n)?n:SHORT)).join('');d.raw=`合言葉【${d.name}・${code}】`+(d.will?'\n'+willText(d.will,d.code):'');out.push(d)};
  M.forEach((m,i)=>add(m[1],s.slice(m.index+m[0].length,M[i+1]?.index)));if(!M.length){for(const l of s.split('\n'))add(l,s);if(!out.length)add(s,'')}return out}
const decode=str=>decodeAll(str)[0]||null,willText=(w,code)=>code?`遺言〔${veil(w,code,1)}〕`:`遺言「${w}」`;
/* ---- 魂 ---- */
function souls(G){let l=[['降りた深さ',G.reach*2+8],['倒した敵',G.kills*2],['階の主',[6,12].filter(r=>G.reach>r).length*8]];
  if(G.won)l.push(['災いを封じた',40]);if(G.fr&&G.ghost)l.push([`${G.ghost.name}（格${rankOf(G.ghost)[0]}）`,rankOf(G.ghost)[2]]);
  if(G.ab){let k=G.ab.list.slice(0,G.ab.i);if(k.length)l.push([`奈落${G.ab.t}層の${k.length}人`,Math.round(k.reduce((a,g)=>a+rankOf(g)[2]*2,0)*tierSoul(G.ab.t))]);if(G.trueEnd)l.push(['真核を砕いた',Math.round(150*tierSoul(G.ab.t))])}return l.filter(x=>x[1]>0)}
/* ---- ガチャ ----
   通常(100): 持っているものも出る。重複は魂が少し戻る。職業は4回に1回は必ず出る
   新規(300): 災禍ウツロを封じたあとに開く。まだ出ていないものだけが出る
   鍵は隠しアイテム。1%で、画面には「ほか」とだけ書く。一度出たらなくならず、もう出ない */
const COST={any:100,fresh:300},GRATE={cls:59,skin:40,key:1},DUP=[0,3,5,8,15];
const SKQ={ash:1,rust:1,bone:1,frost:1,venom:2,abyss:2,crimson:2,violet:2,sakura:3,obsidian:3,gilded:4,eclipse:4,thorn:5,calam:5,dawn:5};
const ownN=S=>S.own.filter(i=>i!=HOLLOW).length,freshOpen=S=>S.wins>0||Object.keys(S.cw||{}).length>0,gq=g=>g.k=='cls'?CLS[g.id].q:g.k=='skin'?SKQ[g.id]:5;
function pool(S,mode){let f=mode=='fresh',own=S.own,late=CLS.findIndex(x=>x.id=='lost'),c=CLS.map((x,i)=>i).filter(i=>CLS[i].q&&(!f||!own.includes(i)));
  if(ownN(S)<14&&c.some(i=>i!=late))c=c.filter(i=>i!=late);
  return{cls:c,skin:SKINS.filter(i=>!EARN.includes(i)&&(!f||!S.skins.includes(i))),key:S.keys<1?['key']:[]}}
function rates(S,mode){let p=pool(S,mode),k=p.key.length?GRATE.key:0,c=p.cls.length?GRATE.cls:0,s=p.skin.length?GRATE.skin:0,t=c+s;if(!t)return k?{cls:0,skin:0,key:100}:null;return{cls:c/t*(100-k),skin:s/t*(100-k),key:k}}
const wpick=(l,q)=>{let W=l.map(i=>[0,5,5,3,1][q(i)]),t=W.reduce((a,b)=>a+b),y=R()*t;return l[Math.max(0,W.findIndex(v=>(y-=v)<0))]};
/* 払えないとき・出すものがないときは null。支払いもここで行う */
function pull(S,mode='any'){if(S.souls<COST[mode]||(mode=='fresh'&&!freshOpen(S)))return null;let w=rates(S,mode);if(!w)return null;S.souls-=COST[mode];
  let p=pool(S,mode),x=R()*100,k=x<w.key?'key':x<w.key+w.cls?'cls':'skin';if(k!='key'&&S.pity>=3&&p.cls.length)k='cls';S.pity=k=='cls'?0:S.pity+1;S.pulls++;
  let id=k=='cls'?wpick(p.cls,i=>CLS[i].q):k=='skin'?wpick(p.skin,i=>SKQ[i]):'key',g={k,id};g.q=gq(g);
  if(k=='key')S.keys=1;else{let l=k=='cls'?S.own:S.skins;if(l.includes(id)){g.dup=DUP[g.q];S.souls+=g.dup}else l.push(id)}return g}
/* 引き継ぎ: 職業32・スキン16・魂14・鍵4・奈落の段階5・職業ごとの突破32・実績などの控えはなし・検算17 = 120ビット = 20文字。13文字の旧版も読む */
const bits=(v,n)=>v.toString(2).padStart(n,'0'),toKana=b=>b.match(/.{6}/g).map(x=>KANA[parseInt(x,2)]).join(''),chk17=b=>{let h=4099;for(const c of b)h=(h*37+(c=='1'?11:3))%130003;return h};
/* 34文字版: 上に加えて、職業ごとの刻(4×20)・碑文20・流儀の突破20。20文字と13文字の旧版も読む */
function packAll(S){let b='';for(let i=0;i<20;i++)b+=S.own.includes(i)?1:0;for(let i=0;i<16;i++)b+=S.skins.includes(SKINS[i])?1:0;b+=bits(Math.min(16383,S.souls),14)+(S.keys?1:0)+bits(Math.min(15,S.abmax||0),4);for(let i=0;i<20;i++)b+=bits(Math.min(11,S.hc?.[i]||(S.cw[i]?1:0)),4);for(let i=0;i<20;i++)b+=S.st?.[i]?1:0;for(let i=0;i<20;i++)b+=S.sw?.[i]?1:0;for(let i=0;i<8;i++)b+=S.keep?.[KEEP[i]]?1:0;return toKana(b+bits(chk17(b),17)+[21,22].map(i=>S.own.includes(i)?1:0).join('')+[21,22].map(i=>S.cw[i]?1:0).join(''))}
function unpack(t){let c=[...String(t).normalize('NFC').replace(/[^ぁ-ん]/g,'')],b='';for(const k of c){let i=KANA.indexOf(k);if(i<0)return null;b+=bits(i,6)}
  let N=c.length;if(N==32||N==34){let L=N==34?183:175;if(parseInt(b.slice(L,L+17),2)!=chk17(b.slice(0,L)))return null;let o={keep:Object.fromEntries(KEEP.filter((k,i)=>N==34&&b[175+i]=='1').map(k=>[k,1])),own:[],skins:[],cw:{},hc:{},st:{},sw:{},souls:parseInt(b.slice(36,50),2),keys:+b[50],abmax:parseInt(b.slice(51,55),2)};
    for(let i=0;i<20;i++){if(b[i]=='1')o.own.push(i);let n=parseInt(b.slice(55+i*4,59+i*4),2);if(n){o.hc[i]=n;o.cw[i]=1}if(b[135+i]=='1')o.st[i]=1;if(b[155+i]=='1')o.sw[i]=1}if(N==34)[21,22].forEach((c,i)=>{if(b[200+i]=='1')o.own.push(c);if(b[202+i]=='1')o.cw[c]=o.hc[c]=1});for(let i=0;i<16;i++)if(b[20+i]=='1'&&SKINS[i])o.skins.push(SKINS[i]);return o}
  if(N==20){if(parseInt(b.slice(103),2)!=chk17(b.slice(0,103)))return null}else if(N!=13||parseInt(b.slice(66),2)!=check(b.slice(0,66)))return null;
  let own=[],skins=[],cw={};for(let i=0;i<32;i++)if(b[i]=='1'&&CLS[i])own.push(i);for(let i=0;i<16;i++)if(b[32+i]=='1'&&SKINS[i])skins.push(SKINS[i]);if(N==20)for(let i=0;i<32;i++)if(b[71+i]=='1'&&CLS[i])cw[i]=1;
  return{own,skins,cw,souls:parseInt(b.slice(48,62),2),keys:parseInt(b.slice(62,66),2),abmax:N==20?parseInt(b.slice(66,71),2):0}}
/* ---- 入口の石碑 ---- 封じた職業の行が読めるようになる。[何代目, 名, 碑文]。0番から職業の並び順 */
const STONE_COST=60,STONE=[
['二十代目','ガルド','村でいちばん強いから選ばれた。「強い者が行けば、今度こそ終わる」と村長は言った。封印は三年もった。近ごろでは、長いほうだ。'],
['十九代目','イゼル','災いを調べ、手帳を残した。「あれは獣ではない。近づくと、泣き声がする。人の声だ」'],
['十八代目','ネズ','牢から出すかわりに降ろされた。石の名を削って売ろうとして、いちばん上に、すでに削られた行があるのを見つけた。'],
['初代','（削られている）','いちばん上の、削られた行。飢えた冬に、村は子どもをひとり、洞窟に置いてきた。そして、はじめからいなかったことにした。名前を消したのは、村の者たちだ。'],
['十七代目','オルド','祈っても、災いは静まらなかった。仲間の名を呼びつづけたときだけ、腕がゆるんだ。それを石に書けと言い残して降りた。'],
['十六代目','ハルト','古い記録をたどり、人数を数えた。自分の前に降りた者は十五人。だが、石に読める名は十四しかなかった。'],
['十五代目','モルガ','死者と話せた。底で死者を呼んだが、だれも答えなかった。「ここに死者はいない。みんな、まだ立っている」'],
['十四代目','ブラム','十三代目の兄。弟を連れもどすために降りた。弟の顔をした亡霊に斧を振れず、武器を捨てて、そのとなりに立った。'],
['十三代目','ロウ','眠っているうちに刺す役目だった。刃は届いた。そのとき災いは、「いたい」と言った。'],
['十二代目','フィオ','にごった井戸の水を調べた。毒ではなかった。涙と同じ、塩の味がした。'],
['十一代目','ダリオ','身代わりを金で雇おうとしたが、だれも来なかった。残った金で村に橋をかけ、自分で降りた。橋は今も使われている。'],
['十代目','ニーヴ','呪いを解きに降りた。「かけた者のいない呪いだ。みんなで忘れたことが、そのまま形になっている」'],
['九代目','エルゼ','死なない体を見こまれた。封印は百年もった。百年目に、エルゼは自分の名前を忘れた。その日に、封印は破れた。'],
['八代目','カイ','くじ引きで選ばれた。あとで箱をあけると、くじは全部白紙だった。当たりを書いて見せたのは、本人だ。'],
['七代目','ピエト','底で芸をした。災いは笑った。石のすみに、小さく書いてある。「子どもの笑い方だった」'],
['六代目','コッコ','人が降りる番だったが、にわとりが先に入っていった。封印は十日もった。村は話しあい、名前を刻むことに決めた。'],
['五代目','グレイ','村の墓をすべて掘り、数えた。最初の冬に死んだと聞かされていた子の墓だけ、空だった。'],
['四代目','ミラ','祖母から習った子守歌で踊った。村で、もうだれも歌わない歌だ。災いは、その続きを知っていた。'],
['三代目','ナナ','人のかわりに降りるよう作られた人形。はじめは名がなく、封印は一日ももたなかった。名をつけて降ろしなおすと、七年もった。'],
['二代目','ヨハン','初代を洞窟へ連れていった処刑人。「冬の食べ物が、ひとりぶん足りなかった」とだけ書き残し、翌年、自分から降りた。']];
const STONE_END=['災いは、忘れられた子どもだった。','来てくれた人の手を、はなさないだけだ。','だから村は、石に名前を刻む。二度と、だれも忘れないように。','けれど、最初の名前だけは、もうだれも思い出せない。','もっと深くまで行けば、本人に聞けるだろうか。'];
/* 魂を払って1行読む。20人ぶん読むと、スキンがもらえる */
function readStone(S,i){if(!S.cw[i]||S.st?.[i]||S.souls<STONE_COST)return false;S.souls-=STONE_COST;(S.st??={})[i]=1;if(stoneN(S)==20&&!S.skins.includes('dawn'))S.skins.push('dawn');return true}
const stoneN=S=>Object.keys(S.st||{}).length,heatTop=S=>Math.max(0,S.hx||0,...Object.values(S.hc||{})),heatMax=S=>Math.min(HEAT.length,heatTop(S)),heatSum=S=>Object.values(S.hc||{}).reduce((a,n)=>a+n-1,0);
/* ---- 実績 ----  [id, 名前, 条件の説明, 魂, 判定(G=今回, S=これまで)] */
const HIDE=['hol','ph2','ab','true','t3','t5'];
const cnt=(G,f)=>Object.entries(G.p.rel).filter(([i,n])=>n>0&&f(Ri[i],n)).length;
const ACH=[
['dead','はじめの一歩','はじめて冒険を終える',20,()=>true],['f2','血の匂い','血の礼拝堂にたどりつく',20,G=>G.reach>6],['f3','底へ','災いの底にたどりつく',30,G=>G.reach>12],
['win','封印','災禍ウツロを封じる',80,G=>G.won],['oops','うっかり','即死する',20,G=>G.instant],['d500','豪腕','1回で300ダメージ',30,G=>G.max>=300],['d2k','理の外','1回で1,000ダメージ',60,G=>G.max>=1000],['d10k','ひとり天災','1回で3,000ダメージ',150,G=>G.max>=3000],
['leg3','三つの伝説','伝説の装備を3つそろえる',80,G=>G.p.gear.filter(i=>Gi[i].q==4).length==3],['rel10','収集家','遺品を7種類持つ',40,G=>cnt(G,()=>1)>=7],['stack','ひとつの道','同じ遺品を3つ重ねる',50,G=>cnt(G,(r,n)=>n>=3)>0],
['gold','墓場の大富豪','金を300持って終える',40,G=>G.p.gold>=300],['curse','呪いの器','呪いを20ためて終える',40,G=>G.p.curse>=20],['bare','徒手空拳','装備を2つ以下で封じる',100,G=>G.won&&G.p.gear.length<=2],['thin','紙一重','HP10%以下で封じる',60,G=>G.won&&G.p.hp<=G.p.max*.1],
['friend','友よ','友達の亡霊を倒す',60,G=>G.fr],['keep8','受け継ぐ者','形見を8種類すべて集める',300,(G,S)=>Object.keys(S.keep||{}).length>=8],['ph2','その名を呼ぶ','災禍ウツロの第二形態となった友を、解き放つ',150,G=>G.won&&G.ph],['cat','猫と帰る','黒猫を連れて封じる',60,G=>G.won&&G.p.rel.catico>0],['hen','にわとりの勝利','にわとりで封じる',120,G=>G.won&&CLS[G.cls].id=='chicken'],
['w5','五つの顔','5つの職業で封じる',100,(G,S)=>Object.keys(S.cw).length>=5],['w20','すべての顔','20の職業すべてで封じる',600,(G,S)=>Object.keys(S.cw).length>=20],['own10','にぎやかな洞窟','職業を10種そろえる',60,(G,S)=>ownN(S)>=10],['own20','全員集合','職業を20種そろえる',200,(G,S)=>ownN(S)>=20],
['nobr','受けない覚悟','気力を残して番を終えたのが3回以下で封じる',120,G=>G.won&&(G.br||0)<=3],['nosl','眠らぬ者','たき火で一度も眠らずに封じる',80,G=>G.won&&!G.sl],['nomk','読ませない','見切られたのが3回以下で封じる',80,G=>G.won&&(G.mk||0)<=3],['fast','早業','最後の戦いを8ターン以内で終える',120,G=>G.won&&G.bt>0&&G.bt<=8],['few','身ひとつ','遺品3種類以下で封じる',100,G=>G.won&&cnt(G,()=>1)<=3],
['sty','別の流儀','別の流儀で封じる',60,G=>G.won&&G.sty],['sty10','十の流儀','別の流儀で、10の職業を使って封じる',400,(G,S)=>Object.keys(S.sw||{}).length>=10],
['h1','刻を知る','災禍の刻1で封じる',60,G=>G.won&&G.heat>=1],['h3','三つ目の刻','災禍の刻3で封じる',120,G=>G.won&&G.heat>=3],['h5','いばらの道','災禍の刻5で封じる（スキン）',250,G=>G.won&&G.heat>=5],['h10','災禍を越える者','災禍の刻10で封じる（スキン）',1000,G=>G.won&&G.heat>=10],['h3x','刻まれた十人','10の職業で、災禍の刻3以上を封じる',600,(G,S)=>Object.values(S.hc||{}).filter(n=>n>=4).length>=10],
['st20','すべての名','石碑の20人の碑文を読む',300,(G,S)=>stoneN(S)>=20],
['ab','もうひとつの扉','ウツロに取り込まれず、奈落に降りる',40,G=>!!G.ab],['true','朝の光','ウツロの真核を砕く',200,G=>G.trueEnd],['hol','災禍そのもの','ウツロで、自分の抜け殻を倒す',200,G=>G.won&&G.cls==HOLLOW],['t3','三層目','奈落3層を突破する',300,G=>G.trueEnd&&G.ab.t>=3],['t5','底のない底','奈落5層を突破する',600,G=>G.trueEnd&&G.ab.t>=5]];
/* 冒険の終わりに、記録と実績をつける。増えた魂の内訳を G.soul に残す */
function settle(G,S){if(G.fr&&G.ghost)(S.keep??={})[keepOf(G.ghost)]=1;let l=souls(G),w0=!!S.cw[G.cls],h0=heatMax(S),wn=Object.keys(S.cw).length;G.news=G.fr&&G.ghost?[`${G.ghost.name}の形見「${Ri[keepOf(G.ghost)].n}」を手に入れた。次の冒険から、1つ持って入れる`]:[];S.hc??={};S.sw??={};let me=G.cls==HOLLOW;if(G.won&&!G.key&&!me){let c=shareText(G);S.past=[c,...S.past||[]].slice(0,5);G.pst=1}if(G.won&&me)S.hx=Math.max(S.hx||0,(G.heat||0)+1);if(G.won&&!me){S.hc[G.cls]=Math.max(S.hc[G.cls]||0,(G.heat||0)+1);if(G.sty)S.sw[G.cls]=1;
    if(!wn)G.news.push('入口の石碑が、読めるようになった');if(!w0&&ALT[CLS[G.cls].id])G.news.push(`${CLS[G.cls].n}の「別の流儀」がひらいた`);}if(G.won){if(heatMax(S)>h0)G.news.push(`「災禍の刻${heatMax(S)}」がひらいた`);
    for(const[n,k,t]of[[5,'thorn','いばら'],[10,'calam','災禍']])if(G.heat>=n&&!S.skins.includes(k)){S.skins.push(k);G.news.push(`スキン「${t}」を手に入れた`)}}
  if(G.trueEnd&&!S.own.includes(HOLLOW)){S.own.push(HOLLOW);G.news.unshift('全クリア！ 職業「ウツロ」で、洞窟に入れるようになった')}
  if(G.won&&!me)S.cw[G.cls]=Math.max(S.cw[G.cls]||0,1,G.trueEnd?1+G.ab.t:0);if(G.trueEnd)S.abmax=Math.max(S.abmax||0,G.ab.t);
  G.newA=ACH.filter(a=>!S.ach[a[0]]&&a[4](G,S)).map(a=>a[0]);let x=0;for(const i of G.newA){S.ach[i]=1;x+=ACH.find(a=>a[0]==i)[3]}if(x)l.push(['実績',x]);
  S.souls+=l.reduce((a,x)=>a+x[1],0);G.soul=l;S.plays++;if(G.won)S.wins++}
const SKINS=['ash','crimson','frost','gilded','venom','abyss','violet','bone','rust','sakura','obsidian','eclipse','thorn','calam','dawn'],EARN=['thorn','calam','dawn'];
function shareText(G){return`合言葉【${sealUp(G)}】`}

/* ---- リザルトの言葉 ---- */
function form(G){let c={};for(const x of tags(G.p))c[x]=(c[x]||0)+1;let top=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];
  let pre=top&&top[1]>=2?{毒:'毒にむしばまれ、',火:'炎につつまれ、',血:'血にぬれ、',金:'金におぼれ、',呪:'呪いにそまり、',気:'気力にみちて、'}[top[0]]||'':'',r=Object.entries(G.p.rel).filter(e=>e[1]>0).sort((a,b)=>b[1]*Ri[b[0]].q-a[1]*Ri[a[0]].q)[0];
  return pre+(r?Ri[r[0]].f(r[1]):'何も持たざる')+CLS[G.cls].n}
function title(G){let p=G.p,r=i=>p.rel[i]||0,bad=REL.filter(x=>x.bad).reduce((a,x)=>a+r(x.id),0),leg=p.gear.filter(i=>Gi[i].q==4).length;
  return G.trueEnd?'災いを終わらせし者':G.ab?'奈落に散りし者':G.won&&G.cls==HOLLOW?'災禍そのもの':G.safe?'笑みを退けし者':G.won&&G.ph?'友を解き放ちし者':G.won&&r('catico')?'猫と帰りし者':leg==3?'三つの伝説を継ぐ者':G.max>=1000?'理を越えし者':G.won&&p.hp<=p.max*.1?'死に愛されし者':G.won?'災いを封じし者':G.ghost&&G.reach==LAST?'友に敗れし者':G.instant?'即死せし者':bad>=3?'厄を集めし者':p.gold>=250?'墓場の大富豪':p.curse>=10?'呪いの器':G.reach==LAST?'封印に届かざる者':G.reach<=3?'入口に眠る者':G.max>=600?'散りぎわの豪傑':G.reach>12?'災いに触れし者':G.reach>6?'血にまみれし者':'墓地に眠る者'}

/* 最後に明かす。2回目からは終わりの2行だけ */
function ending(G,seen){let n=G.p.n,g=G.ghost?.name;
  if(G.trueEnd){let l=['核が、砕けた。','ウツロの笑みが、消えた。','立ちつくしていた者たちが、ひとり、またひとりと顔を上げる。',[...new Set(G.ab.list.map(x=>x.name))].join('、')+'。','もう、だれもここに残らなくていい。',...(G.lore?['小さな手が、袖をつかむ。その子は、自分の名前を言った。']:[]),'階段の上に、朝の光が見える。',`${n}は、みんなと地上へ帰った。`,'入口の石には、もう、だれの名前も残っていなかった。'];return seen?l.slice(-2):l}
  if(G.ab)return[`${n}は、奈落で膝をついた。`,'闇が、ゆっくりと閉じていく。',`名なしの木札だけが、${n}の手をはなれ、地上へ流れついた。`].slice(seen?-2:0);
  if(G.cls==HOLLOW)return G.won?['抜け殻が、砂になってくずれた。','入口のほうで、灯りがひとつ、ゆれている。','ウツロは、不敵に微笑んだ。'].slice(seen?-2:0):['かたちが、ほどけていく。','黒いものが、地の底へしみこんだ。','ウツロは、また目をさます。'].slice(seen?-2:0);
  if(G.safe){let l=['のびてきた黒い腕は、何もつかめなかった。',...(G.ph?[`${g}は、ようやく眠りについた。`]:[]),`${n}は木札をにぎりしめ、階段をのぼった。`,'足の下で、まだ何かが、笑っている。'];return seen?l.slice(-2):l}
  let l=G.won&&G.ph?[`${g}の体から、黒いものがはがれ落ちた。`,'「……ありがとう」',`${g}は、ようやく眠りについた。`,'その後ろで、ウツロが、不敵に微笑んだ。',`空いた場所へ、${n}が引きずりこまれる。`,`村では、${n}も行方不明ということになった。`]
  :G.won?['災禍ウツロが、くずれ落ちた。','静けさが戻る。','……勝った。','そのとき、くずれたはずの口が、ゆっくりとつり上がった。','ウツロは、不敵に微笑んだ。',`黒い腕が、${n}をつかむ。`,'さけぶ間もなく、闇が閉じた。',`村では、${n}は行方不明ということになった。`]
  :G.reach==LAST?[`${n}は、膝をついた。`,'ウツロは、とどめを刺さない。','黒いものが、足もとからのぼってくる。','次にだれかが来たとき、最深部に立っているのは——',`${n}だ。`]
  :[`${n}は、息絶えた。`,'……なきがらが、動いた。','下へ。もっと下へ。何かが、引きずっていく。','地の底で、無数の眼がひらく。',`次に来る者を待つ亡霊に、${n}が加わった。`];return!seen?l:G.won&&!G.ph?[l[4],`そして、${n}を取り込んだ。`,l[7]]:G.won?l.slice(2):l.slice(-2)}
