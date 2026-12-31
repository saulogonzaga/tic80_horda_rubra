// Bonecos, armas e chefes, montados com formas simples. Cada boneco vira uma malha só,
// e o movimento de pernas e braços acontece na placa de vídeo (atributo "parte").
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

// ----- peças -----
export function peca(g, cor, x = 0, y = 0, z = 0, o = {}) { // o: rx ry rz parte brilho
  g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv');
  if (o.rx || o.ry || o.rz) g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0)));
  g.translate(x, y, z); const n = g.attributes.position.count, c = new T.Color(cor), a = new Float32Array(n * 3), p = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; p[i * 2] = o.parte || 0; p[i * 2 + 1] = o.brilho || 0; }
  g.setAttribute('color', new T.BufferAttribute(a, 3)); g.setAttribute('parte', new T.BufferAttribute(p, 2)); return g;
}
export const junta = l => mergeVertices(mergeGeometries(l));
export const cx = (w, h, d, k = .2, s = 1) => s ? new RoundedBoxGeometry(w, h, d, s, Math.min(w, h, d) * k) : new T.BoxGeometry(w, h, d);
const cap = (r, l, q) => new T.CapsuleGeometry(r, l, q > 1 ? 3 : 2, q > 1 ? 9 : q ? 7 : 5);
const bola = (r, q) => new T.SphereGeometry(r, q > 1 ? 16 : q ? 11 : 7, q > 1 ? 11 : q ? 7 : 5);
const casco = (r, q, a) => new T.SphereGeometry(r, q > 1 ? 18 : q ? 12 : 8, q > 1 ? 9 : q ? 6 : 4, 0, 7, 0, a);
const cil = (a, b, h, n) => new T.CylinderGeometry(a, b, h, n);
const PRETO = 0x15131f, PELE = 0xf0b48c, ACO = 0x4a5268, OURO = 0xffb52e;

// ----- material: movimento + clarão de acerto -----
const uTempo = { value: 0 };
export function material(inst) {
  const m = new T.MeshPhongMaterial({ vertexColors: true, shininess: 38, specular: 0x55506a });
  const u = m.userData.u = { clarao: { value: 0 } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uTempo, uClarao: u.clarao });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec2 parte; ${inst ? 'attribute vec3 anim;' : 'const vec3 anim=vec3(0.);'} varying float vClarao, vBrilho; uniform float uClarao;
      mat2 giro(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
      float passada(){ float w=sin(anim.x)*anim.z; float p=parte.x;
        return p<.5?0.:p<1.5?w*.75:p<2.5?-w*.75:p<3.5?-w*.38:p<4.5?w*.38:0.; }`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        objectNormal.yz=giro(passada())*objectNormal.yz;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { float py=parte.x<2.5?.62:1.14; float a=passada(); vec2 q=transformed.yz-vec2(py,0.); if(parte.x>.5) transformed.yz=giro(a)*q+vec2(py,0.);
          transformed.y+=abs(cos(anim.x))*.07*anim.z; }
        vClarao=max(anim.y,uClarao); vBrilho=parte.y;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vClarao, vBrilho;')
      .replace('#include <opaque_fragment>', `outgoingLight=mix(outgoingLight,diffuseColor.rgb*3.,vBrilho); outgoingLight=mix(outgoingLight,vec3(2.2,2.,1.8),vClarao);
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => inst ? 'i' : 'n';
  return m;
}

// ----- soldado azul (de costas para nós) -----
export function soldado() {
  const q = 2, A = 0x1f6dff, B = 0x0f3aa8, V = 0x1a2a5c, l = [];
  for (const [e, p] of [[-1, 1], [1, 2]]) l.push(peca(cap(.105, .26, q), B, e * .14, .4, 0, { parte: p }), peca(cx(.23, .17, .34), PRETO, e * .14, .1, -.04, { parte: p }));
  l.push(peca(cx(.52, .56, .36, .35), A, 0, .9, 0), peca(cx(.56, .36, .42, .25), V, 0, .94, 0), peca(cx(.53, .09, .38), PRETO, 0, .66, 0),
    peca(cx(.38, .4, .2), B, 0, .98, .27), peca(cx(.4, .13, .14), 0x9fb4d8, 0, 1.22, .27), peca(bola(.2, 1), PELE, 0, 1.36, -.02),
    peca(casco(.255, q, 1.6), 0x2f8dff, 0, 1.4, 0), peca(cil(.285, .3, .05, 16), 0x2576ea, 0, 1.38, -.02), peca(cx(.05, .02, .3), 0xa8dbff, 0, 1.65, 0),
    peca(cap(.085, .24, 1), A, .28, .98, -.14, { rx: 1.1, rz: -.2 }), peca(cap(.085, .24, 1), A, -.17, .98, -.26, { rx: 1.3, rz: .7 }));
  return junta(l);
}
// ----- Horda Rubra: 1 comum, 2 médio, 3 forte; perto = mais detalhe -----
const TIPO = [null, { a: 0xf0281f, b: 0x8c1020, h: 0xff3a22, v: 0x3a0a14 }, { a: 0xe0221f, b: 0x55199a, h: 0xb04cff, v: 0x5a1fa8 }, { a: 0xd61f1f, b: 0x3a4152, h: 0xcfd7e6, v: 0x7d8699 }];
export function inimigo(t, perto) {
  const c = TIPO[t], q = perto ? 1 : 0, l = [];
  for (const [e, p] of [[-1, 1], [1, 2]]) {
    l.push(peca(cap(.11, .24, q), c.b, e * .14, .4, 0, { parte: p }), peca(cx(.23, .17, .34, .2, q), PRETO, e * .14, .1, -.04, { parte: p }));
    l.push(peca(cap(.09, .24, q), c.a, e * .33, 1, -.2, { rx: 1.2, rz: -e * .15, parte: e < 0 ? 3 : 4 }), peca(cx(.12, .055, .05, .2, 0), 0xffd23c, e * .088, 1.36, -.185, { brilho: 1 }));
  }
  l.push(peca(cx(.54, .56, .36, .35, q), c.a, 0, .9, 0), peca(cx(.58, .34, .42, .25, q), c.v, 0, .96, 0), peca(bola(.2, q), t === 3 ? 0x2a2f3c : 0xd99a78, 0, 1.36, -.02),
    peca(casco(.262, q, 1.45), c.h, 0, 1.44, .05, { rx: .3 }), peca(new T.ConeGeometry(.07, .26, q ? 8 : 5), t === 3 ? 0xd61f1f : ACO, 0, 1.76, .1, { rx: .3 }),
    peca(cil(.05, .035, .62, q ? 7 : 4), t === 3 ? 0xd8241c : ACO, .36, 1.18, -.5, { rx: -.55, parte: 4 }));
  if (perto) l.push(peca(cil(.29, .3, .05, 14), c.b, 0, 1.45, .04, { rx: .3 }), peca(cx(.55, .09, .38), PRETO, 0, .66, 0), peca(cx(.13, .1, .05), OURO, 0, .66, -.19));
  if (t === 3) for (const e of [-1, 1]) l.push(peca(bola(.17, q), c.h, e * .33, 1.17, 0));
  return junta(l);
}
// ----- armas: apontam para -z, mão na origem -----
export function arma(w) {
  const C = 0xb9c4da, E = 0x59627a; let l;
  if (w === 1) l = [peca(cx(.09, .12, .42), C, 0, .04, -.16), peca(cx(.08, .2, .1), E, 0, -.08, .02, { rx: .2 })];
  else if (w === 2) l = [peca(cx(.12, .15, .62), E, 0, .03, -.2), peca(cil(.035, .035, .42, 8), C, 0, .05, -.68, { rx: Math.PI / 2 }), peca(cx(.08, .3, .13), OURO, 0, -.16, -.22, { rx: .15 }), peca(cx(.07, .12, .3), C, 0, 0, .24), peca(cx(.05, .06, .22), C, 0, .14, -.2)];
  else if (w === 3) l = [peca(cil(.05, .05, .82, 9), C, .045, .06, -.5, { rx: Math.PI / 2 }), peca(cil(.05, .05, .82, 9), C, -.045, .06, -.5, { rx: Math.PI / 2 }), peca(cx(.13, .12, .3), 0xb0482a, 0, -.03, -.48), peca(cx(.12, .16, .24), E, 0, .03, -.02), peca(cx(.1, .17, .36), 0xb0482a, 0, -.04, .24, { rx: .2 })];
  else l = [peca(cil(.12, .12, 1.1, 12), 0x6d7a5c, 0, .1, -.12, { rx: Math.PI / 2 }), peca(cil(.16, .12, .18, 12), E, 0, .1, .48, { rx: Math.PI / 2 }), peca(new T.ConeGeometry(.12, .3, 12), 0xe0301c, 0, .1, -.8, { rx: -Math.PI / 2 }), peca(cx(.07, .22, .09), E, 0, -.1, -.1), peca(cx(.06, .12, .16), OURO, .13, .22, -.2)];
  return junta(l);
}
// ----- chefes: A brutamontes de marreta, B capitão de escudo, C chefão de metralhadora giratória -----
const CORES = [{ m: 0xd3241c, s: 0x6b0f18, h: 0xf0321e }, { m: 0x8f35da, s: 0x43147c, h: 0xb957ff }, { m: 0x9aa4b8, s: 0x4b5366, h: 0xd5dcea }];
export function chefe(k, pal, mat) {
  const c = CORES[pal], S = 0xe39a78, g = new T.Group(), corpo = [], pe = [[], []], br = [[], []];
  const membro = (l, x, y, z) => { const m = new T.Mesh(junta(l), mat); m.position.set(x, y, z); return m; };
  [-1, 1].forEach((e, i) => { // pernas, com o quadril na origem
    pe[i].push(peca(cap(.33, .55, 2), 0x4a4f60, 0, -.5, 0), peca(cx(.62, .4, .95), PRETO, 0, -1.28, -.12), peca(cx(.5, .3, .5), c.s, 0, -.85, -.1));
  });
  corpo.push(peca(cx(1.5, 1.35, .9, .4, 2), k === 'B' ? c.m : S, 0, 2.45, 0), peca(cx(1.38, .3, .94), ACO, 0, 1.72, 0), peca(cx(.4, .32, .98), OURO, 0, 1.72, -.03), peca(cx(1.1, .5, .8), c.s, 0, 1.5, 0));
  if (k === 'B') corpo.push(peca(cx(1.2, .75, .2), c.s, 0, 2.6, -.42), peca(cx(.8, .12, .12), OURO, 0, 2.75, -.54, { brilho: .6 }));
  else for (const e of [-1, 1]) corpo.push(peca(cx(.55, 1.4, .97, .3), c.m, e * .62, 2.45, 0));
  if (k === 'A') corpo.push(peca(cx(.3, 1.7, .1), PRETO, 0, 2.45, -.5, { rz: .75 }));
  // cabeça
  corpo.push(peca(bola(.42, 2), S, 0, 3.5, -.1));
  if (k === 'B') corpo.push(peca(bola(.5, 2), c.h, 0, 3.55, -.02), peca(cx(.72, .2, .3), 0x120a1c, 0, 3.55, -.4), peca(cx(.56, .09, .1), 0xffe03c, 0, 3.55, -.54, { brilho: 1 }), peca(cx(.12, .5, .7), OURO, 0, 4.02, 0));
  else {
    corpo.push(peca(cx(.5, .22, .3), 0x2a0d14, 0, 3.28, -.37), peca(cx(.6, .1, .2), 0x5a2a1c, 0, 3.66, -.46));
    for (const e of [-1, 1]) corpo.push(peca(cx(.15, .09, .06), 0xffe03c, e * .16, 3.54, -.5, { brilho: 1 }));
    corpo.push(peca(casco(.48, 2, 1.4), c.h, 0, 3.62, -.02, { rx: .15, rz: k === 'C' ? .15 : 0 }));
    if (k === 'C') corpo.push(peca(cx(.2, .2, .08), OURO, -.2, 3.85, -.38, { brilho: .5 })); else corpo.push(peca(new T.ConeGeometry(.14, .5, 8), ACO, 0, 4.25, .06));
  }
  // braços, com o ombro na origem: 0 esquerdo, 1 direito
  [-1, 1].forEach((e, i) => {
    br[i].push(peca(bola(.52, 2), c.m, 0, 0, 0), peca(cap(.27, .55, 2), S, e * .22, -.68, -.18, { rx: .45, rz: e * .15 }), peca(new T.ConeGeometry(.13, .4, 8), ACO, e * .12, .55, 0));
    if (k === 'C' && e > 0) {
      br[i].push(peca(cil(.36, .36, .7, 14), 0xa8231c, .3, -1.05, -.7, { rx: Math.PI / 2 }), peca(cil(.38, .38, .12, 14), OURO, .3, -1.05, -1.05, { rx: Math.PI / 2 }));
      for (let j = 0; j < 6; j++) { const a = j * Math.PI / 3; br[i].push(peca(cil(.075, .075, 1.5, 7), 0x7a8499, .3 + Math.cos(a) * .2, -1.05 + Math.sin(a) * .2, -1.7, { rx: Math.PI / 2 })); }
    } else br[i].push(peca(bola(.36, 2), k === 'C' ? 0x5a6276 : PRETO, e * .3, -1.2, -.5));
    if (k === 'A' && e > 0) br[i].push(peca(cil(.09, .09, 2.5, 9), 0x7a4a2c, .3, -.5, -.95, { rx: -.7 }), peca(cx(1.05, .7, .7, .14), 0x7a8499, .3, .45, -1.75, { rx: -.7 }), peca(cx(1.15, .2, .74, .14), OURO, .3, .45, -1.75, { rx: -.7 }));
    if (k === 'B' && e < 0) br[i].push(peca(cx(1.35, 2.2, .16, .3), 0x8c97ad, -.05, -.85, -.95), peca(cx(1.1, 1.9, .1, .2), c.s, -.05, -.85, -1.03), peca(cx(.16, 1.7, .1), OURO, -.05, -.85, -1.08), peca(cx(.95, .16, .1), OURO, -.05, -.55, -1.08), peca(cx(.8, .2, .1), 0xffd23c, -.05, -.02, -1.06, { brilho: .8 }));
    if (k === 'B' && e > 0) br[i].push(peca(cil(.09, .13, 1.7, 9), PRETO, .3, -.75, -1.05, { rx: -1 }), peca(cil(.14, .14, .8, 9), 0xffd23c, .3, -.42, -1.55, { rx: -1, brilho: .8 }));
  });
  const P = [membro(pe[0], -.42, 1.48, 0), membro(pe[1], .42, 1.48, 0)], B = [membro(br[0], -1.05, 2.95, 0), membro(br[1], 1.05, 2.95, 0)], tronco = new T.Group();
  tronco.add(membro(corpo, 0, 0, 0), ...B); g.add(tronco, ...P); g.rotation.y = Math.PI;
  return { g, tronco, P, B };
}
