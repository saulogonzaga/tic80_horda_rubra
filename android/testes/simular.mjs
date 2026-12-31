// Mede a dificuldade com jogadores automáticos: node testes/simular.mjs [partidas] [fase]
import { Jogo } from '../web/regras.js';
import { robo } from './robo.js';
const N = +process.argv[2] || 40, fase = +process.argv[3] || 1;
const semente = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
for (const [nome, o] of [['hábil', {}], ['cuidadoso', { react: 10, noise: .06, FK: .55 }], ['distraído', { react: 30, noise: .25, FK: .55 }], ['parado no meio', { parado: 0 }], ['parado à direita', { parado: .4 }]]) {
  let v = 0, T = [], pico = 0; const M = [15, 45, 90, 150, 210, 280], q = M.map(() => [0, 0, 0]);
  for (let i = 1; i <= N; i++) {
    const g = new Jogo(undefined, semente(i * 977)); g.nova(fase, fase > 1 ? 10 : 1, fase > 1 ? 2 : 1, fase > 1 ? 2 : 1);
    while (g.modo === 'jogo' && g.frame < 60 * 420) { robo(g, o); g.passo(); pico = Math.max(pico, g.en.length); const i = M.indexOf(g.frame / 60); if (i >= 0) { q[i][0] += g.en.length; q[i][2] += g.en.filter(e => e.d < 3).length; q[i][1]++; } }
    v += g.modo === 'venceu'; T.push(g.frame / 60 | 0);
  }
  T.sort((a, b) => a - b); console.log(`fase ${fase} ${nome}: vence ${v * 100 / N | 0}% | cai em ${T[0]} s, mediana ${T[N >> 1]} s | pico ${pico} | na ponte aos ${M.join('/')} s: ${q.map(a => a[1] ? a[0] / a[1] | 0 : '-').join('/')} | na metade de perto: ${q.map(a => a[1] ? a[2] / a[1] | 0 : '-').join('/')}`);
}
