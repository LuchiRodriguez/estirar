// La piel: el cuerpo de MakeHuman siguiendo al esqueleto. Se calcula punto por punto en cada cuadro.
import { REPOSO, HUESOS, DATOS } from './malla.js';
import { add, sub, mul, dot, cross, norm, len, mixV, punto } from './vectores.js';

const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const POS = Float32Array.from(new Int16Array(bytes(DATOS.pos).buffer), v => v / 30000);
const CUANTOS = bytes(DATOS.cuantos), WH = bytes(DATOS.wh), WV = Float32Array.from(bytes(DATOS.wv), v => v / 255);
export const TRI = new Uint16Array(bytes(DATOS.tri).buffer), N = CUANTOS.length, REPOSO_POS = POS;

// ---------- marcos: uno por hueso, armado igual en reposo que en la pose ----------
const orto = (p, y, z) => { y = norm(y); z = norm(sub(z, mul(y, dot(z, y)))); return { p, x: cross(y, z), y, z }; };
const mezcla = (a, b, t, p = mixV(a.p, b.p, t)) => orto(p, mixV(a.y, b.y, t), mixV(a.z, b.z, t));
// gira `m` alrededor de su propio largo hasta mirar hacia `z`, solo una parte
function torcer(m, z, parte) {
  const q = norm(sub(z, mul(m.y, dot(z, m.y)))), a = Math.atan2(dot(q, m.x), dot(q, m.z)) * parte;
  return { p: m.p, y: m.y, z: add(mul(m.z, Math.cos(a)), mul(m.x, Math.sin(a))), x: sub(mul(m.x, Math.cos(a)), mul(m.z, Math.sin(a))) };
}
// el giro más corto que lleva la dirección `de` a `a`, aplicado a `v`
function llevar(de, a, v) {
  const e = cross(de, a), s = len(e), c = dot(de, a); if (s < 1e-6) return v;
  const u = mul(e, 1 / s); return add(add(mul(v, c), mul(cross(u, v), s)), mul(u, dot(u, v) * (1 - c)));
}
const enMarco = (m, v) => add(add(mul(m.x, v[0]), mul(m.y, v[1])), mul(m.z, v[2])), desdeMarco = (m, v) => [dot(v, m.x), dot(v, m.y), dot(v, m.z)];
const doblar = (m, a, p) => ({ p, x: m.x, y: sub(mul(m.y, Math.cos(a)), mul(m.z, Math.sin(a))), z: add(mul(m.z, Math.cos(a)), mul(m.y, Math.sin(a))) }); // cierra hacia la palma
// Un marco por hueso. `Z` son las direcciones del reposo contra las que se mide la torsión de brazo y antebrazo.
function marcos(E, Z) {
  const o = {}, T = E.torax;
  E.vertebras.forEach((v, i) => o['v' + i] = v);
  [.12, .45, .80].forEach((t, i) => { const m = t < .5 ? mezcla(T, E.cuello, t * 2) : mezcla(E.cuello, E.cabeza, t * 2 - 1); o['cuello' + (i + 1)] = { ...m, p: mixV(E.cuello.p, E.nuca, [0, .34, .66][i]) }; });
  o.cabeza = E.cabeza;
  for (const k of ['I', 'D']) {
    const b = E['brazo' + k], q = E['pierna' + k], r = REPOSO.lados[k];
    // clavícula: lo justo para seguir al hombro
    const base = punto(T, sub(r.clavicula, [0, REPOSO.cuello[1], 0])), de = enMarco(T, norm(sub(r.hombro, r.clavicula))), a = norm(sub(b.hombro, base));
    const cl = { p: b.hombro, x: llevar(de, a, T.x), y: llevar(de, a, T.y), z: llevar(de, a, T.z) };
    const v = sub(b.codo, b.hombro), w = sub(b.muneca, b.codo), br = orto(b.hombro, v, cross(b.eje, v)), an = orto(b.codo, w, cross(b.eje, w));
    // brazo: arriba acompaña al hombro, abajo mira a donde dobla el codo
    const zb = Z ? Z['b' + k] : br.z, y0 = enMarco(cl, norm(sub(r.codo, r.hombro))), suelto = orto(b.hombro, br.y, llevar(y0, br.y, enMarco(cl, zb)));
    // antebrazo: gira de a poco hasta la mano
    const zm = Z ? Z['m' + k] : desdeMarco(an, b.mano.z), quieto = orto(b.codo, an.y, enMarco(an, zm));
    if (!Z) (marcos.Z ??= {})['b' + k] = br.z, marcos.Z['m' + k] = zm;
    o['clavicula' + k] = cl; o['hombro' + k] = mezcla(cl, { ...cl, y: llevar(y0, br.y, cl.y), z: llevar(y0, br.y, cl.z) }, .4, b.hombro);
    o['brazo1' + k] = torcer(suelto, br.z, .5); o['brazo2' + k] = { ...br, p: b.codo };
    o['antebrazo1' + k] = torcer(quieto, b.mano.z, .05); o['antebrazo2' + k] = { ...torcer(quieto, b.mano.z, .62), p: b.muneca }; o['mano' + k] = b.mano;
    // dedos: `c` va de 0, estirados, a 1, cerrados
    const H = Z ? Z['h' + k] : [r.nudillo, r.medio].map(v => desdeMarco(b.mano, sub(v, b.muneca))), d1 = doblar(b.mano, (b.c || 0) * 1.15, punto(b.mano, H[0]));
    if (!Z) marcos.Z['h' + k] = H;
    o['dedos1' + k] = d1; o['dedos2' + k] = doblar(b.mano, (b.c || 0) * 2.5, punto(d1, sub(H[1], H[0])));
    const u = sub(q.rodilla, q.cadera), s = sub(q.tobillo, q.rodilla), mu = orto(q.cadera, u, cross(q.eje, u)), pi = orto(q.rodilla, s, cross(q.eje, s));
    o['muslo1' + k] = mu; o['muslo2' + k] = { ...mu, p: q.rodilla }; o['pierna1' + k] = pi; o['pierna2' + k] = { ...pi, p: q.tobillo }; o['pie' + k] = q.pie;
  }
  return o;
}
// Matriz 3x4 que lleva un punto del reposo a la pose
const matriz = (r, a) => {
  const m = new Float32Array(12);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m[i * 4 + j] = a.x[i] * r.x[j] + a.y[i] * r.y[j] + a.z[i] * r.z[j];
  for (let i = 0; i < 3; i++) m[i * 4 + 3] = a.p[i] - (m[i * 4] * r.p[0] + m[i * 4 + 1] * r.p[1] + m[i * 4 + 2] * r.p[2]);
  return m;
};
const ID = p => ({ p, x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] });

// ---------- el cuerpo en reposo, descrito con el mismo esqueleto ----------
export function ejeReposo(a, m, z) { const d = norm(sub(z, a)), v = sub(m, a), p = norm(sub(v, mul(d, dot(v, d)))); return norm(cross(d, p)); }
const enReposo = (() => {
  const C = REPOSO.cuello[1], E = { vertebras: [], torax: ID([0, C, 0]), cuello: ID(REPOSO.cuello), nuca: REPOSO.nuca, cabeza: ID(REPOSO.nuca) };
  for (let i = 0; i <= REPOSO.vert; i++) E.vertebras.push(ID([0, C * i / REPOSO.vert, 0]));
  for (const k of ['I', 'D']) {
    const r = REPOSO.lados[k];
    E['brazo' + k] = { hombro: r.hombro, codo: r.codo, muneca: r.muneca, eje: ejeReposo(r.hombro, r.codo, r.muneca), mano: orto(r.muneca, r.manoD, r.manoN) };
    E['pierna' + k] = { cadera: r.cadera, rodilla: r.rodilla, tobillo: r.tobillo, eje: ejeRodilla(r), pie: orto(r.tobillo, r.pieD, [0, 1, 0]) };
  }
  return E;
})();
function ejeRodilla(r) { const d = norm(sub(r.tobillo, r.cadera)); return norm(cross(d, [0, 0, 1])); }
const R = marcos(enReposo), Z = marcos.Z;

// ---------- vecinos, para que codos, rodillas y hombros doblen sin aplastarse ----------
const VEC = (() => {
  const s = Array.from({ length: N }, () => new Set());
  for (let i = 0; i < TRI.length; i += 3) { const [a, b, c] = [TRI[i], TRI[i + 1], TRI[i + 2]]; s[a].add(b).add(c); s[b].add(a).add(c); s[c].add(a).add(b); }
  const de = new Uint32Array(N + 1); s.forEach((x, i) => de[i + 1] = de[i] + x.size); return { de, a: Uint16Array.from(s.flatMap(x => [...x])) };
})();
const VUELTAS = 14;
function alisar(P, n = VUELTAS) {
  let A = P, B = new Float32Array(P.length);
  for (let v = 0; v < n; v++) {
    for (let i = 0; i < N; i++) {
      let x = 0, y = 0, z = 0; const a = VEC.de[i], b = VEC.de[i + 1], k = 1 / (b - a);
      for (let j = a; j < b; j++) { const q = VEC.a[j] * 3; x += A[q]; y += A[q + 1]; z += A[q + 2]; }
      const o = i * 3; B[o] = x * k; B[o + 1] = y * k; B[o + 2] = z * k;
    }
    const t = A === P ? new Float32Array(P.length) : A; A = B; B = t;
  }
  return A;
}
export function normales(P, out = new Float32Array(P.length)) {
  out.fill(0);
  for (let i = 0; i < TRI.length; i += 3) {
    const a = TRI[i] * 3, b = TRI[i + 1] * 3, c = TRI[i + 2] * 3;
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    for (const o of [a, b, c]) { out[o] += x; out[o + 1] += y; out[o + 2] += z; }
  }
  for (let o = 0; o < out.length; o += 3) { const l = Math.hypot(out[o], out[o + 1], out[o + 2]) || 1; out[o] /= l; out[o + 1] /= l; out[o + 2] /= l; }
  return out;
}
// Marco local de cada punto sobre el cuerpo alisado: normal y dirección al primer vecino
function local(S, NS, i, f) {
  const o = i * 3, q = VEC.a[VEC.de[i]] * 3, nx = NS[o], ny = NS[o + 1], nz = NS[o + 2];
  let tx = S[q] - S[o], ty = S[q + 1] - S[o + 1], tz = S[q + 2] - S[o + 2]; const d = tx * nx + ty * ny + tz * nz; tx -= d * nx; ty -= d * ny; tz -= d * nz;
  const l = Math.hypot(tx, ty, tz) || 1; f[0] = tx / l; f[1] = ty / l; f[2] = tz / l; f[3] = nx; f[4] = ny; f[5] = nz;
  f[6] = ny * f[2] - nz * f[1]; f[7] = nz * f[0] - nx * f[2]; f[8] = nx * f[1] - ny * f[0];
}
const DELTA = (() => {
  const S = alisar(POS), NS = normales(S), D = new Float32Array(N * 3), f = new Float32Array(9);
  for (let i = 0; i < N; i++) { local(S, NS, i, f); const o = i * 3, d = [POS[o] - S[o], POS[o + 1] - S[o + 1], POS[o + 2] - S[o + 2]]; for (let k = 0; k < 3; k++) D[o + k] = d[0] * f[k * 3] + d[1] * f[k * 3 + 1] + d[2] * f[k * 3 + 2]; }
  return D;
})();

const NS = new Float32Array(N * 3), f = new Float32Array(9);
// al inhalar se ensancha el tórax: cuánto participa cada punto
const AIRE = Float32Array.from({ length: N }, (_, i) => { const x = Math.abs(POS[i * 3]), y = POS[i * 3 + 1], s = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }; return s(.12, .30, y) * (1 - s(.40, .52, y)) * (1 - s(.15, .19, x)); });
export function piel(E, aire = 0) { // aire: 0 vacío, 1 lleno
  const A = marcos(E, Z), M = HUESOS.map(h => matriz(R[h], A[h])), P = new Float32Array(N * 3);
  for (let i = 0, k = 0; i < N; i++) {
    const o = i * 3, x = POS[o], y = POS[o + 1], z = POS[o + 2]; let a = 0, b = 0, c = 0;
    for (let j = 0; j < CUANTOS[i]; j++, k++) { const m = M[WH[k]], w = WV[k]; a += w * (m[0] * x + m[1] * y + m[2] * z + m[3]); b += w * (m[4] * x + m[5] * y + m[6] * z + m[7]); c += w * (m[8] * x + m[9] * y + m[10] * z + m[11]); }
    P[o] = a; P[o + 1] = b; P[o + 2] = c;
  }
  const S = alisar(P), n = normales(S, NS), Q = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { local(S, n, i, f); const o = i * 3, a = DELTA[o], b = DELTA[o + 1], c = DELTA[o + 2]; const g = aire * .007 * AIRE[i]; for (let k = 0; k < 3; k++) Q[o + k] = S[o + k] + a * f[k] + (b + g) * f[3 + k] + c * f[6 + k]; }
  return Q;
}
