// Joga pelo dedo, como uma pessoa: telas, arrasto, pausa, derrota e recomeço. E mede o tempo de processador por quadro.
import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'); let falhas = 0; const ok = (n, v) => { console.log(v ? 'ok ' : 'FALHOU', n); if (!v) falhas++; };
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 200, height: 433 }, hasTouch: true }); p.on('pageerror', e => ok('erro: ' + e.message, false));
await p.goto(pathToFileURL('dist/index.html') + '#teste'); await p.waitForSelector('.pronto'); await p.waitForTimeout(600);
const vis = i => p.isVisible('#' + i), su = () => p.evaluate(() => hr.g.su);
ok('tela inicial', await vis('p-titulo')); await p.mouse.click(100, 300); ok('história', await vis('p-historia')); await p.waitForTimeout(600); await p.mouse.click(100, 300); ok('começa', await vis('hud'));
await p.waitForTimeout(500); await p.mouse.move(100, 350); await p.mouse.down(); await p.mouse.move(140, 350, { steps: 4 }); const a = await su(); ok('arrasta para a direita ' + a.toFixed(2), a > .3); await p.mouse.move(40, 350, { steps: 4 }); const c = await su(); ok('arrasta para a esquerda ' + c.toFixed(2), c < -.2); await p.mouse.up();
await p.keyboard.down('ArrowRight'); await p.waitForTimeout(500); await p.keyboard.up('ArrowRight'); ok('setas', await su() > c);
await p.click('#pausa'); const f = await p.evaluate(() => hr.g.frame); await p.waitForTimeout(300); ok('pausa', await vis('p-pausa') && f === await p.evaluate(() => hr.g.frame)); await p.click('#bcont'); await p.waitForTimeout(300); ok('continua', await p.evaluate(() => hr.g.frame) > f);
ok('botão Voltar pausa', await p.evaluate(() => voltar()) && await vis('p-pausa')); await p.click('#bcont');
await p.evaluate(() => { hr.manual = true; while (hr.g.modo === 'jogo') hr.anda(); hr.manual = false; }); await p.waitForTimeout(1500); ok('fim: ' + await p.textContent('#ft') + ' ' + await p.textContent('#fx'), await vis('p-fim')); await p.waitForTimeout(500); await p.mouse.click(100, 300); ok('recomeça', await vis('hud') && await p.evaluate(() => hr.g.n === 1 && hr.g.frame < 60));
const m = await p.evaluate(() => { hr.manual = true; const g = hr.g; g.n = 20; g.form(); g.frame = 60 * 230; g.bi = 3; g.w = 2; for (let i = 0; i < 420; i++) { g.n = 20; hr.anda(); } const t0 = performance.now(); for (let i = 0; i < 40; i++) { g.n = 20; hr.anda(); } const t1 = performance.now(); for (let i = 0; i < 40; i++) hr.desenha(1 / 60, i / 60); const t2 = performance.now(); return { inimigos: g.en.length, regras: (t1 - t0) / 40, desenho: (t2 - t1) / 40 }; });
console.log(`processador por quadro com ${m.inimigos} inimigos: regras ${m.regras.toFixed(2)} ms, desenho ${m.desenho.toFixed(2)} ms`);
await b.close(); process.exit(falhas ? 1 : 0);
