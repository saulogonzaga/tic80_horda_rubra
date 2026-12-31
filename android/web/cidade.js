// Fase 1, metrópole noturna: ponte, postes, prédios e céu. Tudo rola na velocidade do chão.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { cx } from './modelos.js';
export const BW = 3.9, FOG = 0x1b1445;
const PER = 8.8, NC = 12, LC = PER * NC; // passo dos postes; comprimento do quarteirão que se repete
let sem = 7; const R = () => (sem = (sem * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + R() * (b - a);
export function tela(w, h, f, mip = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; if (!mip) { t.generateMipmaps = false; t.minFilter = T.LinearFilter; } return t;
}
export const luz = (...p) => tela(128, 128, x => { const q = x.createRadialGradient(64, 64, 0, 64, 64, 64); p.forEach(([a, c]) => q.addColorStop(a, c)); x.fillStyle = q; x.fillRect(0, 0, 128, 128); });
const soma = (map, cor, o = 1) => new T.MeshBasicMaterial({ map, color: cor, opacity: o, transparent: true, blending: T.AdditiveBlending, depthWrite: false });
const neon = c => new T.MeshBasicMaterial({ color: c, toneMapped: false });

export function cidade(cena) {
  sem = 7; const rola = [];
  // céu
  const ceu = tela(1024, 1024, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#05031a'); g.addColorStop(.45, '#130b38'); g.addColorStop(.7, '#2b1a66'); g.addColorStop(1, '#3a2480'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(220,210,255,${R() * .8})`; const s = R() < .1 ? 3 : 1.6; x.fillRect(R() * w, R() * h * .6, s, s); }
    const mx = 660, my = 415, a = x.createRadialGradient(mx, my, 60, mx, my, 330); a.addColorStop(0, 'rgba(190,130,255,.6)'); a.addColorStop(.4, 'rgba(130,70,255,.22)'); a.addColorStop(1, 'rgba(90,50,220,0)'); x.fillStyle = a; x.fillRect(0, 0, w, h);
    x.fillStyle = '#e2c8ff'; x.beginPath(); x.arc(mx, my, 92, 0, 7); x.fill(); x.fillStyle = '#bf97ee';
    for (const [p, q, s] of [[-36, -29, 20], [25, -52, 11], [32, 17, 26], [-21, 40, 14], [-52, 9, 8], [2, -14, 7]]) { x.beginPath(); x.arc(mx + p, my + q, s, 0, 7); x.fill(); }
    for (const [cor, y0, v] of [['#1d1250', 590, 90], ['#160d42', 640, 110]]) for (let p = 0; p < w;) { const l = rr(26, 60), y = y0 - R() * v; x.fillStyle = cor; x.fillRect(p, y, l + 1, h); for (let i = 0; i < 16; i++) { x.fillStyle = R() < .6 ? '#c98a3a' : '#5a6fd0'; if (R() < .6) x.fillRect(p + 4 + R() * (l - 9), y + 6 + R() * 160, 2.4, 3.4); } p += l; }
  });
  const c = new T.Mesh(new T.PlaneGeometry(150, 150), new T.MeshBasicMaterial({ map: ceu, fog: false, toneMapped: false, depthWrite: false })); c.position.set(0, 1, -150); c.rotation.x = -.02; c.renderOrder = -5; cena.add(c);
  // piso
  const piso = tela(512, 1024, (x, w, h) => {
    x.fillStyle = '#0c0820'; x.fillRect(0, 0, w, h);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) {
      const v = R(); x.fillStyle = v < .08 ? '#44306a' : `hsl(${250 + R() * 12},30%,${22 + R() * 5}%)`; x.fillRect(i * 128 + 2.5, j * 128 + 2.5, 123, 123);
      x.fillStyle = 'rgba(170,150,255,.16)'; x.fillRect(i * 128 + 2.5, j * 128 + 2.5, 123, 3); x.fillRect(i * 128 + 2.5, j * 128 + 2.5, 3, 123);
      for (let k = 0; k < 8; k++) { x.fillStyle = `rgba(${R() < .5 ? '0,0,20' : '160,140,255'},${R() * .07})`; x.fillRect(i * 128 + 4 + R() * 90, j * 128 + 4 + R() * 90, R() * 30, R() * 30); }
      if (v > .9) { x.strokeStyle = 'rgba(8,4,24,.7)'; x.lineWidth = 2; x.beginPath(); x.moveTo(i * 128 + 20, j * 128 + 30); x.lineTo(i * 128 + 60, j * 128 + 58); x.lineTo(i * 128 + 74, j * 128 + 96); x.stroke(); }
    }
  }); piso.wrapS = piso.wrapT = T.RepeatWrapping; piso.anisotropy = 8; piso.repeat.set(1, 140 / (PER * 2));
  const chao = new T.Mesh(new T.PlaneGeometry(BW * 2, 140), new T.MeshPhongMaterial({ map: piso, shininess: 60, specular: 0x3a2c70 })); chao.rotation.x = -Math.PI / 2; chao.position.z = -56; cena.add(chao);
  // muretas e neon, com um brilho falso no chão
  const faixa = tela(64, 4, x => { const g = x.createLinearGradient(0, 0, 64, 0); g.addColorStop(0, 'rgba(190,90,255,.75)'); g.addColorStop(.25, 'rgba(150,60,255,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 4); });
  const mur = new T.MeshPhongMaterial({ color: 0x3a3280, shininess: 40, specular: 0x6050a0 }), mur2 = new T.MeshPhongMaterial({ color: 0x272158 }), nb = neon(0xd9a0ff);
  for (const e of [-1, 1]) {
    const m = new T.Mesh(cx(.6, .95, 140, .12), mur); m.position.set(e * (BW + .32), .3, -56); cena.add(m);
    const n = new T.Mesh(new T.BoxGeometry(.13, .1, 140), nb); n.position.set(e * (BW + .2), .81, -56); cena.add(n);
    const b = new T.Mesh(new T.PlaneGeometry(1.7, 140), soma(faixa, 0xffffff, .42)); b.rotation.set(-Math.PI / 2, 0, e > 0 ? Math.PI : 0); b.position.set(e * (BW - .85), .015, -56); cena.add(b);
    const h = new T.Mesh(new T.PlaneGeometry(1.1, 140), soma(tela(64, 4, x => { const g = x.createLinearGradient(0, 0, 64, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, 'rgba(180,80,255,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 4); }), 0xffffff, .7)); h.rotation.x = -Math.PI / 2; h.position.set(e * (BW + .2), .9, -56); cena.add(h);
  }
  // postes (instanciados)
  const metal = new T.MeshPhongMaterial({ color: 0x2c2f45, shininess: 50 }), brilho = luz([0, 'rgba(255,226,170,1)'], [.25, 'rgba(255,190,110,.45)'], [1, 'rgba(0,0,0,0)']);
  const N = 15, inst = (g, m, pos) => { const a = new T.InstancedMesh(g, m, N * 2), M = new T.Matrix4(); a.frustumCulled = false; for (let i = 0; i < N; i++) for (const e of [-1, 1]) { pos(M, e, 14 - i * PER); a.setMatrixAt(i * 2 + (e > 0), M); } rola.push(a); cena.add(a); return a; };
  const P = (x, y) => (M, e, z) => M.makeTranslation(e * x, y, z);
  inst(cx(.8, 1.5, .8), mur2, P(BW + .36, .5)); inst(new T.CylinderGeometry(.07, .12, 5, 7), metal, P(BW + .5, 3)); inst(new T.BoxGeometry(1.5, .12, .2), metal, P(BW - .1, 5.5)); inst(new T.BoxGeometry(.9, .07, .26), neon(0xfff0cc), P(BW - .35, 5.42));
  inst(new T.PlaneGeometry(3.2, 3.2), soma(brilho, 0xffffff, .55), P(BW - .35, 5.4)).renderOrder = 6;
  inst(new T.PlaneGeometry(4.4, 5.4).rotateX(-Math.PI / 2), soma(brilho, 0xffb070, .34), P(BW - 1.7, .02));
  // quarteirão de prédios, em poucas malhas
  const jan = tela(512, 1024, (x, w, h) => { x.fillStyle = '#0a0726'; x.fillRect(0, 0, w, h); for (let a = 0; a < 16; a++) for (let b = 0; b < 32; b++) { const v = R(); x.fillStyle = v < .2 ? '#ffc65a' : v < .26 ? '#ff8648' : v < .33 ? '#8fd4ff' : v < .6 ? '#231d5e' : '#100c36'; x.fillRect(a * 32 + 8, b * 32 + 8, 17, 18); } });
  jan.wrapS = jan.wrapT = T.RepeatWrapping; jan.anisotropy = 4;
  const par = [], tet = [], nr = [], nv = [], luzes = [];
  function predio(x, z, w, top, d) {
    const h = top + 24, g = new T.BoxGeometry(w, h, d), uv = g.attributes.uv, ou = (R() * 16 | 0) / 16, ov = (R() * 32 | 0) / 32, fu = Math.round(w / .62) / 16, fd = Math.round(d / .62) / 16, fv = Math.round(h / .72) / 32;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (i < 8 ? fd : fu) + ou, uv.getY(i) * fv + ov); g.translate(x, top - h / 2, z); par.push(g);
    tet.push(new T.BoxGeometry(w + .35, .3, d + .35).translate(x, top, z)); if (R() < .5) tet.push(new T.BoxGeometry(w * .4, 1.1, d * .4).translate(x + rr(-1, 1), top + .6, z));
    if (R() < .65) { const q = new T.BoxGeometry(w + .4, .14, .14).translate(x, top - .1, z + d / 2 + .16), p = new T.BoxGeometry(.14, .14, d + .4).translate(x - Math.sign(x) * (w / 2 + .16), top - .1, z), k = R() < .6 ? nr : nv; k.push(q, p); }
    if (R() < .4) { tet.push(new T.CylinderGeometry(.05, .12, 5, 5).translate(x, top + 2.5, z)); luzes.push([x, top + 5, z]); }
  }
  for (const e of [-1, 1]) for (let i = 0; i < 15; i++) { const z = -i * LC / 15; predio(e * rr(9.2, 10.6), z, rr(5, 7), rr(-3, 8), rr(4.5, 6.2)); predio(e * rr(19, 24), z - 3, rr(6, 9), rr(5, 17), 6); }
  const mats = [new T.MeshBasicMaterial({ map: jan, color: 0xe8e0ff }), new T.MeshPhongMaterial({ color: 0x4b3a9a }), neon(0xc860ff), neon(0xff4a6a)];
  const quad = new T.Group(); [par, tet, nr, nv].forEach((l, i) => l.length && quad.add(new T.Mesh(mergeGeometries(l), mats[i])));
  const verm = luz([0, 'rgba(255,190,190,1)'], [.2, 'rgba(255,50,50,.7)'], [1, 'rgba(0,0,0,0)']), pl = new T.Mesh(mergeGeometries(luzes.map(p => new T.PlaneGeometry(1.5, 1.5).translate(...p))), soma(verm, 0xffffff)); quad.add(pl);
  const quad2 = quad.clone(); cena.add(quad, quad2);
  return { rolar(s, t) { // s = quanto o chão já andou, em metros da cena
    const p = s % PER; for (const a of rola) a.position.z = p; piso.offset.y = (s / (PER * 2)) % 1;
    const q = s % LC; quad.position.z = q + 6; quad2.position.z = q + 6 - LC; pl.material.opacity = .55 + .45 * Math.sin(t * 3);
  } };
}
