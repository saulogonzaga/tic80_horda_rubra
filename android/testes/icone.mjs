// Desenha o ícone do aplicativo com os modelos do jogo: node testes/icone.mjs
import { createRequire } from 'node:module'; import { build } from 'esbuild'; import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const js = (await build({ stdin: { resolveDir: 'web', contents: `
import * as T from 'three'; import { inimigo, soldado, material } from './modelos.js';
const N=432, r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true}); r.setSize(N,N); r.toneMapping=T.ACESFilmicToneMapping; r.toneMappingExposure=1.4;
const c=new T.Scene(), k=new T.PerspectiveCamera(28,1,.1,50); k.position.set(0,1.75,4.6); k.lookAt(0,1.2,0);
c.add(new T.HemisphereLight(0xb0a8ff,0x5a2058,2.2)); const a=new T.DirectionalLight(0xffffff,2.8); a.position.set(3,5,6); c.add(a); const b=new T.DirectionalLight(0xc060ff,3); b.position.set(-5,3,-4); c.add(b);
const m=new T.Mesh(inimigo(1,true),material(false)); m.rotation.y=Math.PI-.3; m.scale.setScalar(1.0); m.position.y=.02; c.add(m); r.render(c,k); window.frente=r.domElement.toDataURL();
const q=document.createElement('canvas'); q.width=q.height=N; const x=q.getContext('2d'), g=x.createLinearGradient(0,0,0,N); g.addColorStop(0,'#140a3a'); g.addColorStop(1,'#5a2fb0'); x.fillStyle=g; x.fillRect(0,0,N,N); x.fillStyle='#e2c8ff'; x.beginPath(); x.arc(N/2,N*.47,N*.29,0,7); x.fill(); window.fundo=q.toDataURL();
` }, bundle: true, format: 'iife', write: false })).outputFiles[0].text;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage();
p.on('pageerror', e => console.log(e.message)); await p.setContent('<body></body>'); await p.addScriptTag({ content: js });
for (const n of ['frente', 'fundo']) writeFileSync(`app/src/main/res/drawable-nodpi/icone_${n}.png`, Buffer.from((await p.evaluate(n => window[n], n)).split(',')[1], 'base64'));
await b.close();
