// BGM。音はすべて計算で作り、16分音符ごとに並べる。戦況で層が増え、体勢崩しで音が開く／こもる。
(function (g) {
  const RATE = 32000, mt = n => 440 * Math.pow(2, (n - 69) / 12), saw = p => 2 * (p - Math.floor(p + .5));
  const gen = (sec, f) => { const n = Math.floor(sec * RATE), a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = f(i / RATE, i / n); const e = Math.min(300, n); for (let i = 0; i < e; i++) a[n - 1 - i] *= i / e; return a; };
  let sd = 7; const rnd = () => { sd = sd * 16807 % 2147483647; return sd / 1073741823.5 - 1; };
  // 音色。高さのあるものは中央ド(60)で作り、再生速度で変える
  const BANK = {
    kick: () => gen(.32, t => Math.tanh((Math.sin(2 * Math.PI * (48 * t + 34 * (1 - Math.exp(-t * 34)) / 6)) * Math.exp(-t * 9) + (t < .004 ? rnd() * .6 : 0)) * 2.2) * .95),
    snare: () => { let l = 0; return gen(.24, t => { const n = rnd(); l += (n - l) * .55; return Math.tanh(((n - l * .4) * Math.exp(-t * 19) * .95 + Math.sin(2 * Math.PI * (195 * t + 5 * (1 - Math.exp(-t * 60)))) * Math.exp(-t * 24) * .9) * 1.7) * .8; }); },
    ghost: () => gen(.08, t => rnd() * Math.exp(-t * 60) * .5), hat: () => { let p = 0; return gen(.05, t => { const n = rnd(), h = n - p; p = n; return h * Math.exp(-t * 95) * .5; }); }, open: () => { let p = 0; return gen(.26, t => { const n = rnd(), h = n - p; p = n; return h * Math.exp(-t * 15) * .42; }); },
    crash: () => { let p = 0; return gen(1.7, t => { const n = rnd(), h = n - p * .7; p = n; return h * Math.exp(-t * 2.7) * .42; }); }, metal: () => gen(.5, t => (Math.sin(2 * Math.PI * 523 * t) + Math.sin(2 * Math.PI * 1391 * t) + Math.sin(2 * Math.PI * 2277 * t)) * Math.exp(-t * 11) * .22),
    rise: () => { let l = 0; return gen(1.4, (t, k) => { const n = rnd(); l += (n - l) * (.02 + k * k * .7); return l * k * k * .8; }); },
    bass: () => { let l = 0, m = 0; return gen(.9, t => { const f = mt(36), x = Math.tanh((saw(f * t) + saw(f * 1.011 * t) + saw(f * .5 * t) * .8) * 1.3); const c = .07 + .28 * Math.exp(-t * 7); l += (x - l) * c; m += (l - m) * c; return Math.tanh(m * 2.4) * .75; }); },
    lead: () => { let l = 0; return gen(1.1, t => { const f = mt(60), v = f * t + .012 * Math.sin(2 * Math.PI * 5.6 * t) * Math.min(1, t * 3) / .08 * .5, x = (saw(v) + saw(v * 1.006) + saw(v * .994) + (v % 1 < .3 ? .8 : -.35)) * .3; l += (x - l) * .52; return Math.tanh(l * 1.6) * Math.min(1, t * 220) * (.45 + .55 * Math.exp(-t * 2.6)) * .55; }); },
    arp: () => gen(.3, t => { const f = mt(60); return ((f * t % 1 < .25 ? 1 : -.33) + saw(f * 2 * t) * .3) * Math.exp(-t * 13) * .33; }),
    stab: () => { let l = 0; return gen(.5, t => { const f = mt(60); let x = 0; for (const [r, d] of [[1, 0], [1.4983, .003], [2, -.004], [1, .008], [1.4983, -.006]]) x += saw(f * r * (1 + d) * t); l += (x * .3 - l) * (.12 + .5 * Math.exp(-t * 12)); return Math.tanh(l * 1.7) * Math.exp(-t * 4.5) * .55; }); },
    pad: () => { let l = 0; return gen(3.2, (t, k) => { const f = mt(60); let x = 0; for (const d of [-.007, -.002, .003, .008]) x += saw(f * (1 + d) * t); l += (x * .24 - l) * .11; return l * Math.min(1, t * 2.4) * Math.min(1, (1 - k) * 3) * .6; }); }
  };
  // 曲。ch=根音と長短（m/M）、hook=[16分の位置, 音, 長さ]（2小節）、hook2は後半
  const THEMES = {
    lab: { bpm: 112, key: 52, ch: [[0, 'm'], [-4, 'M'], [3, 'M'], [-2, 'M']], soft: 1, hook: [[0, 12, 3], [3, 14, 3], [6, 15, 6], [14, 19, 2], [16, 17, 4], [22, 15, 2], [24, 14, 6]], hook2: [[0, 19, 4], [6, 17, 2], [8, 15, 4], [14, 14, 2], [16, 12, 6], [24, 10, 6]] },
    d0: { bpm: 172, key: 52, ch: [[0, 'm'], [-4, 'M'], [3, 'M'], [-2, 'M']], hook: [[0, 12, 3], [3, 15, 3], [6, 19, 4], [10, 17, 2], [12, 15, 2], [14, 14, 2], [16, 15, 3], [19, 14, 3], [22, 10, 6], [28, 14, 4]], hook2: [[0, 19, 3], [3, 22, 3], [6, 24, 6], [12, 22, 2], [14, 19, 2], [16, 17, 3], [19, 19, 3], [22, 15, 6], [28, 14, 2], [30, 15, 2]] },
    d1: { bpm: 174, key: 54, ch: [[0, 'm'], [-2, 'M'], [-4, 'M'], [-5, 'M']], hook: [[0, 19, 2], [2, 19, 1], [4, 17, 2], [6, 15, 4], [12, 12, 2], [14, 15, 2], [16, 17, 6], [24, 14, 3], [27, 15, 3], [30, 17, 2]], hook2: [[0, 24, 4], [6, 22, 2], [8, 20, 4], [14, 19, 2], [16, 20, 3], [19, 19, 3], [22, 16, 4], [28, 19, 4]] },
    d2: { bpm: 170, key: 50, ch: [[0, 'm'], [5, 'm'], [-4, 'M'], [-2, 'M']], hook: [[0, 12, 2], [3, 12, 2], [6, 15, 2], [8, 17, 6], [16, 20, 3], [19, 19, 3], [22, 17, 2], [24, 15, 6]], hook2: [[0, 24, 3], [3, 20, 3], [6, 19, 2], [8, 17, 4], [14, 19, 2], [16, 22, 6], [24, 19, 2], [26, 17, 2], [28, 14, 4]] },
    boss: { bpm: 180, key: 48, ch: [[0, 'm'], [1, 'M'], [-4, 'M'], [-5, 'M']], hook: [[0, 12, 2], [2, 13, 2], [4, 15, 4], [10, 12, 2], [12, 19, 4], [16, 20, 4], [20, 17, 2], [22, 13, 4], [28, 12, 4]], hook2: [[0, 24, 3], [3, 27, 3], [6, 24, 2], [8, 20, 6], [16, 23, 3], [19, 24, 3], [22, 19, 6], [28, 23, 4]] }
  };
  // n小節目の音。lv=激しさ0〜3。戻り値 [位置(16分), 音色, 音の高さ, 強さ, 長さ]
  function bar(name, n, lv) {
    const T = THEMES[name], E = [], [r, q] = T.ch[n % 4], k = T.key + r, tri = q === 'm' ? [0, 3, 7, 10] : [0, 4, 7, 11], sec = (n >> 3) & 1, fill = n % 8 === 7, H = (n % 8 < 4 ? T.hook : T.hook2).filter(h => (h[0] >> 4) === (n & 1)), add = (...a) => E.push(a);
    if (T.soft) { for (const s of [0, 6, 10]) add(s, 'kick', 60, s ? .4 : .6); add(4, 'ghost', 60, .8); add(12, 'snare', 60, .28); for (let s = 2; s < 16; s += 4) add(s, 'hat', 60, .4); for (const s of [0, 3, 6, 11, 14]) add(s, 'bass', k - 12, .42, 2); for (let s = 0; s < 16; s += 2) add(s, 'arp', k + 12 + tri[(s / 2 * 3 + n) % 4], .42); for (const z of [0, 1, 2]) add(0, 'pad', k + tri[z], .3, 16); if (n % 16 > 3) H.forEach(h => add(h[0] % 16, 'lead', T.key + h[1], .27, h[2])); return E; }
    if (T.march) { for (const s of [0, 4, 8, 12]) add(s, 'kick', 60, .75); for (const s of [4, 12]) add(s, 'snare', 60, .6); for (const s of fill ? [8, 9, 10, 11, 12, 13, 14, 15] : [7, 10, 15]) add(s, 'ghost', 60, .8); for (let s = 0; s < 16; s += 2) add(s, 'hat', 60, .4); }
    else { // 刻みの速い崩しドラム
      for (const s of sec ? [0, 3, 10] : [0, 10]) add(s, 'kick', 60, .95); if (lv > 1) add(6, 'kick', 60, .6); for (const s of [4, 12]) add(s, 'snare', 60, .9); for (const s of [7, 9, 15]) add(s, 'ghost', 60, .8); for (let s = 0; s < 16; s += lv > 1 ? 1 : 2) add(s, 'hat', 60, s % 4 === 2 ? .65 : .38); if (lv > 0) add(14, 'open', 60, .45);
      if (fill) for (const s of [8, 10, 11, 13, 14, 15]) add(s, 'snare', 60, .4 + s * .03); }
    if (n % 8 === 0) add(0, 'crash', 60, .6); if (n % 16 === 15) add(0, 'rise', 60, .5); if (n % 4 === 2) add(6, 'metal', 60, .35);
    for (const s of T.march ? [0, 2, 3, 6, 8, 10, 11, 14] : sec ? [0, 2, 3, 5, 6, 8, 11, 13, 14] : [0, 3, 6, 8, 9, 11, 14]) add(s, 'bass', k - 12 + (s === 11 ? 12 : s === 14 && !sec ? 7 : 0), .78, s % 3 ? 1 : 2);
    if (lv > 0) for (const s of sec ? [0, 6, 12] : [0, 3, 6]) add(s, 'stab', k + 12, .42, 3);
    if (lv > 0) for (let s = 0; s < 16; s++) if (lv > 2 || s % 2 === 0 || s % 8 === 3) add(s, 'arp', k + 24 + tri[(s * 3 + n) % 4], .3);
    add(0, 'pad', k + 12, .22, 16); add(0, 'pad', k + 12 + tri[1], .2, 16);
    if (lv > 1 || n % 16 > 7) H.forEach(h => { add(h[0] % 16, 'lead', T.key + 12 + h[1], .5, h[2]); if (lv > 2) add(h[0] % 16, 'lead', T.key + h[1], .28, h[2]); });
    return E;
  }

  let ac = null, out, filt, duck, echo, buf = null, now = null, step = 0, tNext = 0, evs = [], lv = 0, timer = 0, on = true, cur = null;
  function init(ctx) {
    if (ac) return; ac = ctx; out = ac.createGain(); out.gain.value = 0; filt = ac.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 16000; filt.Q.value = .8; duck = ac.createGain(); echo = ac.createDelay(1); const fb = ac.createGain(), eg = ac.createGain(), cp = ac.createDynamicsCompressor(); fb.gain.value = .34; eg.gain.value = .3; cp.threshold.value = -14; cp.ratio.value = 5; cp.attack.value = .004; cp.release.value = .16;
    duck.connect(filt); echo.connect(fb).connect(echo); echo.connect(eg).connect(filt); filt.connect(cp).connect(out).connect(ac.destination); buf = {}; for (const k in BANK) { const a = BANK[k](), b = ac.createBuffer(1, a.length, RATE); b.getChannelData(0).set(a); buf[k] = b; }
  }
  const dry = 'kick snare ghost hat open crash metal rise'.split(' ');
  function hit(t, [, k, n, v, len], s16) {
    const s = ac.createBufferSource(), a = ac.createGain(); s.buffer = buf[k]; const pit = !dry.includes(k); if (pit) s.playbackRate.value = Math.pow(2, (n - (k === 'bass' ? 36 : 60)) / 12);
    a.gain.setValueAtTime(v, t); s.start(t); if (len) { const e = t + len * s16; a.gain.setValueAtTime(v, Math.max(t, e - .02)); a.gain.linearRampToValueAtTime(.0001, e + (k === 'pad' ? .3 : .05)); s.stop(e + (k === 'pad' ? .35 : .08)); } s.connect(a); a.connect(pit ? duck : filt); if (k === 'lead' || k === 'stab') a.connect(echo);
    if (k === 'kick') { duck.gain.cancelScheduledValues(t); duck.gain.setValueAtTime(.45, t); duck.gain.linearRampToValueAtTime(1, t + .13); }
  }
  function tick() {
    if (!now || !ac || ac.state !== 'running') return; const s16 = 60 / THEMES[now].bpm / 4; if (tNext < ac.currentTime - .2) tNext = ac.currentTime + .05;
    while (tNext < ac.currentTime + .18) { const p = step % 16; if (p === 0) evs = bar(now, step >> 4, lv); for (const e of evs) if (e[0] === p) hit(tNext, e, s16); tNext += s16; step++; }
  }
  const M = {
    // 曲を替える。同じ曲なら続ける
    play(name) { cur = name; if (!ac || !on) return; if (now === name) return; const t = ac.currentTime; out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(out.gain.value, t); out.gain.linearRampToValueAtTime(.0001, t + (now ? .12 : .01)); setTimeout(() => { if (cur !== name || !on) return; now = name; step = 0; lv = 0; M.open(0); echo.delayTime.value = 60 / THEMES[name].bpm * .75; tNext = ac.currentTime + .06; const u = ac.currentTime; out.gain.cancelScheduledValues(u); out.gain.setValueAtTime(.0001, u); out.gain.linearRampToValueAtTime(THEMES[name].soft ? .34 : .4, u + .08); }, now ? 140 : 20); if (!timer) timer = setInterval(tick, 40); },
    level(n) { lv = Math.max(0, Math.min(3, n)); },
    // こもらせる(0〜1)。0で全開
    open(muf, sec = .1) { if (!ac) return; const t = ac.currentTime; filt.frequency.cancelScheduledValues(t); filt.frequency.setValueAtTime(Math.max(100, filt.frequency.value), t); filt.frequency.exponentialRampToValueAtTime(muf ? 420 : 16000, t + sec); },
    // 「いまだ」の合図。次の拍を待たずに音を足す
    drop() { if (!ac || !on || !now) return; const t = ac.currentTime + .01, k = THEMES[now].key, s = 60 / THEMES[now].bpm / 4; hit(t, [0, 'crash', 60, .8], s); hit(t, [0, 'kick', 60, 1], s); [0, 7, 12].forEach(z => hit(t, [0, 'stab', k + 12 + z, .5, 6], s)); lv = 3; },
    end(win) { if (!ac || !on || !now) return; const k = THEMES[now].key, t = ac.currentTime + .02; now = null; cur = null; const u = ac.currentTime; out.gain.cancelScheduledValues(u); out.gain.setValueAtTime(.38, u); M.open(win ? 0 : .8, .3); hit(t, [0, 'crash', 60, .8], .1); hit(t, [0, 'kick', 60, 1], .1); if (win) { [[0, 12], [.14, 15], [.28, 19], [.42, 24]].forEach(([d, z]) => hit(t + d, [0, 'lead', k + z, .5, 3], .1)); [0, 3, 7, 12].forEach(z => hit(t + .42, [0, 'pad', k + 12 + z, .4, 14], .1)); } else [0, 3, 6].forEach(z => hit(t, [0, 'pad', k + z, .5, 16], .1)); },
    enable(v) { on = v; if (!v) { now = null; if (ac) { const t = ac.currentTime; out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(0, t, .05); } } else if (cur) M.play(cur); }, init, get now() { return now; }, THEMES, BANK, bar, RATE
  };
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
  g.Music = M;
})(typeof window === 'undefined' ? globalThis : window);
