// Todos os sons são gerados na hora, sem arquivos. Sem música: só o ruído da fase, os inimigos e os efeitos.
let ctx, geral, buf = {}, ult = {}, prox = 0, mudo = false; const TA = 22050;
const rui = () => Math.random() * 2 - 1, { sin, exp, PI, sign, min, max } = Math;
function faz(dur, f) { // f(t, estado) -> amostra; estado guarda fases e filtros
  const n = dur * TA | 0, b = ctx.createBuffer(1, n, TA), d = b.getChannelData(0), s = { p: 0, q: 0, a: 0, b: 0 };
  s.osc = hz => sin((s.p += hz / TA * 2 * PI)); s.osc2 = hz => sin((s.q += hz / TA * 2 * PI)); s.pb = (x, k) => (s.a += (x - s.a) * k); s.pb2 = (x, k) => (s.b += (x - s.b) * k);
  for (let i = 0; i < n; i++) d[i] = max(-1, min(1, f(i / TA, s))) * min(1, (n - i) / 200); return b;
}
function monta() {
  const env = (t, k) => exp(-t * k);
  buf.t1 = faz(.13, (t, s) => (rui() * env(t, 60) + sign(s.osc(900 * env(t, 14) + 160)) * .35 * env(t, 32)) * .75);
  buf.t2 = faz(.09, (t, s) => (rui() * env(t, 75) + sign(s.osc(620 * env(t, 16) + 140)) * .4 * env(t, 42)) * .6);
  buf.t3 = faz(.3, (t, s) => (s.pb(rui(), .45) * 1.5 * env(t, 16) + s.osc(210 * env(t, 9) + 60) * .5 * env(t, 14)));
  buf.t4 = faz(.5, (t, s) => s.pb(rui(), .12 + t * .5) * 1.6 * env(t, 6) * min(1, t * 40));
  buf.morre = faz(.24, (t, s) => { const h = 430 * env(t, 5.5) + 90; return (sign(s.osc(h + 30 * sin(t * 190))) * .3 + s.pb(rui(), .3) * .55) * env(t, 13); });
  buf.explode = faz(.75, (t, s) => (s.pb(rui(), .32 * env(t, 3) + .03) * 2.1 + s.osc(150 * env(t, 5) + 48) * .5) * env(t, 5));
  buf.bate = faz(.07, (t, s) => (s.osc(1900) * .35 + s.osc2(2870) * .25 + rui() * .2) * env(t, 60));
  buf.sobe = faz(.16, (t, s) => (sign(s.osc(t < .05 ? 880 : 1318)) * .22 + s.osc2(t < .05 ? 880 : 1318) * .3) * env(t, 13));
  buf.ganha = faz(.42, (t, s) => { const f = [523, 659, 784, 1046][min(3, t / .07 | 0)]; return (sign(s.osc(f)) * .16 + s.osc2(f * 2) * .22) * env(max(0, t - .2), 11); });
  buf.arma = faz(.55, (t, s) => (rui() * (t < .03 || t > .13 && t < .16 ? .6 : 0) + (t > .16 ? sign(s.osc([392, 587, 784][min(2, (t - .16) / .08 | 0)])) * .2 * env(t - .16, 5) : 0)));
  buf.perde = faz(.34, (t, s) => (sign(s.osc(520 * env(t, 5))) * .3 + s.pb(rui(), .5) * .5) * env(t, 9));
  buf.urro = faz(1.15, (t, s) => { const h = (150 + 130 * sin(min(1, t * 1.5) * PI)) * (1 + .06 * sin(t * 160)); return (s.pb(sign(s.osc(h)) * .8 + sign(s.osc2(h * 1.503)) * .45 + rui() * .55, .42)) * min(1, t * 10) * env(max(0, t - .5), 5); });
  buf.pisa = faz(.28, (t, s) => (s.osc(190 * env(t, 12) + 52) * .8 + s.pb(rui(), .2) * .8) * env(t, 14));
  buf.marcha = faz(.13, (t, s) => s.pb(rui(), .3) * env(t, 28) * 1.3);
  buf.fim = faz(1.5, (t, s) => (sign(s.osc([330, 294, 247, 196][min(3, t / .28 | 0)])) * .2 + s.osc2(98) * .25) * env(max(0, t - .9), 5));
  buf.vence = faz(1.5, (t, s) => { const f = [523, 523, 784, 659, 784, 1046][min(5, t / .14 | 0)]; return (sign(s.osc(f)) * .17 + s.osc2(f * 1.5) * .2) * env(max(0, t - .8), 5); });
  buf.vento = faz(9, (t, s) => { const o = .5 + .3 * sin(t * 2 * PI / 9 * 2) + .2 * sin(t * 2 * PI / 9 * 5); return (s.pb(rui(), .05 + .09 * o) - s.pb2(s.a, .02)) * (1.3 + o); });
  { const d = buf.vento.getChannelData(0), n = d.length, m = 6000; for (let i = 0; i < m; i++) d[i] = d[i] * i / m + d[n - m + i] * (1 - i / m); }
  buf.sirene = faz(4.5, (t, s) => s.osc(720 + 240 * sin(t * 2.6)) * .5 * sin(t / 4.5 * PI));
  buf.buzina = faz(.9, (t, s) => t > .22 && t < .34 ? 0 : (sign(s.osc(415)) + sign(s.osc2(523))) * .16 * min(1, (.9 - t) * 6));
  buf.carro = faz(3.2, (t, s) => s.pb(rui(), .1 + .15 * sin(t / 3.2 * PI)) * 1.5 * sin(t / 3.2 * PI) ** 2);
}
let vento;
export const som = {
  liga() { // só pode começar depois de um toque
    if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ctx = new A(); geral = ctx.createGain(); const c = ctx.createDynamicsCompressor(); geral.connect(c); c.connect(ctx.destination); geral.gain.value = mudo ? 0 : .8; monta(); }
    if (ctx.state === 'suspended') ctx.resume();
    if (!vento) { vento = ctx.createBufferSource(); vento.buffer = buf.vento; vento.loop = true; vento.loopEnd = 9 - 6000 / TA; const g = ctx.createGain(); g.gain.value = .11; vento.connect(g); g.connect(geral); vento.start(); prox = ctx.currentTime + 6; }
  },
  pausa() { if (ctx) ctx.suspend(); },
  get mudo() { return mudo; }, set mudo(v) { mudo = v; if (geral) geral.gain.value = v ? 0 : .8; },
  toca(n, vol = .5, min_ = .03, tom = 1) { if (!ctx || ctx.state !== 'running' || mudo) return; const t = ctx.currentTime; if (t - (ult[n] || -9) < min_) return; ult[n] = t; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[n]; s.playbackRate.value = tom * (.95 + Math.random() * .1); g.gain.value = vol; s.connect(g); g.connect(geral); s.start(); },
  ambiente() { if (ctx && ctx.state === 'running' && ctx.currentTime > prox) { const [n, v] = [['sirene', .035], ['buzina', .05], ['carro', .11], ['carro', .11]][Math.random() * 4 | 0]; this.toca(n, v, 0, .85 + Math.random() * .3); prox = ctx.currentTime + 7 + Math.random() * 8; } },
  ev(n, d, g) {
    if (n === 'tiro') this.toca('t' + d.w, [0, .3, .2, .42, .42][d.w], [0, .05, .06, .09, .12][d.w]);
    else if (n === 'morre') this.toca('morre', .12 + .16 / Math.max(1, d.d), .06, [0, 1, .8, .65, 1.4, .6][d.t]);
    else if (n === 'explode') this.toca('explode', .5, .08);
    else if (n === 'acerta') d.k !== 'b' && this.toca('bate', .14, .06);
    else if (n === 'sobe') this.toca('sobe', .3, .05, 1 + Math.max(-4, g ? d.val : 0) * .04);
    else if (n === 'portal') d.k > 0 && this.toca('ganha', .5); else if (n === 'arma') { this.toca('arma', .6); this.toca('explode', .35); }
    else if (n === 'perde') this.toca('perde', .5, .05); else if (n === 'chefe') this.toca('urro', .75, .1, d.big ? .75 : 1);
    else if (n === 'arma-golpe') this.toca('urro', .4, .1, 1.35); else if (n === 'golpe') { this.toca('explode', .8, 0, .8); this.toca('pisa', .8); }
    else if (n === 'chama') this.toca('urro', .45, .1, 1.1); else if (n === 'pisa') this.toca('pisa', Math.min(.55, .15 + .6 / d.d), .1);
    else if (n === 'chefecai') this.toca('urro', .7, 0, .65); else if (n === 'chefequeima') this.toca('explode', .45, .05, 1.2); else if (n === 'chefemorto') this.toca('explode', .9, 0, .7);
    else if (n === 'fim') this.toca('fim', .6); else if (n === 'venceu') { this.toca('explode', .9, 0, .6); this.toca('vence', .6); }
  },
  marcha(g) { const c = g.en.length; if (c > 2 && g.frame % 22 === 0) { let p = 9; for (const e of g.en) p = Math.min(p, e.d); this.toca('marcha', Math.min(.4, .06 + c / 700 + .12 / p), .1); } }
};
