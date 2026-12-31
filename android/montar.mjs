// Junta tudo num arquivo só: dist/index.html (página e aplicativo usam o mesmo).
import { build } from 'esbuild';
import { readFileSync as le, writeFileSync as grava, mkdirSync } from 'node:fs';
const r = await build({ entryPoints: ['web/jogo.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', write: false, legalComments: 'inline' });
const fonte = le('node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-800-italic.woff2').toString('base64');
const js = r.outputFiles[0].text.replaceAll('</script', '<\\/script');
mkdirSync('dist', { recursive: true });
grava('dist/index.html', le('web/index.html', 'utf8')
  .replace('/*FONTE*/', () => `@font-face{font-family:HR;font-style:italic;font-weight:800;src:url(data:font/woff2;base64,${fonte}) format("woff2")}`)
  .replace('<!--JOGO-->', () => `<script>${js}</script>`));
console.log('dist/index.html', (le('dist/index.html').length / 1024 | 0) + ' KB');
