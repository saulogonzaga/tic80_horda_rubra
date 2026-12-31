// Desenha o jogo em 3D a partir do estado das regras.
import * as T from 'three';
import { D0, LARG, VF } from './regras.js';
import { soldado, inimigo, arma, chefe, material, cx } from './modelos.js';
import { cidade, tela, luz, BW, FOG } from './cidade.js';

const K = 11, Z0 = 3.1, zd = d => Z0 - (d - D0) * K, ESC = 1, JUNTO = 1.24; // distância -> z
const rnd = (a, b) => a + Math.random() * (b - a), M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), S = new T.Vector3(), C = new T.Color();
const add = (map, o = {}) => new T.MeshBasicMaterial({ map, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, ...o });

class Bando { // várias cópias da mesma malha, com movimento próprio
  constructor(cena, g, mat, max, anim = true) {
    this.m = new T.InstancedMesh(g, mat, max); this.m.frustumCulled = false; this.m.instanceMatrix.setUsage(T.DynamicDrawUsage); this.max = max; this.n = 0; cena.add(this.m);
    if (anim) { this.a = new T.InstancedBufferAttribute(new Float32Array(max * 3), 3).setUsage(T.DynamicDrawUsage); g.setAttribute('anim', this.a); }
  }
  zera() { this.n = 0; }
  por(x, y, z, s, ry = 0, rx = 0, rz = 0, fase = 0, clarao = 0, amp = 1) {
    if (this.n >= this.max) return; Q.setFromEuler(E.set(rx, ry, rz)); M4.compose(V.set(x, y, z), Q, typeof s === 'number' ? S.set(s, s, s) : S.set(s[0], s[1], s[2]));
    this.m.setMatrixAt(this.n, M4); if (this.a) this.a.setXYZ(this.n, fase, clarao, amp); this.n++;
  }
  fim() { this.m.count = this.n; this.m.visible = this.n > 0; this.m.instanceMatrix.needsUpdate = true; if (this.a) this.a.needsUpdate = true; }
}

export function criaCena(canvas) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.3;
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(60, .46, .5, 260); cena.background = new T.Color(FOG); cena.fog = new T.Fog(FOG, 36, 118);
  cena.add(new T.HemisphereLight(0x9a90ff, 0x4a2058, 2.0)); const sol = new T.DirectionalLight(0xe6dcff, 2.7); sol.position.set(5, 12, 15); cena.add(sol); const contra = new T.DirectionalLight(0xff6a48, 1.5); contra.position.set(-8, 7, -18); cena.add(contra);
  const cid = cidade(cena), mi = material(true), mb = material(false), mg = material(false);
  const sq = new Bando(cena, soldado(), mi, 24), hordaP = [], hordaL = [], armas = [];
  for (let t = 1; t < 4; t++) { hordaP[t] = new Bando(cena, inimigo(t, true), mi, 420); hordaL[t] = new Bando(cena, inimigo(t, false), mi, 420); }
  for (let w = 1; w < 5; w++) armas[w] = new Bando(cena, arma(w), mi, 24);
  const geoArma = [null, 1, 2, 3, 4].map(w => w && arma(w));
  // sombra redonda no chão
  const ms = new T.MeshBasicMaterial({ map: luz([0, 'rgba(4,0,20,.85)'], [.45, 'rgba(4,0,20,.55)'], [1, 'rgba(4,0,20,0)']), transparent: true, depthWrite: false });
  const sombra = new Bando(cena, new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), ms, 460, false); sombra.m.renderOrder = 1;
  // tiros e faíscas
  const bala = new Bando(cena, new T.BoxGeometry(.075, .075, .95), new T.MeshBasicMaterial({ color: 0xffe08a, toneMapped: false, fog: false }), 260, false);
  const halo = new Bando(cena, new T.PlaneGeometry(.5, 1.9).rotateX(-Math.PI / 2), add(luz([0, 'rgba(255,170,50,.75)'], [.5, 'rgba(255,110,20,.25)'], [1, 'rgba(0,0,0,0)'])), 260, false); halo.m.renderOrder = 4;
  const foguete = new Bando(cena, new T.ConeGeometry(.14, .7, 9).rotateX(-Math.PI / 2), new T.MeshPhongMaterial({ color: 0xe0301c, emissive: 0x601008 }), 24, false);
  const fogo = new T.InstancedMesh(new T.PlaneGeometry(1, 1), add(luz([0, '#fff'], [.15, 'rgba(255,255,255,.7)'], [.4, 'rgba(255,255,255,.24)'], [1, 'rgba(0,0,0,0)']), { depthTest: true, toneMapped: false }), 420);
  fogo.frustumCulled = false; fogo.renderOrder = 7; fogo.setColorAt(0, C.set(0)); cena.add(fogo);
  const caco = new Bando(cena, cx(.2, .2, .2, .2), new T.MeshPhongMaterial({ color: 0xffffff }), 120, false); caco.m.setColorAt(0, C.set(0));
  const onda = new T.Mesh(new T.RingGeometry(.8, 1, 40).rotateX(-Math.PI / 2), add(null, { color: 0xffb060, side: 2 })); onda.visible = false; onda.position.y = .06; cena.add(onda);
  const zona = new T.Group(), zf = new T.Mesh(new T.CircleGeometry(1, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xff2a1c, transparent: true, opacity: .35, depthWrite: false })), za = new T.Mesh(new T.RingGeometry(.93, 1, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffd23c, transparent: true, depthWrite: false, toneMapped: false })), zi = za.clone();
  zona.add(zf, za, zi); zona.visible = false; zona.position.set(0, .05, zd(D0) + .6); cena.add(zona);

  // ----- partículas -----
  let part = [], cacos = [], corpos = [], tOnda = 1, treme = 0, sold = [], passo = 0, gCor = [new T.Color(1, .95, .8), new T.Color(1, .62, .16), new T.Color(1, .28, .06), new T.Color(.45, .75, 1), new T.Color(.75, .4, 1)];
  const p = (x, y, z, s, vida, cor, o = {}) => part.length < 420 && part.push({ x, y, z, s, vida, t: 0, cor, vx: 0, vy: 0, vz: 0, g: 0, cresce: 0, ...o });
  function explode(x, y, z, k, cor = 1) {
    p(x, y, z + .3, 5.2 * k, .2, cor); p(x, y, z + .3, 1.7 * k, .15, 0, { cresce: 3 });
    for (let i = 0; i < 5 * k + 2; i++) { const a = rnd(0, 6.3), v = rnd(1, 3.4) * k; p(x + rnd(-.2, .2), y, z, rnd(1.5, 2.5) * k, rnd(.26, .5), i % 2 ? 1 : 2, { vx: Math.cos(a) * v, vy: rnd(.6, 3) * k, vz: Math.sin(a) * v, cresce: -1 }); }
    for (let i = 0; i < 6 * k; i++) faisca(x, y, z, 1.4 * k, cor === 1 ? 1 : cor);
  }
  function faisca(x, y, z, k, cor) { const a = rnd(0, 6.3), v = rnd(2, 5) * k; p(x, y, z, rnd(.16, .3), rnd(.25, .5), cor, { vx: Math.cos(a) * v, vy: rnd(1.5, 5) * k, vz: Math.sin(a) * v, g: 13 }); }
  function quebra(x, y, z, n, cor, k = 1) { for (let i = 0; i < n && cacos.length < 120; i++) { const a = rnd(0, 6.3), v = rnd(1, 4.5) * k; cacos.push({ x: x + rnd(-.3, .3) * k, y, z, vx: Math.cos(a) * v, vy: rnd(2, 6.5), vz: Math.sin(a) * v, r: rnd(0, 6), s: rnd(.5, 1.5) * k, cor: Array.isArray(cor) ? cor[i % cor.length] : cor, t: 0 }); } }
  const corpo = (t, x, z, k = 1) => corpos.length < 70 && corpos.push({ t, x, y: .1, z, vx: rnd(-1.6, 1.6) * k, vy: rnd(2.6, 5) * k, vz: (t ? -1 : 1) * rnd(2, 5.5) * k, r: 0, vr: rnd(5, 9), q: rnd(-.5, .5), v: 0 });

  // ----- portais e caixas -----
  const obj = new Map(), aco = new T.MeshPhongMaterial({ color: 0xc9d4ee, shininess: 70, specular: 0x8090b0 }), cor3 = { bom: 0x2f9bff, ruim: 0xff2f2a, zero: 0x9aa4bc };
  const mPainel = {}, mPonta = {}, listras = tela(8, 128, x => { for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(255,255,255,.3)'; x.fillRect(0, i * 16, 8, 16); x.fillStyle = 'rgba(255,255,255,.95)'; x.fillRect(0, i * 16 + 6, 8, 2.5); } });
  for (const k in cor3) { mPainel[k] = add(listras, { color: cor3[k], side: 2, opacity: .72, fog: true }); mPonta[k] = new T.MeshBasicMaterial({ color: new T.Color(cor3[k]).lerp(C.set(0xffffff), .45), toneMapped: false }); }
  const mCaixa = new T.MeshPhongMaterial({ color: 0x8d97ad, shininess: 60, specular: 0x707a90 }), mCanto = new T.MeshPhongMaterial({ color: 0x4d556c }), mOuro = new T.MeshBasicMaterial({ color: 0xffbe45, toneMapped: false });
  const malha = (g, m, x, y, z, pai) => { const a = new T.Mesh(g, m); a.position.set(x, y, z); pai.add(a); return a; }, G = {};
  const geo = (k, f) => G[k] || (G[k] = f());
  function placa(pai, w, h, x, y, z) {
    const c = document.createElement('canvas'); c.width = 320; c.height = 200; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = T.LinearFilter;
    const m = malha(geo('p' + w, () => new T.PlaneGeometry(w, h)), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, fog: false, depthWrite: false }), x, y, z, pai); m.rotation.x = -.22; m.renderOrder = 5; let ant;
    m.userData.fim = () => { t.dispose(); m.material.dispose(); };
    m.userData.txt = (s, cor, borda) => { if (s === ant) return; ant = s; const q = c.getContext('2d'); q.clearRect(0, 0, 320, 200); q.font = '400 220px HR, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.lineWidth = 32; q.strokeStyle = borda; q.strokeText(s, 160, 104, 280); q.fillStyle = cor; q.lineWidth = 7; q.strokeStyle = cor; q.strokeText(s, 160, 104, 280); q.fillText(s, 160, 104, 280); t.needsUpdate = true; };
    return m;
  }
  function criaObj(o) {
    const g = new T.Group(), w = (o.u1 - o.u0) * BW, i = { g, o }; cena.add(g);
    if (o.k === 'g') {
      i.pontas = []; for (const e of [-1, 1]) { malha(geo('pi', () => cx(.34, 2.5, .42)), aco, e * (w / 2 - .17), 1.25, 0, g); i.pontas.push(malha(geo('po', () => cx(.4, .32, .48)), mPonta.bom, e * (w / 2 - .17), 2.3, 0, g)); }
      malha(geo('v' + w.toFixed(2), () => cx(w, .24, .34)), aco, 0, 2.6, 0, g); i.painel = malha(geo('pa' + w.toFixed(2), () => new T.PlaneGeometry(w - .5, 2.35)), mPainel.bom, 0, 1.25, 0, g); i.painel.renderOrder = 3;
      i.placa = placa(g, 2.5, 1.56, 0, 1.4, .3);
    } else {
      const c = i.corpo = new T.Group(); g.add(c); malha(geo('c', () => cx(2.36, 1.75, 1.7, .07)), mCaixa, 0, .88, 0, c); for (const e of [-1, 1]) malha(geo('cc', () => cx(.3, 1.9, 1.84, .1)), mCanto, e * 1.05, .92, 0, c); malha(geo('co', () => cx(2.4, .14, 1.76)), mOuro, 0, .2, 0, c);
      i.placa = placa(c, 2.2, 1.375, 0, .98, .96); const a = i.arma = new T.Mesh(geoArma[o.w], mg); a.scale.setScalar(2.1); a.position.y = 2.75; g.add(a);
      i.luz = malha(geo('cl', () => new T.PlaneGeometry(3.4, 3.4)), add(luz([0, 'rgba(255,190,70,.6)'], [.5, 'rgba(255,150,40,.18)'], [1, 'rgba(0,0,0,0)'])), 0, 2.75, -.6, g);
    }
    obj.set(o.id, i); return i;
  }
  function tiraObj(id, i) { cena.remove(i.g); i.placa.userData.fim(); obj.delete(id); }

  // ----- chefe -----
  let ch = null, chK = '';
  function poeChefe(b) { if (ch) { cena.remove(ch.g); ch.g.traverse(o => o.geometry && o.geometry.dispose()); ch = null; } chK = ''; if (b) { ch = chefe(b.k, b.pal, mb); ch.s = b.big ? 1.7 : 1.22; cena.add(ch.g); chK = b; } }

  // ----- tamanho da tela -----
  let perto = 2.9; // até onde os inimigos têm todos os detalhes
  let qual = Math.min(window.devicePixelRatio || 1, 2), dim = [1, 1], camZ = 18.6;
  function tamanho(w, h) { dim = [w, h]; r.setPixelRatio(qual); r.setSize(w, h, false); cam.aspect = w / h; cam.fov = 2 * Math.atan(.27 / cam.aspect) * 180 / Math.PI; cam.updateProjectionMatrix(); }
  const pt = new T.Vector3();
  const api = {
    r, cam, cena, tamanho, qualidade(q) { qual = q; tamanho(...dim); }, get qual() { return qual; }, simplifica() { perto = 1.7; },
    tela(u, d, y = 1.6) { pt.set(u * BW, y, zd(d)).project(cam); return [(pt.x * .5 + .5) * 100, (.5 - pt.y * .5) * 100]; },
    limpa() { part = []; cacos = []; corpos = []; sold = []; for (const [k, i] of obj) tiraObj(k, i); poeChefe(null); treme = 0; tOnda = 1; },
    ev(n, d, g) {
      if (n === 'tiro') { const s = sold[d.i]; if (s) { s.coice = 1; const z = s.z - (d.w === 1 ? .65 : d.w === 4 ? .9 : 1.05) * ESC; p(s.x + .15, .92, z, d.w === 2 ? .8 : d.w === 3 ? 1.5 : 1, .07, 1); p(s.x + .15, .92, z, .45, .06, 0); } }
      else if (n === 'morre') { const x = d.u * BW, z = zd(d.d); corpo(d.t < 4 ? d.t : 1, x, z); p(x, .8, z + .2, 1.3, .14, 1); if (d.d < 4) for (let i = 0; i < 3; i++) faisca(x, .9, z, .8, [1, 2, 1][i]); if (Math.random() < .4) explode(x, .7, z, .42); }
      else if (n === 'toca' || n === 'passa') explode(d.u * BW, .7, zd(d.d), .7);
      else if (n === 'explode') { explode(d.u * BW, .7, zd(d.d), d.k); treme = Math.max(treme, .25); }
      else if (n === 'acerta') { const x = d.u * BW, z = zd(d.d) + (d.k === 'b' ? 1.7 : 1); p(x, rnd(.8, d.k === 'b' ? 2.4 : 1.3), z, .9, .08, 1); faisca(x, 1.1, z, .7, 1); }
      else if (n === 'arma') { const x = (d.u0 + d.u1) / 2 * BW, z = zd(d.d); quebra(x, 1, z, 22, [0x8d97ad, 0x4d556c, 0xffbe45], 1.5); explode(x, 1, z, 1.2); }
      else if (n === 'sobe') { const x = (d.u0 + d.u1) / 2 * BW; p(x, 1.3, zd(d.d) + .3, 3, .16, 3); }
      else if (n === 'portal') { const c = d.k > 0 ? 3 : 2; for (let i = 0; i < 16; i++) faisca(g.su * BW + rnd(-1, 1), .4, Z0 + rnd(0, 2), .9, c); if (d.k > 0) p(g.su * BW, 1, Z0 + 1, 5, .3, 3); }
      else if (n === 'perde') { treme = Math.max(treme, d.k > 1 ? .8 : .28); for (let i = 0; i < Math.min(d.k, 8); i++) { const s = sold[sold.length - 1 - i]; if (s) { corpo(0, s.x, s.z, .8); explode(s.x, .7, s.z, .5); } } }
      else if (n === 'golpe') { treme = 1; tOnda = 0; onda.position.set(d.tu * BW, .06, Z0 + .6); for (let i = -1; i < 2; i++) explode((d.tu + i * .16) * BW, .4, Z0 + .6, 1.2); quebra(d.tu * BW, .2, Z0 + .6, 14, [0x37307a, 0x1b1445], 1.2); }
      else if (n === 'chefequeima') explode(d.u * BW + rnd(-1, 1), rnd(.6, 3.4), zd(d.d) + .8, rnd(.8, 1.5));
      else if (n === 'chefemorto' || n === 'venceu') { const b = d && d.u !== undefined ? d : chK; if (b) { for (let i = 0; i < 4; i++) explode(b.u * BW + rnd(-1.2, 1.2), rnd(.5, 3), zd(b.d) + .6, 2); quebra(b.u * BW, 1.5, zd(b.d), 40, [0xd3241c, 0x6b0f18, 0x4a5268, 0xffb52e], 1.7); } treme = 1.2; tOnda = 0; onda.position.set((b ? b.u : 0) * BW, .06, zd(b ? b.d : 2)); }
      else if (n === 'pisa' && d.d < 3) treme = Math.max(treme, .1);
    },
    desenha(g, dt, t, { parado = false } = {}) {
      const sc = g.scroll / VF * VF * K; cid.rolar(sc, t); passo += dt * (parado ? 0 : 9.5);
      const mv = parado ? 0 : 1; for (const b of [sq, bala, halo, foguete, sombra, caco, ...hordaP, ...hordaL, ...armas]) b && b.zera();
      // esquadrão: cada soldado corre para o seu lugar
      const n = g.pos.length; while (sold.length > n) sold.pop(); while (sold.length < n) { const a = g.pos[sold.length]; sold.push({ x: (g.su + a.x) * BW, z: Z0 + 3.2, k: 0, coice: 0, f: rnd(0, 6) }); }
      const yk = 1 - Math.exp(-dt * 16), ar = armas[g.w], cor = g.turbo > 0;
      sold.forEach((s, i) => {
        const a = g.pos[i], tx = (g.su + a.x * JUNTO) * BW, tz = Z0 + .1 + (g.rows - 1 - a.r) * .92; s.dx = tx - s.x; s.x += s.dx * Math.min(1, yk * 2.6); s.z += (tz - s.z) * yk; s.k = Math.min(1, s.k + dt * 5); s.coice = Math.max(0, s.coice - dt * 11);
        const e = ESC * (s.k < 1 ? s.k * (1.6 - .6 * s.k) : 1), z = s.z + s.coice * .09, ry = Math.max(-.35, Math.min(.35, -s.dx * .5)), f = passo + s.f, y = Math.abs(Math.cos(f)) * .07 * mv * e;
        sq.por(s.x, 0, z, e, ry, 0, 0, f, cor ? .02 + .02 * Math.sin(t * 24) : 0, mv); ar.por(s.x + .17 * e, y + (g.w === 4 ? 1.16 : 1.05) * e, z - .5 * e, e * 1.12, ry, s.coice * .16, 0, 0, 0, 0); sombra.por(s.x, .03, z, [.95, 1, .95]);
      });
      // horda
      for (const q of g.en) {
        const x = q.u * BW, z = zd(q.d), nas = Math.min(1, (6.15 - q.d) * 4), tt = q.t < 4 ? q.t : 1, s = ESC * [0, 1, 1.08, 1.2][tt] * Math.max(.05, nas), b = q.d < perto ? hordaP[tt] : hordaL[tt];
        b.por(x, 0, z, s, Math.PI + (q.p - .5) * .5, 0, 0, passo * .9 + q.p * 6.3, q.fl > 0 ? q.fl * .045 : 0, mv); if (q.d < 4.6) sombra.por(x, .03, z, [.95 * s, 1, .95 * s]);
      }
      corpos = corpos.filter(c => { c.v += dt; c.vy -= 15 * dt; c.x += c.vx * dt; c.y = Math.max(.12, c.y + c.vy * dt); c.z += c.vz * dt; if (c.y <= .13 && c.vy < 0) { c.vy *= -.3; c.vx *= .5; c.vz *= .5; c.vr *= .3; } c.r += c.vr * dt; const s = ESC * (c.v > .5 ? Math.max(0, 1 - (c.v - .5) * 4) : 1); (c.t ? hordaP[c.t] : sq).por(c.x, c.y, c.z, s, c.t ? Math.PI : 0, c.t ? c.r : -c.r, c.q, 1.2, c.v < .07 ? .12 : 0, 1); return s > 0; });
      // tiros
      for (const b of g.bl) { const x = b.u * BW + .13, z = zd(b.d) - .6; if (b.r) { foguete.por(x, 1, z, 1); if (Math.random() < .7) p(x, 1, z + .5, .8, .2, 1, { cresce: -2 }); } else { bala.por(x, .92, z, b.w === 3 ? [1.2, 1.2, .5] : b.w === 2 ? [1, 1, 1] : [1.2, 1.2, .8], -b.s * K * 0); halo.por(x, .9, z, 1); } }
      // portais e caixas
      for (const [k, i] of obj) if (!g.ob.includes(i.o)) tiraObj(k, i);
      for (const o of g.ob) {
        const i = obj.get(o.id) || criaObj(o); i.g.position.set((o.u0 + o.u1) / 2 * BW, 0, zd(o.d)); i.g.scale.setScalar(Math.min(1, Math.max(.05, (6.1 - o.d) * 4)));
        if (o.k === 'g') { const k = o.op === 'x' || o.val > 0 && o.op === '+' ? 'bom' : o.op === '+' && !o.val ? 'zero' : 'ruim'; i.painel.material = mPainel[k]; i.pontas.forEach(a => a.material = mPonta[k]); i.placa.userData.txt(o.op === '+' ? (o.val > 0 ? '+' : o.val < 0 ? '−' : '') + Math.abs(o.val) : (o.op === 'x' ? '×' : '÷') + o.val, '#fff', { bom: '#06256b', ruim: '#5c0612', zero: '#23283a' }[k]); i.placa.scale.setScalar(1 + o.pop * .05 + (o.fl > 0 ? .04 : 0)); }
        else { i.placa.userData.txt('' + Math.max(1, Math.ceil(o.hp)), '#ffd23c', '#1a1020'); i.arma.rotation.set(.35, t * 1.4, 0); i.arma.position.y = 2.75 + Math.sin(t * 3) * .12; i.corpo.scale.setScalar(o.fl > 0 ? 1.04 : 1); }
      }
      // chefe
      if (g.boss !== (chK || null)) poeChefe(g.boss);
      zona.visible = false;
      if (ch) {
        const b = g.boss, f = b.c / 10 * Math.PI / 2, s = ch.s, golpe = b.st > 0 ? (52 - b.st) / 52 : 0, anda = golpe ? 0 : mv; mb.userData.u.clarao.value = b.fl > 0 ? .05 : 0;
        ch.g.position.set(b.u * BW, 0, zd(b.d)); ch.g.scale.setScalar(s * Math.min(1, Math.max(.05, (6.1 - b.d) * 3))); ch.P[0].rotation.x = Math.sin(f) * .55 * anda; ch.P[1].rotation.x = -ch.P[0].rotation.x; ch.tronco.position.y = Math.abs(Math.cos(f)) * .1 * anda; ch.tronco.rotation.z = Math.sin(f) * .05 * anda; ch.tronco.rotation.x = 0;
        ch.B[0].rotation.x = -Math.sin(f) * .3 * anda; ch.B[1].rotation.x = Math.sin(f) * .3 * anda;
        if (golpe) { const h = golpe < .82 ? Math.sin(golpe / .82 * Math.PI / 2) : Math.cos((golpe - .82) / .18 * Math.PI / 2) * 1.6 - .6; ch.B[1].rotation.x = h * 2.4; ch.B[0].rotation.x = b.k === 'B' ? 0 : h * 2.1; ch.tronco.rotation.x = h * .22; ch.tronco.position.y = Math.max(0, h) * .25;
          const R = g.raioGolpe() * BW; zona.visible = true; zona.position.x = b.tu * BW; zona.scale.set(R, 1, R); zf.material.opacity = .22 + .2 * Math.abs(Math.sin(t * 14)); zi.scale.setScalar(Math.max(.02, golpe)); }
        if (b.dead) { ch.g.rotation.x = -(60 - b.dead) / 60 * .5; ch.g.position.x += rnd(-.12, .12); mb.userData.u.clarao.value = b.dead % 8 < 3 ? .5 : 0; }
        sombra.por(ch.g.position.x, .035, ch.g.position.z, [3.4 * s, 1, 3 * s]);
      }
      // partículas
      let i = 0; part = part.filter(q => { q.t += dt; if (q.t >= q.vida) return false; q.vy -= q.g * dt; q.x += q.vx * dt; q.y = Math.max(.05, q.y + q.vy * dt); q.z += q.vz * dt; const k = 1 - q.t / q.vida, s = Math.max(.01, q.s * (1 + q.cresce * q.t)); M4.compose(V.set(q.x, q.y, q.z), cam.quaternion, S.set(s, s, s)); fogo.setMatrixAt(i, M4); fogo.setColorAt(i++, C.copy(gCor[q.cor]).multiplyScalar(k * (q.cor ? 1.05 : .8))); return true; });
      fogo.count = i; fogo.instanceMatrix.needsUpdate = true; fogo.instanceColor.needsUpdate = true;
      cacos = cacos.filter(q => { q.t += dt; q.vy -= 16 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < .1) { q.y = .1; q.vy *= -.4; q.vx *= .7; q.vz *= .7; } caco.m.setColorAt(caco.n, C.set(q.cor)); caco.por(q.x, q.y, q.z, q.s * Math.min(1, (1.3 - q.t) * 3), q.r + q.t * 6, q.r + q.t * 8); return q.t < 1.25; }); caco.m.instanceColor.needsUpdate = true;
      if (tOnda < 1) { tOnda += dt * 2.2; onda.visible = tOnda < 1; const s = 1 + tOnda * 6; onda.scale.set(s, 1, s); onda.material.opacity = Math.max(0, 1 - tOnda); }
      for (const b of [sq, bala, halo, foguete, sombra, caco, ...hordaP, ...hordaL, ...armas]) b && b.fim();
      treme = Math.max(0, treme - dt * 2.4); const k = treme * treme * .35; cam.position.set(g.su * BW * .13 + rnd(-k, k), 10.3 + rnd(-k, k), camZ); cam.lookAt(g.su * BW * .1 + rnd(-k, k), 0, -15.5);
      r.render(cena, cam);
    }
  };
  return api;
}
