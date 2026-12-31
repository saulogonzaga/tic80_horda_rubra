// Regras do jogo, sem nada de desenho. Nasceram de fonte/game.lua (TIC-80). A horda anda reto e nunca persegue o
// esquadrão, então quem fica parado perde. Só os números da fase 1 estão acertados para isso; faltam os das fases 2 a 5.
// u = posição de lado a lado no corredor (-1 a 1), d = distância (6 = fundo, D0 = esquadrão).
// passo() anda 1/60 de segundo; o que acontece vira evento em g.ev(nome, dados).

// ===== ajustes de jogo (mexa aqui) =====
export const STAGE = 300;      // duração da fase, em segundos
export const MAXVIS = 20;      // limite de soldados; o que passar vira tiro acelerado
export const TURBO = .6, TURBOMAX = 4; // segundos de tiro acelerado por soldado que passar, e o máximo
export const VF = .01;         // velocidade do chão, dos portais e das caixas
export const D0 = 1.17;        // distância do esquadrão
export const WPN = [null,
  { n: 'PISTOLA', per: 22, dmg: 1.0, rng: 2.1, spd: .13 },
  { n: 'METRALHADORA', per: 8, dmg: .72, rng: 2.1, spd: .16 },
  { n: 'ESPINGARDA', per: 36, dmg: 1.05, rng: 1.95, spd: .14 },
  { n: 'FOGUETE', per: 72, dmg: 4.4, rng: 2.1, spd: .085 }];
export const LVL = [0, 1, 1.45, 2];
// fases: off/k = ponto da curva de portais, caixas e tipos de inimigo; r0/r1 = inimigos por segundo no começo e no fim;
// gap = respiro entre ondas; eh = vida da horda; ve = velocidade; bh = horda durante os chefes; run/sh = corredores e
// escudeiros por onda; gv = quanto os portais nascem negativos; cx = dureza das caixas; bs = vida dos 5 chefes
export const STG = [null,
  { nm: 'Metrópole noturna', off: 0, k: 1, r0: 3, r1: 8.5, gap: 7, eh: .06, ve: .0032, bh: .5, run: 0, sh: 0, gv: .5, cx: 1.2, bs: [260, 480, 756, 984, 1020] },
  { nm: 'Cidade em ruínas', off: 70, k: .75, r0: 2.6, r1: 11.5, gap: 6, eh: .230, ve: .0083, bh: .5, run: 2, sh: 0, gv: .5, cx: 1.2, bs: [480, 590, 710, 830, 990] },
  { nm: 'Usina química', off: 80, k: .75, r0: 3.4, r1: 12.5, gap: 5, eh: .182, ve: .0085, bh: .5, run: 3, sh: 1, gv: 1, cx: 1.2, bs: [540, 660, 770, 900, 1160] },
  { nm: 'Estação espacial', off: 90, k: .75, r0: 4.2, r1: 13.5, gap: 4, eh: .135, ve: .0087, bh: .5, run: 3, sh: 1, gv: .75, cx: 1.2, bs: [530, 640, 700, 850, 900] },
  { nm: 'Fundição', off: 100, k: .75, r0: 5, r1: 15, gap: 4, eh: .129, ve: .0087, bh: .5, run: 4, sh: 2, gv: .75, cx: 1.2, bs: [520, 600, 660, 770, 910] }];
const BANDA0 = .7, BANDA1 = 1.8, CHEIA = 320; // largura do bloco da horda no começo e no fim, e o segundo em que chega ao fim
const CABE = 360; // limite de inimigos na tela, para o celular aguentar
const INICIO = 60; // inimigos que já estão ao fundo quando a fase começa
const PISO = .2; // vida mínima de um inimigo
const FORCA = 2.3; // multiplica o dano de todas as armas
const ITEM = 12, DURO = .35, MULT = 2, RALO = .85, ONDA = 8;
export const LARG = .62;       // largura de portais e caixas
export const BOSS = [{ t: 60, k: 'A' }, { t: 120, k: 'B' }, { t: 180, k: 'A', pal: 1 }, { t: 240, k: 'B', pal: 2 }, { t: 300, k: 'C', big: true }];
const THP = [0, 1, 3, 7, 1, 34]; // vida: comum, médio, forte, corredor, escudeiro

const { floor: F, max: MX, min: MN, abs: AB } = Math;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

export class Jogo {
  constructor(ev = () => {}, rnd = Math.random) { this.ev = ev; this.R = rnd; this.scroll = 0; this.nova(1); }
  ri(a, b) { return a + F(this.R() * (b - a + 1)); }
  nova(fase, n = 1, w = 1, lv = 1, kills = 0) {
    Object.assign(this, { stage: fase, SG: STG[fase], frame: 0, su: 0, hc: 0, hv: .004, n, w, lv, acc: 0, who: 0, kills, lost: 0,
      en: [], ob: [], bl: [], boss: null, bi: 0, nextob: 1, obn: 0, spawnacc: 0, turbo: 0, lastc: null, runu: 0, modo: 'jogo', eixo: 0, id: 0 });
    this.form(); for (let i = 0; i < INICIO; i++) this.row(1, 3.8 + 2.2 * i / INICIO, 0);
  }
  form() { // posições do esquadrão: x em u, r = fileira (0 = a de trás, como no TIC-80)
    const m = MN(this.n, MAXVIS), c = m <= 2 ? m : m <= 6 ? 3 : m <= 12 ? 4 : 5, w = c === 5 ? .12 : .14;
    this.pos = []; this.rows = c ? F((m + c - 1) / c) : 0;
    for (let i = 0; i < m; i++) { const r = F(i / c), q = MN(c, m - r * c); this.pos.push({ x: (i % c - (q - 1) / 2) * w + (r % 2) * .02, r }); }
    this.half = (MX(c, 1) - 1) / 2 * w + .08;
  }
  lose(k) {
    if (k <= 0 || this.modo !== 'jogo') return;
    k = MN(k, this.n); const antes = this.pos; this.n -= k; this.lost += k; this.form();
    this.ev('perde', { k, antes });
    if (this.n <= 0) { this.modo = 'fim'; this.ev('fim'); }
  }
  gain(k) {
    const x = this.n + k - MAXVIS; this.n = MN(this.n + k, MAXVIS); this.form();
    if (x > 0) { this.turbo = MN(this.turbo + x * TURBO * 60, TURBOMAX * 60); this.ev('turbo'); }
  }
  se(s) { return this.SG.off + s * this.SG.k; }
  tier(s) { const r = this.R(); return s > 200 && r < (s - 200) / 260 ? 3 : s > 75 && r < (s - 55) / 230 ? 2 : 1; }
  vida(t, s) { return MX(PISO, THP[t] * (.9 + this.se(s) / 150) * this.SG.eh); }
  rate(s) { // inimigos por segundo; ondas com respiro
    if (s < 4) return 0; const G = this.SG;
    const b = this.stage === 1 && s < 20 ? 3 : (G.r0 + (G.r1 - G.r0) * MN(1, s / STAGE)) * MULT;
    return b * (s % (ONDA + G.gap) < ONDA ? 1.5 : RALO) * (this.boss ? G.bh : 1);
  }
  novo(u, d, t, s, v) { this.en.push({ id: this.id++, u: clamp(u, -.93, .93), d, hp: t === 4 ? 1 : this.vida(t, s), t, v, p: this.R(), fl: 0 }); }
  banda(s) { return BANDA0 + (BANDA1 - BANDA0) * MN(1, this.se(s) / CHEIA); }
  put(t, u, d, s, v) { if (this.en.length < CABE + 30) this.novo(u, d, t, s, v); }
  special(s) { // corredores no respiro, escudeiros abrindo a onda
    const G = this.SG, L = (ONDA + G.gap) * 60, c = this.frame % L; if (s < 20) return;
    const q = c - ONDA * 60;
    if (G.run > 0 && q >= 0 && q % 24 === 0 && q / 24 < G.run + F(s / 100)) {
      if (!q) { this.runu = -.8 + this.R() * 1.6; this.ev('corredor'); }
      this.put(4, this.runu + (this.R() - .5) * .16, 6, s, G.ve * 2);
    }
    if (G.sh > 0 && s >= 30 && c % 150 === 40 && F(c / 150) < G.sh && !(this.boss && this.boss.big)) {
      const u = clamp(this.hc + (this.R() - .5) * .5, -.8, .8), v = G.ve * .9; this.put(5, u, 5.6, s, v);
      for (let i = 0; i < 4; i++) this.put(this.tier(this.se(s)), u + (i % 2 - .5) * .1, 5.95 + F(i / 2) * .35, s, v);
    }
  }
  row(k, d, s) {
    for (let i = 1; i <= k; i++) if (this.en.length < CABE)
      this.novo(this.hc + this.banda(s) * ((i - .5 + this.R() * .8 - .4) / k - .5), d + this.R() * .25, this.tier(this.se(s)), s, this.SG.ve * (.94 + this.R() * .12));
  }
  mkob(s0) {
    const s = this.se(s0), R = this.R; let c; do c = this.ri(-1, 1) * .6; while (c === this.lastc); this.lastc = c;
    const u0 = c - LARG / 2, u1 = c + LARG / 2, o = { d: 6, fl: 0, pop: 0, id: this.id++ }; this.obn++;
    if (this.obn % 10 === 8) { // raros: x2 de um lado, ÷2 do outro
      const f = R() < .5;
      this.ob.push({ ...o, k: 'g', u0: -.95, u1: -.04, op: f ? 'x' : '/', val: 2 }, { ...o, id: this.id++, k: 'g', u0: .04, u1: .95, op: f ? '/' : 'x', val: 2 });
    } else if (this.obn % 3 === 0) {
      let w = this.w; if (this.obn === 3 && this.stage === 1) w = 2; else if (R() < .6 || this.w === 1) w = this.ri(2, 4);
      if (w === this.w && this.lv >= 3) w = 2 + (this.w - 1) % 3;
      this.ob.push({ ...o, k: 'c', u0, u1, hp: F((6 + s * 1.7) * this.SG.cx * DURO), w });
    } else {
      const v = this.obn === 1 ? 1 : this.obn === 2 && this.stage === 1 ? 0 : this.ri(0, 2) - MN(6, F(1 + this.SG.gv + s / 40));
      this.ob.push({ ...o, k: 'g', u0, u1, op: '+', val: v, need: (1.6 + s * .085) * DURO, a: 0, cap: MN(3 + F(s / 45), 9) });
    }
  }
  fire() {
    const W = WPN[this.w], m = MN(this.n, MAXVIS), sh = MN(m, 10), dmg = FORCA * W.dmg * m / sh * LVL[this.lv];
    if (this.turbo > 0) this.turbo--;
    this.acc += sh / W.per * (this.turbo > 0 ? 2 : 1);
    while (this.acc >= 1) {
      this.acc--; this.who = this.who % m; const i = this.who++, u = this.su + this.pos[i].x;
      const b = { u, d: D0, v: W.spd, s: 0, dmg, e: W.rng, r: this.w === 4, w: this.w };
      if (this.w === 3) for (let j = -2; j <= 2; j++) this.bl.push({ ...b, s: j * .0085 }); else this.bl.push(b);
      this.ev('tiro', { i, w: this.w });
    }
  }
  hurt(e, dmg) { // devolve o que sobrou do dano
    const h = e.hp; e.hp -= dmg; e.fl = 4;
    if (e.hp <= 0 && !e.dead) { e.dead = true; this.kills++; this.ev('morre', e); }
    return dmg - h;
  }
  splash(u, d, dmg) {
    this.ev('explode', { u, d, k: 1.5 });
    for (const e of this.en) if (!e.dead && AB(e.u - u) < .26 && AB(e.d - d) < .55) this.hurt(e, dmg);
  }
  bossdmg(x) { const b = this.boss; b.hp -= x; b.fl = 3; if (b.hp <= 0 && !b.dead) { b.dead = 60; this.ev('chefecai', b); } }
  weapon(o) {
    if (o.w === this.w) this.lv = MN(this.lv + 1, 3); else { this.w = o.w; this.lv = 1; }
    this.acc = 0; this.ev('arma', o);
  }
  bullets() {
    const HIT = this.n < 4 ? .12 : .088, bins = Array.from({ length: 24 }, () => []), out = [], boss = this.boss;
    for (const e of this.en) if (!e.dead && e.d > 1) bins[F((e.u + 1) * 10) + 1]?.push(e);
    for (const b of this.bl) {
      const d2 = b.d + b.v, c = F((b.u + 1) * 10) + 1; let live = true;
      while (live) { // acerta sempre o alvo mais próximo
        let hit = null, obj = null, hd = d2 + .06;
        for (let i = c - 1; i <= c + 1; i++) if (bins[i]) for (const e of bins[i])
          if (!e.dead && e.d < hd && e.d >= b.d - .08 && AB(e.u - b.u) < (e.t === 5 ? HIT + .03 : HIT)) { hit = e; hd = e.d; }
        for (const o of this.ob) if (!o.off && o.d < hd && o.d >= b.d - .08 && b.u >= o.u0 - .03 && b.u <= o.u1 + .03 && (o.k === 'c' || o.op === '+')) { obj = o; hd = o.d; hit = null; }
        if (boss && !boss.dead && boss.d < hd && boss.d >= b.d - .1 && AB(boss.u - b.u) < (boss.big ? .3 : .23)) {
          this.bossdmg(b.dmg); this.ev('acerta', { u: b.u, d: boss.d, k: 'b' }); if (b.r) this.splash(b.u, boss.d, b.dmg * .7); live = false;
        } else if (obj) {
          live = false; if (b.r) this.ev('explode', { u: b.u, d: obj.d, k: 1 });
          const dm = b.dmg * (b.r ? 1.7 : 1); obj.fl = 3;
          if (obj.k === 'c') {
            obj.hp -= dm; this.ev('acerta', { u: b.u, d: obj.d, k: 'c' });
            if (obj.hp <= 0) { obj.off = true; this.weapon(obj); }
          } else if (obj.val < obj.cap) {
            obj.a += dm;
            while (obj.a >= obj.need && obj.val < obj.cap) { obj.a -= obj.need; obj.val++; obj.pop = 8; this.ev('sobe', obj); }
          }
        } else if (hit) {
          if (b.r) { this.splash(b.u, hit.d, b.dmg); live = false; }
          else if (hit.t === 5) { this.hurt(hit, b.dmg); live = false; this.ev('acerta', { u: b.u, d: hit.d, k: 'e' }); }
          else { b.dmg = this.hurt(hit, b.dmg); if (b.dmg <= .05) live = false; }
        } else break;
      }
      b.d = d2; b.u += b.s;
      if (live && b.d < b.e && AB(b.u) < 1.02) out.push(b);
    }
    this.bl = out;
  }
  passo() {
    if (this.modo !== 'jogo') return;
    const G = this.SG, s = ++this.frame / 60, R = this.R;
    this.su += this.eixo * .024;
    const lim = MX(.35, 1 - this.half); this.su = clamp(this.su, -lim, lim); this.scroll += VF;
    this.hc += this.hv; const lm = MX(.05, .95 - this.banda(s) / 2);
    if (AB(this.hc) > lm) { this.hv = -this.hv; this.hc = this.hc > 0 ? lm : -lm; }
    if (this.frame % ((ONDA + G.gap) * 60) === 0) this.hc = (this.hc > 0 ? -1 : 1) * lm * (.5 + R() * .5); // cada onda entra pelo outro lado
    if (this.frame % 240 === 0) this.hv = (R() < .5 ? -1 : 1) * (.001 + R() * .004);
    const acabou = this.bi >= BOSS.length;
    if (!(this.boss && this.boss.dead) && !(acabou && !this.boss)) {
      this.spawnacc += this.rate(s) / 60; this.special(s);
      const g = this.stage === 1 && s < 20 ? 1 : MN(12, 3 + F(s / 25)); if (this.spawnacc >= g) { this.spawnacc -= g; this.row(g, 6, s); }
    }
    if (--this.nextob <= 0 && (!acabou || this.boss && !this.boss.dead)) {
      this.mkob(s); this.nextob = ITEM * 60;
      if (this.obn === 1) { Object.assign(this.ob[0], { d: 3.6, u0: -LARG / 2, u1: LARG / 2 }); this.nextob = 200; }
    }
    if (!acabou && s >= BOSS[this.bi].t && !this.boss) {
      const b = BOSS[this.bi], hp = G.bs[this.bi++];
      this.boss = { u: 0, d: 6, hp, mx: hp, k: b.k, pal: b.pal || 0, big: !!b.big, st: 0, fl: 0, c: 0, wait: 50, dead: 0, tu: 0 }; this.ev('chefe', this.boss);
    }
    this.fire(); this.bullets(); this.bossai(s);
    for (const e of this.en) {
      if (e.fl > 0) e.fl--; if (e.dead) continue; e.d -= e.v;
      if (e.d <= D0 && !e.past) { if (AB(e.u - this.su) < this.half + .08) { e.dead = true; this.ev('toca', e); this.lose(1); } else e.past = true; }
      if (e.d < 1 && !e.dead) { e.dead = true; this.ev('passa', e); this.lose(1); }
    }
    this.en = this.en.filter(e => !e.dead); if (this.modo !== 'jogo') return;
    for (const q of this.ob) {
      q.d -= VF; if (q.fl > 0) q.fl--; if (q.pop > 0) q.pop--;
      if (q.d <= D0 && !q.off) { q.off = true; this.cross(q); if (this.modo !== 'jogo') return; }
    }
    this.ob = this.ob.filter(q => !q.off);
  }
  cross(q) {
    if (q.op === 'x' || q.op === '/') { if ((this.su < 0) !== (q.u0 < 0)) return; } else if (this.su < q.u0 - .1 || this.su > q.u1 + .1) return;
    if (q.k === 'c') { this.ev('explode', { u: this.su, d: D0, k: 1.2 }); return this.lose(3); }
    const k = q.op === 'x' ? this.n : q.op === '/' ? MX(1, F(this.n / 2)) - this.n : q.val;
    this.ev('portal', { q, k }); if (k > 0) this.gain(k); else this.lose(-k);
  }
  bossai(s) {
    const b = this.boss; if (!b) return; if (b.fl > 0) b.fl--; b.c++;
    if (b.dead) {
      if (--b.dead % 5 === 0) this.ev('chefequeima', b);
      if (b.dead <= 0) {
        this.boss = null; this.kills++;
        if (b.big) { for (const e of this.en) this.hurt(e, 999); this.modo = 'venceu'; this.ev('venceu'); } else this.ev('chefemorto', b);
      }
      return;
    }
    if (b.st <= 0 && b.c % 20 === 0) this.ev('pisa', b);
    const stop = 1.62;
    if (b.d > stop) b.d = MX(stop, b.d - (b.d > 3.4 ? .0085 : .0062));
    if (b.d < 2.3 && b.st <= 0) { const du = this.su - b.u; if (AB(du) > .02) b.u += du > 0 ? .0075 : -.0075; }
    if (b.d <= stop) {
      if (b.st <= 0) { if (--b.wait <= 0) { b.st = 52; b.tu = b.u; this.ev('arma-golpe', b); } }
      else if (--b.st === 0) {
        b.wait = (b.big ? 87 : 112) - this.stage * 2; this.ev('golpe', b);
        if (AB(this.su - b.tu) < this.raioGolpe()) this.lose(5);
      }
    }
    if (b.big && b.c % 260 === 200 && b.d < 4.6) { this.row(5, b.d + .35, s); this.ev('chama', b); }
  }
  raioGolpe() { return .3 + this.half * .4; }
  metade() { return MX(1, F((this.n + 1) / 2)); }
}
