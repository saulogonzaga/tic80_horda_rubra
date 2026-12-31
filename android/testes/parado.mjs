// Quanto tempo resiste quem joga bem, junta 20 soldados e depois fica parado: node testes/parado.mjs
import { Jogo } from '../web/regras.js';
import { robo } from './robo.js';
const sem = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
for (const t of [60, 150, 220]) {
  const L = []; for (let i = 1; i <= 20; i++) {
    const g = new Jogo(undefined, sem(i * 977)); g.nova(1);
    while (g.modo === 'jogo' && g.frame < t * 60) { robo(g, {}); g.passo(); g.n = Math.max(g.n, 10); g.form(); }
    g.n = 20; g.form(); while (g.modo === 'jogo' && g.frame < 25200) g.passo(); L.push(g.modo === 'venceu' ? 999 : Math.round(g.frame / 60 - t));
  }
  L.sort((a, b) => a - b); console.log(`para aos ${t} s: resiste mediana ${L[10]} s, máximo ${L[19]} s`);
}
