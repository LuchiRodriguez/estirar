// La sesión: la lista de pasos con su duración, y qué se ve en cada momento.
import { esqueleto, punto, mezclar, espejar, suave } from './cuerpo.js';
import { TODOS } from './rutinas.js';

export const INHALAR = 4, EXHALAR = 6, PREP = 11, CAMBIO = 7;
const ritmo = mov => mov.ritmo || { prep: PREP, inhala: INHALAR, exhala: EXHALAR };
export const conLado = (t, izq) => { const d = ['derecho', 'derecha'], i = ['izquierdo', 'izquierda'], [a, b] = izq ? [i, d] : [d, i]; return t.replace('{lado}', a[0]).replace('{lada}', a[1]).replace('{otro}', b[0]).replace('{otra}', b[1]); };

export function armarSesion(movs) {
  const s = [];
  for (const mov of movs) for (const lado of mov.lados ? [false, true] : [false]) {
    const q = ritmo(mov);
    s.push(lado ? { tipo: 'cambio', mov, izq: lado, dur: CAMBIO, voz: 'cambio' } : { tipo: 'prep', mov, izq: lado, dur: q.prep, voz: (mov.prepDe || mov.id) + '-prep' });
    mov.resp.forEach((r, n) => { // si el movimiento alterna, cada repetición trae su lado
      const izq = lado || !!r.izq;
      s.push({ tipo: 'resp', mov, izq, n, exhala: false, dur: q.inhala, voz: archivoDe(r.vIn, izq) });
      s.push({ tipo: 'resp', mov, izq, n, exhala: true, dur: q.exhala, voz: archivoDe(r.vEx, izq) });
    });
  }
  return s;
}
// Cada frase es un audio; la misma frase usa el mismo archivo.
export const archivoDe = (frase, izq = false) => conLado(frase, izq).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
export function frases(movs = TODOS) {
  const f = { cambio: 'Muy bien. Volvé despacio, y cambiá de lado.', fin: 'Listo. Que tengas un lindo día.', 'fin-gimnasio': 'Listo. Ya podés entrenar.' };
  for (const { tipo, mov, izq, n, exhala, voz } of armarSesion(movs)) if (tipo !== 'cambio') f[voz] = tipo === 'prep' ? mov.voz : conLado(mov.resp[n][exhala ? 'vEx' : 'vIn'], izq);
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
function poseEn(mov, n, exhala, t, previo = mov.resp[n - 1]) {
  const r = mov.resp[n], antes = exhala ? r.inh : previo ? desde(mov, previo, r) : mov.previa;
  return pasar(mov, antes, exhala ? r.exh : r.inh, t);
}
// De dónde viene una repetición: si la anterior terminó girada hacia el otro lado, se la ve espejada.
const desde = (mov, previo, r) => !!previo.izq === !!r.izq || previo.exh === mov.previa ? previo.exh : espejar(previo.exh);
// Cuánto se enciende la zona: al inhalar, al exhalar, o de a poco y ahí se queda mientras sostiene.
function brillo({ brilla, alterna }, n, exhala, k, aire) {
  const piso = alterna ? 0 : .35; // al alternar se apaga del todo, porque la próxima es del otro lado
  if (brilla === 'sostiene') return n ? 1 - .22 * aire : exhala ? entre(.45, .85, k) : 0;
  const activa = (brilla === 'exhala') === exhala;
  if (activa) return n ? piso + (1 - piso) * entre(.05, .75, k) : entre(.05, .75, k);
  return n || exhala ? 1 - (1 - piso) * entre(.1, .8, k) : 0; // antes de la primera vez está apagada
}
// Todo lo que se ve en un paso de la sesión, a los t segundos. `aire`: 0 vacío, 1 lleno.
export function cuadroDe(p, t) {
  const { mov } = p, k = Math.min(1, t / p.dur);
  let pose, izq = p.izq, aire = 0, luz = 0, cerca = 0;
  if (p.tipo === 'resp') { pose = poseEn(mov, p.n, p.exhala, k); aire = p.exhala ? 1 - ease(k) : ease(k); luz = brillo(mov, p.n, p.exhala, k, aire); cerca = p.n ? 1 : p.exhala ? entre(.25, 1, k) : 0; }
  // al cambiar de lado: vuelve al comienzo y, a mitad de camino, aparece del otro lado
  else if (p.tipo === 'cambio' && k < .5) { pose = pasar(mov, mov.resp.at(-1).exh, mov.previa, k / .42); izq = !p.izq; luz = 1 - entre(0, .2, k); cerca = 1 - entre(.05, .42, k); }
  else pose = mov.previa;
  return { pose: izq ? espejar(pose) : pose, izq, aire, brillo: luz, vista: vistaEn(mov, izq && !mov.alterna, cerca), ver: p.tipo === 'cambio' ? Math.min(1, Math.abs(k - .5) / .07) : 1 };
}
// En el inicio se ve la primera respiración, una y otra vez; si el movimiento alterna, una de cada lado.
export function muestra(mov, t) {
  const { inhala, exhala: larga } = ritmo(mov), vuelta = Math.floor(t / (inhala + larga)), c = t - vuelta * (inhala + larga), exhala = c >= inhala, n = mov.alterna ? vuelta % 2 : 0, izq = !!mov.resp[n].izq;
  const p = { tipo: 'resp', mov, izq, n, exhala, dur: exhala ? larga : inhala }, s = exhala ? c - inhala : c, q = cuadroDe(p, s);
  if (!exhala && vuelta) { const k = s / inhala, pose = poseEn(mov, n, false, k, mov.resp[mov.alterna ? 1 - n : 0]), f = 1 - entre(.05, .8, k); q.pose = izq ? espejar(pose) : pose; q.vista = vistaEn(mov, false, f); q.brillo = mov.brilla === 'inhala' ? brillo(mov, 1, false, k) : f; }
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
