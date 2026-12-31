import { Jogo, STG, WPN, STAGE, BOSS, MAXVIS, TURBOMAX, VF } from './regras.js';
import { criaCena } from './cena.js';
import { som } from './som.js';

const $ = i => document.getElementById(i), palco = $('palco'), PASSO = 1 / 60;
const guarda = { ler(k, p) { try { return JSON.parse(localStorage.getItem('hr-' + k)) ?? p; } catch { return p; } }, por(k, v) { try { localStorage.setItem('hr-' + k, JSON.stringify(v)); } catch {} } };
let estado = 'titulo', recorde = guarda.ler('recorde', 0), trava = 0, pausado = false, teste = null;
som.mudo = guarda.ler('mudo', false);

const c3 = criaCena($('tela'));
const g = new Jogo((n, d) => { c3.ev(n, d, g); som.ev(n, d, g); aviso(n, d); });

// ----- textos na tela -----
let tMsg;
function msg(s, cor = '#ffd23c', seg = 1.8) { const m = $('msg'); m.textContent = s; m.style.color = cor; m.classList.remove('vai'); void m.offsetWidth; m.classList.add('vai'); clearTimeout(tMsg); tMsg = setTimeout(() => m.classList.remove('vai'), seg * 1000); }
let menos = null;
function solta(s, cor, u, d, y) {
  const e = document.createElement('b'), [x, v] = c3.tela(u, d, y); e.className = 'solta'; e.textContent = s; e.style.cssText = `left:${Math.max(9, Math.min(91, x))}%;top:${v}%;color:${cor}`; $('soltas').append(e); setTimeout(() => e.remove(), 900); return e;
}
function aviso(n, d) {
  if (n === 'perde') { const t = performance.now(); if (menos && t - menos.t < 420) { menos.k += d.k; menos.e.textContent = '−' + menos.k; } else menos = { t, k: d.k, e: solta('−' + d.k, '#ff4a3a', g.su, 1.17, 2.6) }; $('hn').classList.remove('dano'); void $('hn').offsetWidth; $('hn').classList.add('dano'); try { if (d.k > 1) navigator.vibrate?.(60); } catch {} }
  else if (n === 'portal' && d.k > 0) solta(d.q.op === 'x' ? '×2' : '+' + d.k, '#8fd4ff', g.su, 1.17, 2.6);
  else if (n === 'turbo') msg('Tiro acelerado!', '#ff9a3c'); else if (n === 'arma') msg(WPN[g.w].n[0] + WPN[g.w].n.slice(1).toLowerCase() + (g.lv > 1 ? ' nível ' + g.lv : '!'));
  else if (n === 'chefe') msg(d.big ? 'Chefe final!' : 'Chefe!', '#ff5a3a', 2.2); else if (n === 'fim' || n === 'venceu') setTimeout(acaba, n === 'fim' ? 900 : 1700, n);
}
const mmss = s => (s = Math.max(0, Math.ceil(s)), (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'));
const ICO = [null, '<path d="M8 12h38v8H22l-4 14H9l3-14H8z"/>', '<path d="M4 12h12v-2h28v3h17v4H44v5h-9l2 12h-8l-3-12H16v2H4z"/>', '<path d="M2 22l14-10h46v4H40v5H22L6 32z"/><path d="M34 21h14v4H34z"/>', '<path d="M4 11h6l3 3h32V9l16 8-16 8v-5H30v11h-6V20H13l-3 3H4z"/>'];
let antes = {};
const poe = (k, v, f) => { if (antes[k] !== v) { antes[k] = v; f(v); } };
$('marcos').innerHTML = BOSS.map(b => `<i class="${b.big ? 'g' : ''}" style="left:${b.t / STAGE * 100}%"></i>`).join('');
function painel() {
  poe('n', g.n, v => $('hn').textContent = '×' + v); poe('t', mmss(STAGE - g.frame / 60), v => $('ht').textContent = v);
  poe('w', g.w, v => $('hw').innerHTML = ICO[v]); poe('lv', g.lv, v => $('hl').textContent = 'N' + v);
  poe('tb', g.turbo > 0 ? Math.round(g.turbo / (TURBOMAX * 60) * 40) / 40 : g.n >= MAXVIS ? 'max' : 0, v => { $('turbo').style.transform = `scaleX(${v === 'max' ? 0 : v})`; $('hn').classList.toggle('max', v === 'max'); });
  poe('b', !!g.boss, v => { $('barra').hidden = !v; $('linha').hidden = v; });
  if (g.boss) poe('bh', Math.round(Math.max(0, g.boss.hp / g.boss.mx) * 200) / 200, v => $('vida').style.transform = `scaleX(${v})`);
  else poe('p', Math.round(Math.min(1, g.frame / 60 / STAGE) * 300) / 300, v => { $('anda').style.transform = `scaleX(${v})`; [...$('marcos').children].forEach((e, i) => e.classList.toggle('ok', i < g.bi)); });
}

// ----- telas -----
function mostra(s) { estado = s; $('msg').classList.remove('vai'); $('dica').classList.add('sai'); for (const e of document.querySelectorAll('.painel')) e.hidden = e.id !== 'p-' + s; $('hud').hidden = s === 'titulo' || s === 'historia'; $('pausa').hidden = s !== 'jogo'; trava = performance.now() + 450; }
function vitrine() { // tela inicial: a horda marcha ao fundo
  g.nova(1); c3.limpa(); g.n = 3; g.form(); g.modo = 'vitrine'; for (let i = 0; i < 150; i++) { const d = 2.7 + Math.random() * 3.2; g.novo(-.93 + Math.random() * 1.86, d, Math.random() < .12 ? 2 : 1, 0, 0); }
  $('rec').textContent = recorde ? 'Recorde: ' + recorde + ' inimigos' : ''; mostra('titulo');
}
function comeca() { g.nova(1); c3.limpa(); antes = {}; menos = null; painel(); mostra('jogo'); msg('Fase 1\n' + STG[1].nm, '#fff', 2.6); $('dica').classList.remove('sai'); setTimeout(() => $('dica').classList.add('sai'), 5000); }
function acaba(n) {
  if (estado !== 'jogo') return; if (g.kills > recorde) guarda.por('recorde', recorde = g.kills); const s = g.frame / 60, v = n === 'venceu';
  $('ft').textContent = v ? 'Fase 1 completa!' : 'O Esquadrão Azul caiu!'; $('ft').className = v ? 'bom' : 'ruim';
  $('fx').textContent = v ? `Soldados que seguem: ${g.metade()}. A próxima frente, ${STG[2].nm}, ainda está em construção.` : s < STAGE ? `Resistiu ${mmss(s)}. Faltavam ${mmss(STAGE - s)}.` : 'A Horda Rubra venceu no chefe final.';
  $('fk').textContent = g.kills; $('fr').textContent = recorde; mostra('fim');
}
function pausa(v) { if (estado !== 'jogo' || pausado === v) return; pausado = v; $('p-pausa').hidden = !v; $('msg').classList.remove('vai'); $('pausa').hidden = v; if (v) som.pausa(); else som.liga(); }
function botaoSom() { $('bsom').textContent = som.mudo ? 'Ligar o som' : 'Desligar o som'; } botaoSom();
$('bsom').onclick = e => { e.stopPropagation(); som.mudo = !som.mudo; guarda.por('mudo', som.mudo); botaoSom(); };
$('pausa').onclick = e => { e.stopPropagation(); pausa(true); }; $('bcont').onclick = () => pausa(false); $('bsai').onclick = () => { pausado = false; $('p-pausa').hidden = true; som.liga(); vitrine(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { pausa(true); som.pausa(); } else if (!pausado) som.liga(); });
window.pausar = () => { pausa(true); som.pausa(); }; // chamado pelo aplicativo ao sair da tela
window.voltar = () => estado === 'jogo' && !pausado ? (pausa(true), true) : estado === 'historia' || estado === 'fim' ? (vitrine(), true) : false; // botão Voltar do Android
function toque() { if (performance.now() < trava) return; if (estado === 'titulo') { som.liga(); mostra('historia'); } else if (estado === 'historia' || estado === 'fim') { som.liga(); comeca(); } }

// ----- controle: arrastar em qualquer lugar, ou setas/A D -----
let dedo = null, px = 0; const tec = {};
palco.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; if (estado !== 'jogo') return; dedo = e.pointerId; px = e.clientX; try { palco.setPointerCapture(dedo); } catch {} });
palco.addEventListener('pointermove', e => { if (e.pointerId !== dedo) return; if (estado === 'jogo' && !pausado) { const l = Math.max(.35, 1 - g.half); g.su = Math.max(-l, Math.min(l, g.su + (e.clientX - px) / palco.clientWidth * 2.75)); if (g.frame > 60) $('dica').classList.add('sai'); } px = e.clientX; });
for (const n of ['pointerup', 'pointercancel']) palco.addEventListener(n, e => { if (e.pointerId === dedo) dedo = null; });
palco.addEventListener('click', e => { if (!e.target.closest('button')) toque(); });
const eixo = () => (tec.ArrowRight || tec.KeyD ? 1 : 0) - (tec.ArrowLeft || tec.KeyA ? 1 : 0);
addEventListener('keydown', e => { if (e.target.closest?.('button') && /Enter|Space/.test(e.code)) return; tec[e.code] = 1; if (/Arrow|Space/.test(e.code)) e.preventDefault(); if (e.repeat) return; if (/Enter|Space/.test(e.code)) toque(); if (/Escape|KeyP/.test(e.code)) pausa(!pausado); });
addEventListener('keyup', e => { tec[e.code] = 0; }); addEventListener('contextmenu', e => e.preventDefault());

// ----- laço principal -----
function medida() { const w = innerWidth, h = innerHeight, lw = Math.min(w, h * .6); palco.style.width = lw + 'px'; palco.style.fontSize = Math.min(lw / 27, h / 46) + 'px'; c3.tamanho(Math.round(lw), h); }
addEventListener('resize', medida); medida();
let ant = performance.now(), sobra = 0, soma = 0, q = 0, lentos = 0;
function quadro(t) {
  requestAnimationFrame(quadro); if (teste?.manual) return; let dt = Math.min(.1, (t - ant) / 1000); ant = t; if (document.hidden || pausado) return;
  // celular mais lento: baixa a resolução aos poucos até ficar fluido
  if (dt < .1) { soma += dt; if (++q >= 60) { const m = soma / q; lentos = m > .0215 ? lentos + 1 : 0; if (lentos >= 2) c3.simplifica(); if (lentos >= 2 && c3.qual > .8) { c3.qualidade(Math.max(.8, c3.qual * .84)); lentos = 0; } soma = q = 0; } }
  sobra = Math.min(sobra + dt, .1); let n = 0; while (sobra >= PASSO - 1e-4) { sobra -= PASSO; n++; anda(); } if (n) c3.desenha(g, n * PASSO, t / 1000);
}
function anda() { if (g.modo === 'jogo') { if (teste?.robo) teste.robo(g); g.eixo = eixo(); g.passo(); som.marcha(g); painel(); } else if (g.modo !== 'fim') g.scroll += VF; else if (estado === 'fim' || estado === 'jogo') g.scroll += 0; som.ambiente(); }
vitrine();
if (location.hash === '#teste') window.hr = teste = { g, c3, comeca, anda, som, pausa, desenha: (dt, t) => c3.desenha(g, dt, t) };
document.fonts.load('40px HR').finally(() => { document.body.classList.add('pronto'); requestAnimationFrame(quadro); });
