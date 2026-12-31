// 魔導機の絵。1マス＝1×1、中心が原点、y軸は下向き、右が前。光は左上から。
(function (g) {
  const INK = '#0a1a1f', GOLD = '#a58c5c', RED = '#c2453a';
  const SIDE = [{ a: '#dcd8cb', b: '#949c98', c: '#4c575c', glow: '#a9dcd4' }, { a: '#a8584f', b: '#6b3433', c: '#331c20', glow: '#f0957c' }];
  const EL = ['#a4f3e2', '#ff8b3d', '#9fe2ff', '#ffe873'], EL2 = ['#2f9c8f', '#d63a1c', '#3d86d8', '#d9a21b'];
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const poly = (c, p) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); };
  const lg = (c, a, b, ...s) => { const q = c.createLinearGradient(0, a, 0, b); s.forEach((k, i) => q.addColorStop(i / (s.length - 1), k)); return q; };
  const fill = (c, f, w = .035, s = INK) => { c.fillStyle = f; c.fill(); if (w) { c.lineWidth = w; c.strokeStyle = s; c.stroke(); } };
  const gold = (c, r = .4) => lg(c, -r, r, '#d9c899', '#a58c5c', '#5f4d2f'), dot = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = f; c.fill(); };
  const gem = (c, x, y, r, a, b) => { poly(c, [[x, y - r], [x + r * .72, y], [x, y + r], [x - r * .72, y]]); fill(c, b, .025); poly(c, [[x, y - r], [x + r * .72, y], [x, y]]); c.fillStyle = a; c.fill(); poly(c, [[x, y - r], [x - r * .72, y], [x, y]]); c.fillStyle = '#ffffffb0'; c.fill(); };
  // 魔法陣。半径1
  function circle(c, col, rot, n = 6, a = 1) {
    c.save(); c.globalAlpha *= a; c.rotate(rot); c.strokeStyle = col; c.lineWidth = .05; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.stroke(); c.lineWidth = .03; c.beginPath(); c.arc(0, 0, .82, 0, 7); c.stroke();
    c.beginPath(); for (let i = 0; i <= n; i++) { const t = i * (n === 5 ? 2 : 1) * Math.PI * 2 / n; c.lineTo(Math.cos(t) * .8, Math.sin(t) * .8); } if (n === 6) for (const o of [0, 1]) { for (let i = 0; i < 4; i++) { const t = (i * 2 + o) * Math.PI / 3; i ? c.lineTo(Math.cos(t) * .8, Math.sin(t) * .8) : c.moveTo(Math.cos(t) * .8, Math.sin(t) * .8); } } c.stroke();
    for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * Math.PI / 6); c.beginPath(); c.moveTo(.86, 0); c.lineTo(.96, i % 3 ? .05 : -.05); c.lineTo(.96, i % 2 ? -.04 : .06); c.stroke(); c.restore(); } c.restore();
  }
  function part(c, t, d, o = {}) {
    const S = SIDE[o.side || 0], act = o.act || 0, T = o.t || 0, id = o.i || 0, e = o.e || 0, E = e ? EL[e] : S.glow, E2 = e ? EL2[e] : (o.side ? '#a32c3a' : EL2[0]);
    c.save(); c.lineJoin = 'round'; c.lineCap = 'butt';
    const turn = () => c.rotate(-d * Math.PI / 2), enamel = (r = .46) => lg(c, -r, r, S.a, S.b, S.c);
    const box = () => { rr(c, -.48, -.48, .96, .96, .2); fill(c, enamel()); rr(c, -.41, -.41, .82, .82, .15); c.lineWidth = .04; c.strokeStyle = GOLD; c.stroke(); };
    if (t === 'C' && o.pilot >= 0) {
      box(); const h = Math.max(0, o.hp ?? 1); c.save(); rr(c, -.37, -.37, .74, .74, .12); fill(c, '#0c2a31', .05, GOLD); c.clip(); const q = c.createRadialGradient(0, 0, 0, 0, 0, .5); q.addColorStop(0, h < .5 ? '#ff7a5a' : S.glow); q.addColorStop(1, '#0c2a31'); c.globalAlpha = .55; c.fillStyle = q; c.fillRect(-.4, -.4, .8, .8); c.globalAlpha = 1; c.imageSmoothingEnabled = false; const b = Math.sin(T * 5) * .012; c.drawImage(Pilots.heads[o.pilot], -.34, -.31 + b, .68, .68); c.fillStyle = '#ffffff2e'; poly(c, [[-.37, -.37], [-.05, -.37], [-.37, .1]]); c.fill(); c.restore(); if (h < .5) { c.strokeStyle = '#ff7a5a'; c.lineWidth = .03; rr(c, -.37, -.37, .74, .74, .12); c.stroke(); }
    } else if (t === 'C') {
      box(); const h = Math.max(0, o.hp ?? 1), f = .75 + Math.sin(T * (h < .5 ? 13 : 2.5)) * .22; c.beginPath(); c.arc(0, 0, .35, 0, 7); fill(c, '#0c2a31', .05, GOLD);
      c.save(); c.scale(.32, .32); circle(c, S.glow, T * .8, 6, .7); c.restore();
      const q = c.createRadialGradient(0, 0, 0, 0, 0, .34); q.addColorStop(0, '#ffffff'); q.addColorStop(.35, h < .5 ? '#ffb27a' : S.glow); q.addColorStop(1, S.glow + '00'); c.globalAlpha = f; dot(c, 0, 0, .34, q); c.globalAlpha = 1; gem(c, 0, 0, .2, h < .5 ? '#ff9c6a' : S.glow, E2);
    } else if (t === 'F') {
      const s = (w, col) => { c.lineWidth = w; c.strokeStyle = col; rr(c, -.41, -.41, .82, .82, .16); c.stroke(); c.beginPath(); for (const [x, y, a] of [[-.41, -.41, 0], [.41, -.41, 1], [.41, .41, 2], [-.41, .41, 3]]) { c.moveTo(x + Math.cos(a * Math.PI / 2) * .41, y + Math.sin(a * Math.PI / 2) * .41); c.arc(x, y, .41, a * Math.PI / 2, (a + 1) * Math.PI / 2); } c.stroke(); };
      s(.13, INK); s(.075, gold(c)); dot(c, 0, 0, .06, S.a);
    } else if (t === 'A') {
      c.save(); rr(c, -.48, -.48, .96, .96, .16); fill(c, S.c); c.clip(); for (let r = 0; r < 5; r++) for (let k = -2; k < 3; k++) { const x = k * .27 + (r % 2) * .135, y = -.5 + r * .22; c.beginPath(); c.moveTo(x - .14, y - .12); c.lineTo(x + .14, y - .12); c.quadraticCurveTo(x + .14, y + .1, x, y + .2); c.quadraticCurveTo(x - .14, y + .1, x - .14, y - .12); const q = c.createLinearGradient(0, y - .1, 0, y + .2); q.addColorStop(0, S.c); q.addColorStop(1, S.a); fill(c, q, .02); } c.restore(); rr(c, -.46, -.46, .92, .92, .15); c.lineWidth = .06; c.strokeStyle = gold(c); c.stroke();
    } else if (t === 'W') {
      c.beginPath(); c.arc(0, 0, .52, 0, 7); fill(c, '#17333a'); c.lineWidth = .06; c.strokeStyle = gold(c); c.beginPath(); c.arc(0, 0, .43, 0, 7); c.stroke(); c.lineWidth = .055; for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * Math.PI / 4); c.beginPath(); c.moveTo(.1, 0); c.quadraticCurveTo(.25, .1, .42, 0); c.strokeStyle = i % 2 ? GOLD : S.b; c.stroke(); c.restore(); } dot(c, 0, 0, .15, GOLD); dot(c, 0, 0, .1, S.c); dot(c, -.02, -.02, .055, S.glow);
    } else if (t === 'D') {
      turn(); c.beginPath(); c.moveTo(-.02, -.33); c.quadraticCurveTo(.5, -.2, .95, 0); c.quadraticCurveTo(.5, .2, -.02, .33); c.closePath(); c.save(); fill(c, e ? lg(c, -.33, .33, '#ffffff', E, E2) : lg(c, -.33, .33, '#fffaf0', '#dccfae', '#8b7a5c'), .04); c.clip(); c.lineWidth = .045; c.strokeStyle = e ? E2 : '#7a6646'; const k = act > .1 ? (T * 4 % 1) * .18 : 0; for (let i = -2; i < 7; i++) { c.beginPath(); c.moveTo(i * .18 + k - .06, -.4); c.quadraticCurveTo(i * .18 + .16 + k, 0, i * .18 + k + .08, .4); c.stroke(); } c.restore();
      rr(c, -.48, -.38, .52, .76, .16); fill(c, enamel(.38)); rr(c, -.06, -.4, .11, .8, .05); fill(c, gold(c)); gem(c, -.26, 0, .16, E, E2);
    } else if (t === 'K') {
      turn(); c.save(); c.rotate((o.aim || 0) * (d === 2 ? -1 : 1)); const b = -act * .16; poly(c, [[-.1 + b, -.12], [.5 + b, -.17], [.78 + b, -.27], [.7 + b, 0], [.78 + b, .27], [.5 + b, .17], [-.1 + b, .12]]); fill(c, enamel(.27)); for (const x of [.14, .46]) { rr(c, x + b, -.19, .07, .38, .03); fill(c, gold(c, .2), .02); } dot(c, .66 + b, 0, .1 + act * .06, E); dot(c, .66 + b, 0, .05, '#fff'); c.restore();
      c.beginPath(); c.arc(-.14, 0, .33, 0, 7); fill(c, enamel(.33)); c.lineWidth = .045; c.strokeStyle = GOLD; c.beginPath(); c.arc(-.14, 0, .26, 0, 7); c.stroke(); gem(c, -.14, 0, .18, E, E2);
    } else if (t === 'R') {
      turn(); const f = act ? Math.sin(T * 16) * .13 : 0; for (let i = 4; i >= 0; i--) { c.save(); c.rotate((i - 2) * .3 + (i - 2) * f * .5); c.beginPath(); c.moveTo(.3, 0); c.quadraticCurveTo(-.2, -.17, -.66 + Math.abs(i - 2) * .06, .02); c.quadraticCurveTo(-.2, .13, .3, 0); const q = c.createLinearGradient(-.6, 0, .3, 0); q.addColorStop(0, S.glow); q.addColorStop(.4, S.a); q.addColorStop(1, S.b); fill(c, q, .025); c.restore(); }
      poly(c, [[.08, -.18], [.47, 0], [.08, .18]]); fill(c, gold(c, .2)); dot(c, .17, 0, .06, S.glow);
    } else if (t === 'H') {
      turn(); const a = act > 0 ? .45 * act : -.7; rr(c, -.48, -.34, .62, .68, .18); fill(c, enamel(.34)); rr(c, -.42, -.28, .5, .56, .13); c.lineWidth = .035; c.strokeStyle = GOLD; c.stroke(); c.rotate(d === 2 ? -a : a); rr(c, -.16, -.055, .8, .11, .05); fill(c, gold(c, .07));
      poly(c, [[.48, -.36], [.84, -.27], [.77, 0], [.84, .27], [.48, .36], [.55, 0]]); fill(c, enamel(.36)); gem(c, .65, 0, .14, E, E2); dot(c, -.1, 0, .1, GOLD);
    } else if (t === 'S') {
      turn(); const x = act * .75; rr(c, -.1 + x, -.055, .44, .11, .02); fill(c, gold(c, .06)); poly(c, [[.24 + x, 0], [.33 + x, -.17], [.64 + x, 0], [.33 + x, .17]]); fill(c, lg(c, -.17, .17, '#fff', E, E2)); rr(c, -.48, -.31, .68, .62, .22); fill(c, enamel(.31)); c.lineWidth = .05; c.strokeStyle = GOLD; c.beginPath(); c.moveTo(-.34, 0); c.lineTo(.06, 0); c.moveTo(-.06, -.15); c.lineTo(-.06, .15); c.stroke();
    } else if (t === 'M') {
      const q = c.createRadialGradient(-.1, -.12, .02, 0, 0, .34); q.addColorStop(0, '#fff'); q.addColorStop(.3, '#d7a6ff'); q.addColorStop(1, '#2b1650'); dot(c, 0, 0, .3, q); for (const [r, k] of [[.6, .3], [-.6, .3]]) { c.save(); c.rotate(r + (act ? T * 2 : 0)); c.beginPath(); c.ellipse(0, 0, .46, .46 * k, 0, 0, 7); c.lineWidth = .08; c.strokeStyle = INK; c.stroke(); c.lineWidth = .045; c.strokeStyle = GOLD; c.stroke(); c.restore(); } rr(c, -.47, -.47, .94, .94, .3); c.lineWidth = .05; c.strokeStyle = S.b; c.stroke();
    } else if (t === 'J') {
      box(); const s = Math.sin(T * 2) * .12; c.lineWidth = .06; c.strokeStyle = '#6d4f22'; c.beginPath(); c.moveTo(0, -.3); c.lineTo(0, .3); c.moveTo(-.18, .31); c.lineTo(.18, .31); c.stroke(); c.save(); c.translate(0, -.22); c.rotate(s); c.beginPath(); c.moveTo(-.3, 0); c.lineTo(.3, 0); c.stroke(); for (const x of [-.29, .29]) { c.save(); c.translate(x, 0); c.rotate(-s); c.lineWidth = .02; c.beginPath(); c.moveTo(0, 0); c.lineTo(-.1, .24); c.moveTo(0, 0); c.lineTo(.1, .24); c.stroke(); c.beginPath(); c.arc(0, .24, .12, 0, Math.PI); fill(c, gold(c), .025); c.restore(); } c.restore(); dot(c, 0, -.25, .07, S.glow);
    } else if (t === 'G') {
      rr(c, -.4, .28, .8, .2, .06); fill(c, gold(c, .48)); rr(c, -.17, -.48, .34, .2, .05); fill(c, gold(c, .48)); c.beginPath(); c.arc(0, .02, .36, 0, 7); fill(c, '#132f38'); c.save(); c.beginPath(); c.arc(0, .02, .32, 0, 7); c.clip(); c.fillStyle = lg(c, -.2, .36, '#ffe0a0', '#ff7a45', '#a81f3c'); c.beginPath(); c.moveTo(-.5, .5); for (let x = -.5; x <= .5; x += .1) c.lineTo(x, -.04 + Math.sin(x * 9 + T * 5) * .05); c.lineTo(.5, .5); c.fill(); dot(c, -.1, .14 + Math.sin(T * 3) * .05, .045, '#fff2c8'); dot(c, .12, .08 - Math.sin(T * 4) * .05, .03, '#fff2c8'); c.restore(); c.strokeStyle = '#ffffff90'; c.lineWidth = .04; c.beginPath(); c.arc(0, .02, .26, 3.5, 4.4); c.stroke();
    } else if (t === 'L') {
      const y = act ? Math.sin(T * 3 + id) * .03 : 0; c.translate(0, y); c.save(); c.translate(0, .34); c.scale(.4, .11); circle(c, S.glow, T * 2, 6, act ? 1 : .6); c.restore(); poly(c, [[-.42, -.14], [-.2, -.36], [.16, -.4], [.44, -.16], [.24, .14], [.02, .3], [-.2, .12]]); fill(c, lg(c, -.4, .3, S.a, S.b, S.c)); poly(c, [[-.42, -.14], [.02, -.1], [.44, -.16], [.16, -.4], [-.2, -.36]]); c.fillStyle = '#ffffff50'; c.fill(); c.strokeStyle = E2; c.lineWidth = .07; c.beginPath(); c.moveTo(-.02, -.12); c.lineTo(.08, .02); c.lineTo(-.05, .06); c.lineTo(.02, .2); c.stroke(); c.strokeStyle = S.glow; c.lineWidth = .035; c.stroke();
    } else if (t === 'Q') {
      box(); for (const y of [-.2, .04, .28]) { c.beginPath(); c.moveTo(.34, y - .08); c.quadraticCurveTo(-.05, y - .16, -.36, y + .04); c.quadraticCurveTo(0, y + .02, .34, y - .08); fill(c, act > .1 ? '#fff' : S.glow, .025); } gem(c, .24, -.02, .13, S.glow, E2);
    } else if (t === 'E') {
      box(); c.beginPath(); c.arc(0, 0, .33, 0, 7); fill(c, '#0c2a31', .04, GOLD); c.save(); c.scale(.29, .29); circle(c, act > .1 ? '#fff' : S.glow, T * 1.4, 5); c.restore(); for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2 + Math.PI / 4); poly(c, [[.3, -.07], [.5, 0], [.3, .07]]); fill(c, gold(c, .1), .02); c.restore(); } dot(c, 0, 0, .09, '#fff');
    } else if ('NYVTPI'.includes(t)) {
      if (t === 'I') { rr(c, -.44, .1, .88, .36, .12); fill(c, enamel()); c.save(); c.rotate(-.95); rr(c, -.2 - act * .12, -.2, .62, .4, .08); fill(c, enamel(.2)); rr(c, .32 - act * .12, -.25, .13, .5, .04); fill(c, gold(c, .25)); dot(c, .4 - act * .12, 0, .1, E); c.restore(); gem(c, -.22, .28, .12, E, E2); }
      else {
        turn(); const aim = (o.aim || 0) * (d === 2 ? -1 : 1);
        if (t === 'P') { rr(c, -.44, -.4, .74, .8, .12); fill(c, enamel(.4)); for (const y of [-.24, 0, .24]) { poly(c, [[.12, y - .08], [.42, y], [.12, y + .08]]); fill(c, E, .025); rr(c, -.3, y - .05, .42, .1, .03); fill(c, gold(c, .06), .02); } }
        else { c.save(); c.rotate(aim); const b = -act * .14;
          if (t === 'N') { for (const y of [-.13, .13]) { poly(c, [[-.1 + b, y - .1], [.56 + b, y - .13], [.56 + b, y + .13], [-.1 + b, y + .1]]); fill(c, enamel(.25)); } rr(c, .42 + b, -.29, .1, .58, .03); fill(c, gold(c)); dot(c, .56 + b, -.13, .06, E); dot(c, .56 + b, .13, .06, E); }
          if (t === 'V') { c.lineWidth = .1; c.strokeStyle = INK; c.beginPath(); c.moveTo(.08 + b, -.46); c.quadraticCurveTo(.46 + b, -.2, .4 + b, 0); c.quadraticCurveTo(.46 + b, .2, .08 + b, .46); c.stroke(); c.lineWidth = .05; c.strokeStyle = GOLD; c.stroke(); c.lineWidth = .02; c.strokeStyle = E; c.beginPath(); c.moveTo(.08 + b, -.46); c.lineTo(-.12 + b, 0); c.lineTo(.08 + b, .46); c.stroke(); for (const y of [-.08, .08]) { rr(c, -.1 + b, y - .035, .72, .07, .02); fill(c, S.a, .02); } }
          if (t === 'T') { rr(c, -.1, -.05, .6, .1, .02); fill(c, gold(c, .05)); for (const y of [-1, 1]) { c.beginPath(); c.moveTo(.3, y * .05); c.quadraticCurveTo(.5, y * .32, .78, y * .16); c.quadraticCurveTo(.56, y * .16, .48, 0); fill(c, enamel(.3), .025); } gem(c, .6, 0, .15 + act * .05, E, E2); }
          if (t === 'Y') { c.lineWidth = .06; c.strokeStyle = GOLD; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(-.02 + i * .11, 0, .07, .05, 0, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(.36, 0); c.lineTo(.82, 0); c.lineTo(.6, -.26); c.moveTo(.82, 0); c.lineTo(.6, .26); c.lineWidth = .15; c.strokeStyle = INK; c.stroke(); c.lineWidth = .08; c.strokeStyle = S.a; c.stroke(); }
          c.restore(); c.beginPath(); c.arc(-.16, 0, .3, 0, 7); fill(c, enamel(.3)); c.lineWidth = .04; c.strokeStyle = GOLD; c.beginPath(); c.arc(-.16, 0, .23, 0, 7); c.stroke(); gem(c, -.16, 0, .15, E, E2); }
      }
    } else if (t === 'U') {
      c.beginPath(); c.moveTo(-.46, 0); c.quadraticCurveTo(0, -.52, .46, 0); c.quadraticCurveTo(0, .52, -.46, 0); fill(c, '#fbf6e6', .05); dot(c, .04, 0, .22, E2); dot(c, .04, 0, .15, S.glow); poly(c, [[.04, -.15], [.09, 0], [.04, .15], [-.01, 0]]); c.fillStyle = INK; c.fill(); dot(c, .1, -.08, .04, '#fff'); c.lineWidth = .05; c.strokeStyle = GOLD; for (const x of [-.24, 0, .24]) { c.beginPath(); c.moveTo(x, -.3); c.lineTo(x * 1.3, -.46); c.moveTo(x, .3); c.lineTo(x * 1.3, .46); c.stroke(); }
    } else if (t === 'O') {
      c.beginPath(); c.arc(0, 0, .45, 0, 7); fill(c, gold(c)); c.beginPath(); c.arc(0, 0, .35, 0, 7); fill(c, '#fbf6e6', .025); for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * Math.PI / 6); c.fillStyle = INK; c.fillRect(-.015, -.33, .03, i % 3 ? .05 : .09); c.restore(); } c.lineWidth = .05; c.strokeStyle = E2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(T * 3 - 1.5) * .27, Math.sin(T * 3 - 1.5) * .27); c.moveTo(0, 0); c.lineTo(Math.cos(T * .4) * .17, Math.sin(T * .4) * .17); c.stroke(); dot(c, 0, 0, .05, GOLD);
    } else if (t === 'B') {
      c.beginPath(); c.moveTo(-.4, -.38); c.quadraticCurveTo(0, -.54, .4, -.38); c.quadraticCurveTo(.44, .2, 0, .48); c.quadraticCurveTo(-.44, .2, -.4, -.38); fill(c, enamel()); c.lineWidth = .05; c.strokeStyle = GOLD; c.stroke(); c.save(); c.translate(0, -.04); c.scale(.27, .27); circle(c, E2, T, 5); c.restore(); gem(c, 0, -.04, .11, S.glow, E2);
    }
    if (o.hp < .65 && t !== 'C') { const cr = () => { c.beginPath(); c.moveTo(-.4, -.16); c.lineTo(-.16, -.08); c.lineTo(-.2, .12); c.lineTo(.1, .26); if (o.hp < .35) { c.moveTo(.4, -.28); c.lineTo(.14, -.12); c.lineTo(.26, .12); c.lineTo(.12, .4); } c.stroke(); }; c.strokeStyle = INK; c.lineWidth = .07; cr(); c.strokeStyle = S.glow; c.lineWidth = .022; cr(); }
    c.restore();
  }
  function fit(cv, k) {
    const w = cv.clientWidth, h = cv.clientHeight, r = k || Math.min(2.5, devicePixelRatio || 1), W = Math.round(w * r), H = Math.round(h * r);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const c = cv.getContext('2d'); c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, w, h); return [c, w, h];
  }
  function icon(cv, t, d, s = .8, e = 0, pilot = -1) { const [c, w, h] = fit(cv); if (!w || !t) return; c.translate(w / 2, h / 2); c.scale(w * s, w * s); part(c, t, d, { side: 0, hp: 1, e, pilot }); }
  // 0廃園 1氷室 2風の橋 3沈んだ聖堂 4大釜。[空の上, 空の下, 床, 影, 灯り]
  const AIR = [['#262d33', '#8b9292', '#363b3d', '#1b2024', '#dfe0d6'], ['#2c3a46', '#b3bfc3', '#8f9ca2', '#212c35', '#eef3f2'], ['#33343c', '#b39d8c', '#37383d', '#1f2127', '#efe3cd'], ['#1c2a2e', '#5c7a77', '#22302f', '#121d1f', '#c4ddd2'], ['#271d20', '#9c5a44', '#2e2526', '#171214', '#efc08a']];
  function scene(c, w, h, kind, gx, y0, s, t = 0) {
    const [top, low, floor, shade, light] = AIR[kind], X = (x, k) => w / 2 + (x - gx * k) * s, far = (a, f) => { c.save(); c.globalAlpha = a; c.fillStyle = shade; f(); c.restore(); };
    let q = c.createLinearGradient(0, y0 - 13 * s, 0, y0); q.addColorStop(0, top); q.addColorStop(1, low); c.fillStyle = q; c.fillRect(0, 0, w, h);
    const mx = X(2, .08), my = y0 - 7.4 * s; q = c.createRadialGradient(mx, my, 0, mx, my, 6 * s); q.addColorStop(0, light + 'aa'); q.addColorStop(1, light + '00'); c.fillStyle = q; c.fillRect(0, 0, w, y0);
    if (kind < 3) { dot(c, mx, my, 1.7 * s, light); far(.12, () => { dot(c, mx - .5 * s, my + .2 * s, .4 * s, shade); dot(c, mx + .6 * s, my - .5 * s, .28 * s, shade); }); }
    c.fillStyle = light; for (let k = 0; k < 34; k++) { c.globalAlpha = .25 + (k % 4) * .15; const y = (k * 61.7) % Math.max(1, y0 - 5 * s); c.fillRect((k * 97.3) % w, y, k % 5 ? 1.3 : 2.3, k % 5 ? 1.3 : 2.3); } c.globalAlpha = 1;
    // 尖塔、飛梁、尖頭窓
    const spire = (x, k, H, W) => { const a = X(x, k), b = W * s, y = y0 - H * s; c.fillRect(a, y, b, H * s); poly(c, [[a - .12 * s, y], [a + b / 2, y - 2.4 * W * s], [a + b + .12 * s, y]]); c.fill(); };
    const arch = (x, k, H, W) => { const a = X(x, k), b = W * s, y = y0 - H * s, p = .28 * s; c.beginPath(); c.moveTo(a - p, y0); c.lineTo(a - p, y); c.quadraticCurveTo(a, y - W * .75 * s, a + b / 2, y - W * 1.05 * s); c.quadraticCurveTo(a + b, y - W * .75 * s, a + b + p, y); c.lineTo(a + b + p, y0); c.lineTo(a + b, y0); c.lineTo(a + b, y); c.quadraticCurveTo(a + b * .92, y - W * .55 * s, a + b / 2, y - W * .82 * s); c.quadraticCurveTo(a + b * .08, y - W * .55 * s, a, y); c.lineTo(a, y0); c.closePath(); c.fill(); };
    if (kind === 0) { far(.35, () => { for (const [x, H, W] of [[-9, 5, 1.2], [-6.5, 7, 1.5], [-3, 4, 1], [5, 6, 1.4], [8, 4.5, 1.1]]) spire(x, .2, H, W); }); far(.6, () => { for (let i = -4; i < 5; i++) if (i % 3) arch(i * 4, .4, 2.7, 2.7); for (let i = -9; i < 10; i++) { c.beginPath(); c.ellipse(X(i * 2.1, .5), y0, 1.3 * s, (.6 + (i * i) % 3 * .35) * s, 0, Math.PI, 0); c.fill(); } }); }
    if (kind === 1) { far(.3, () => { for (let i = -3; i < 4; i++) arch(i * 5, .25, 5, 3.8); }); c.save(); for (let i = -9; i < 10; i++) { const x = X(i * 2.3 + (i % 2) * .5, .45), H = (1.2 + (i * i * 3) % 5 * .6) * s, l = .45 * s; c.globalAlpha = .55; poly(c, [[x, y0], [x + l * .2, y0 - H], [x + l, y0 - H * 1.15], [x + l * 1.7, y0]]); c.fillStyle = '#d9f7ff'; c.fill(); poly(c, [[x + l, y0 - H * 1.15], [x + l * 1.7, y0], [x + l * .9, y0]]); c.fillStyle = '#5fa9cf'; c.fill(); } c.restore(); }
    if (kind === 2) { far(.3, () => { for (const [x, H, W] of [[-8, 6, 1.6], [7, 8, 1.8]]) spire(x, .15, H, W); }); far(.62, () => { for (let i = -4; i < 5; i++) arch(i * 4.4, .4, 1.4, 3.8); c.fillRect(0, y0 - 5.9 * s, w, .45 * s); }); c.save(); c.fillStyle = '#fff3dc'; c.globalAlpha = .22; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(X(-9 + i * 5, .1), y0 - (3 + i % 3 * 2.4) * s, 2.8 * s, .28 * s, 0, 0, 7); c.fill(); } c.restore(); }
    if (kind === 3) { far(.45, () => { for (let i = -3; i < 4; i++) arch(i * 5, .3, 5.4, 3.6); }); c.save(); c.globalAlpha = .13; c.fillStyle = light; for (const x of [-5, 0, 5]) { poly(c, [[X(x, .2), y0 - 12 * s], [X(x + 1, .2), y0 - 12 * s], [X(x + 3.6, .2), y0], [X(x - .4, .2), y0]]); c.fill(); } c.restore(); }
    if (kind === 4) { far(.5, () => { for (let i = -3; i < 4; i++) arch(i * 5.4, .2, 5.2, 4); }); far(.85, () => { c.beginPath(); c.ellipse(X(1, .35), y0 - 1.6 * s, 3 * s, 2 * s, 0, 0, Math.PI); c.fill(); c.fillRect(X(-2.3, .35), y0 - 1.9 * s, 6.6 * s, .35 * s); }); c.save(); c.globalAlpha = .8; c.fillStyle = '#ffd37a'; c.beginPath(); c.ellipse(X(1, .35), y0 - 1.9 * s, 2.9 * s, .22 * s, 0, 0, 7); c.fill(); c.restore(); }
    q = c.createLinearGradient(0, y0, 0, y0 + 5 * s); q.addColorStop(0, floor); q.addColorStop(1, shade); c.fillStyle = q; c.fillRect(0, y0, w, h - y0); c.fillStyle = light + '77'; c.fillRect(0, y0, w, Math.max(1.5, .04 * s));
    c.save(); c.translate(X(0, 1), y0 + 1.5 * s); c.scale(6.5 * s, 1.15 * s); circle(c, light, 0, 6, .3); c.restore();
    c.fillStyle = light; for (let k = 0; k < 16; k++) { const x = (k * 83.1 + Math.sin(t * .7 + k) * 22) % w, y = y0 - ((k * 47 + t * (12 + k % 5 * 5)) % (y0 * .8)); c.globalAlpha = .35 + Math.sin(t * 2 + k * 2) * .25; c.beginPath(); c.arc(x, y, 1.2 + k % 3 * .7, 0, 7); c.fill(); } c.globalAlpha = 1;
  }
  const water = (c, w, y0, s, t) => { c.fillStyle = '#5fd8c82e'; c.beginPath(); c.moveTo(0, y0); for (let x = 0; x <= w; x += 12) c.lineTo(x, y0 - 2.1 * s + Math.sin(x * .02 + t * 1.6) * .08 * s); c.lineTo(w, y0); c.fill(); };
  g.Art = { part, fit, icon, scene, water, circle, INK, RED, GOLD, EL, EL2, SIDE };
})(window);
