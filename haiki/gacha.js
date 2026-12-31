// ガチャの中身。通貨は遊んで得る「歯車」だけ。画面には触らない
(function (g) {
  const S = g.Sim, FREE = 'CAFX', // 装甲・骨組みは使い放題
    RANK = { 1: { n: '並', rate: 50, t: 'WRLQNVJMYd' }, 2: { n: '良', rate: 31, t: 'DHSKPIGUac' }, 3: { n: '極', rate: 14, t: 'EBTOZb' }, 4: { n: '人', rate: 5 } }, COST = 100, TEN = 900, PITY = 30, MAX = { W: 6, a: 6, Z: 4, L: 8, R: 4 }, BACK = 40, BACKP = 300;
  const START = { W: 2, V: 1, D: 1 }, rankOf = t => t in RANK ? 0 : [1, 2, 3].find(r => RANK[r].t.includes(t)) || 0, max = t => MAX[t] || 4;
  // st: { own, crew, pity }。floor=最低保証の等級
  function draw(st, rnd = Math.random, floor = 1) {
    st.pity = (st.pity || 0) + 1; let r = 4, x = rnd() * 100;
    if (st.pity < PITY) for (const k of [1, 2, 3, 4]) { if ((x -= RANK[k].rate) < 0) { r = k; break; } } r = Math.max(r, floor);
    if (r === 4) { st.pity = 0; const rest = [0, 1, 2, 3, 4, 5].filter(i => !st.crew.includes(i)), p = rest.length && rnd() < .8 ? rest[rnd() * rest.length | 0] : rnd() * 6 | 0; if (st.crew.includes(p)) return { r, p, back: BACKP }; st.crew.push(p); return { r, p, neu: 1 }; }
    const T = RANK[r].t, t = T[rnd() * T.length | 0], n = st.own[t] || 0; if (n >= max(t)) return { r, t, back: BACK }; st.own[t] = n + 1; return { r, t, neu: !n, n: n + 1 };
  }
  function ten(st, rnd) { const a = []; for (let i = 0; i < 10; i++) a.push(draw(st, rnd, i === 9 && !a.some(z => z.r > 2) ? 3 : 1)); return a; }
  const have = (st, t) => FREE.includes(t) ? Infinity : st.own[t] || 0;
  const count = (m, t) => m.reduce((n, q) => n + (q && q.t === t ? 1 : 0), 0);
  const lack = (st, m) => [...new Set(m.filter(Boolean).map(q => q.t))].filter(t => count(m, t) > have(st, t));
  g.Gacha = { RANK, COST, TEN, PITY, START, FREE, rankOf, draw, ten, have, count, lack, BACK, BACKP };
})(typeof window === 'undefined' ? globalThis : window);
