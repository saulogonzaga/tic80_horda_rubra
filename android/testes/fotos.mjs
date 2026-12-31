// Fotos do jogo em momentos escolhidos: node testes/fotos.mjs saida segundo [segundo...]
import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url'; import { build } from 'esbuild';
const { chromium } = createRequire(import.meta.url)('playwright');
const [saida, ...ts] = process.argv.slice(2), escala = +process.env.ESCALA || 1;
const robo = (await build({ entryPoints: ['testes/robo.js'], bundle: true, format: 'iife', globalName: 'RB', write: false })).outputFiles[0].text;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: +process.env.L || 400, height: +process.env.A || 866 }, deviceScaleFactor: escala });
p.on('pageerror', e => console.log('ERRO', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 600)));
await p.goto(pathToFileURL('dist/index.html') + '#teste'); await p.waitForSelector('.pronto'); await p.addScriptTag({ content: robo });
if (ts.includes('titulo')) { await p.waitForTimeout(900); await p.screenshot({ path: `${saida}-titulo.png` }); }
await p.evaluate(() => { hr.manual = true; hr.robo = g => { RB.robo(g); if (g.n < 12 && !window.semajuda) { if (g.frame > 9000) { g.w = 4; g.lv = 2; } g.n = Math.max(g.n, Math.min(20, 1 + (g.frame / 300 | 0))); g.form(); } }; hr.comeca(); });
for (const t of ts.filter(t => +t)) {
  const i = await p.evaluate(t => { const g = hr.g; while (g.frame < t * 60 && g.modo === 'jogo') { hr.anda(); if (g.frame > t * 60 - 90 && g.frame % 2 == 0) hr.c3.desenha(g, 1 / 30, g.frame / 60); } hr.c3.desenha(g, .001, g.frame / 60); const i = hr.c3.r.info.render; return { t: g.frame / 60, n: g.n, w: g.w, en: g.en.length, boss: g.boss?.k, modo: g.modo, tri: i.triangles, calls: i.calls }; }, +t);
  await p.waitForTimeout(350); await p.screenshot({ path: `${saida}-${t}.png` }); console.log(JSON.stringify(i));
}
await b.close();
