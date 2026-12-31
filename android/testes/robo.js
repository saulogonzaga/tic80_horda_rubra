// Jogador automático, igual ao de fonte/bot.lua.
import { WPN, LVL, LARG, D0 } from '../web/regras.js';
const { abs: AB, max: MX, min: MN } = Math;
export function robo(g, { react = 5, noise = .02, NR = 1.9, FK = .7, parado = null, varre = true } = {}) {
  const dist = e => e.d - (e.t === 4 ? .6 : 0); let near = 9, thr = 0, sw = 0, sx = 0, alvo;
  for (const e of g.en) { near = MN(near, dist(e)); if (e.d < 2.9) thr += e.hp; }
  for (const e of g.en) if (dist(e) < near + .45) { sw++; sx += e.u; }
  let o = null; for (const q of g.ob) if (!o || q.d < o.d) o = q;
  let want = sw ? sx / sw : 0; const lim = 1 - g.half, b = g.boss, W = WPN[g.w];
  const dps = g.n * W.dmg * LVL[g.lv] * 60 / W.per * (g.w === 3 ? 3 : g.w === 4 ? 2 : 1);
  const busy = near < NR || (near < 4 && thr / dps * 60 > (near - 1.5) / g.SG.ve * FK);
  let good = o && (o.k === 'c' ? o.d > 1.8 : o.op === '+' ? (o.val > 0 || o.d > 2) : o.op === 'x');
  if (varre && sw) { // vai para onde a horda mais perto está mais cheia, e só troca de lugar quando compensa
    const vale = u => { let v = 0; for (const e of g.en) { const d = dist(e); if (d > D0 && d < 2.9 && AB(e.u - u) < g.half + .06) v += 1 / (d - .95) ** 2; } return v; };
    let m = (g.foco === undefined ? 0 : vale(g.foco)) * 1.35 + .01, f = g.foco ?? want;
    for (let u = -lim; u <= lim + .01; u += .08) { const v = vale(u) * (1 - .25 * AB(u - g.su)); if (v > m) { m = v; f = u; } }
    if (m <= .02) f = want; g.foco = want = f;
  }
  if (o && o.op === '/') for (const q of g.ob) if (q.op === 'x') { o = q; good = true; }
  if (b && !b.dead && b.d < 3 && !busy) want = b.u;
  if (o && good && (!busy || o.d < 1.5)) want = (o.u0 + o.u1) / 2;
  if (o && !good && o.d < 1.7) {
    const c = (o.u0 + o.u1) / 2;
    if (AB(want - c) < LARG / 2 + .16) { const l = c - LARG / 2 - .16, r = c + LARG / 2 + .16; want = (AB(want - l) < AB(want - r) && l > -lim) || r > lim ? l : r; }
  }
  if (b && b.st > 0) { const m = .33 + g.half * .4; if (AB(want - b.tu) < m) want = b.tu > 0 || (b.tu === 0 && g.su < 0) ? b.tu - m : b.tu + m; }
  if (parado !== null) want = parado;
  if (g.frame % react === 0 || g.alvo === undefined) g.alvo = want + (g.R() - .5) * noise;
  g.su += MX(-.03, MN(.03, g.alvo - g.su));
}
