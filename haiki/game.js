{
  const $ = id => document.getElementById(id), S = Sim, P = S.PARTS, N = S.COLS * S.ROWS, W12 = S.COLS, KEY = 'haiki-v2', VS = 8;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const copyM = m => m.map(p => p && { t: p.t, d: p.d, k: p.k || 0, e: p.e || 0 });
  const isHull = t => 'AFX'.includes(t);

  // ---- 状態 ----  slotsは機体3つ。いま触っている1機は st.m / st.p / st.r にも入っている
  const bare = () => { const m = Array(N).fill(null); m[5 * W12 + 4] = { t: 'C', d: 0, k: 0, e: 0 }; return { m, p: 6, r: 1 }; }; // 操縦席だけの機体
  let st = { v: 4, ...bare(), tab: 0, stars: Array(8).fill(0), won: Array(8).fill(0), best: Array(8).fill(0), tries: 0, seen: 0, vol: 2, foe: '', cur: 0, slots: [bare(), bare(), bare()], own: { ...Gacha.START }, crew: [6], pity: 0, gear: 0, drawn: 0, dead: {} };
  const sync = () => { st.slots[st.cur] = { m: copyM(st.m), p: st.p, r: st.r }; };
  const useSlot = i => { sync(); st.cur = i; const o = st.slots[i]; st.m = copyM(o.m); st.p = o.p; st.r = o.r; hist = []; sel = -1; };
  let held = 'A', heldD = 0, erase = false, cat = 0, sel = -1, hist = [], msg = '';
  const okM = m => Array.isArray(m) && m.length === N && m.every(p => !p || P[p.t]) && !!S.occ(m) && m.filter(p => p && p.t === 'C').length === 1;
  const load = d => {
    if (!d || !Array.isArray(d.won)) return;
    if (d.v === 4 && okM(d.m) && Array.isArray(d.slots) && d.slots.every(o => okM(o.m)) && Array.isArray(d.crew)) st = Object.assign(st, d);
    else { st.gear = 300 * d.won.filter(Boolean).length + 100 * (d.given || 0); st.vol = d.vol ?? 2; st.old = st.gear; } // 以前の記録は歯車に換えて、最初から
    st.p = joined(st.p) ? st.p : 6; st.r = S.RANGES[st.r] ? st.r : 1;
  };
  const save = () => { sync(); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } window.claude?.hot?.snapshot?.(() => st); };
  const left = t => Gacha.have(st, t) - Gacha.count(st.m, t);
  const joined = i => st.crew.includes(i);
  const mine = () => ({ m: st.m, p: st.p, r: st.r });
  const isVS = () => st.tab === VS;
  const cap = () => isVS() ? S.FREE_CAP : S.STAGES[st.tab].cap;
  function readCode(txt) { for (const w of (txt.match(/[0-9A-Za-z]{8,300}/g) || [])) { const m = S.decode(w); if (m && S.costOf(m.m) <= S.FREE_CAP) return m; } return null; }
  const foeOf = () => isVS() ? readCode(st.foe) : S.STAGES[st.tab].f;
  const field = () => isVS() ? { ...S.STAGES[0], env: {}, name: '対戦', foe: '持ち込み機', bio: '' } : S.STAGES[st.tab];
  const music = () => isVS() ? 'd1' : ['d0', 'd0', 'd1', 'd2', 'd0', 'd2', 'd1', 'boss'][st.tab];

  // ---- 音 ----
  let ac = null;
  function audio() { if (!st.vol) return; try { if (!ac) { ac = new AudioContext(); Music.init(ac); Music.enable(st.vol === 2); if (!Music.now && st.vol === 2) Music.play('lab'); } ac.resume(); } catch (e) { } }
  function tone(f, f2, len, type = 'square', vol = .08, at = 0) {
    if (!ac || !st.vol) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
  }
  const clank = () => { noise(.05, 2600, .16); tone(310, 120, .07, 'triangle', .1); };
  const chime = (k = 0) => [0, 1, 2].forEach(i => tone([660, 392, 988, 1318][k] * [1, 1.25, 1.5][i], [660, 392, 988, 1318][k] * [1, 1.25, 1.5][i], .5, 'sine', .07, i * .05));
  let nb = null;
  function noise(len, freq, vol) {
    if (!ac || !st.vol) return;
    if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; f.type = 'lowpass'; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(f).connect(g).connect(ac.destination); s.start(t); s.stop(t + len);
  }

  // ---- 格納庫 ----
  const loose = m => { const ok = S.linked(m); return m.some((p, i) => p && !ok.has(i)); };
  const trimTo = (c, d, x, y, w, h, flip) => { const s = Mech.trim(d), k = Math.min(w / s.width, h / s.height, 3.2); c.save(); c.imageSmoothingEnabled = false; c.translate(x, y); if (flip) c.scale(-1, 1); c.drawImage(s, -s.width * k / 2, -s.height * k, s.width * k, s.height * k); c.restore(); return s.height * k; };
  function draw() {
    const m = st.m, cost = S.costOf(m), F = field(), foe = foeOf(), bad = loose(m), pw = S.powerOf(m, st.p), syn = S.syncOf(st.p, m), Me = S.PILOTS[st.p];
    $('tabs').innerHTML = S.STAGES.map((s, i) => `<button data-k="${i}" aria-pressed="${st.tab === i}" ${!i || st.won[i - 1] ? '' : 'disabled'} aria-label="第${i + 1}戦 ${s.name}">${i + 1}<small>${[1, 2, 4].map(b => `<i class="${st.stars[i] & b ? 'y' : ''}"></i>`).join('')}</small></button>`).join('') + `<button data-k="8" aria-pressed="${isVS()}">対人</button>`;
    $('vs').hidden = !isVS();
    const tail = foe ? `間合い${S.RANGES[foe.r].n}、${S.PILOTS[foe.p] ? '操縦' + S.PILOTS[foe.p].name : '無人'}` : '';
    $('foeT').innerHTML = isVS() ? `<b>${foe ? '持ち込み機' : '相手なし'}</b><p>${foe ? `コスト${S.costOf(foe.m)}<br>${tail}` : 'コードを貼ると、ここに現れる。'}</p>` : `<b>${F.foe}</b><p>${F.bio}</p><p>${F.name}：${F.cond}</p>`;
    $('goals').hidden = isVS(); if (!isVS()) $('goals').textContent = `勝利・コスト${F.par}以下・${F.fast}秒以内`;
    { const [c, w, h] = Art.fit($('foeC')); Art.scene(c, w, h, F.kind, 4, h - 22, 24); if (foe) trimTo(c, foe, w - 80, h - 20, 148, h - 28, true); if (F.kind === 3) Art.water(c, w, h - 22, 24, 0); }
    { const [c, w, h] = Art.fit($('hgC')); if (h > 20) { Art.scene(c, w, h, F.kind, 0, h * .86, 34); c.fillStyle = '#00000055'; c.beginPath(); c.ellipse(w * .56, h * .87, w * .32, 9, 0, 0, 7); c.fill(); trimTo(c, mine(), w * .56, h * .87, w * .82, h * .78); } }
    Pilots.show($('whoC'), st.p, 0, 1); $('whoT').innerHTML = `${Me.name}<br>${syn >= 80 ? syn + '% 切り札可' : '同調' + syn + '%'}`; $('whoT').style.color = syn >= 80 ? '#9cc4bf' : syn < 40 ? 'var(--red)' : '';
    $('ran').innerHTML = S.RANGES.map((r, i) => `<button data-r="${i}" aria-pressed="${st.r === i}" aria-label="間合い${r.n}">${r.n}</button>`).join('');
    $('slots').innerHTML = [0, 1, 2].map(i => `<button data-s="${i}" aria-pressed="${st.cur === i}">${i + 1}番</button>`).join('');
    const bar = (n, v, x) => `<div class="m ${v > x ? 'x' : ''}">${n}<u><i style="width:${Math.min(100, v / x * 100)}%"></i></u><span>${v}/${x}</span></div>`;
    $('meters').innerHTML = $('meters2').innerHTML = bar('コスト', cost, cap()) + bar('魔力', pw.use, pw.sup);
    const lk = Gacha.lack(st, m), few = m.filter(Boolean).length < 3; $('gear').textContent = `ガチャ　歯車${st.gear}`; $('ggo').classList.toggle('on', st.gear >= Gacha.COST);
    $('fight').disabled = bad || few || lk.length > 0 || cost > cap() || !foe; $('fight').textContent = few ? 'まず組み立てる' : lk.length ? '部品が足りない' : cost > cap() ? 'コスト超過' : bad ? '未接続あり' : !foe ? '相手待ち' : '送り出す';
    if (!$('ed').hidden) edit();
  }

  // ---- 設計台（12×12） ----
  $('pal').innerHTML = [...S.ORDER].filter(t => t !== 'C').map(t => `<button data-t="${t}"><b></b><i>${P[t].cost}</i><canvas></canvas><span>${P[t].name}</span></button>`).join('');
  const pals = [...$('pal').querySelectorAll('button')]; let ghost = null, stroke = null, cur = -1;
  function edit() {
    const m = st.m, ok = S.linked(m), Me = S.PILOTS[st.p], p = sel >= 0 ? m[sel] : null, t = p ? p.t : held;
    $('cats').innerHTML = S.CATS.map((n, i) => `<button data-g="${i}" aria-pressed="${cat === i}">${n}</button>`).join('');
    $('parts').hidden = !!p; $('insp').hidden = !p;
    if (p) {
      $('conds').innerHTML = S.CONDS.map((c, k) => `<button data-c="${k}" aria-pressed="${p.k === k}" ${P[p.t].k ? '' : 'disabled'}>${c.n}</button>`).join('');
      $('runes').innerHTML = S.RUNES.map((r, k) => `<button data-e="${k}" style="--e:${Art.EL[k]}" aria-pressed="${(p.e || 0) === k}" ${P[p.t].el ? '' : 'disabled'}>${r.n}</button>`).join('');
      $('rot').disabled = !P[p.t].rot; $('del').disabled = p.t === 'C';
    } else pals.forEach(b => { const t = b.dataset.t, n = left(t), k = b.querySelector('b'); b.hidden = P[t].c !== cat || !Gacha.have(st, t); if (b.hidden) return; b.disabled = !n; b.setAttribute('aria-pressed', !erase && held === t); k.textContent = Me.good.includes(t) ? '◎' : Me.bad.includes(t) ? '×' : ''; k.className = Me.bad.includes(t) ? 'n' : ''; Mech.icon(b.querySelector('canvas'), t, held === t && P[t].rot ? heldD : 0, st.p); b.querySelector('span').textContent = P[t].name + (n === Infinity ? '' : '×' + n); });
    $('none').hidden = !!p || pals.some(b => !b.hidden);
    $('undo').disabled = !hist.length; $('ers').setAttribute('aria-pressed', erase); $('turn').disabled = !P[held].rot || !!p; $('turn').textContent = '向き ' + '→↑←↓'[heldD];
    const un = m.some((q, i) => q && !ok.has(i));
    const lf = S.liftOf(m), ft = lf.up ? `浮力${lf.up}／重さ${lf.w}：${lf.up > lf.w * 1.05 ? '浮く' : '重くて浮かない'}` : '';
    $('desc').textContent = msg || (erase ? 'なぞった部品を消す' : coach() || (un ? '赤い部品は操縦席とつながっていない' : (t === 'L' && ft || `${P[t].name}：${P[t].desc}`))); msg = ''; board();
  }
  // 初めての1機目だけ、次の一手を出す
  function coach() {
    if (st.won[0]) return ''; const m = st.m, n = t => Gacha.count(m, t), g = S.occ(m), c = m.findIndex(q => q && q.t === 'C'), wide = n('F') + n('A') + n('X');
    if (wide < 5) return '① 骨組を選び、操縦席の下を横になぞる'; if (!n('W')) return '② 車輪を骨組の下に、左右へ離して置く'; if (n('W') < 2) return '② もう1つの車輪を反対側に置く'; if (n('A') < 8) return '③「機体」の鱗甲で操縦席のまわりを囲む'; if (!n('D')) return '④「近接」の螺旋角を右側（前）に付ける'; if (!n('V')) return '⑤「射撃」の連弩を、その上に付ける'; return S.linked(m).size === m.filter(Boolean).length ? '⑥ 完了を押して、送り出す' : '';
  }
  function board() {
    const cv = $('board'), [c, w] = Art.fit(cv), z = w / W12, m = st.m, ok = S.linked(m); c.imageSmoothingEnabled = false;
    c.fillStyle = '#2f363b'; c.fillRect(0, 0, w, w); for (let i = 0; i <= W12; i++) { c.fillStyle = i % 3 ? '#3d454b' : '#535c62'; c.fillRect(i * z - .5, 0, 1, w); c.fillRect(0, i * z - .5, w, 1); }
    c.drawImage(Mech.full({ m, p: st.p }), -z, -z, w + z * 2, w + z * 2);
    const box = (i, col, fill) => { const q = m[i], [a, b] = S.size(q), x = i % W12 * z, y = (i / W12 | 0) * z; if (fill) { c.fillStyle = fill; c.fillRect(x, y, a * z, b * z); } if (col) { c.strokeStyle = col; c.lineWidth = 2; c.strokeRect(x + 1, y + 1, a * z - 2, b * z - 2); } };
    m.forEach((q, i) => { if (!q) return; if (!ok.has(i)) box(i, '#e0584a', '#e0584a66'); if (q.k) { const [a] = S.size(q), x = (i % W12 + a) * z, y = (i / W12 | 0) * z; c.fillStyle = '#dedbd0'; c.fillRect(x - 15, y, 15, 15); c.fillStyle = '#15181b'; c.font = '13px DotGothic16,monospace'; c.textAlign = 'center'; c.fillText(S.CONDS[q.k].s, x - 7.5, y + 12); } });
    let sx = 0, sy = 0, sm = 0; m.forEach((q, i) => { if (q) { const k = P[q.t].m, [a, b] = S.size(q); sm += k; sx += k * (i % W12 + a / 2); sy += k * ((i / W12 | 0) + b / 2); } });
    const gx = sx / sm * z, gy = sy / sm * z; for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#fff' : '#c2453a'; c.beginPath(); c.moveTo(gx, gy); c.arc(gx, gy, 7, i * Math.PI / 2, (i + 1) * Math.PI / 2); c.fill(); } c.strokeStyle = '#15181b'; c.lineWidth = 1.5; c.beginPath(); c.arc(gx, gy, 7, 0, 7); c.stroke();
    if (sel >= 0 && m[sel]) box(sel, '#fff', '#ffffff22'); if (cur >= 0) { c.strokeStyle = '#ffcb5e'; c.lineWidth = 2; c.strokeRect(cur % W12 * z + 1, (cur / W12 | 0) * z + 1, z - 2, z - 2); }
    if (ghost) { const { q, x, y, ok } = ghost, [a, b] = S.size(q); c.fillStyle = ok ? '#8fe0c855' : '#e0584a77'; c.fillRect(x * z, y * z, a * z, b * z); c.save(); c.globalAlpha = .8; c.translate((x + a / 2) * z, (y + b / 2) * z); c.scale(z / 10, z / 10); if (q.t === 'X') { const s = Mech.slopeArt(st.p, q.d); c.drawImage(s, -s.width / 2, -s.height / 2); } else Mech.put(c, q, 0, 0, st.p, { pilot: st.p }); c.restore(); }
    c.fillStyle = '#a3a69f'; c.font = '13px DotGothic16,monospace'; c.textAlign = 'right'; c.fillText('前→', w - 4, 13);
  }
  const push = () => { hist.push(copyM(st.m)); if (hist.length > 80) hist.shift(); };
  const done = () => { save(); draw(); };
  // qを(x,y)に置いた図面を返す。装甲や骨組みは押しのけ、他の部品とは重ねられない
  function fitAt(q, x, y, base) { const [w, h] = S.size(q); if (x < 0 || y < 0 || x + w > W12 || y + h > W12) return null; const g = S.occ(base), m = base.slice(); for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) { const j = g[(y + b) * W12 + x + a]; if (j >= 0) { if (!isHull(base[j].t)) return null; m[j] = null; } } m[y * W12 + x] = q; return m; }
  const org = (q, cx, cy) => { const [w, h] = S.size(q); return [Math.max(0, Math.min(W12 - w, Math.round(cx - w / 2))), Math.max(0, Math.min(W12 - h, Math.round(cy - h / 2)))]; };
  const room = m => S.costOf(m) <= cap() || S.costOf(m) <= S.costOf(st.m);
  function put(q, x, y, base) { if (Gacha.count(base, q.t) >= Gacha.have(st, q.t)) { msg = `${P[q.t].name}は全部使っている`; tone(160, 110, .12); return false; } const m = fitAt(q, x, y, base); if (!m) { msg = 'そこには置けない'; tone(160, 110, .12); return false; } if (!room(m)) { msg = 'コスト上限を超える。何か外す'; tone(160, 110, .12); return false; } push(); st.m = m; clank(); return true; }
  const cellOf = e => { const b = $('board').getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W12, (e.clientY - b.top) / b.height * W12]; };
  function brush(cx, cy) {
    const x = Math.floor(cx), y = Math.floor(cy); if (x < 0 || y < 0 || x >= W12 || y >= W12) return; const i = y * W12 + x, g = S.occ(st.m), j = g[i], q = j >= 0 ? st.m[j] : null;
    if (stroke.k === 'erase') { if (q && q.t !== 'C' && (!stroke.hull || isHull(q.t))) { st.m = st.m.slice(); st.m[j] = null; noise(.03, 1800, .08); draw(); } return; }
    if (q && !isHull(q.t)) return; if (q && q.t === held && (held !== 'X' || q.d === heldD)) return; const m = st.m.slice(); m[i] = { t: held, d: held === 'X' ? heldD : 0, k: 0, e: 0 }; if (S.costOf(m) > cap() && S.costOf(m) > S.costOf(st.m)) { msg = 'コスト上限に達した'; return edit(); } st.m = m; noise(.03, 3200, .1); draw();
  }
  $('board').addEventListener('pointerdown', e => {
    if (e.button) return; audio(); e.preventDefault(); $('board').focus({ preventScroll: true }); cur = -1; const [cx, cy] = cellOf(e), i = Math.floor(cy) * W12 + Math.floor(cx), j = S.occ(st.m)[i], q = j >= 0 ? st.m[j] : null; try { $('board').setPointerCapture(e.pointerId); } catch (x) { }
    if (sel >= 0 && !(q && !isHull(q.t))) { sel = -1; draw(); return; }
    if (erase) { push(); stroke = { k: 'erase' }; return brush(cx, cy); }
    if (q && !isHull(q.t)) { stroke = { k: 'move', j, q: { ...q }, sx: cx, sy: cy, ox: cx - (j % W12), oy: cy - (j / W12 | 0), on: false }; return; }
    if (isHull(held)) { push(); const same = q && q.t === held && (held !== 'X' || q.d === heldD); stroke = { k: same ? 'erase' : 'paint', hull: 1 }; return brush(cx, cy); }
    stroke = { k: 'place', q: { t: held, d: P[held].rot ? heldD : 0, k: 0, e: 0 } }; aim(cx, cy);
  });
  function aim(cx, cy) { const s = stroke; if (s.k === 'place') { const [x, y] = org(s.q, cx, cy); ghost = { q: s.q, x, y, ok: !!fitAt(s.q, x, y, st.m) }; } else { const [w, h] = S.size(s.q), x = Math.max(0, Math.min(W12 - w, Math.round(cx - s.ox))), y = Math.max(0, Math.min(W12 - h, Math.round(cy - s.oy))), base = st.m.slice(); base[s.j] = null; ghost = { q: s.q, x, y, ok: !!fitAt(s.q, x, y, base), base }; } board(); }
  $('board').addEventListener('pointermove', e => { if (!stroke) return; const [cx, cy] = cellOf(e); if (stroke.k === 'move' && !stroke.on) { if (Math.hypot(cx - stroke.sx, cy - stroke.sy) < .5) return; stroke.on = true; } stroke.k === 'paint' || stroke.k === 'erase' ? brush(cx, cy) : aim(cx, cy); });
  const lift = e => { const s = stroke, G = ghost; if (!s) return; stroke = null; ghost = null; if (e.type === 'pointercancel') return draw(); if (s.k === 'place' && G) { put(G.q, G.x, G.y, st.m); if (G.q.t === 'L') { const l = S.liftOf(st.m); msg = `浮力${l.up}／重さ${l.w}：${l.up > l.w * 1.05 ? '浮く' : 'まだ重い'}`; } else if (P[held].k && !msg && !coach()) msg = `${P[held].name}：置いた部品をタップで条件・刻印`; } else if (s.k === 'move') { if (!s.on) { sel = s.j; clank(); } else if (G) put(G.q, G.x, G.y, G.base); } done(); };
  $('board').addEventListener('pointerup', lift); $('board').addEventListener('pointercancel', lift);
  $('board').addEventListener('keydown', e => { const D = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (D) { e.preventDefault(); if (cur < 0) cur = 65; const x = Math.max(0, Math.min(11, cur % W12 + D[0])), y = Math.max(0, Math.min(11, (cur / W12 | 0) + D[1])); cur = y * W12 + x; board(); } else if (cur >= 0 && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const j = S.occ(st.m)[cur]; if (j >= 0 && !isHull(st.m[j].t)) sel = j; else { const q = { t: held, d: P[held].rot ? heldD : 0, k: 0, e: 0 }; put(q, cur % W12, cur / W12 | 0, st.m); } done(); } else if (e.key === 'Delete' && cur >= 0) { const j = S.occ(st.m)[cur]; if (j >= 0 && st.m[j].t !== 'C') { push(); st.m = st.m.slice(); st.m[j] = null; sel = -1; done(); } } else if (e.key === 'r') $('turn').click(); });
  $('pal').onclick = e => { const b = e.target.closest('button'); if (b) { audio(); held = b.dataset.t; erase = false; if (!P[held].rot) heldD = 0; clank(); edit(); } };
  $('cats').onclick = e => { const b = e.target.closest('button'); if (b) { cat = +b.dataset.g; erase = false; const f = [...S.ORDER].find(t => t !== 'C' && P[t].c === cat && Gacha.have(st, t)); if (f) held = f; heldD = 0; edit(); } };
  $('turn').onclick = () => { if (P[held].rot) { heldD = (heldD + 1) & 3; clank(); edit(); } };
  $('ers').onclick = () => { erase = !erase; sel = -1; edit(); };
  $('undo').onclick = () => { if (hist.length) { st.m = hist.pop(); sel = -1; done(); } };
  $('rot').onclick = () => { const q = st.m[sel]; if (!q || !P[q.t].rot) return; const n = { ...q, d: (q.d + 1) & 3 }, [w, h] = S.size(q), base = st.m.slice(); base[sel] = null; const [x, y] = org(n, sel % W12 + w / 2, (sel / W12 | 0) + h / 2); if (put(n, x, y, base)) sel = y * W12 + x; done(); };
  $('del').onclick = () => { if (st.m[sel] && st.m[sel].t !== 'C') { push(); st.m = st.m.slice(); st.m[sel] = null; sel = -1; done(); } };
  $('ok').onclick = () => { sel = -1; edit(); };
  const setQ = o => { push(); st.m = st.m.slice(); st.m[sel] = { ...st.m[sel], ...o }; };
  $('conds').onclick = e => { const b = e.target.closest('button'); if (b && st.m[sel]) { const k = +b.dataset.c; setQ({ k }); msg = `${S.CONDS[k].d}。作動中だけ魔力${P[st.m[sel].t].pw}を使う`; clank(); done(); } };
  $('runes').onclick = e => { const b = e.target.closest('button'), q = st.m[sel]; if (!b || !q) return; const k = +b.dataset.e; if (k && !q.e && S.costOf(st.m) + 2 > cap()) { msg = '刻印はコスト2。上限を超える'; return edit(); } setQ({ e: k }); msg = k ? S.RUNES[k].d : '刻印を消した'; chime(k); done(); };
  const names = s => [...s].map(t => P[t].name).join('・');
  // ---- ガチャ ----
  const rk = z => ({ 1: '#8d8a7e', 2: '#7fb0c4', 3: '#e0b24a', 4: '#e07a8c' })[z.r];
  let reel = 0;
  function gx() { $('gxg').textContent = `歯車 ${st.gear}`; $('g1').disabled = st.gear < Gacha.COST; $('g10').disabled = st.gear < Gacha.TEN; $('gxp').textContent = st.crew.length < 7 ? `あと${Gacha.PITY - st.pity}回以内に操縦者が必ず出る` : '操縦者は全員そろった'; $('gxr').textContent = '出る割合：' + [4, 3, 2, 1].map(r => `${r === 4 ? '操縦者' : Gacha.RANK[r].n}${Gacha.RANK[r].rate}%`).join('　') + '。10連は「極」以上が1つ確定'; }
  function openG() { audio(); $('gx').hidden = false; $('app').inert = true; $('gxl').innerHTML = `<p>炉の口が開く。歯車を入れると、溶かしそこねた部品か、行き場のない操縦者が出てくる。</p>`; gx(); }
  function pull(n) {
    const c = n > 1 ? Gacha.TEN : Gacha.COST; if (st.gear < c) return; audio(); st.gear -= c; const A = n > 1 ? Gacha.ten(st) : [Gacha.draw(st)], my = ++reel; A.forEach(z => { if (z.back) st.gear += z.back; }); st.drawn += n; save(); $('gxg').textContent = `歯車 ${st.gear}`; // 結果は先に保存する
    $('g1').disabled = $('g10').disabled = true; const best = Math.max(...A.map(z => z.r)), box = $('gxl'); box.innerHTML = `<div class="fur" style="--c:${rk({ r: best })}"></div>`; noise(1, 500, .4); tone(60, 240 + best * 130, 1, 'sawtooth', .07);
    const wait = f => calm ? f() : setTimeout(() => my === reel && f(), 1000);
    wait(() => {
      box.innerHTML = `<div class="gr">${A.map((z, i) => `<div class="gc" style="--c:${rk(z)};--i:${i}"><canvas></canvas><b>${z.r === 4 ? S.PILOTS[z.p].name : P[z.t].name}</b><small>${z.back ? '歯車+' + z.back : z.r === 4 ? '新入り' : z.neu ? '初入手' : z.n + '個目'}</small></div>`).join('')}</div>`;
      box.querySelectorAll('canvas').forEach((c, i) => { const z = A[i]; z.r === 4 ? Pilots.show(c, z.p, 2, 1) : Mech.icon(c, z.t, 0, st.p); });
      A.forEach((z, i) => setTimeout(() => { if (my !== reel) return; noise(.06, 2400, .15); tone(240 + z.r * 160, 240 + z.r * 240, .12 + z.r * .06, 'triangle', .1); if (z.r === 3) chime(3); }, calm ? 0 : i * 110));
      const P4 = A.filter(z => z.r === 4 && z.neu), nx = () => { const z = P4.shift(); if (!z || my !== reel) { gx(); draw(); return; } const q = S.PILOTS[z.p], b = $('meet'); b.innerHTML = `<canvas></canvas><h2>${q.name}</h2><p>${q.age}歳　${q.job}</p><p>「${q.line}」</p><p class="k">得意 ${names(q.good)}</p><button class="btn go">迎える</button>`; Pilots.show(b.firstChild, z.p); b.hidden = false; chime(3); Music.drop(); noise(.7, 3000, .3); b.querySelector('button').onclick = () => { b.hidden = true; nx(); }; };
      setTimeout(nx, calm ? 0 : A.length * 110 + 350);
    });
  }
  $('ggo').onclick = openG; $('g1').onclick = () => pull(1); $('g10').onclick = () => pull(10); $('gxx').onclick = () => { reel++; $('meet').hidden = true; $('gx').hidden = true; $('app').inert = false; draw(); };
  const openEd = () => { audio(); $('ed').hidden = false; $('app').inert = true; sel = -1; cur = -1; draw(); };
  $('build').onclick = openEd; $('hgC').onclick = openEd; $('edx').onclick = () => { $('ed').hidden = true; $('app').inert = false; sel = -1; ghost = null; done(); };
  // 雛形
  $('tpl').onclick = () => { $('pickL').innerHTML = S.TEMPLATES.map((t, i) => { const lack = Gacha.lack(st, t.m), c = S.costOf(t.m), no = lack.length ? '足りない：' + lack.map(k => P[k].name).join('・') : c > cap() ? '今のコスト上限を超える' : ''; return `<button class="pc" data-t="${i}" ${no ? 'disabled' : ''}><canvas></canvas><span><b>${t.n}</b> コスト${c}<br>${no || '今の図面と入れ替える（「戻す」で取り消せる）'}</span></button>`; }).join(''); $('pickH').textContent = '雛形'; $('pickL').querySelectorAll('.pc').forEach((b, i) => { const [c, w, h] = [b.firstChild.getContext('2d'), 108, 108]; b.firstChild.width = w; b.firstChild.height = h; trimTo(c, S.TEMPLATES[i], w / 2, h - 6, w - 6, h - 12); }); $('pick').hidden = false; };

  $('tabs').onclick = e => { const b = e.target.closest('button'); if (b) { st.tab = +b.dataset.k; clank(); done(); } };
  $('slots').onclick = e => { const b = e.target.closest('button'); if (b) { useSlot(+b.dataset.s); clank(); done(); } };
  $('ran').onclick = e => { const b = e.target.closest('button'); if (b) { st.r = +b.dataset.r; $('hint').textContent = `間合い「${S.RANGES[st.r].n}」：${S.RANGES[st.r].d}`; clank(); done(); } };
  function pick() {
    $('pickH').textContent = '操縦者';
    $('pickL').innerHTML = S.PILOTS.map((p, i) => joined(i) ? `<button class="pc" data-p="${i}" aria-pressed="${st.p === i}"><canvas></canvas><span><b>${p.name}</b> ${p.age}歳 ${p.job}<br><i>得意</i> ${names(p.good)}${p.el ? '、' + S.RUNES[p.el].n + 'の刻印' : ''}<br><u>苦手</u> ${names(p.bad)}<br>${p.pas}<br>切り札「${p.ace}」：${p.aced}<br>今の機体との同調 ${S.syncOf(i, st.m)}%</span></button>` : '').join('') + (st.crew.length < 7 ? `<p style="margin:12px 4px 0">ほかに${7 - st.crew.length}人。ガチャで出会える</p>` : '');
    $('pickL').querySelectorAll('[data-p]').forEach(b => Pilots.show(b.firstChild, +b.dataset.p, 0, 1)); $('pick').hidden = false; $('app').inert = true;
  }
  const unpick = () => { $('pick').hidden = true; $('app').inert = !$('ed').hidden; };
  $('who').onclick = () => { audio(); pick(); }; $('pickX').onclick = unpick; $('pick').addEventListener('click', e => { if (e.target === $('pick')) unpick(); });
  $('pickL').onclick = e => { const b = e.target.closest('[data-p],[data-t]'); if (!b) return; if (b.dataset.t) { push(); const t = S.TEMPLATES[+b.dataset.t]; st.m = copyM(t.m); st.r = t.r; sel = -1; } else { st.p = +b.dataset.p; $('hint').textContent = `${S.PILOTS[st.p].name}「${S.PILOTS[st.p].line}」`; } chime(); unpick(); done(); };
  const sndUI = () => { $('snd').textContent = ['音 切', '効果音', '曲と音'][st.vol]; };
  $('snd').onclick = () => { st.vol = (st.vol + 2) % 3; audio(); Music.enable(st.vol === 2); if (st.vol === 2 && !Music.now) Music.play('lab'); sndUI(); save(); };
  $('edh').onclick = () => { msg = '空きをタップで設置、装甲はなぞる。部品はドラッグで移動、タップで設定'; edit(); };

  // ---- コード対戦 ----
  const VSNOTE = 'コストは120まで。同じ組み合わせなら、ほぼ同じ展開になる。';
  const vsMsg = t => $('codeMsg').textContent = t;
  $('copy').onclick = async () => {
    if (S.linked(st.m).size !== st.m.filter(Boolean).length) return vsMsg('未接続の部品を直してからコピーしてください。');
    if (S.costOf(st.m) > S.FREE_CAP) return vsMsg('コスト120以下にしてからコピーしてください。');
    const s = '【廃機闘技場】この魔導機を砕いてみろ #' + S.encode(mine());
    try { await navigator.clipboard.writeText(s); vsMsg('コピーしました。LINEなどに貼って送れます。'); } catch (e) { vsMsg('コピーできませんでした。手で控えるコード：' + S.encode(mine())); }
  };
  const setFoe = v => { st.foe = v; save(); draw(); vsMsg(!v ? VSNOTE : readCode(v) ? '読み込みました。送り出せます。' : 'コードを読み取れません。#の後ろまで全部貼ってください。'); };
  $('code').oninput = e => setFoe(e.target.value);
  $('mine').onclick = () => { $('code').value = S.encode(mine()); setFoe($('code').value); };

  // ---- 戦闘の再生 ----
  let B = null;
  function start() {
    audio(); const foe = foeOf(); if (!foe) return; st.tries++; save();
    B = { s: S.create(planck, mine(), foe, field().env), F: field(), fx: [], nums: [], shake: 0, stop: 0, slow: 0, acc: 0, last: 0, cam: { x: 0, w: 19 }, face: [-1, -1], cut: 0, speed: 1, intro: 1.1, endT: 0, flash: 0, smoke: 0, marks: [], pressed: false, muf: false };
    $('arena').hidden = false; $('res').hidden = true; $('ctl').hidden = false; $('press').hidden = true; $('spd').textContent = '2倍速';
    B.n0 = S.PILOTS[st.p].name; $('n0').textContent = B.n0; $('n1').textContent = B.F.foe; $('f1').hidden = foe.p < 0; $('cut').hidden = true; $('app').inert = true;
    Music.play(music()); noise(1, 260, .3); requestAnimationFrame(loop);
  }
  const puff = (x, y, r, col = '#1a1b1c', life = 1.3) => { if (B.fx.length < 300) B.fx.push({ k: 's', x: x + (Math.random() - .5) * .4, y, r: r * (.7 + Math.random() * .6), col, vy0: .8 + Math.random(), life, max: life }); };
  const HOT = [['#ffffff', '#fff0c0', '#ffc07a'], ['#fff2c4', '#ff9a3d', '#ff4a1c'], ['#ffffff', '#c4efff', '#5fb4ff'], ['#ffffff', '#fff6a8', '#ffd23a'], ['#ffffff', '#c8fff2', '#5fe0cc']];
  const spark = (x, y, n, v, r = .045, life = .55, el = 0) => { for (let i = 0; i < n && B.fx.length < 340; i++) { const a = Math.random() * 7, k = v * (.25 + Math.random()); B.fx.push({ k: 'p', x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k + 2.5, r: r * (.6 + Math.random()), col: HOT[el][i % 3], life: life * (.5 + Math.random()), max: life }); } };
  const glow = (x, y, r, life = .22, el = 0) => B.fx.push({ k: 'g', x, y, r, life, max: life, col: HOT[el || 4] });
  const sigil = (x, y, r, el = 0, life = .45) => B.fx.push({ k: 'c', x, y, r, life, max: life, col: Art.EL[el], n: el === 3 ? 5 : 6 });
  // 氷の破片、炎の舌
  const shard = (x, y, n) => { for (let i = 0; i < n && B.fx.length < 340; i++) { const a = Math.random() * 7, v = 3 + Math.random() * 7; B.fx.push({ k: 'i', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 3, a, va: (Math.random() - .5) * 16, r: .1 + Math.random() * .16, life: .8, max: .8 }); } };
  const flame = (x, y, r = .3) => { if (B.fx.length < 320) B.fx.push({ k: 'f', x: x + (Math.random() - .5) * .6, y, r: r * (.7 + Math.random() * .7), vy0: 1.6 + Math.random() * 1.6, life: .55, max: .55 }); };
  const kick = n => { if (!calm) B.shake = Math.max(B.shake, n); };
  function events() {
    for (const e of B.s.events) {
      if (e.k === 'hit') {
        if (e.by === 'burn') { if (Math.random() < .3) flame(e.x, e.y, .26); continue; }
        const slow = e.by === 'D' || e.by === 'press', q = B.nums.find(n => !n.txt && n.by === e.by && n.side === e.side && n.life > .4 && Math.hypot(n.x - e.x, n.y - e.y) < 1.6);
        if (q) { q.n += e.n; if (!slow) q.life = .8; } else B.nums.push({ x: e.x, y: e.y + .4, n: e.n, by: e.by, side: e.side, life: .8 });
        if (slow) { if (Math.random() < .5) spark(e.x, e.y, 3, 10, .035, .35, e.el); if (e.el === 1 && Math.random() < .35) flame(e.x, e.y); if (e.el === 2 && Math.random() < .2) shard(e.x, e.y, 2); if (e.by === 'D' && Math.random() < .07) sigil(e.x, e.y, .9, e.el, .35); if (Math.random() < .08) puff(e.x, e.y, .3, '#3a3a3a', .7); kick(.05); if (Math.random() < .2) { noise(.09, 2600, .12); tone(92, 80, .08, 'sawtooth', .05); } }
        else if (e.n > 12) { spark(e.x, e.y, 16, 12, .045, .55, e.el); glow(e.x, e.y, 1.3, .22, e.el); if (e.el === 1) for (let i = 0; i < 9; i++) flame(e.x, e.y, .45); if (e.el === 2) { shard(e.x, e.y, 13); chime(2); } kick(.2); B.stop = Math.max(B.stop, .04); noise(.16, 900, .4); tone(130, 60, .16, 'triangle', .2); }
      }
      if (e.k === 'break' && isHull(e.t)) { const n = B.fx.filter(f => f.k === 'd').length; if (n < 40) B.fx.push({ k: 'd', t: e.t, d: e.d, side: e.side, x: e.x, y: e.y, vx: (Math.random() - .5) * 9, vy: 3 + Math.random() * 5, a: 0, va: (Math.random() - .5) * 16, life: 1.4, max: 1.4 }); spark(e.x, e.y, 6, 9, .04, .5); kick(.12); if (!e.fell) { noise(.14, 1500, .22); B.stop = Math.max(B.stop, .012); } }
      else if (e.k === 'break') { B.fx.push({ k: 'd', t: e.t, d: e.d, side: e.side, x: e.x, y: e.y, vx: (Math.random() - .5) * 7, vy: 4 + Math.random() * 4, a: 0, va: (Math.random() - .5) * 11, life: 2.2, max: 2.2 }); spark(e.x, e.y, 24, 11, .05, .8); glow(e.x, e.y, 1.6); for (let i = 0; i < 4; i++) puff(e.x, e.y, .55); kick(.35); B.stop = Math.max(B.stop, .08); noise(.4, 620, .55); tone(88, 34, .35, 'square', .1);
        if (!e.fell) B.marks.push({ at: B.s.t, side: e.side, t: e.t });
        if (e.t === 'C') { spark(e.x, e.y, 120, 19, .06, 1.5, 4); glow(e.x, e.y, 7, .9); sigil(e.x, e.y, 5, 0, 1.4); sigil(e.x, e.y, 2.6, 3, 1); shard(e.x, e.y, 26); [523, 784, 1047, 1568].forEach((f, i) => tone(f, f, 1.6, 'sine', .07, i * .07)); for (let i = 0; i < 5; i++) puff(e.x + (Math.random() - .5) * 3, e.y + Math.random(), .8, '#151515', 1.9); kick(1); B.stop = .22; if (!calm) B.flash = .35; noise(1.8, 380, .9); tone(70, 20, 1.6, 'sawtooth', .2); } }
      if (e.k === 'ace') { const A = S.PILOTS[e.pi]; B.cut = calm ? .6 : 1.25; $('cut').className = e.side ? 'e' : ''; $('cut').innerHTML = `<canvas></canvas><div><b>${A.ace}</b>${A.line}</div>`; Pilots.show($('cut').firstChild, e.pi); $('cut').hidden = false; sigil(e.x, e.y, 4, e.side ? 1 : 0, 1.2); glow(e.x, e.y, 4, .6); chime(3); noise(.6, 3000, .3); }
      if (e.k === 'stag') { B.nums.push({ x: e.x, y: e.y + 1.6, n: 0, txt: '体勢崩し', side: e.side, life: 1.1 }); sigil(e.x, e.y, 2.6, 3, .6); shard(e.x, e.y, 10); kick(.5); B.stop = Math.max(B.stop, .12); noise(.4, 1200, .6); tone(520, 90, .4, 'sawtooth', .12); if (e.side) Music.drop(); else Music.open(1, .06); }
      if (e.k === 'beam') { B.fx.push({ k: 'b', x: e.x, y: e.y, x2: e.x2, y2: e.y2, el: e.el, life: .34, max: .34 }); sigil(e.x, e.y, 1.3, e.el, .5); glow(e.x2, e.y2, 1.8, .3, e.el); spark(e.x2, e.y2, 18, 11, .045, .5, e.el || 4); kick(.2); tone(1500, 260, .4, 'sawtooth', .06); }
      if (e.k === 'chain') { B.fx.push({ k: 'h', x: e.x, y: e.y, x2: e.x2, y2: e.y2, life: .45, max: .45 }); spark(e.x2, e.y2, 10, 8); noise(.25, 2400, .35); tone(300, 900, .16, 'square', .05); }
      if (e.k === 'nova') { sigil(e.x, e.y, 4.2, 0, .6); sigil(e.x, e.y, 2.4, 3, .5); glow(e.x, e.y, 4, .3); kick(.6); B.stop = Math.max(B.stop, .08); noise(.6, 800, .7); tone(180, 40, .5, 'sine', .25); }
      if (e.k === 'dash') { for (let i = 0; i < 10; i++) spark(e.x, e.y, 1, 6, .07, .5, 4); sigil(e.x, e.y, 1.2, 0, .3); noise(.18, 3600, .3); }
      if (e.k === 'arc') { if (e.n > 8 || Math.random() < .25) { B.fx.push({ k: 'z', x: e.x, y: e.y, x2: e.x2, y2: e.y2, life: .22, max: .22 }); glow(e.x2, e.y2, .8, .15, 3); if (e.n > 8) noise(.12, 6000, .3); } }
      if (e.k === 'shatter') { sigil(e.x, e.y, 2.6, 0, .7); shard(e.x, e.y, 18); glow(e.x, e.y, 2.6, .4); chime(3); noise(.4, 5000, .3); }
      if (e.k === 'ward' && Math.random() < .5) { sigil(e.x, e.y, .8, 0, .25); glow(e.x, e.y, .7, .15); if (Math.random() < .4) tone(1200, 1500, .08, 'sine', .04); }
      if (e.k === 'blast') { sigil(e.x, e.y, 3.2, 1, .8); spark(e.x, e.y, 60, 18, .06, 1); glow(e.x, e.y, 5, .5); for (let i = 0; i < 9; i++) puff(e.x + (Math.random() - .5) * 1.6, e.y, .9, '#151515', 1.8); kick(.8); B.stop = Math.max(B.stop, .12); noise(1, 420, .8); tone(75, 24, .9, 'sawtooth', .16); }
      if (e.k === 'fire' && e.w === 'V') { glow(e.x, e.y, .7, .08, e.el); if (Math.random() < .5) noise(.05, 3800, .14); tone(620, 300, .05, 'triangle', .05); }
      else if (e.k === 'fire') { spark(e.x, e.y, 9, 8, .045, .35, e.el || 4); glow(e.x, e.y, 1.5, .18, e.el); sigil(e.x, e.y, 1.05, e.el, .4); tone(880, 240, .28, 'sine', .12); kick(.16); noise(.22, 1500, .45); tone(170, 42, .18, 'square', .1); }
      if (e.k === 'boom' && e.w === 'I') { spark(e.x, e.y, 34, 13, .055, .7, e.el || 4); glow(e.x, e.y, 3.2, .4, e.el); sigil(e.x, e.y, 1.8, e.el, .5); kick(.4); noise(.4, 600, .6); }
      else if (e.k === 'boom' && 'VN'.includes(e.w)) spark(e.x, e.y, 4, 7, .035, .25, e.el || 4);
      else if (e.k === 'boom') { spark(e.x, e.y, 14, 10, .045, .5, e.el || 4); glow(e.x, e.y, 1.7, .25, e.el); }
      if (e.k === 'smash') { glow(e.x, e.y, 2, .22, e.el); sigil(e.x, e.y, 1.7, e.el, .5); kick(.45); B.stop = Math.max(B.stop, .1); tone(62, 26, .4, 'square', .2); }
      if (e.k === 'kick') { spark(e.x, e.y, 9, 7, .045, .5, e.el || 4); sigil(e.x, e.y, .9, e.el, .35); noise(.12, 500, .4); tone(78, 40, .16, 'square', .14); }
      if (e.k === 'end') { Music.end(B.s.winner === 0); B.endT = 2; B.slow = calm ? 0 : 1.2; }
    }
    B.s.events.length = 0;
    if (B.s.t > S.PRESS && !B.pressed) { B.pressed = true; $('press').hidden = false; setTimeout(() => $('press').hidden = true, 1800); noise(1.6, 200, .5); tone(40, 36, 1.6, 'sawtooth', .12); }
  }
  function loop(ts) {
    if (!B) return; const dt = Math.min(.05, B.last ? (ts - B.last) / 1000 : 0); B.last = ts;
    if (B.intro > 0) B.intro -= dt;
    else if (B.cut > 0) { B.cut -= dt; if (B.cut <= 0) $('cut').hidden = true; } else if (B.stop > 0) B.stop -= dt;
    else if (!B.s.over) { B.acc += dt * B.speed; while (B.acc >= 1 / 60 && !B.s.over && B.stop <= 0 && B.cut <= 0) { B.acc -= 1 / 60; B.s.step(); events(); } }
    const fd = B.slow > 0 ? dt * .35 : dt; B.slow -= dt; B.shake = Math.max(0, B.shake - dt * 1.8); B.flash = Math.max(0, B.flash - dt * 1.6);
    for (const p of B.fx) { p.life -= fd; if (p.vy0) { p.y += p.vy0 * fd; p.r += fd * (p.k === 's' ? .5 : -.35); } if (p.vx !== undefined) { p.x += p.vx * fd; p.y += p.vy * fd; p.vy -= 20 * fd; if (p.y < .15) { p.y = .15; p.vy *= -.4; p.vx *= .7; } if (p.va) p.a += p.va * fd; } }
    B.fx = B.fx.filter(p => p.life > 0); for (const n of B.nums) { n.life -= fd; n.y += fd * 1.4; } B.nums = B.nums.filter(n => n.life > 0);
    B.smoke -= fd; if (B.smoke <= 0) { B.smoke = .12; for (const sd of B.s.sides) for (const q of sd.parts) if (q.alive && q.hp < q.max * .4 && Math.random() < .5) { const p = B.s.pos(q); spark(p.x, p.y, 1, 2, .05, .9, 4); } }
    if (!B.s.over) { const A = B.s.sides, l = Math.min(A[0].core.hp / A[0].core.max, A[1].core.hp / A[1].core.max); if (A[1].stag <= 0) Music.level(B.s.t < 3 ? 0 : l < .35 ? 3 : l < .8 || B.s.t > 9 ? 2 : 1); const mf = A[0].stag > 0; if (B.muf && !mf) Music.open(0, .35); B.muf = mf; }
    paint(dt);
    if (B.endT > 0 && (B.endT -= dt) <= 0) result();
    requestAnimationFrame(loop);
  }
  function paint(dt) {
    const s = B.s, F = B.F, [c, w, h] = Art.fit($('cv'), Math.min(2, devicePixelRatio || 1)), a = s.sides[0].body.getWorldCenter(), b = s.sides[1].body.getWorldCenter();
    const tx = (a.x + b.x) / 2, tw = Math.max(8.4, Math.abs(a.x - b.x) + 5.6), k = Math.min(1, dt * 4); B.cam.x += (tx - B.cam.x) * k; B.cam.w += (tw - B.cam.w) * k;
    const sc = Math.min(w / B.cam.w, h / 9), y0 = h * (w > h ? .8 : .66), j = B.shake * sc * .4;
    c.save(); c.translate((Math.random() - .5) * j, (Math.random() - .5) * j);
    Art.scene(c, w, h, F.kind, B.cam.x, y0, sc, s.t);
    const X = x => w / 2 + (x - B.cam.x) * sc, Y = y => y0 - y * sc;
    for (const e of [-1, 1]) { // 檻の格子と光の封印
      const x = X(e * s.half); c.save(); c.translate(x, 0); c.scale(e, 1); c.fillStyle = '#04141acc'; c.fillRect(0, 0, w + 900, y0); c.fillStyle = Art.GOLD; c.fillRect(.02 * sc, 0, .09 * sc, y0);
      for (let i = 1; i < 12; i++) { c.globalAlpha = .5; c.fillRect(i * .55 * sc, 0, .06 * sc, y0); } c.globalAlpha = 1; for (let y = y0 - 1.6 * sc; y > 0; y -= 3 * sc) { c.save(); c.translate(1.3 * sc, y); c.scale(.95 * sc, .95 * sc); Art.circle(c, '#9cc4bf', s.t * .6, 6, s.t > S.PRESS ? .95 : .4); c.restore(); } c.restore(); }
    if (s.env.bump) { c.beginPath(); [[-1.6, 0], [-.5, s.env.bump], [.5, s.env.bump], [1.6, 0]].forEach((p, i) => i ? c.lineTo(X(p[0]), Y(p[1])) : c.moveTo(X(p[0]), Y(p[1]))); c.fillStyle = '#4a2a3a'; c.fill(); c.lineWidth = 2; c.strokeStyle = Art.GOLD; c.stroke(); }
    if (s.env.wind) { c.strokeStyle = F.kind === 1 ? '#ffffffb0' : '#ffffff55'; c.lineWidth = F.kind === 1 ? 2 : 1; c.beginPath(); for (let i = 0; i < 34; i++) { const x = w - ((s.t * 620 + i * 173) % (w + 160)), y = (i * 71) % y0; c.moveTo(x, y); c.lineTo(x + (F.kind === 1 ? 7 : 60), y - 3); } c.stroke(); }
    for (const sd of s.sides) { const p = sd.body.getWorldCenter(); c.fillStyle = '#00000050'; c.beginPath(); c.ellipse(X(p.x), y0 + .13 * sc, 2 * sc, .16 * sc, 0, 0, 7); c.fill(); }
    for (const sd of s.sides) {
      const ps = sd.parts.filter(q => q.alive), foe = s.sides[1 - sd.side];
      for (const q of ps) if (q.t === 'M' && q.act) { const p = s.pos(q), f = foe.body.getWorldCenter(); c.strokeStyle = '#d7a6ffaa'; c.lineWidth = 1.5; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(X(p.x), Y(p.y)); for (let n = 1; n < 6; n++) c.lineTo(X(p.x + (f.x - p.x) * n / 5) + (Math.random() - .5) * .35 * sc, Y(p.y + (f.y - p.y) * n / 5) + (Math.random() - .5) * .35 * sc); c.stroke(); } }
      // 装甲は壊れた時だけ描き直し、動く部品はその上に1つずつ
      const nh = ps.filter(q => isHull(q.t)).length, u = sc * S.U / 10, L = sd.pi, bp = sd.body.getPosition(); if (sd.nh !== nh) { sd.nh = nh; const live = new Set(ps.map(q => q.i)); sd.hull = Mech.hull(sd.m, L, i => live.has(i)); }
      c.save(); c.translate(X(bp.x), Y(bp.y)); c.rotate(-sd.body.getAngle()); c.scale(sd.f * u, u); c.imageSmoothingEnabled = u < 1; const mv = ps.filter(q => !isHull(q.t)).sort((a, b) => Mech.order(a) - Mech.order(b));
      const one = q => { const A = q.act, on = q.on !== false && sd.stag <= 0, T = Math.floor(s.t * 12), f = { D: A > .2 ? Math.floor(s.t * 24) % 4 : 0, H: A > .1 ? 1 : 0, S: Math.round(A * 3), K: A > .6 ? 2 : A > .2 ? 1 : 0, b: Math.round(A * 3), N: A > .3 ? 1 : 0, V: T % 2 * (A > .1), T: A > .3 ? 1 : 0, P: A > .1 ? 1 : 0, I: Math.round(A * 2), Y: Math.round(A * 3), E: A > .1 ? 1 : 0, c: A > .2 ? 1 : 0, G: on ? T % 4 : 0, R: on && A ? 1 + T % 3 : 0, L: on ? 1 + T % 3 : 0, Q: A > .1 ? 1 : 0, J: T % 2, O: (T >> 2) % 4, a: Math.floor(((q.walk || 0) * 3.4 % 4 + 4) % 4) }[q.t] || 0, x = (q.cx - 6) * 10, y = (q.cy - sd.low) * 10; Mech.put(c, q, x, y, L, { f, pilot: L, aim: 'KVNTYb'.includes(q.t) ? q.aim : 0, rot: q.t === 'W' || q.t === 'Z' ? -(q.body.getAngle() - sd.body.getAngle()) * sd.f : undefined }); };
      mv.filter(q => Mech.order(q) < 0).forEach(one); c.drawImage(sd.hull, -70, -sd.low * 10 - 10); mv.filter(q => Mech.order(q) >= 0).forEach(one);
      for (const q of ps) { const x = (q.cx - 6) * 10, y = (q.cy - sd.low) * 10, w = S.size(q)[0] * 5, h = S.size(q)[1] * 5; if (q.hit > .6) { c.globalAlpha = (q.hit - .6) * 1.1; c.fillStyle = '#ffe2b8'; c.fillRect(x - w, y - h, w * 2, h * 2); } if (q.hp < q.max * .5) { c.globalAlpha = .75; c.fillStyle = '#0d0e12'; c.fillRect(x - w * .5, y - h * .2, w * .7, 1.5); c.fillRect(x, y - h * .2, 1.5, h * .8); c.fillStyle = '#ff8b3d'; c.fillRect(x - w * .2, y + h * .3, 1.5, 1.5); } if (q.burn > 2 && Math.random() < .06) { const p = s.pos(q); flame(p.x, p.y, .28); } }
      if (sd.stag > 0 || sd.chill > 0) { c.globalAlpha = sd.stag > 0 ? .22 + Math.sin(s.t * 40) * .14 : Math.min(.4, sd.chill * .45); c.fillStyle = sd.stag > 0 ? '#ffe873' : '#bdeaff'; for (const q of ps) if (isHull(q.t) || q.t === 'C') { const [w, h] = S.size(q); c.fillRect((q.cx - 6 - w / 2) * 10, (q.cy - sd.low - h / 2) * 10, w * 10, h * 10); } }
      c.restore();
    }
    for (const sd of s.sides) for (const q of sd.parts) if (q.alive && q.t === 'B' && q.on && q.pool > 0) { const p = s.pos(q); c.save(); c.translate(X(p.x), Y(p.y)); c.scale(2.3 * sc, 2.3 * sc); const g = c.createRadialGradient(0, 0, .5, 0, 0, 1), k = Art.SIDE[sd.side].glow; g.addColorStop(0, k + '00'); g.addColorStop(1, k + '44'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); Art.circle(c, k, s.t * .5, 6, .25 + q.act * .6 * q.pool / 150); c.restore(); }
    for (const sd of s.sides) for (const q of sd.parts) if (q.alive && q.t === 'c' && q.on && !(q.off > 0) && s.dist > 4) { const p = s.pos(q); c.save(); c.translate(X(p.x), Y(p.y)); c.rotate(s.t * .4); c.strokeStyle = Art.SIDE[sd.side].glow; c.globalAlpha = .28 + q.act * .5; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 7; i++) { const a = i * Math.PI / 3; c.lineTo(Math.cos(a) * 3 * sc, Math.sin(a) * 3 * sc); } c.stroke(); c.restore(); }
    for (const sd of s.sides) { const u = sd.parts.find(q => q.alive && q.t === 'U' && q.on), z = s.sides[1 - sd.side].core; if (u && z.alive) { const p = s.pos(z); c.save(); c.translate(X(p.x), Y(p.y)); c.rotate(s.t); c.strokeStyle = Art.SIDE[sd.side].glow; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(0, 0, .95 * sc, i * 1.57 + .3, i * 1.57 + 1.1); c.stroke(); } c.restore(); } }
    for (const q of s.shots) { const col = Art.EL[q.e || 0];
      if (q.w === 'V' || q.w === 'N') { c.strokeStyle = col; c.lineWidth = .11 * sc; c.lineCap = 'round'; c.beginPath(); c.moveTo(X(q.x - q.vx * .02), Y(q.y - q.vy * .02)); c.lineTo(X(q.x), Y(q.y)); c.stroke(); c.lineCap = 'butt'; continue; }
      if (q.w === 'I') { c.fillStyle = Art.INK; c.beginPath(); c.arc(X(q.x), Y(q.y), .3 * sc, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(X(q.x), Y(q.y), .2 * sc, 0, 7); c.fill(); if (Math.random() < .6) spark(q.x, q.y, 1, 1.5, .06, .5, q.e || 4); continue; }
      if (Math.random() < .7) spark(q.x, q.y, 1, 1.5, .06, .4, q.e || 4); c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; for (const [r, a] of [[.42, .25], [.24, .5], [.1, 1]]) { c.globalAlpha = a; c.strokeStyle = r < .2 ? '#fff' : col; c.lineWidth = r * sc; c.beginPath(); c.moveTo(X(q.x - q.vx * .04), Y(q.y - q.vy * .04)); c.lineTo(X(q.x), Y(q.y)); c.stroke(); } c.restore(); }
    if (F.kind === 3) Art.water(c, w, y0, sc, s.t);
    for (const p of B.fx) {
      const f = Math.min(1, p.life / p.max);
      if (p.k === 's') { const x = X(p.x), y = Y(p.y), r = p.r * sc * 1.25, q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, p.col); q.addColorStop(.45, p.col + 'aa'); q.addColorStop(1, p.col + '00'); c.globalAlpha = f * f * .5; c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; }
      if (p.k === 'd') { c.save(); c.globalAlpha = Math.min(1, f * 4); c.translate(X(p.x), Y(Math.max(.4, p.y))); c.rotate(p.a); const u = sc * S.U / 10; c.scale(u, u); Mech.put(c, { t: p.t, d: 0, e: 0 }, 0, 0, s.sides[p.side].pi); c.restore(); }
      if (p.k === 'i') { c.save(); c.globalAlpha = f; c.translate(X(p.x), Y(p.y)); c.rotate(p.a); const r = p.r * sc; c.beginPath(); c.moveTo(-r, 0); c.lineTo(0, -r * .4); c.lineTo(r * 1.3, 0); c.lineTo(0, r * .4); c.fillStyle = '#d4f5ff'; c.fill(); c.restore(); }
    }
    c.globalCompositeOperation = 'lighter';
    for (const p of B.fx) {
      const f = p.life / p.max;
      if (p.k === 'p') { c.strokeStyle = p.col; c.globalAlpha = Math.min(1, f * 1.6); c.lineWidth = Math.max(1, p.r * sc); c.beginPath(); c.moveTo(X(p.x), Y(p.y)); c.lineTo(X(p.x - p.vx * .035), Y(p.y - p.vy * .035)); c.stroke(); }
      if (p.k === 'c') { c.save(); c.translate(X(p.x), Y(p.y)); const r = p.r * sc * (1.15 - f * .45); c.scale(r, r); Art.circle(c, p.col, (1 - f) * 2.4, p.n, Math.min(1, f * 1.5)); c.restore(); }
      if (p.k === 'f') { const x = X(p.x), y = Y(p.y), r = Math.max(.02, p.r) * sc; c.globalAlpha = f * .8; c.fillStyle = f > .6 ? '#ffd86a' : f > .3 ? '#ff7a2a' : '#c22a1a'; c.beginPath(); c.moveTo(x, y - r * 1.9); c.quadraticCurveTo(x + r, y - r * .3, x, y + r * .7); c.quadraticCurveTo(x - r, y - r * .3, x, y - r * 1.9); c.fill(); }
      if (p.k === 'b') { for (const [l, k, a] of [[.9, Art.EL[p.el || 0], .3], [.45, Art.EL[p.el || 0], .7], [.16, '#fff', 1]]) { c.globalAlpha = a * f; c.strokeStyle = k; c.lineWidth = l * sc * (.4 + f * .6); c.beginPath(); c.moveTo(X(p.x), Y(p.y)); c.lineTo(X(p.x2), Y(p.y2)); c.stroke(); } }
      if (p.k === 'h') { c.globalAlpha = Math.min(1, f * 2); c.strokeStyle = '#f6e3a6'; c.lineWidth = .13 * sc; c.setLineDash([.22 * sc, .12 * sc]); c.beginPath(); c.moveTo(X(p.x), Y(p.y)); c.lineTo(X(p.x2), Y(p.y2)); c.stroke(); c.setLineDash([]); }
      if (p.k === 'z') { for (const [l, k] of [[.16, '#ffd23a'], [.05, '#fff']]) { c.globalAlpha = f; c.strokeStyle = k; c.lineWidth = l * sc; c.beginPath(); c.moveTo(X(p.x), Y(p.y)); for (let i = 1; i < 5; i++) c.lineTo(X(p.x + (p.x2 - p.x) * i / 5) + (Math.random() - .5) * .4 * sc, Y(p.y + (p.y2 - p.y) * i / 5) + (Math.random() - .5) * .4 * sc); c.lineTo(X(p.x2), Y(p.y2)); c.stroke(); } }
      if (p.k === 'g') { const x = X(p.x), y = Y(p.y), r = p.r * sc, q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, p.col[0]); q.addColorStop(.3, p.col[1] + '99'); q.addColorStop(1, p.col[2] + '00'); c.globalAlpha = f; c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); }
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.textAlign = 'center';
    for (const n of B.nums) { const v = n.txt || Math.round(n.n); if (!n.txt && v < 8) continue; c.globalAlpha = Math.min(1, n.life * 3); c.font = `400 ${n.txt ? 24 : Math.min(34, 15 + v * .16)}px DotGothic16,monospace`; c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = '#0d0e0fcc'; c.strokeText(v, X(n.x), Y(n.y)); c.fillStyle = n.side ? '#fff' : '#ff9a8c'; c.fillText(v, X(n.x), Y(n.y)); c.globalAlpha = 1; }
    c.restore();
    if (B.flash) { c.globalAlpha = B.flash; c.fillStyle = '#ffe6c4'; c.fillRect(0, 0, w, h); c.globalAlpha = 1; }
    s.sides.forEach((d, i) => { $('b' + i).style.width = Math.max(0, d.core.hp / d.core.max * 100) + '%'; $('p' + i).style.width = Math.min(1, d.eff) * 100 + '%'; const sb = $('s' + i); sb.className = d.stag > 0 ? 'st x' : 'st'; sb.firstChild.style.width = (d.stag > 0 ? 100 : d.imp / d.impMax * 100) + '%'; if (d.pi >= 0) { const md = d.stag > 0 || !d.core.alive || d.core.hit > .3 ? 1 : s.over && s.winner === i ? 2 : 0; if (md !== B.face[i]) { B.face[i] = md; Pilots.show($('f' + i), d.pi, md, 1); } } });
    s.sides.forEach((d, i) => { const w = d.parts.find(q => q.t === 'c' && q.alive), t = [d.air && '浮遊', w && (w.off > 0 ? '矢避け切れ' : '矢避け')].filter(Boolean).join('・'); if (B['g' + i] !== t) { B['g' + i] = t; $('t' + i).textContent = t; } });
    $('clock').textContent = Math.floor(s.t);
  }

  // ---- 結果と敗因 ----
  const SRC = { b: '主砲', N: '散弾筒', Y: '鎖鉤', E: '衝波', V: '連弩', T: '光条杖', P: '追尾矢', I: '曲射臼', ace: '切り札', D: '螺旋角', K: '魔弾砲', H: '戦槌', S: '聖杭', ram: '衝突', press: '檻の圧迫', blast: '魔力炉の爆発', burn: '延焼', arc: '伝雷' };
  function report(s) {
    const [me, foe] = s.sides, out = [], sum = o => Object.values(o).reduce((a, b) => a + b, 0), rank = o => Object.entries(o).sort((a, b) => b[1] - a[1]);
    const line = o => rank(o).slice(0, 3).map(([k, v]) => `${SRC[k]}${Math.round(v)}`).join('、') || 'なし', ef = me.effSum / Math.max(1, me.effN);
    out.push(`与えた損傷 ${Math.round(sum(me.dmg))}（${line(me.dmg)}）`, `受けた損傷 ${Math.round(sum(foe.dmg))}（${line(foe.dmg)}）`);
    if (me.shot) out.push(`射撃${me.shot}発、命中${Math.round(me.hits / me.shot * 100)}%。平均距離${(s.distSum / s.n).toFixed(1)}`);
    if (me.stags + foe.stags) out.push(`体勢崩し：与えた${foe.stags}回、受けた${me.stags}回`);
    if (me.stags === 0 && s.winner !== 0 && foe.stags === 0) out.push('敵の体勢を一度も崩せていない。衝撃の強い武器を混ぜる');
    if (ef < .8) out.push(`魔力不足や凍結で平均出力${Math.round(ef * 100)}%。作動条件で時間をずらすか、魔力炉を足す`);
    if (me.flipped > 1.5) out.push(`${me.flipped.toFixed(1)}秒転倒していた。重心が高いか、支えが狭い`);
    if (me.ward > 5) out.push(`矢避けが${Math.round(me.ward)}の射撃を防いだ`); if (foe.ward > 40) out.push(`相手の矢避けに${Math.round(foe.ward)}防がれた。近接で叩くと4秒消える`);
    if (me.airT > 3) out.push(`浮遊していた時間 ${me.airT.toFixed(0)}秒`);
    if (me.saved > 5) out.push(`結界が${Math.round(me.saved)}の損傷を防いだ`);
    const n = me.lost.filter(q => q.fell && !isHull(q.t)).length, l = me.lost.find(q => !q.fell && !isHull(q.t));
    if (n > 1) out.push(`接続が切れて${n}個が脱落。一点だけでつないだ箇所がある`); else if (l && s.winner !== 0) out.push(`${l.at.toFixed(1)}秒、最初に${P[l.t].name}を失った`);
    if (s.winner !== 0 && s.t > S.PRESS && (me.dmg.press || 0) > sum(me.dmg) * .4) out.push('檻が閉じるまで決め手がなかった');
    if (s.timeup) out.push('時間切れ。残り耐久で判定');
    return out.slice(0, 7);
  }
  // 魔核の残量の推移。縦線は部品を失った瞬間
  function graph(s, marks) {
    const [c, w, h] = Art.fit($('gr')), L = 4, R = w - 4, top = 16, bot = h - 18, T = Math.max(1, s.t), X = t => L + (R - L) * t / T, Y = v => bot - (bot - top) * Math.max(0, v);
    c.fillStyle = '#15181b'; c.fillRect(0, 0, w, h); c.font = '400 13px DotGothic16,monospace'; c.fillStyle = '#a9bfb8'; c.textAlign = 'left'; c.fillText('魔核の残量', L + 2, 13); c.textAlign = 'right'; c.fillText(`${s.t.toFixed(1)}秒`, R, h - 4); c.textAlign = 'left'; c.fillText('0', L, h - 4);
    if (s.t > S.PRESS) { c.fillStyle = '#ffffff14'; c.fillRect(X(S.PRESS), top, R - X(S.PRESS), bot - top); if (R - X(S.PRESS) > 80) { c.fillStyle = '#a9bfb8'; c.fillText('檻', X(S.PRESS) + 4, h - 4); } }
    const col = ['#9cc4bf', '#ff8f78'];
    for (const m of marks) { c.strokeStyle = col[m.side] + '88'; c.lineWidth = 1; c.beginPath(); c.moveTo(X(m.at), m.side ? bot - 12 : bot - 26); c.lineTo(X(m.at), m.side ? bot : bot - 14); c.stroke(); }
    [0, 1].forEach(i => s.log.forEach((v, n) => { if (v[2 + i]) { c.fillStyle = col[i] + '40'; c.fillRect(X(n / 5), top, Math.max(1, X(.2) - X(0) + .5), bot - top); } }));
    [1, 0].forEach(i => { c.strokeStyle = col[i]; c.lineWidth = 2.5; c.beginPath(); s.log.forEach((v, n) => { const x = X(Math.min(T, n / 5)), y = Y(v[i]); n ? c.lineTo(x, y) : c.moveTo(x, y); }); c.lineTo(R, Y(s.sides[i].core.hp / s.sides[i].core.max)); c.stroke(); });
    c.textAlign = 'right'; c.fillStyle = col[0]; c.fillText('自機', R - 34, 13); c.fillStyle = col[1]; c.fillText('相手', R, 13);
  }
  function result() {
    const s = B.s, win = s.winner === 0, vs = isVS(), cost = S.costOf(st.m), k = st.tab; let goals = '', fresh = '', end = '';
    if (!vs) {
      const F = S.STAGES[k], got = win ? 1 | (cost <= F.par ? 2 : 0) | (s.t <= F.fast ? 4 : 0) : 0;
      const add = (got & ~st.stars[k]), first = win && !st.won[k]; let pay = win ? 80 : 40; if (first) { st.won[k] = 1; pay = k ? 500 : 900; } pay += [2, 4].filter(b => add & b).length * 100; st.gear += pay; fresh = `歯車+${pay}` + (first ? k ? '（初勝利）' : '。ちょうど10連1回分。ガチャで部品と仲間を増やせる' : ''); if (first) { if (k === 7) end = '零号の魔核が、静かに消える。胸板の裏に、あなたの字で「まだ飛べる」と刻まれていた。'; }
      st.stars[k] |= got; if (win && (!st.best[k] || s.t < st.best[k])) st.best[k] = +s.t.toFixed(1);
      goals = '<ul class="g">' + [[1, '勝利'], [2, `コスト${F.par}以下（${cost}）`], [4, `${F.fast}秒以内（${s.t.toFixed(1)}）`]].map(([b, t]) => `<li class="${got & b ? 'y' : ''}">${t}</li>`).join('') + (st.best[k] ? `<span>最速${st.best[k]}秒</span>` : '') + '</ul>';
    }
    else { st.gear += 20; fresh = '歯車+20'; }
    save(); draw();
    const Me = S.PILOTS[st.p]; let say; if (win) say = `<h2>魔核を砕いた</h2><p>${Me.name}「${Me.win}」</p>`; else { const n = st.dead[st.p] = (st.dead[st.p] || 0) + 1, D = Death.death(s, st.p, Me.name); say = `<h2>死因　${D.cause}</h2><p>${Me.name}、${Me.age}歳。${s.winner < 0 ? '相討ち。' : ''}${n > 1 ? `これで${n}度目の死。` : '初めての死。'}</p></div></div><p class="die">${D.text.join('<br>')}</p><div><div>`; save(); }
    $('res').innerHTML = `<div class="say${win ? '' : ' dead'}"><canvas></canvas><div>${say}</div></div>${goals}${end ? `<p>${end}</p>` : ''}${fresh ? `<p class="new">${esc(fresh)}</p>` : ''}<canvas id="gr" role="img" aria-label="魔核の残量の推移"></canvas><ul>${report(s).map(r => `<li>${esc(r)}</li>`).join('')}</ul><div class="row"><button class="btn" id="again">見直す</button>${win && !vs && k < 7 ? '<button class="btn" id="next">次の相手</button>' : ''}<button class="btn go" id="fix">組み直す</button></div>`;
    $('res').hidden = false; $('ctl').hidden = true; graph(s, B.marks); Pilots.show($('res').querySelector('.say canvas'), st.p, win ? 2 : 1, 1);
    if (win) { [294, 370, 440, 587].forEach((f, i) => tone(f, f, 1.5, 'sine', .08, i * .11)); } else { tone(73, 55, 1.6, 'triangle', .2); }
    $('again').onclick = start2; $('fix').onclick = close; const n = $('next'); if (n) n.onclick = () => { st.tab++; save(); close(); }; $('fix').focus({ preventScroll: true });
  }
  const start2 = () => { B = null; requestAnimationFrame(start); };
  function close() { B = null; Music.open(0); Music.play('lab'); $('arena').hidden = true; $('app').inert = false; sel = -1; draw(); }
  $('fight').onclick = () => { audio(); save(); start(); }; $('quit').onclick = close;
  $('spd').onclick = () => { if (B) { B.speed = B.speed === 1 ? 2 : 1; $('spd').textContent = B.speed === 1 ? '2倍速' : '等速'; } };

  function intro() {
    if (st.seen === 4) return; $('intro').hidden = false; $('app').inert = true; const [c, w, h] = Art.fit($('inC')), y0 = h * .52; Art.scene(c, w, h, 0, 0, y0, Math.min(w / 9, 60)); trimTo(c, S.STAGES[7].f, w / 2, y0 + 4, w * .9, h * .4);
    $('begin').onclick = () => { st.seen = 4; audio(); clank(); $('intro').hidden = true; $('app').inert = false; save(); held = 'F'; if (!st.won[0]) openEd(); };
  }
  window.Game = { get state() { return st; }, save, draw, audio, tone, noise, chime, clank, joined };
  const boot = d => { try { load(JSON.parse(localStorage.getItem(KEY))); } catch (e) { } load(d); $('code').value = st.foe; sndUI(); vsMsg(VSNOTE); draw(); intro(); const ro = new ResizeObserver(() => draw()); ro.observe($('app')); ro.observe($('board')); addEventListener('pointerdown', () => { if (!ac) audio(); }, { once: true }); };
  window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
}
