// La sesión: la lista de pasos con su duración, y qué se ve en cada momento.
import { esqueleto, punto, mezclar, espejar, suave } from './cuerpo.js';
import { MOVIMIENTOS } from './movimientos.js';

export const INHALAR = 4, EXHALAR = 6, PREP = 11, CAMBIO = 7;
export const conLado = (t, izq) => { const d = ['derecho', 'derecha'], i = ['izquierdo', 'izquierda'], [a, b] = izq ? [i, d] : [d, i]; return t.replace('{lado}', a[0]).replace('{lada}', a[1]).replace('{otro}', b[0]).replace('{otra}', b[1]); };

export function armarSesion(movs) {
  const s = [];
  for (const mov of movs) for (const izq of mov.lados ? [false, true] : [false]) {
    s.push(izq ? { tipo: 'cambio', mov, izq, dur: CAMBIO, voz: 'cambio' } : { tipo: 'prep', mov, izq, dur: PREP, voz: mov.id + '-prep' });
    mov.resp.forEach((r, n) => {
      s.push({ tipo: 'resp', mov, izq, n, exhala: false, dur: INHALAR, voz: archivoDe(r.vIn, izq) });
      s.push({ tipo: 'resp', mov, izq, n, exhala: true, dur: EXHALAR, voz: archivoDe(r.vEx, izq) });
    });
  }
  return s;
}
// Cada frase es un audio; la misma frase usa el mismo archivo.
export const archivoDe = (frase, izq = false) => conLado(frase, izq).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
export function frases(movs = MOVIMIENTOS) {
  const f = { cambio: 'Muy bien. Volvé despacio, y cambiá de lado.', fin: 'Listo. Que tengas un lindo día.' };
  for (const mov of movs) {
    f[mov.id + '-prep'] = mov.voz;
    for (const r of mov.resp) for (const t of [r.vIn, r.vEx]) for (const izq of mov.lados ? [false, true] : [false]) f[archivoDe(t, izq)] = conLado(t, izq);
  }
  return f;
}

export const entre = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const ease = t => .5 - .5 * Math.cos(Math.PI * Math.min(1, Math.max(0, t)));
// De una pose a otra: t va de 0 a 1. Si hay un camino para ese par, la mano pasa por esos puntos.
function pasar(mov, a, b, t) {
  const k = ease(t), p = mezclar(a, b, k);
  for (const [de, hasta, por] of mov.caminos || []) {
    const ida = de === a && hasta === b; if (!ida && !(de === b && hasta === a)) continue;
    for (const [parte, medio] of Object.entries(por)) {
      const pts = [[0, de[parte].p], ...medio, [1, hasta[parte].p]], x = ida ? k : 1 - k;
      p[parte].p = [0, 1, 2].map(i => suave(pts.map(([u, v]) => [u, v[i]]), x));
    }
  }
  return p;
}
// La pose del lado derecho en la respiración n (desde 0), si inhala o exhala, y cuánto va de esa fase (0 a 1).
function poseEn(mov, n, exhala, t) {
  const r = mov.resp[n], antes = exhala ? r.inh : n ? mov.resp[n - 1].exh : mov.previa;
  return pasar(mov, antes, exhala ? r.exh : r.inh, t);
}
// Cuánto se enciende la zona: al inhalar, al exhalar, o de a poco y ahí se queda mientras sostiene.
function brillo({ brilla }, n, exhala, k, aire) {
  if (brilla === 'sostiene') return n ? 1 - .22 * aire : exhala ? entre(.45, .85, k) : 0;
  const activa = (brilla === 'exhala') === exhala;
  if (activa) return n ? .35 + .65 * entre(.05, .75, k) : entre(.05, .75, k);
  return n || exhala ? 1 - .65 * entre(.1, .8, k) : 0; // antes de la primera vez está apagada
}
// Todo lo que se ve en un paso de la sesión, a los t segundos. `aire`: 0 vacío, 1 lleno.
export function cuadroDe(p, t) {
  const { mov } = p, k = Math.min(1, t / p.dur);
  let pose, izq = p.izq, aire = 0, luz = 0, cerca = 0;
  if (p.tipo === 'resp') { pose = poseEn(mov, p.n, p.exhala, k); aire = p.exhala ? 1 - ease(k) : ease(k); luz = brillo(mov, p.n, p.exhala, k, aire); cerca = p.n ? 1 : p.exhala ? entre(.25, 1, k) : 0; }
  // al cambiar de lado: vuelve al comienzo y, a mitad de camino, aparece del otro lado
  else if (p.tipo === 'cambio' && k < .5) { pose = pasar(mov, mov.resp.at(-1).exh, mov.previa, k / .42); izq = !p.izq; luz = 1 - entre(0, .2, k); cerca = 1 - entre(.05, .42, k); }
  else pose = mov.previa;
  return { pose: izq ? espejar(pose) : pose, izq, aire, brillo: luz, vista: vistaEn(mov, izq, cerca), ver: p.tipo === 'cambio' ? Math.min(1, Math.abs(k - .5) / .07) : 1 };
}
// En el inicio se ve la primera respiración, una y otra vez.
export function muestra(mov, t) {
  const c = t % (INHALAR + EXHALAR), exhala = c >= INHALAR, p = { tipo: 'resp', mov, izq: false, n: 0, exhala, dur: exhala ? EXHALAR : INHALAR }, s = exhala ? c - INHALAR : c;
  const q = cuadroDe(p, s);
  if (!exhala && t >= INHALAR + EXHALAR) { q.pose = pasar(mov, mov.resp[0].exh, mov.resp[0].inh, s / INHALAR); const f = 1 - entre(.05, .8, s / INHALAR); q.vista = vistaEn(mov, false, f); q.brillo = mov.brilla === 'inhala' ? brillo(mov, 1, false, s / INHALAR) : f; }
  return { ...q, p, s };
}
function vistaEn(mov, izq, cerca) {
  const a = mov.vista, b = { ...a, ...mov.quieta }, m = (x, y) => x + (y - x) * cerca, mira = a.mira.map((x, i) => m(x, b.mira[i]));
  return { giro: izq ? -a.giro : a.giro, alto: m(a.alto, b.alto), mira: izq ? [-mira[0], mira[1], mira[2]] : mira, campo: a.campo.map((x, i) => m(x, b.campo[i])) };
}
// Las flechas de una fase: el camino que va a hacer una parte del cuerpo, o una línea fija. Puntos en metros.
const PARTES = {
  mano: (E, k) => punto(E['brazo' + k].mano, [0, .09, 0]), codo: (E, k) => E['brazo' + k].codo, rodilla: (E, k) => E['pierna' + k].rodilla,
  pie: (E, k) => punto(E['pierna' + k].pie, [0, .10, 0]), cabeza: E => punto(E.cabeza, [0, .16, 0]),
};
export function flechasDe(p) {
  const l = p.tipo === 'resp' ? p.mov.resp[p.n].flechas[p.exhala ? 'exh' : 'inh'] || [] : [];
  return l.map(f => {
    let pts = f;
    if (typeof f === 'string') { const [, parte, k] = f.match(/^([a-z]+)([ID])?$/); pts = Array.from({ length: 33 }, (_, i) => PARTES[parte](esqueleto(poseEn(p.mov, p.n, p.exhala, i / 32)), k)); }
    return { sigue: typeof f === 'string', pts: p.izq ? pts.map(v => [-v[0], v[1], v[2]]) : pts };
  });
}
