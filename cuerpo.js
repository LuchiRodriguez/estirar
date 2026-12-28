// El esqueleto: de una pose (números) a dónde queda cada hueso. Medidas del cuerpo en malla.js.
// Unidades en metros. La persona mira a +z, arriba es +y, y su izquierda es +x.
import { REPOSO } from './malla.js';
import { add, sub, mul, dot, cross, len, norm, mix, punto } from './vectores.js';
export { len, sub, mixV, punto } from './vectores.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const RAD = Math.PI / 180;

// Un marco es { p, x, y, z }: un punto y tres ejes.
function girar(m, [pitch, yaw, roll]) {
  let { x, y, z } = m;
  if (yaw) { const c = Math.cos(yaw * RAD), s = Math.sin(yaw * RAD); [x, z] = [sub(mul(x, c), mul(z, s)), add(mul(x, s), mul(z, c))]; }
  if (pitch) { const c = Math.cos(pitch * RAD), s = Math.sin(pitch * RAD); [y, z] = [add(mul(y, c), mul(z, s)), sub(mul(z, c), mul(y, s))]; }
  if (roll) { const c = Math.cos(roll * RAD), s = Math.sin(roll * RAD); [x, y] = [add(mul(x, c), mul(y, s)), sub(mul(y, c), mul(x, s))]; }
  return { p: m.p, x, y, z };
}
function marcoHacia(p, dirY, refZ) {
  const y = norm(dirY);
  let z = sub(refZ, mul(y, dot(refZ, y)));
  if (len(z) < 1e-4) z = Math.abs(y[1]) < .9 ? cross(y, [0, 1, 0]) : cross(y, [1, 0, 0]);
  z = norm(z);
  return { p, x: cross(y, z), y, z };
}

// Codo o rodilla: dos huesos de largo fijo que llegan a un punto y doblan hacia `polo`. Devuelve también el eje de la bisagra.
export function dosHuesos(a, meta, l1, l2, polo) {
  const v = sub(meta, a), d = clamp(len(v), Math.abs(l1 - l2) + .02, (l1 + l2) * .998), dir = norm(v);
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  let p = sub(polo, mul(dir, dot(polo, dir)));
  if (len(p) < 1e-4) p = cross(dir, [0, 0, 1]);
  p = norm(p);
  return [add(add(a, mul(dir, x)), mul(p, h)), add(a, mul(dir, d)), cross(dir, p)];
}

// ---------- medidas, del cuerpo en reposo ----------
const L = REPOSO.lados.I, C = REPOSO.cuello, largo = (a, b) => len(sub(a, b));
export const M = { brazo: largo(L.hombro, L.codo), antebrazo: largo(L.codo, L.muneca), muslo: largo(L.cadera, L.rodilla), pierna: largo(L.rodilla, L.tobillo), cadera: L.cadera[0], torso: C[1] };
const TRAMOS = [['sacro', 4], ['lumbar', 7], ['dorsal', 7], ['pecho', 6]]; // 24 vértebras; las primeras cuatro no doblan

// ---------- esqueleto ----------
// Una pose son números sueltos, así dos poses se mezclan una por una:
// pelvis {p, r}, lumbar, dorsal, pecho, cuello, cabeza [adelante, giro, costado] en grados,
// manos y pies: { p: dónde, polo: hacia dónde dobla, d: hacia dónde apunta, n: dorso }.
export function esqueleto(pose) {
  const pelvis = girar({ p: pose.pelvis.p, x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, pose.pelvis.r);
  const vertebras = [pelvis], paso = M.torso / REPOSO.vert;
  let m = pelvis;
  for (const [t, n] of TRAMOS) for (let i = 0; i < n; i++) {
    if (pose[t]) m = girar(m, mul(pose[t], 1 / n));
    m = { ...m, p: add(m.p, mul(m.y, paso)) }; vertebras.push(m);
  }
  const torax = m, cuello = girar({ ...torax, p: punto(torax, [0, 0, C[2]]) }, pose.cuello);
  const nuca = punto(cuello, sub(REPOSO.nuca, C)), cabeza = girar({ ...cuello, p: nuca }, pose.cabeza);
  const E = { pelvis, vertebras, torax, cuello, nuca, cabeza };
  for (const [k, sx] of [['I', 1], ['D', -1]]) {
    const cl = pose['hombro' + k] || [0, 0];
    const hombro = punto(torax, [sx * L.hombro[0], L.hombro[1] - C[1] + cl[0], L.hombro[2] + cl[1]]);
    const b = pose['mano' + k], [codo, muneca, eje] = dosHuesos(hombro, b.p, M.brazo, M.antebrazo, b.polo);
    const cad = punto(pelvis, [sx * M.cadera, 0, 0]);
    const f = pose['pie' + k], [rodilla, tobillo, ejeP] = dosHuesos(cad, f.p, M.muslo, M.pierna, f.polo);
    E['brazo' + k] = { hombro, codo, muneca, eje, mano: marcoHacia(muneca, b.d, b.n), c: b.c || 0 };
    E['pierna' + k] = { cadera: cad, rodilla, tobillo, eje: ejeP, pie: marcoHacia(tobillo, f.d, f.n) };
  }
  return E;
}

export function mezclar(a, b, t) {
  if (typeof a === 'number' || typeof b === 'number') return mix(a || 0, b || 0, t);
  if (Array.isArray(a)) return a.map((v, i) => mezclar(v, b[i], t));
  const o = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = mezclar(a[k], b[k], t);
  return o;
}
// La misma pose del otro lado: se espeja x y se cambian izquierda y derecha.
export function espejar(p) {
  const v = a => [-a[0], a[1], a[2]], r = a => [a[0], -a[1], -a[2]];
  const e = x => ({ p: v(x.p), polo: v(x.polo), d: v(x.d), n: v(x.n), c: x.c || 0 });
  const o = { ...p, pelvis: { p: v(p.pelvis.p), r: r(p.pelvis.r) }, manoI: e(p.manoD), manoD: e(p.manoI), pieI: e(p.pieD), pieD: e(p.pieI) };
  for (const k of ['lumbar', 'dorsal', 'pecho', 'cuello', 'cabeza']) o[k] = r(p[k]);
  o.hombroI = p.hombroD || [0, 0]; o.hombroD = p.hombroI || [0, 0];
  return o;
}

export const suave = (pts, x) => { // curva que pasa por los puntos [x, y]
  let i = 0; while (i < pts.length - 2 && x > pts[i + 1][0]) i++;
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
  const h = p2[0] - p1[0], t = clamp((x - p1[0]) / h, 0, 1);
  const m1 = (p2[1] - p0[1]) / (p2[0] - p0[0] || 1) * h, m2 = (p3[1] - p1[1]) / (p3[0] - p1[0] || 1) * h;
  const t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * p1[1] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p2[1] + (t3 - t2) * m2;
};
