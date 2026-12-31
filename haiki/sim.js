// 戦闘シミュレーション。画面には触らないので、Nodeでもそのまま動く。
// 機体 = { m: 12×12の144マス（部品は左上のマスに入る。大きさはPARTSのw,h）, p: 操縦者の番号(-1は無人), r: 間合い(0近 1中 2遠) }
// マスは null か {t:部品記号, d:向き, k:作動条件, e:刻印}。向き 0=前 1=上 2=後ろ 3=下
(function (g) {
  const COLS = 12, ROWS = 12, U = .45; // Uは1マスの大きさ(m)
  // pw=作動中の消費魔力  k=作動条件を選べる  rot=向きがある  el=刻印できる  c=分類
  const PARTS = {
    C: { name: '魔核', w: 2, h: 2, cost: 0, hp: 240, m: 1.4, c: 0, desc: '操縦席。砕ければ敗北。魔力8を生む' },
    F: { name: '骨組', w: 1, h: 1, cost: 1, hp: 16, m: 0.1, c: 0, desc: '軽い1マスの骨組み。なぞって塗れる' },
    A: { name: '鱗甲', w: 1, h: 1, cost: 1, hp: 46, m: 0.42, c: 0, desc: '硬く重い1マスの装甲。なぞって塗れる' },
    W: { name: '車輪', w: 2, h: 2, cost: 6, hp: 90, m: 0.8, pw: 1, k: 1, c: 0, desc: '間合いを保つように走る' },
    R: { name: '風翼', w: 2, h: 2, cost: 6, hp: 55, m: 0.5, pw: 2, k: 1, rot: 1, c: 0, desc: '翼の先へ押す。前後は間合いに合わせて噴く' },
    L: { name: '浮遊石', w: 2, h: 1, cost: 5, hp: 80, m: 0.3, pw: 2, k: 1, c: 0, desc: '浮いて進み、地上の近接が届かない高さを飛ぶ。射撃と鎖鉤に弱い' },
    Q: { name: '瞬翼', w: 2, h: 1, cost: 9, hp: 60, m: 0.5, pw: 2, k: 1, c: 0, desc: '弾が迫ると跳んで避ける。近距離型は突進にも使う' },
    D: { name: '螺旋角', w: 3, h: 2, cost: 9, hp: 130, m: 1, pw: 3, k: 1, rot: 1, el: 1, c: 1, desc: '触れる間、削り続ける' },
    H: { name: '戦槌', w: 3, h: 2, cost: 9, hp: 95, m: 1.4, pw: 2, k: 1, rot: 1, el: 1, c: 1, desc: '1.2秒ごとに強打。体勢を大きく崩す' },
    S: { name: '聖杭', w: 3, h: 1, cost: 9, hp: 80, m: 1, pw: 2, k: 1, rot: 1, el: 1, c: 1, desc: '床を打てば跳び、敵を打てば貫く' },
    N: { name: '散弾筒', w: 2, h: 1, cost: 9, hp: 70, m: 1, pw: 2, k: 1, rot: 1, el: 1, c: 1, desc: '射程5。近いほど多く当たる' },
    Y: { name: '鎖鉤', w: 2, h: 1, cost: 9, hp: 70, m: 0.9, pw: 2, k: 1, rot: 1, el: 1, c: 1, desc: '射程8。刺して引き寄せる' },
    E: { name: '衝波', w: 2, h: 2, cost: 9, hp: 75, m: 0.9, pw: 2, k: 1, c: 1, desc: '密着した敵を弾き飛ばし、周囲の弾を消す' },
    K: { name: '魔弾砲', w: 3, h: 2, cost: 12, hp: 75, m: 1.4, pw: 3, k: 1, rot: 1, el: 1, c: 2, desc: '重い一発。遠くまで届き、体勢を崩す' },
    V: { name: '連弩', w: 2, h: 1, cost: 9, hp: 60, m: 0.8, pw: 2, k: 1, rot: 1, el: 1, c: 2, desc: '射程9。細かく撃ち続ける' },
    T: { name: '光条杖', w: 4, h: 1, cost: 12, hp: 55, m: 0.9, pw: 4, k: 1, rot: 1, el: 1, c: 2, desc: '溜めて一直線に貫く光。避けられない' },
    P: { name: '追尾矢', w: 2, h: 2, cost: 12, hp: 65, m: 1, pw: 2, k: 1, rot: 1, el: 1, c: 2, desc: '3本の矢が敵を追う。向きは射出方向' },
    I: { name: '曲射臼', w: 2, h: 2, cost: 9, hp: 80, m: 1.4, pw: 2, k: 1, el: 1, c: 2, desc: '山なりに撃ち、着弾点で爆発。近すぎると撃てない' },
    G: { name: '魔力炉', w: 2, h: 2, cost: 6, hp: 65, m: 1.1, c: 3, desc: '魔力+6。壊れると周囲を巻き込み爆発' },
    B: { name: '結界', w: 2, h: 2, cost: 9, hp: 75, m: 0.8, pw: 3, k: 1, c: 3, desc: '周囲5マスの被害を7割防ぐ。計150まで' },
    X: { name: '斜甲', w: 1, h: 1, cost: 1, hp: 28, m: .22, rot: 1, c: 0, desc: '斜めの装甲。輪郭を作る。攻撃を受け流す' },
    Z: { name: '大輪', w: 3, h: 3, cost: 10, hp: 170, m: 2, pw: 2, k: 1, c: 0, desc: '重い機体も動かす大きな車輪。段差に強い' },
    a: { name: '歩脚', w: 2, h: 3, cost: 8, hp: 130, m: 1.3, pw: 1, k: 1, c: 0, desc: '歩いて間合いを保つ。氷でも滑らない' },
    c: { name: '矢避け', w: 2, h: 1, cost: 8, hp: 55, m: .6, pw: 2, k: 1, c: 3, desc: '離れた射撃の傷を6割減らす護符。近接で殴られると4秒消える' },
    d: { name: '大盾', w: 1, h: 3, cost: 7, hp: 260, m: 1.4, c: 0, desc: '射撃の傷を半分以下に抑える。近接には弱い' },
    b: { name: '主砲', w: 6, h: 2, cost: 22, hp: 120, m: 3, pw: 5, k: 1, rot: 1, el: 1, c: 2, desc: '3.4秒ごとの大口径弾。反動も大きい' },
    J: { name: '天秤', w: 1, h: 1, cost: 5, hp: 40, m: 0.6, pw: 1, k: 1, c: 3, desc: '機体を水平に戻す' },
    M: { name: '引力珠', w: 1, h: 1, cost: 6, hp: 45, m: 0.7, pw: 2, k: 1, c: 3, desc: '距離8以内の敵を引き寄せる' },
    U: { name: '照準眼', w: 1, h: 1, cost: 5, hp: 35, m: 0.3, pw: 1, k: 1, c: 3, desc: '射撃の散りを6割減らし、射角を広げる' },
    O: { name: '刻時計', w: 1, h: 1, cost: 7, hp: 35, m: 0.4, pw: 1, k: 1, c: 3, desc: '全武器の間隔を2割縮める' }
  };
  const ORDER = 'CFAWDKRHSMJGLBQNYEVTPIUOXZabcd', CORE_PW = 8, GEN_PW = 6, CATS = ['機体', '近接', '射撃', '補助'];
  const RUNES = [{ n: '無銘', d: '刻印なし' }, { n: '炎', d: '炎：与えた傷の半分が、あとから燃え広がる' }, { n: '氷', d: '氷：当てた相手の出力を1.2秒間6割に落とす' }, { n: '雷', d: '雷：隣の部品2つに4割の傷が走る' }];
  const CONDS = [
    { s: '', n: '常時', d: 'つねに作動' }, { s: '近', n: '近距離', d: '敵との距離4.5未満で作動' }, { s: '遠', n: '遠距離', d: '敵との距離4.5以上で作動' },
    { s: '倒', n: '転倒時', d: '60度以上傾いたら作動' }, { s: '損', n: '損傷後', d: '魔核が半分を切ったら作動' }, { s: '隙', n: '敵の隙', d: '敵の体勢が崩れている間だけ作動' }
  ];
  const RANGES = [{ n: '近', d: '突っ込んで張りつく', at: 0 }, { n: '中', d: '距離6を保つ', at: 6 }, { n: '遠', d: '距離11を保つ', at: 11 }];
  // 得意部品 +20%、苦手部品 -15%、得意属性の刻印 +10%
  const PILOTS = [
    { id: 'rize', name: 'リゼ', age: 24, job: '元近衛騎士', good: 'DHSA', bad: 'TP', el: 3, r: 0, pas: '体勢の立て直しが2倍速い', ace: '突貫', aced: '3秒間、被害半減で敵へ突進', line: '道は、前にしかない。', win: '……まだ、騎士でいられた。' },
    { id: 'mira', name: 'ミラ', age: 23, job: '北方の狩人', good: 'KVUN', bad: 'HA', el: 2, r: 1, pas: '射撃の散りが半分', ace: '必中', aced: '4秒間、射撃が散らず威力1.4倍', line: '風は読んだ。外さない。', win: '獲物には、礼を言う主義なの。' },
    { id: 'noel', name: 'ノエル', age: 26, job: '追放された星読み', good: 'TPLO', bad: 'WD', el: 0, r: 2, pas: '魔力の供給+2', ace: '流星', aced: '8つの星が降り、敵を追う', line: '星は落ちるわ。私が呼べば。', win: '予定どおりの軌道ね。' },
    { id: 'shion', name: 'シオン', age: 22, job: '抜け忍の密偵', good: 'QRYE', bad: 'AI', el: 2, r: 1, pas: '回避の間隔が3割短い', ace: '影走り', aced: '3秒間、弾がすり抜ける', line: '影は、撃てない。', win: '見えなかったでしょう。' },
    { id: 'iris', name: 'イリス', age: 28, job: '教会を去った聖女', good: 'BJGM', bad: 'NI', el: 0, r: 1, pas: '魔核の耐久+50', ace: '祈り', aced: '魔核を80回復、部品を3割修復', line: '神は留守です。私が祈ります。', win: '赦します。次は、ありませんが。' },
    { id: 'garnet', name: 'ガーネット', age: 25, job: '竜狩りの爆薬師', good: 'INGF', bad: 'JU', el: 1, r: 1, pas: '自分の魔力炉の爆発を受けない', ace: '大花火', aced: '敵の部品4つを燃やし、体勢を崩す', line: 'さあ、いちばん大きいのを上げよう！', win: 'いい音だったろ？' },
    { id: 'genzo', name: 'ゲンゾウ', age: 54, job: '元・大釜の火夫', good: 'WA', bad: 'TP', el: 0, r: 0, pas: '頭が光る。敵の射撃の散り+2割', ace: '気合', aced: '4秒間、出力1.25倍で被害3割減', line: '……まあ、乗るだけ乗ってみるか。', win: 'ふう。茶でも淹れるか。' }
  ];
  const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];

  const size = q => { const p = PARTS[q.t]; return q.d & 1 ? [p.h, p.w] : [p.w, p.h]; };
  // 各マスがどの部品（左上のマス番号）に使われているか。重なり・はみ出しがあれば null
  function occ(m) {
    const g = new Int16Array(COLS * ROWS).fill(-1);
    for (let i = 0; i < m.length; i++) { const q = m[i]; if (!q) continue; const [w, h] = size(q), x = i % COLS, y = i / COLS | 0; if (x + w > COLS || y + h > ROWS) return null; for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) { const j = (y + b) * COLS + x + a; if (g[j] >= 0) return null; g[j] = i; } }
    return g;
  }
  // 図面から機体を作る。rows: A装甲 F骨組 1◣ 2◢ 3◥ 4◤（斜甲）。parts: ['記号', x, y, 向き, 条件, 刻印]
  function design(y0, rows, parts) {
    const m = Array(COLS * ROWS).fill(null), put = (t, x, y, d = 0, k = 0, e = 0) => { m[y * COLS + x] = { t, d, k, e }; };
    rows.forEach((r, j) => [...r].forEach((c, i) => { if (c === 'A' || c === 'F') put(c, i, y0 + j); else if (c >= '1' && c <= '4') put('X', i, y0 + j, +c - 1); }));
    parts.forEach(p => put(...p)); return m;
  }
  const costOf = m => m.reduce((s, p) => s + (p ? PARTS[p.t].cost + (p.e ? 2 : 0) : 0), 0);
  const affOf = (pi, q) => { const P = PILOTS[pi]; return P ? 1 + (P.good.includes(q.t) ? .2 : 0) - (P.bad.includes(q.t) ? .15 : 0) + (q.e && q.e === P.el ? .1 : 0) : 1; };
  // 同調率。80以上で切り札が使える
  const syncOf = (pi, m) => { const P = PILOTS[pi]; if (!P) return 0; let s = 50; m.forEach(q => { if (q) s += 'AFX'.includes(q.t) ? (P.good.includes(q.t) ? (pi === 6 ? .35 : .6) : P.bad.includes(q.t) ? -.5 : 0) : (P.good.includes(q.t) ? 9 : 0) - (P.bad.includes(q.t) ? 12 : 0) + (q.e && q.e === P.el ? 4 : 0); }); return Math.round(Math.max(0, Math.min(100, s))); };
  // 浮力と重さ。浮力が1割以上うわまわると飛べる
  const liftOf = m => { let up = 0, w = 0; m.forEach(q => { if (q) { w += PARTS[q.t].m; if (q.t === 'L') up += 58; } }); return { up, w: Math.round(w * 15) }; };
  const powerOf = (m, pi) => { let use = 0, sup = CORE_PW + (pi === 2 ? 2 : 0); m.forEach(p => { if (p) { use += PARTS[p.t].pw || 0; if (p.t === 'G') sup += GEN_PW; } }); return { use, sup }; };

  // 魔核からつながっている部品（左上のマス番号）の集合
  function linked(m) {
    const s = m.findIndex(p => p && p.t === 'C'), seen = new Set(), g = occ(m); if (s < 0 || !g) return seen;
    const q = [s]; seen.add(s);
    while (q.length) { const i = q.pop(), [w, h] = size(m[i]), x = i % COLS, y = i / COLS | 0; const go = (a, b) => { if (a < 0 || b < 0 || a >= COLS || b >= ROWS) return; const j = g[b * COLS + a]; if (j >= 0 && !seen.has(j)) { seen.add(j); q.push(j); } }; for (let a = 0; a < w; a++) { go(x + a, y - 1); go(x + a, y + h); } for (let b = 0; b < h; b++) { go(x - 1, y + b); go(x + w, y + b); } }
    return seen;
  }
  const valid = m => m.length === COLS * ROWS && !!occ(m) && m.filter(q => q && q.t === 'C').length === 1 && linked(m).size === m.filter(Boolean).length;

  // ---- 設計コード ---- 先頭y。部品の並びを連長で詰める
  const A62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  function encode({ m, p, r }) {
    const D = [], put = (v, b) => D.push([v, b]); put(p + 1, 8); put(r, 3);
    for (let i = 0; i < m.length;) { const q = m[i], t = q ? 1 + ORDER.indexOf(q.t) : 0; put(t, 32); if (!q || 'AF'.includes(q.t)) { let n = 1; while (n < 24 && i + n < m.length && (m[i + n] ? m[i + n].t : '') === (q ? q.t : '')) n++; put(n - 1, 24); i += n; continue; } const P = PARTS[q.t]; if (P.rot) put(q.d, 4); if (P.k) put(q.k || 0, 6); if (P.el) put(q.e || 0, 4); i++; }
    let n = 1n, sum = 5; for (const [v, b] of D.reverse()) { n = n * BigInt(b) + BigInt(v); sum = (sum * 31 + v) % 62; }
    let s = ''; while (n > 0n) { s = A62[Number(n % 62n)] + s; n /= 62n; } return 'w' + s + A62[sum];
  }
  function decode(s) {
    if (!'wxy'.includes(s[0]) || s.length < 6) return null; const PN = s[0] === 'y' ? 7 : 8, TN = s[0] === 'w' ? 32 : 29; let n = 0n; for (const c of s.slice(1, -1)) { const v = A62.indexOf(c); if (v < 0) return null; n = n * 62n + BigInt(v); }
    const V = [], get = b => { const v = Number(n % BigInt(b)); n /= BigInt(b); V.push(v); return v; }, p = get(PN) - 1, r = get(3), m = [];
    while (m.length < COLS * ROWS) { if (n < 1n) return null; const t = get(TN); if (t > ORDER.length) return null; const c = t ? ORDER[t - 1] : ''; if (!t || 'AF'.includes(c)) { let k = get(24) + 1; while (k--) m.push(t ? { t: c, d: 0, k: 0, e: 0 } : null); continue; } const P = PARTS[c], q = { t: c, d: 0, k: 0, e: 0 }; if (P.rot) q.d = get(4); if (P.k) q.k = get(6); if (P.el) q.e = get(4); m.push(q); }
    let sum = 5; for (const v of V.reverse()) sum = (sum * 31 + v) % 62; return A62[sum] === s.slice(-1) && p < 7 && valid(m) ? { m, p, r } : null;
  }

  const LIMIT = 35, DT = 1 / 60, HALF = 12.5, PRESS = 17, NARROW = 1.6, NEAR = 4.5, STAG = 1.8;

  function create(pl, A, B, env) {
    const V = (x, y) => pl.Vec2(x, y);
    env = Object.assign({ g: 15, mu: .9, wind: 0, bump: 0, damp: .05 }, env);
    const world = new pl.World({ gravity: V(0, -env.g) }), ground = world.createBody();
    const gf = { friction: env.mu, restitution: .05, userData: { ground: 1 } };
    ground.createFixture(new pl.Edge(V(-HALF - 3, 0), V(HALF + 3, 0)), gf);
    const walls = [-1, 1].map(e => { const w = world.createBody({ type: 'kinematic', position: V(e * (HALF + 1), 15) }); w.createFixture(new pl.Box(1, 16), { friction: .1, userData: { ground: 1, wall: 1 } }); return w; });
    if (env.bump) ground.createFixture(new pl.Polygon([V(-1.6, 0), V(1.6, 0), V(.5, env.bump), V(-.5, env.bump)]), gf);
    let seed = 20261230; // 同じ組み合わせなら同じ展開
    const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 * 2 - 1; };

    const S = { world, t: 0, over: false, winner: -1, events: [], log: [], shots: [], sides: [], env, half: HALF, limit: LIMIT };
    const ev = (k, o) => S.events.push(Object.assign({ k }, o));
    const wheelJoint = (sd, q) => world.createJoint(new pl.RevoluteJoint({ enableMotor: true, maxMotorTorque: q.t === 'Z' ? 40 : q.t === 'a' ? 14 : 15, motorSpeed: 0 }, sd.body, q.body, q.body.getPosition()));
    const shape = (sd, q) => { if (q.t !== 'X') return new pl.Box(q.hw, q.hh, V(q.x, q.y)); const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]], cut = [2, 3, 0, 1][q.d], v = c.filter((_, i) => i !== cut).map(([a, b]) => V(q.x + a * sd.f * q.hw, q.y + b * q.hh)); return new pl.Polygon(v); };
    const boxFix = (sd, q) => sd.body.createFixture(shape(sd, q), { density: PARTS[q.t].m / (q.hw * q.hh * (q.t === 'X' ? 2 : 4)), friction: .35, filterGroupIndex: -1 - sd.side, userData: q, restitution: .1 });

    [A, B].forEach(({ m, p, r }, side) => {
      const f = side ? -1 : 1, L0 = liftOf(m), low = Math.max(...m.map((q, i) => q ? (i / COLS | 0) + size(q)[1] : 0));
      const body = world.createBody({ type: 'dynamic', position: V(-f * 7, L0.up > L0.w * 1.05 ? 2.4 : .05), angularDamping: .6, linearDamping: env.damp });
      const sd = { side, f, body, m, low, parts: [], pi: p, P: PILOTS[p] || null, r, sync: syncOf(p, m), dmg: {}, flipped: 0, lost: [], chill: 0, air: false, airT: 0, ward: 0, eff: 1, effSum: 0, effN: 0, imp: 0, impMax: 100, calm: 0, stag: 0, safe: 0, stags: 0, back: 0, turnCd: 0, buff: 0, aced: false, shot: 0, hits: 0, dodge: 0, saved: 0 };
      m.forEach((o, i) => {
        if (!o) return;
        const d = PARTS[o.t], a = affOf(p, o), [w, h] = size(o), cx = i % COLS + w / 2, cy = (i / COLS | 0) + h / 2;
        const hp = d.hp * ('AFX'.includes(o.t) ? a : 1) + (o.t === 'C' && p === 4 ? 50 : 0);
        const q = { i, t: o.t, d: o.d, k: o.k || 0, e: o.e || 0, a, burn: 0, pool: o.t === 'B' ? 150 * a : 0, x: (cx - COLS / 2) * U * f, y: (low - cy) * U, hw: w * U / 2 - .008, hh: h * U / 2 - .008, len: d.w * U / 2, cx, cy, hp, max: hp, side, cd: .6 + (i % 5) * .17, hit: 0, act: 0, aim: 0, alive: true };
        if (o.t === 'A') sd.impMax += 1; if (o.t === 'X') sd.impMax += .6;
        if ('WZa'.includes(o.t)) {
          q.r = o.t === 'a' ? .34 : h * U / 2 - .01; q.dy = o.t === 'a' ? -(h * U / 2 - q.r) : 0;
          q.body = world.createBody({ type: 'dynamic', position: body.getWorldPoint(V(q.x, q.y + q.dy)), angularDamping: .2 });
          q.body.createFixture(new pl.Circle(q.r), { density: d.m * (o.t === 'a' ? .5 : 1) / (3.14 * q.r * q.r), friction: o.t === 'a' ? 10 : 1.3, filterGroupIndex: -1 - side, userData: q, restitution: .05 }); q.joint = wheelJoint({ body }, q);
          if (o.t === 'a') { q.hh = .3; q.fixY = h * U / 2 - .32; const y = q.y; q.y += q.fixY; q.fix = boxFix(sd, q); q.y = y; }
        } else q.fix = boxFix(sd, q);
        sd.parts.push(q);
      });
      sd.core = sd.parts.find(q => q.t === 'C');
      const g = occ(m), at = {}; sd.parts.forEach(q => { at[q.i] = q; q.nb = new Set(); }); for (let j = 0; j < g.length; j++) if (g[j] >= 0) for (const z of [j % COLS < COLS - 1 ? j + 1 : -1, j + COLS < g.length ? j + COLS : -1]) if (z >= 0 && g[z] >= 0 && g[z] !== g[j]) { at[g[j]].nb.add(at[g[z]]); at[g[z]].nb.add(at[g[j]]); }
      S.sides.push(sd);
    });

    const pos = q => S.sides[q.side].body.getWorldPoint(V(q.x, q.y));
    const dir = (q, d = q.d) => S.sides[q.side].body.getWorldVector(V(DX[d] * S.sides[q.side].f, DY[d]));
    const bodyOf = q => q.body || S.sides[q.side].body;
    const massOf = sd => sd.body.getMass() + sd.parts.reduce((s, q) => s + (q.alive && q.body ? q.body.getMass() : 0), 0);
    const push = (sd, x, y) => { const k = massOf(sd); sd.body.applyLinearImpulse(V(x * k, y * k), sd.body.getWorldCenter(), true); };
    S.pos = pos;

    // 敵が背後に回ったら機体ごと振り向く
    function turn(sd) {
      sd.f = -sd.f; sd.turnCd = 1.2; sd.back = 0;
      for (const q of sd.parts) {
        q.x = -q.x; if (!q.alive) continue;
        if (q.fix) { sd.body.destroyFixture(q.fix); const y = q.y; q.y += q.fixY || 0; q.fix = boxFix(sd, q); q.y = y; }
      }
      for (const q of sd.parts) if (q.alive && q.body) { world.destroyJoint(q.joint); q.body.setPosition(sd.body.getWorldPoint(V(q.x, q.y + q.dy))); q.joint = wheelJoint(sd, q); }
      const p = sd.body.getWorldCenter(); ev('turn', { x: p.x, y: p.y });
    }

    const pend = [], grind = [];
    // n=傷 by=原因 el=刻印 im=体勢への衝撃
    function hurt(q, n, by, p, el = 0, im = 0) {
      if (!q.alive || S.over || n <= 0) return;
      if (by !== 'press' && by !== 'burn' && by !== 'arc') n *= .78;
      if (q.t === 'X') n *= .8;
      if (q.t === 'D' && (by === 'D' || by === 'ram')) n *= .3;
      const own = S.sides[q.side], src = S.sides[1 - q.side];
      if (own.stag > 0 && by !== 'press') n *= 1.5;
      const shot = 'KVPIbT'.includes(by), blade = 'DHSE'.includes(by);
      if (shot) { // 射撃への備え：大盾、鍛えた刃、矢避けの護符
        if (q.t === 'd') { n *= .42; im *= .5; } else if ('DHS'.includes(q.t)) n *= .7;
        if (S.dist > 4) { const w = own.parts.find(z => z.t === 'c' && z.alive && z.on && !(z.off > 0) && Math.hypot(z.x - q.x, z.y - q.y) < 3); if (w) { const c = n * (by === 'T' ? .35 : .6); n -= c; im *= .45; own.ward += c; w.act = 1; ev('ward', { x: p.x, y: p.y }); } }
        if (own.air && by === 'I') n *= .5;
      } else if (blade || by === 'N') { if (q.t === 'd') n *= 1.25; for (const z of own.parts) if (z.t === 'c' && z.alive && !(z.off > 0)) { z.off = 4; const y = pos(z); ev('shatter', { x: y.x, y: y.y }); } }
      if (own.air) { im *= 1.25; if (by === 'arc') n *= 1.5; }
      if (src.air && src.body.getWorldCenter().y > own.body.getWorldCenter().y + 1 && by !== 'press' && by !== 'burn') n *= by === 'ram' ? 1.6 : 1.15; // 撃ち下ろし
      if (own.buff > 0 && own.pi === 0) n *= .5; if (own.buff > 0 && own.pi === 6) n *= .7;
      if (by !== 'press') for (const b of own.parts) if (b.t === 'B' && b.alive && b.on && b.pool > 0 && Math.hypot(b.x - q.x, b.y - q.y) < 2.3) {
        const c = Math.min(b.pool, n * .7); b.pool -= c; n -= c; im *= .5; own.saved += c; b.act = 1;
        if (b.pool <= 0) { const z = pos(b); ev('shatter', { x: z.x, y: z.y }); } break;
      }
      if (im && own.stag <= 0 && own.safe <= 0) {
        own.imp += im; own.calm = .9;
        if (own.imp >= own.impMax) { own.imp = own.impMax; own.stag = STAG * (own.pi === 0 ? .5 : 1); own.stags++; const z = own.body.getWorldCenter(); ev('stag', { x: z.x, y: z.y, side: q.side }); }
      }
      if (el === 1) q.burn += n * .5;
      if (el === 2) own.chill = 1.2;
      if (el === 3) { let k = 0; for (const o of q.nb) if (k < 2 && o.alive) { k++; const z = pos(o); ev('arc', { x: p.x, y: p.y, x2: z.x, y2: z.y, n }); hurt(o, n * .4, 'arc', z); } }
      if (!q.alive || S.over) return;
      q.hp -= n; q.hit = by === 'burn' ? q.hit : 1; src.dmg[by] = (src.dmg[by] || 0) + n;
      if (q.t === 'C' && q.hp <= 0) own.death = { by: by === 'blast' && own.lost.some(z => z.t === 'G' && !z.fell && S.t - z.at < .1) ? 'own' : by, t: S.t, stag: own.stag > 0, down: own.body.getWorldVector(V(0, 1)).y < 0 };
      if (q.hp <= 0) kill(q, false);
      ev('hit', { x: p.x, y: p.y, n, by, el, side: q.side });
    }
    function kill(q, fell) {
      if (!q.alive) return;
      const p = pos(q), sd = S.sides[q.side];
      q.alive = false; sd.lost.push({ t: q.t, at: S.t, fell }); ev('break', { x: p.x, y: p.y, t: q.t, d: q.d, side: q.side, fell });
      if (q.fix) sd.body.destroyFixture(q.fix);
      if (q.body) world.destroyBody(q.body);
      if (q.t === 'C') return;
      if (q.t === 'G' && !fell) {
        ev('blast', { x: p.x, y: p.y });
        for (const o of [...S.sides[0].parts, ...S.sides[1].parts]) { if (!o.alive || S.over || (o.side === q.side && sd.pi === 5)) continue; const z = pos(o); if (Math.hypot(z.x - p.x, z.y - p.y) < 1.65) hurt(o, 60, 'blast', z, 0, 20); }
        for (const z of S.sides) { const c = z.body.getWorldCenter(), L = Math.hypot(c.x - p.x, c.y - p.y); if (L < 5 && L > .1) z.body.applyLinearImpulse(V((c.x - p.x) / L * 10, 8), c, true); }
      }
      if (!fell) {
        const ok = new Set([sd.core]), w = [sd.core]; while (w.length) for (const o of w.pop().nb) if (o.alive && !ok.has(o)) { ok.add(o); w.push(o); }
        sd.parts.forEach(o => { if (o.alive && !ok.has(o)) kill(o, true); });
      }
    }
    world.on('post-solve', (c, imp) => {
      const a = c.getFixtureA().getUserData(), b = c.getFixtureB().getUserData(); if (!a || !b) return;
      if (S.t > PRESS && (a.wall || b.wall)) { const q = a.wall ? b : a; if (!q.ground) grind.push([q, 120 * DT]); return; }
      if (a.ground || b.ground || a.side === b.side) return;
      if (S.t > PRESS) grind.push([a, 80 * DT], [b, 80 * DT]);
      const n = Math.max(imp.normalImpulses[0] || 0, imp.normalImpulses[1] || 0); if (n > 4) pend.push([a, b, n]);
    });
    function ray(p1, p2, side) {
      let best = null;
      world.rayCast(p1, p2, (fx, pt, nr, fr) => { const u = fx.getUserData(); if (!u || (!u.ground && u.side === side)) return -1; best = { u, x: pt.x, y: pt.y }; return fr; });
      return best;
    }
    // 照準。砲の向きから射角内で敵の魔核を狙う。射角外なら null
    function aim(q, sd, speed, drop) {
      const p = pos(q), z = pos(S.sides[1 - sd.side].core), d = dir(q), fv = S.sides[1 - sd.side].body.getLinearVelocity(), t = speed ? Math.min(1, Math.hypot(z.x - p.x, z.y - p.y) / speed) : 0;
      const tx = z.x + fv.x * t * .7 - p.x, ty = z.y + fv.y * t * .3 + drop * t * t / 2 - p.y, base = Math.atan2(d.y, d.x); let a = Math.atan2(ty, tx) - base; a = Math.atan2(Math.sin(a), Math.cos(a));
      if (Math.abs(a) > sd.arc) return null; q.aim = a * sd.f; return { p, a: base + a };
    }
    const shoot = (q, sd, a, p, o) => { S.shots.push(Object.assign({ x: p.x + Math.cos(a) * ((q ? q.len : 0) + .1), y: p.y + Math.sin(a) * ((q ? q.len : 0) + .1), vx: Math.cos(a) * o.v, vy: Math.sin(a) * o.v, side: sd.side, e: q ? q.e : 0, a: q ? q.a : 1, life: 2, g: 0 }, o)); sd.shot++; };
    const fade = d => 1 - Math.max(0, Math.min(.2, (d - 6) * .04)); // 遠いほど威力が落ちる
    const near = (sd, x, y, r) => sd.parts.filter(o => o.alive).map(o => { const z = pos(o); return { o, z, l: Math.hypot(z.x - x, z.y - y) }; }).filter(o => o.l < r).sort((a, b) => a.l - b.l);

    function ace(sd, foe) {
      sd.aced = true; sd.buff = [3, 4, .1, 3, .1, .1, 4][sd.pi]; const c = sd.body.getWorldCenter(); ev('ace', { side: sd.side, pi: sd.pi, x: c.x, y: c.y });
      if (sd.pi === 0) push(sd, sd.f * 9, 2);
      if (sd.pi === 2) for (let i = 0; i < 8; i++) shoot(null, sd, -Math.PI / 2 + rnd() * .3, V(c.x + (i - 3.5) * 1.1, 8 + i * .5), { w: 'P', v: 9, dmg: 22, im: 9, home: 6, life: 4 });
      if (sd.pi === 3) sd.parts.forEach(q => q.cd = Math.min(q.cd, .1));
      if (sd.pi === 4) { sd.core.hp = Math.min(sd.core.max, sd.core.hp + 80); sd.chill = 0; sd.parts.forEach(q => { if (q.alive) { q.burn = 0; q.hp = Math.min(q.max, q.hp + (q.t === 'C' ? 0 : q.max * .3)); } }); }
      if (sd.pi === 5) for (const { o, z } of near(foe, c.x, c.y, 99).filter(z => !'AFX'.includes(z.o.t)).slice(0, 4)) { o.burn += 34; hurt(o, 10, 'ace', z, 0, 14); }
    }

    S.step = function () {
      if (S.over) return;
      S.t += DT;
      if (S.t > PRESS && S.half > NARROW) { S.half -= .95 * DT; walls[0].setLinearVelocity(V(.95, 0)); walls[1].setLinearVelocity(V(-.95, 0)); } else walls.forEach(w => w.setLinearVelocity(V(0, 0)));
      const c0 = S.sides[0].body.getWorldCenter(), c1 = S.sides[1].body.getWorldCenter(), dist = S.dist = Math.hypot(c0.x - c1.x, c0.y - c1.y);
      S.distSum = (S.distSum || 0) + dist; S.n = (S.n || 0) + 1;
      for (const sd of S.sides) { // 体勢・作動条件・魔力
        let lo = 9; for (const q of sd.parts) if (q.alive) { const y = pos(q).y - Math.max(q.hw, q.hh); if (y < lo) lo = y; if (q.off > 0) q.off -= DT; } sd.air = lo > .35; if (sd.air) sd.airT += DT; sd.drop = Math.max(0, (sd.drop || 0) - DT);
        const foe = S.sides[1 - sd.side], up = sd.body.getWorldVector(V(0, 1)).y; let use = 0, sup = CORE_PW + (sd.pi === 2 ? 2 : 0);
        if (sd.stag > 0) { sd.stag -= DT; if (sd.stag <= 0) { sd.imp = 0; sd.safe = 1.6; } } else { sd.safe -= DT; sd.calm -= DT; if (sd.calm <= 0) sd.imp = Math.max(0, sd.imp - 20 * DT); }
        sd.buff -= DT; sd.eye = 1; sd.clock = 1; sd.arc = .75;
        for (const q of sd.parts) {
          if (!q.alive) continue;
          q.on = q.k === 0 || (q.k === 1 ? dist < NEAR : q.k === 2 ? dist >= NEAR : q.k === 3 ? up < .5 : q.k === 4 ? sd.core.hp < sd.core.max / 2 : foe.stag > 0);
          if (q.on) { use += PARTS[q.t].pw || 0; if (q.t === 'U') { sd.eye *= 1 - .6 * Math.min(1.2, q.a); sd.arc += .25; } if (q.t === 'O') sd.clock *= 1 + .2 * q.a; }
          if (q.t === 'G') sup += GEN_PW;
        }
        sd.chill = Math.max(0, sd.chill - DT);
        sd.eff = sd.stag > 0 ? 0 : (use > sup ? sup / use : 1) * (sd.chill > 0 ? .6 : 1) * (sd.buff > 0 ? sd.pi === 0 ? 1.3 : sd.pi === 6 ? 1.25 : 1 : 1); sd.effSum += Math.min(1, sd.eff); sd.effN++;
        if (foe.pi === 6) sd.eye *= 1.2; if (sd.pi === 1) sd.eye *= sd.buff > 0 ? 0 : .5;
        if (sd.P && !sd.aced && sd.sync >= 80 && sd.stag <= 0 && (sd.core.hp < sd.core.max * .6 || S.t > 9)) ace(sd, foe);
      }
      if (S.log.length <= S.t * 5) S.log.push([S.sides[0].core.hp / S.sides[0].core.max, S.sides[1].core.hp / S.sides[1].core.max, S.sides[0].stag > 0 ? 1 : 0, S.sides[1].stag > 0 ? 1 : 0]);
      for (const sd of S.sides) {
        const foe = S.sides[1 - sd.side], me = sd.body, fp = foe.body.getWorldCenter(), mp = me.getWorldCenter(), dx = fp.x - mp.x, tow = Math.sign(dx) || sd.f, want = RANGES[sd.r].at;
        // 間合い。+1で寄る、-1で離れる
        sd.hop = (sd.hop || 0) - DT; sd.hopCd = (sd.hopCd || 0) - DT; if (sd.air && want && sd.hopCd <= 0 && Math.abs(mp.x) > S.half - 4 && Math.sign(mp.x) === -tow && Math.abs(dx) < 6.5) { sd.hop = 1.7; sd.hopCd = 5; sd.hopTo = tow; ev('dash', { x: mp.x, y: mp.y, dx: tow }); } // 浮遊機は壁ぎわで敵を飛び越える
        const go = sd.hop > 0 ? sd.hopTo : !want || Math.abs(dx) > want + .7 ? tow : Math.abs(dx) < want - .7 ? -tow : 0;
        if (me.getWorldVector(V(0, 1)).y < -.3) sd.flipped += DT;
        sd.turnCd -= DT; sd.back = dx * sd.f < -.6 ? sd.back + DT : 0; if (sd.back > .3 && sd.turnCd <= 0 && sd.stag <= 0) turn(sd);
        if (env.wind) me.applyForceToCenter(V(env.wind * Math.min(9, sd.parts.filter(q => q.alive).length * .12), 0), true);
        const E = sd.eff, ghost = sd.buff > 0 && sd.pi === 1 ? 1.4 : 1, blur = foe.air ? 1.35 : 1;
        for (const q of sd.parts) {
          if (!q.alive || S.over) continue;
          if (q.burn > 0) { const n = Math.min(q.burn, 22 * DT); q.burn -= n; hurt(q, n, 'burn', pos(q)); if (!q.alive) continue; }
          q.hit = Math.max(0, q.hit - DT * 6); q.act = Math.max(0, q.act - DT * 4); if (q.on) q.cd -= DT * E * sd.clock * (q.t === 'Q' && sd.pi === 3 ? 1.4 : 1);
          const p = pos(q);
          if (q.r) { q.joint.enableMotor(q.on && E > 0); q.joint.setMotorSpeed(-go * (q.t === 'a' ? 5.6 : 6.8) / q.r * (.4 + .6 * E) * (.8 + .2 * q.a)); q.walk = (q.walk || 0) + q.body.getAngularVelocity() * q.r * DT * -sd.f; }
          if (!q.on || E <= 0) continue;
          const at = q.a;
          if (q.t === 'R') { const d = dir(q); if (Math.abs(d.x) < .6 || !want || d.x * go > 0) { me.applyForce(V(d.x * 21 * E * at, d.y * 21 * E * at), p, true); q.act = 1; } }
          if (q.t === 'L' && !(sd.drop > 0)) { const v = me.getLinearVelocity(), u = Math.max(0, Math.min(1, .8 + ((sd.hop > 0 ? 5.2 : 4) - mp.y) * .6 - v.y * .4)), k = sd.hop > 0 ? 2.2 : 1; me.applyForceToCenter(V(Math.abs(v.x) < 4.5 * k || v.x * go < 0 ? go * 9 * k * E * at : 0, 58 * E * at * u), true); me.applyTorque(-(Math.sin(me.getAngle()) * 60 + me.getAngularVelocity() * 10) * E, true); q.act = 1; }
          if (q.t === 'J') { me.applyTorque(-(Math.sin(me.getAngle()) * 110 + me.getAngularVelocity() * 14) * E * at, true); q.act = Math.min(1, Math.abs(me.getAngle())); }
          if (q.t === 'M') { const ex = fp.x - p.x, ey = fp.y - p.y, L = Math.hypot(ex, ey); if (L < 8 && L > .8) { const k = 24 * E * at / L; foe.body.applyForce(V(-ex * k, -ey * k), fp, true); me.applyForce(V(ex * k * .4, ey * k * .4), p, true); q.act = 1; } }
          if (q.t === 'Q' && q.cd <= 0) {
            const inc = S.shots.find(s => s.side !== sd.side && Math.hypot(s.x - mp.x, s.y - mp.y) < 3.4 && (s.x - mp.x) * s.vx < 0);
            if (inc) { q.cd = 1.5; q.act = 1; sd.dodge++; push(sd, want ? -tow * 2.5 : tow * 4, mp.y < 2.5 ? 7 * at : -3); ev('dash', { x: p.x, y: p.y, dx: -tow }); }
            else if (!want && Math.abs(dx) > 4) { q.cd = 2; q.act = 1; push(sd, tow * 6.5 * at, 1.5); ev('dash', { x: p.x, y: p.y, dx: tow }); }
          }
          if (q.t === 'D') { const d = dir(q), h = ray(p, V(p.x + d.x * (q.len + .5), p.y + d.y * (q.len + .5)), sd.side); if (h && !h.u.ground) { hurt(h.u, 85 * E * at * DT, 'D', h, q.e, 34 * DT); q.act = 1; } }
          if (q.t === 'H' && q.cd <= 0) {
            const d = dir(q), up = dir(q, (q.d + 1) & 3), sg = q.d === 2 ? -1 : 1; let h = null;
            for (const a of [0, .5, -.5, .95]) { h = ray(p, V(p.x + d.x * (q.len + 1) + up.x * a * sg, p.y + d.y * (q.len + 1) + up.y * a * sg), sd.side); if (h && !h.u.ground) break; h = null; }
            if (h) { q.cd = 1.2; q.act = 1; bodyOf(h.u).applyLinearImpulse(V(d.x * 9, d.y * 9 + 7), V(h.x, h.y), true); hurt(h.u, 54 * at, 'H', h, q.e, 42); ev('smash', { x: h.x, y: h.y, el: q.e }); }
          }
          if (q.t === 'S' && q.cd <= 0) {
            const d = dir(q), h = ray(p, V(p.x + d.x * (q.len + .75), p.y + d.y * (q.len + .75)), sd.side);
            if (h) { q.cd = 1.4; q.act = 1; me.applyLinearImpulse(V(-d.x * 17, -d.y * 17), p, true); if (!h.u.ground) { bodyOf(h.u).applyLinearImpulse(V(d.x * 17, d.y * 17), V(h.x, h.y), true); hurt(h.u, 62 * at, 'S', h, q.e, 32); } ev('kick', { x: h.x, y: h.y, el: q.e }); }
          }
          if (q.t === 'E' && q.cd <= 0 && dist < 3.4) {
            q.cd = 5; q.act = 1; push(foe, tow * 9, 3.5); push(sd, -tow * 2, 1); ev('nova', { x: mp.x, y: mp.y });
            S.shots = S.shots.filter(s => s.side === sd.side || Math.hypot(s.x - mp.x, s.y - mp.y) > 4.5); if (foe.air) foe.drop = 2; for (const { o, z } of near(foe, mp.x, mp.y, 6).slice(0, 4)) hurt(o, 20 * at, 'E', z, 0, 26);
          }
          if (q.t === 'I' && q.cd <= 0 && Math.abs(dx) > 3.2) {
            const G = 14, th = 1.05, v = Math.sqrt(G * Math.abs(dx) / Math.sin(2 * th)) * (1 + rnd() * .05 * sd.eye); q.cd = 2.3; q.act = 1;
            shoot(q, sd, tow > 0 ? th : Math.PI - th, p, { w: 'I', v, g: G, dmg: 48 * ghost, im: 22, boom: 1.7, life: 4 }); ev('fire', { x: p.x, y: p.y + .6, dx: 0, dy: 1, el: q.e, w: 'I' });
          }
          if (q.t === 'P' && q.cd <= 0) {
            const d = dir(q), b = Math.atan2(d.y, d.x); q.cd = 3.1; q.act = 1;
            for (let i = -1; i < 2; i++) shoot(q, sd, b + i * .38, p, { w: 'P', v: 8.5, dmg: 28 * ghost, im: 12, home: 3.6, life: 3.2 }); ev('fire', { x: p.x + d.x * .6, y: p.y + d.y * .6, dx: d.x, dy: d.y, el: q.e, w: 'P' });
          }
          if (q.t === 'Y' && q.cd <= 0 && dist > 2.4) {
            const a = aim(q, sd, 0, 0); if (a) { const h = ray(p, V(p.x + Math.cos(a.a) * 8, p.y + Math.sin(a.a) * 8), sd.side); if (h && !h.u.ground) { q.cd = 3; q.act = 1; push(foe, -tow * 7.5, foe.air ? -6 : 1.5); if (foe.air) foe.drop = 3; hurt(h.u, 32 * at, 'Y', h, q.e, 24); ev('chain', { x: p.x, y: p.y, x2: h.x, y2: h.y }); } }
          }
          if (q.t === 'T' && q.cd <= 0) {
            const a = aim(q, sd, 0, 0); if (a) { q.cd = 2.7; const z = a.a + rnd() * .035 * sd.eye * blur, h = ray(p, V(p.x + Math.cos(z) * 24, p.y + Math.sin(z) * 24), sd.side) || { x: p.x + Math.cos(z) * 24, y: p.y + Math.sin(z) * 24, u: { ground: 1 } }; q.act = 1; sd.shot++;
              ev('beam', { x: p.x + Math.cos(z) * q.len, y: p.y + Math.sin(z) * q.len, x2: h.x, y2: h.y, el: q.e }); if (!h.u.ground && !(foe.buff > 0 && foe.pi === 3)) { sd.hits++; hurt(h.u, 74 * at * ghost * fade(Math.hypot(h.x - p.x, h.y - p.y)), 'T', h, q.e, 14); } }
          }
          const gun = { K: [1.7, 21, 56, 24, 4, 7, .05, 2], V: [.2, 23, 8, 3.2, 1, .5, .1, .42], N: [1.9, 21, 10.5, 6, 0, 6, .24, .28], b: [3.4, 25, 125, 58, 3, 15, .03, 2] }[q.t];
          if (gun && q.cd <= 0 && (q.t !== 'N' || dist < 6) && (q.t !== 'V' || dist < 10)) {
            const [cd, v, dmg, im, gr, kick, sp, life] = gun, a = aim(q, sd, v, gr);
            if (a) { q.cd = cd; q.act = 1; for (let i = 0; i < (q.t === 'N' ? 6 : 1); i++) shoot(q, sd, a.a + rnd() * sp * sd.eye * blur, p, { w: q.t, v, g: gr, dmg: dmg * ghost, im, life, boom: q.t === 'b' ? 1.1 : 0 }); me.applyLinearImpulse(V(-Math.cos(a.a) * kick, -Math.sin(a.a) * kick), p, true); ev('fire', { x: p.x + Math.cos(a.a) * (q.len + .2), y: p.y + Math.sin(a.a) * (q.len + .2), dx: Math.cos(a.a), dy: Math.sin(a.a), el: q.e, w: q.t }); }
          }
        }
      }
      for (const s of S.shots) {
        const foe = S.sides[1 - s.side];
        if (s.home) { const z = pos(foe.core), sp = Math.min(17, Math.hypot(s.vx, s.vy) + 7 * DT); let a = Math.atan2(s.vy, s.vx), w = Math.atan2(z.y - s.y, z.x - s.x) - a; w = Math.atan2(Math.sin(w), Math.cos(w)); a += Math.max(-s.home * DT, Math.min(s.home * DT, w)); s.vx = Math.cos(a) * sp; s.vy = Math.sin(a) * sp; }
        const nx = s.x + s.vx * DT, ny = s.y + s.vy * DT; s.run = (s.run || 0) + Math.hypot(s.vx, s.vy) * DT; let h = ray(V(s.x, s.y), V(nx, ny), s.side); if (h && !h.u.ground && foe.buff > 0 && foe.pi === 3) h = null;
        s.vy -= s.g * DT; s.vx += env.wind * (s.w === 'I' ? .3 : .8) * DT; s.life -= DT;
        if (h) {
          s.life = 0; ev('boom', { x: h.x, y: h.y, el: s.e, w: s.w });
          if (!h.u.ground) { S.sides[s.side].hits++; const k = s.w === 'b' ? .5 : s.w === 'K' ? .28 : s.w === 'I' ? .2 : .05; bodyOf(h.u).applyLinearImpulse(V(s.vx * k, s.vy * k + k * 5), V(h.x, h.y), true); hurt(h.u, s.dmg * s.a * fade(s.run), s.w, h, s.e, s.im); }
          if (s.boom) { let n = 0; for (const { o, z, l } of near(foe, h.x, h.y, s.boom)) if (o !== h.u && n++ < 6) hurt(o, s.dmg * s.a * .5 * (1 - l / s.boom * .5), s.w, z, 0, h.u.ground ? 12 : 4); }
        }
        s.x = nx; s.y = ny;
      }
      S.shots = S.shots.filter(s => s.life > 0);
      pend.length = grind.length = 0; world.step(DT, 8, 3);
      for (const [a, b, n] of pend) {
        const k = Math.min(30, (n - 4) * 1.6), pa = pos(a), pb = pos(b), p = { x: (pa.x + pb.x) / 2, y: (pa.y + pb.y) / 2 };
        if (a.alive && b.alive) { hurt(a, k * (b.t === 'A' ? 1.5 : 1), 'ram', p, 0, k * .4); hurt(b, k * (a.t === 'A' ? 1.5 : 1), 'ram', p, 0, k * .4); }
      }
      for (const [q, n] of grind) if (q.alive) hurt(q, n, 'press', pos(q));
      const dead = S.sides.map(s => !s.core.alive);
      if (dead[0] || dead[1] || S.t >= LIMIT) {
        S.over = true; S.timeup = !(dead[0] || dead[1]);
        const sc = S.sides.map(s => Math.max(0, s.core.hp) / s.core.max * 1000 + s.parts.reduce((n, q) => n + (q.alive ? q.hp : 0), 0) / 1000);
        S.winner = dead[0] && dead[1] ? -1 : dead[0] ? 1 : dead[1] ? 0 : Math.abs(sc[0] - sc[1]) < .001 ? -1 : sc[0] > sc[1] ? 0 : 1; ev('end', {});
      }
    };
    return S;
  }

  const E = (p, r, y0, rows, parts) => ({ m: design(y0, rows, parts), p, r });
  const STAGES = [
    { name: '廃園', foe: '庭守り 七号', bio: '魔女の庭を二十二年。庭は去年、売られた。', cap: 74, par: 46, fast: 8, kind: 0, env: {}, cond: '平坦。突っ込んでくる', un: 'QSa',
      f: E(-1, 0, 5, ['...2AA1.....', '...A..AA....', '...A..AA....', '...FFFFFF...'], [['C', 4, 6], ['D', 8, 6], ['W', 3, 9], ['W', 7, 9]]) },
    { name: '氷室', foe: '氷の運び手', bio: '王の酒を冷やした橇。いまは雇われの密偵が乗る。', cap: 80, par: 54, fast: 14, kind: 1, env: { mu: .06 }, cond: '床が凍結。矢避けの護符を持つ', un: 'JY',
      f: E(3, 1, 4, ['...2AA1.....', '..AA..A.....', '..AA..AA1...', '..FFFFFFF...'], [['C', 4, 5], ['V', 7, 5, 0, 0, 2], ['N', 7, 4], ['Q', 0, 5], ['R', 0, 6], ['c', 4, 3], ['W', 2, 8], ['W', 7, 8]]) },
    { name: '風の橋', foe: '橋守り', bio: '四十一の橋を守った。最後の橋は去年落ちた。', cap: 86, par: 58, fast: 15, kind: 2, env: { wind: -1.6 }, cond: '向かい風。盾の後ろから撃ってくる', un: 'EUZ',
      f: E(-1, 2, 4, ['...AAAA.....', '..2AAAAA1...', '..A..AAAA...', '..A..AAAA...', '..AAAAAAA...', '..FFFFFFF...'], [['C', 3, 6], ['K', 9, 6], ['V', 7, 4], ['d', 9, 8], ['W', 2, 10], ['W', 7, 10]]) },
    { name: '沈んだ聖堂', foe: '鐘撞き', bio: '水の底で時刻を告げる。聖女がひとり、残って聴いていた。', cap: 94, par: 64, fast: 24, kind: 3, env: { g: 6, damp: .5 }, cond: '半分水の中。結界を張る', un: 'GT',
      f: E(4, 1, 5, ['..AAAAAA1...', '..A..AAA....', '..A..AAA....', '..AAAAAA....', '..FFFFFF....'], [['C', 3, 6], ['P', 2, 3], ['J', 4, 4], ['B', 5, 3], ['V', 8, 6, 0, 0, 3], ['G', 0, 6], ['W', 2, 10], ['W', 6, 10]]) },
    { name: '塔の跡', foe: '塔打ち', bio: '賢者の塔を九つ建てた。賢者は一人も残らなかった。', cap: 102, par: 70, fast: 16, kind: 0, env: {}, cond: '平坦。山なりの砲撃', un: 'MIb',
      f: E(-1, 1, 5, ['..AAAAAAA...', '..AA..AAA...', '..AA..AAA...', '..AAAAAAAA..', '..FFFFFFFF..'], [['C', 4, 6], ['I', 3, 3], ['J', 5, 4], ['I', 6, 3], ['N', 9, 6], ['V', 10, 7], ['A', 9, 7], ['G', 0, 6], ['W', 2, 10], ['W', 5, 10], ['W', 8, 10]]) },
    { name: '竜の解体場', foe: '竜を解く者', bio: '最後の竜を解いた日、爆薬師の仕事も終わった。', cap: 108, par: 76, fast: 16, kind: 4, env: { bump: .55 }, cond: '中央に段差。爆発に注意', un: 'BO',
      f: E(5, 1, 5, ['...AAAAA1...', '..A..AAAA...', '..A..AAAA...', '..AAAAAAA...', '..FFFFFFF...'], [['C', 3, 6], ['I', 4, 3, 0, 0, 1], ['N', 9, 6, 0, 0, 1], ['N', 9, 7, 0, 0, 1], ['D', 9, 8], ['G', 0, 7], ['W', 2, 10], ['W', 7, 10]]) },
    { name: '凍った巡礼路', foe: '雪の巡礼車', bio: '道が閉じても、三冬走った。誰も止めに来なかった。', cap: 114, par: 80, fast: 24, kind: 1, env: { mu: .14, wind: -1.2 }, cond: '凍結と向かい風。追尾矢の雨',
      f: E(-1, 2, 4, ['..AAAAAA....', '..A..AAA1...', '..A..AAAA...', '..AAAAAAA...', '..FFFFFFF...'], [['C', 3, 5], ['P', 2, 2], ['P', 4, 2], ['P', 6, 2], ['V', 9, 7, 0, 0, 2], ['c', 9, 6], ['E', 0, 5], ['Q', 0, 7], ['G', 9, 8], ['a', 2, 9], ['a', 4, 9], ['a', 7, 9]]) },
    { name: '大釜の前', foe: '零号', bio: 'あなたが最初に組んだ機体。廃棄したはずだった。', cap: 126, par: 96, fast: 14, kind: 4, env: {}, cond: '平坦。どの間合いでも戦える',
      f: E(-1, 1, 3, ['.....2AA1...', '.....AAAA1..', '.AAAAAAAA...', '.AA....AA...', '.AA....AA...', '...AAAAAA...', '...FFFFFF...'], [['C', 3, 6], ['G', 5, 6], ['P', 1, 3], ['G', 3, 3], ['b', 5, 1, 0, 0, 3], ['D', 9, 6, 0, 0, 1], ['V', 9, 8, 0, 0, 3], ['Q', 9, 9], ['B', 1, 8], ['W', 1, 10], ['W', 4, 10], ['W', 7, 10]]) }
  ];
  // 雛形。最初の3つは防衛の初期編成にもなる
  const TEMPLATES = [
    { n: '狙撃車', ...E(1, 1, 5, ['...2AA1.....', '..AA..A.....', '..AA..A.....', '..AAAAAA1...', '..FFFFFFF...'], [['C', 4, 6], ['K', 7, 6], ['V', 7, 5, 0, 0, 2], ['W', 2, 10], ['W', 7, 10]]) },
    { n: '突撃機', ...E(0, 0, 5, ['..2AAAA1....', '..A..AAA....', '..A..AAA....', '..AAAAAAA...', '...FFFFF....'], [['C', 3, 6], ['D', 8, 6, 0, 0, 3], ['H', 5, 3], ['W', 3, 10], ['W', 6, 10]]) },
    { n: '矢倉', ...E(2, 2, 5, ['...2AAA1....', '..AA..AA....', '..AA..AA....', '...AAAA.....', '...FFFF.....'], [['C', 4, 6], ['P', 3, 3], ['P', 5, 3], ['W', 3, 10], ['W', 5, 10]]) },
    { n: '浮遊艇', ...E(3, 1, 4, ['...2AA1.....', '..AA..A.....', '..AA..FF1...', '...FFFF.....'], [['C', 4, 5], ['V', 7, 5, 0, 0, 2], ['N', 9, 6], ['R', 0, 5], ['L', 3, 8], ['L', 5, 8], ['L', 7, 7], ['L', 1, 7]]) },
    { n: '歩行砲台', ...E(4, 1, 3, ['....2AA1....', '..AAA..A....', '..AAA..AA...', '..AAAAAAA...', '...FFFFF....'], [['C', 5, 4], ['K', 9, 5], ['I', 2, 2], ['G', 0, 4], ['a', 2, 8], ['a', 6, 8]]) },
    { n: '重戦車', ...E(5, 1, 4, ['...2AAAA1...', '..AA..AAA1..', '..AA..AAAA..', '..AAAAAAAA..', '..FFFFFFFF..'], [['C', 4, 5], ['b', 4, 2, 0, 0, 1], ['N', 10, 6], ['G', 0, 6], ['Z', 2, 9], ['Z', 6, 9]]) }
  ];
  const START = TEMPLATES[0];
  g.Sim = { COLS, ROWS, U, PARTS, ORDER, CATS, size, occ, valid, design, TEMPLATES, costOf, affOf, syncOf, linked, encode, decode, create, STAGES, START, FREE_CAP: 120, LIMIT, CONDS, RUNES, RANGES, PILOTS, powerOf, liftOf, PRESS };
})(typeof window === 'undefined' ? globalThis : window);
