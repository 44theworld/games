import{Peer}from'peerjs';
/* ===== 通信: PeerJSのP2P。部屋の主が計算し、ほかの人は選んだことだけ送る ===== */
export const pid=(()=>{const mk=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>b.toString(36)).join('');try{let p=sessionStorage.getItem('uchuneko:pid');if(!p)sessionStorage.setItem('uchuneko:pid',p=mk());return p}catch(e){return mk()}})();
export const net={role:'',code:'',epoch:0,busy:false,name:'',S:null};
let H={},peer=null,upl=null,lastRx=0,mid=0;const conns=new Map(),live={},now=()=>performance.now(),wait=ms=>new Promise(r=>setTimeout(r,ms));
export const hooks=h=>H=h;
const LOCAL=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&new URLSearchParams(location.search).get('broker');
const roomId=e=>`uchuneko11-${net.code}-${e}`;
const mkPeer=id=>new Promise((ok,no)=>{const o=LOCAL?{host:'localhost',port:+LOCAL,path:'/',secure:false}:{},p=id?new Peer(id,o):new Peer(o),t=setTimeout(()=>{p.destroy();no({type:'timeout'})},12000);p.once('open',()=>{clearTimeout(t);ok(p)});p.on('error',e=>{clearTimeout(t);if(!p.open){p.destroy();no(e)}})});
/* 1通は16KBまでなので分けて送る */
function tx(c,o){if(!c.open)return;const s=JSON.stringify(o),n=Math.ceil(s.length/4000);mid++;for(let i=0;i<n;i++)c.send({d:s.slice(i*4000,i*4000+4000),i,n,k:mid})}
function rx(c,q,fn){if(!q||typeof q.d!=='string')return;if(q.i===0)c._b='';c._b=(c._b||'')+q.d;if(c._b.length>4e5){c._b='';return}if(q.i<q.n-1)return;const s=c._b;c._b='';let o;try{o=JSON.parse(s)}catch(e){return}fn(o)}
export const cleanName=n=>String(n||'').replace(/[\u0000-\u001f]/g,'').trim().slice(0,6)||'ななし';
const slim=(k,v)=>k==='gl'||k==='qt'||k==='sx'||k==='ct_'||k==='tot'||k==='rec'||k==='lx'||k==='lz'?undefined:typeof v==='number'?Math.round(v*1000)/1000:v;
export function send(e){if(!conns.size)return;const o=JSON.parse(JSON.stringify({t:'s',s:net.S,e},slim));for(const c of conns.values())tx(c,o)}
export function cast(o){for(const c of conns.values())tx(c,o)}export const peers=()=>conns.size;
export function addP(p,nm,sk=0){const S=net.S;if(!S.players[p]){const u=S.order.map(q=>S.players[q].c);S.players[p]={nm,c:[0,1,2,3,4].find(c=>!u.includes(c))??0,on:1};S.order.push(p)}S.players[p].nm=nm;S.players[p].sk=Math.max(0,Math.min(9,sk|0));S.players[p].on=1}
function serve(p){peer=p;p.on('connection',c=>{c.on('data',q=>rx(c,q,o=>{const S=net.S;if(o.t==='hi'){const id=String(o.pid).slice(0,24);if(id===pid)return;
   if(!S.players[id]&&S.order.length>=5){const off=S.order.find(q=>!S.players[q].on);if(off){S.order=S.order.filter(q=>q!==off);delete S.players[off]}else{tx(c,{t:'no',x:'この部屋は満員です(5人まで)'});return}}
   const old=conns.get(id);conns.set(id,c);c._p=id;if(old&&old!==c)old.close();live[id]=now();const f=!S.players[id]||!S.players[id].on;addP(id,cleanName(o.nm),o.sk);H.joined(id,f);return}
  if(!c._p||conns.get(c._p)!==c)return;live[c._p]=now();if(o.t==='c')H.cmd(c._p,o.c)}));
  c.on('close',()=>{if(conns.get(c._p)===c){conns.delete(c._p);live[c._p]=now()-9000}})});
 p.on('disconnected',()=>setTimeout(()=>{if(!p.destroyed&&p===peer)try{p.reconnect()}catch(e){}},1500))}
let hb=0;export function beat(dt){hb+=dt;if(net.role==='host'){let ch=false;for(const p of net.S.order){if(p===pid)continue;const P=net.S.players[p];if(P.on&&now()-(live[p]||0)>12000){P.on=0;ch=true}}if(hb>2){hb=0;for(const c of conns.values())tx(c,{t:'h'})}return ch}
 if(net.role==='client'){if(hb>2){hb=0;if(upl)tx(upl,{t:'h'})}if(upl&&!net.busy&&now()-lastRx>9000)recover()}return false}
export const cmdUp=c=>{if(upl)tx(upl,{t:'c',c})};
export async function hostRoom(){net.role='host';net.epoch=0;net.code=Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[b%31]).join('');try{serve(await mkPeer(roomId(0)));return true}catch(e){console.warn('host',e.type);net.code='';return false}}
function link(e,ms=8000){return new Promise((ok,no)=>{const c=peer.connect(roomId(e),{reliable:true,serialization:'json'});let done=false;const end=x=>{if(done)return;done=true;clearTimeout(t);peer.off('error',er);if(x===true)ok(c);else{c.close();no(x)}},t=setTimeout(()=>end({type:'timeout'}),ms),er=e=>end(e);peer.on('error',er);c.on('open',()=>end(true))})}
function attach(c,e){upl=c;net.epoch=e;net.role='client';lastRx=now();for(const k of[...conns.keys()])conns.delete(k);c.on('data',q=>rx(c,q,o=>{if(c!==upl)return;lastRx=now();if(o.t==='s'&&o.s&&Array.isArray(o.s.t)){net.S=o.s;H.state(o.e||[])}else if(o.t==='f'&&net.S)H.fast(o);else if(o.t==='e'&&net.S)H.state(o.e,1);else if(o.t==='no'){upl=null;H.refused(o.x)}}));c.on('close',()=>{if(c===upl)recover()});tx(c,{t:'hi',pid,nm:net.name,sk:net.sk||0})}
async function ensure(){if(peer&&!peer.destroyed&&peer.open&&net.role!=='host')return;if(peer)peer.destroy();peer=await mkPeer()}
export async function joinRoom(cd){net.code=cd.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);if(net.code.length<6)return'部屋コードは6文字です';net.busy=true;try{await ensure();for(let e=0;e<5;e++)try{const c=await link(e);attach(c,e);net.busy=false;return''}catch(x){}net.busy=false;return'街が見つかりません。相手がゲーム画面を開いているか確認してください'}catch(e){net.busy=false;return'通信につながりません。電波を確認してください'}}
/* 部屋の主がいなくなったら、残った人の先頭が街を引き継ぐ */
async function recover(){if(net.busy)return;net.busy=true;upl=null;const S=net.S;if(!S){net.busy=false;H.refused('街とつながりませんでした');return}const gone=S.host,rank=S.order.filter(p=>p!==gone&&S.players[p].on).indexOf(pid),t0=now(),ne=net.epoch+1;H.msg('つなぎ直しています');
 for(let i=0;i<2;i++)try{if(!peer||peer.destroyed||!peer.open){if(peer)peer.destroy();peer=await mkPeer()}attach(await link(net.epoch,4500),net.epoch);H.msg('');net.busy=false;return}catch(e){if(e&&e.type==='peer-unavailable')break}
 while(now()-t0<45000){if(rank>=0&&now()-t0>=rank*7000)try{if(peer)peer.destroy();const p=await mkPeer(roomId(ne));take(p,ne,gone);return}catch(e){}
  try{if(!peer||peer.destroyed||!peer.open)peer=await mkPeer();attach(await link(ne),ne);H.msg('');net.busy=false;return}catch(e){}await wait(800)}take(null,ne,gone)}
function take(p,e,gone){const S=net.S;net.role='host';net.epoch=e;S.host=pid;S.order.forEach(q=>live[q]=now());if(S.players[gone])S.players[gone].on=0;if(p)serve(p);net.busy=false;H.msg('街を引き継ぎました',3000);H.took()}
/* 主が画面を離れている間に引き継がれていたら、そちらに合流する */
let hid=0;document.addEventListener('visibilitychange',async()=>{if(document.hidden){hid=now();return}if(net.role!=='host'||!net.code||net.busy||!hid||now()-hid<9000||net.S.order.length<2)return;net.busy=true;const mine=peer;try{const t=await mkPeer();peer=t;try{const c=await link(net.epoch+1,5000);if(mine)mine.destroy();for(const x of conns.values())x.close();attach(c,net.epoch+1)}catch(e){t.destroy();peer=mine;S_alive()}}catch(e){peer=mine}net.busy=false});
const S_alive=()=>net.S.order.forEach(q=>{if(conns.has(q))live[q]=now()});
export function leave(){net.role='';net.code='';const u=upl;upl=null;if(u)u.close();for(const[k,c]of[...conns]){conns.delete(k);c.close()}if(peer){peer.destroy();peer=null}}
