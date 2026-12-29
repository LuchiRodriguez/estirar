import { esqueleto } from './cuerpo.js';
import { pintor, campoDe, enPantalla } from './pintor.js';
import { TODOS, GRUPOS, RUTINAS } from './rutinas.js';
import { armarSesion, conLado, cuadroDe, muestra, flechasDe, entre } from './sesion.js';
import { MODOS, crearSonido } from './sonido.js';

const $ = id => document.getElementById(id), nuevo = (t, texto) => { const e = document.createElement(t); if (texto) e.textContent = texto; return e; };
const grabando = new URLSearchParams(location.search).has('fotos'); // para las herramientas: se maneja desde afuera
const pintar = pintor($('figura'), { conservar: grabando });
const guardar = (k, v) => { try { localStorage.setItem('estirar.' + k, v); } catch {} };
const leer = k => { try { return localStorage.getItem('estirar.' + k); } catch { return null; } };
let avisoT;
const avisar = t => { $('aviso').textContent = t; clearTimeout(avisoT); avisoT = setTimeout(() => $('aviso').textContent = '', 5000); };
const sonido = crearSonido(() => avisar('No pude cargar la voz. Seguí con el texto.'));
const zonas = new Map(), zonaDe = (mov, izq) => { const k = mov.id + izq; if (!zonas.has(k)) zonas.set(k, campoDe(mov.zonas, izq)); return zonas.get(k); };
const lados = mov => mov.lados ? ', cada lado' : mov.alterna ? ', un lado y el otro' : '';

const st = { vista: 'inicio', rutina: 'corta', elegido: TODOS[0], i: 0, t: 0, corre: false, giro: 0, muestra: 0 };
let PASOS = [], bloques = []; // un bloque por movimiento y lado, para la barra de avance

// ---------- inicio ----------
const minutos = r => Math.round(armarSesion(RUTINAS[r].movs).reduce((s, p) => s + p.dur, 0) / 60);
function opciones(caja, nombre, lista, alElegir) {
  for (const [v, texto] of lista) {
    const l = nuevo('label'), r = nuevo('input'); Object.assign(r, { type: 'radio', name: nombre, value: v, id: nombre + '-' + v }); r.onchange = () => alElegir(v); l.append(r, ...[].concat(texto).map(t => nuevo('span', t))); caja.append(l);
  }
}
opciones($('rutinas'), 'rutina', Object.entries(RUTINAS).map(([k, r]) => [k, [r.nombre, minutos(k) + ' min']]), ponerRutina);
opciones($('modos'), 'modo', MODOS, ponerModo);
function ponerRutina(v) {
  st.rutina = v; guardar('rutina', v); $('rutina-' + v).checked = true;
  const { movs, despedida } = RUTINAS[v]; $('despedida').textContent = despedida;
  PASOS = armarSesion(movs); bloques = [];
  PASOS.forEach((p, i) => { if (p.tipo !== 'resp') bloques.push({ desde: i, dur: 0 }); bloques.at(-1).dur += p.dur; p.b = bloques.length - 1; });
  $('avance').replaceChildren(...bloques.map(() => nuevo('i')));
  $('lista').replaceChildren(...GRUPOS.map(g => {
    const fila = nuevo('div'), suyos = movs.filter(m => m.grupo === g); fila.className = 'de' + suyos.length;
    fila.append(nuevo('span', g), ...suyos.map(m => { const b = nuevo('button', m.nombre); b.dataset.id = m.id; b.onclick = () => elegir(m); return b; })); return fila;
  }));
  elegir(movs.includes(st.elegido) && st.elegido.grupo ? st.elegido : movs[0]);
}
function elegir(mov) {
  st.elegido = mov; st.muestra = 0; st.giro = 0;
  for (const b of $('lista').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.id === mov.id);
  $('detalle').textContent = mov.trabaja + lados(mov) + '.';
}
function ponerModo(v) {
  sonido.modo = v; guardar('modo', v); $('modo-' + v).checked = true;
  $('cambiarModo').textContent = MODOS.find(m => m[0] === v)[1];
  $('cambiarModo').setAttribute('aria-label', 'Guía: ' + $('cambiarModo').textContent + '. Tocá para cambiar');
}
function mostrar(v) {
  st.vista = v; document.body.dataset.vista = v;
  for (const s of ['inicio', 'sesion', 'final']) $(s).hidden = s !== v;
}

// ---------- la sesión ----------
const voces = () => [...new Set([...PASOS.map(p => p.voz), RUTINAS[st.rutina].fin])];
async function empezar() {
  sonido.abrir();
  if (sonido.modo === 'elena') {
    $('empezar').disabled = true; $('empezar').textContent = 'Cargando la voz';
    try { await sonido.preparar([...new Set(PASOS.filter(p => p.mov === PASOS[0].mov).map(p => p.voz))]); } catch { avisar('No pude cargar la voz. Podés seguir con el texto.'); }
    $('empezar').disabled = false; $('empezar').textContent = 'Empezar';
    sonido.preparar(voces()).catch(() => {});
  }
  st.giro = 0; mostrar('sesion'); correr(true); ir(0); pantallaPrendida(true);
}
function ir(i) {
  st.i = i; st.t = 0;
  if (i >= PASOS.length) return terminar();
  const p = PASOS[i];
  if (p.tipo !== 'resp') st.giro = 0;
  if (st.corre) sonido.paso(p, p.dur);
  escribir(p);
}
function escribir(p) {
  const { mov } = p, r = p.tipo === 'resp' && mov.resp[p.n], n = r ? p.n : -1;
  $('nombre').textContent = mov.nombre + (mov.lados ? ', lado ' + (p.izq ? 'izquierdo' : 'derecho') : '');
  $('fase').textContent = r ? (p.exhala ? 'Exhalá' : 'Inhalá') : p.tipo === 'cambio' ? 'Cambiá de lado' : 'Preparate';
  $('texto').textContent = conLado(r ? (p.exhala ? r.tEx : r.tIn) : mov.prep, p.izq);
  $('puntos').replaceChildren(...mov.resp.map((_, j) => { const d = nuevo('i'); d.className = j < n ? 'ya' : j === n ? 'ahora' : ''; return d; }));
  $('puntos').setAttribute('aria-label', r ? `Respiración ${n + 1} de ${mov.resp.length}` : 'Por empezar');
}
function correr(si) {
  const antes = st.corre; st.corre = si;
  $('pausa').classList.toggle('pausada', !si); $('pausa').setAttribute('aria-label', si ? 'Pausar' : 'Seguir');
  if (!si) sonido.pausa();
  else if (!antes && st.vista === 'sesion' && st.i < PASOS.length) { sonido.abrir(); const p = PASOS[st.i]; if (p.tipo === 'resp' ? sonido.modo === 'sonidos' || st.t < .5 : st.t < 2) sonido.paso(p, p.dur - st.t); }
}
function terminar() { correr(false); mostrar('final'); sonido.fin(RUTINAS[st.rutina].fin); pantallaPrendida(false); }
function salir() { const { mov } = PASOS[Math.min(st.i, PASOS.length - 1)]; correr(false); mostrar('inicio'); elegir(mov.grupo ? mov : PASOS[0].mov); pantallaPrendida(false); }

$('empezar').onclick = empezar;
$('salir').onclick = salir;
$('volver').onclick = () => { mostrar('inicio'); elegir(PASOS[0].mov); };
$('pausa').onclick = () => { correr(!st.corre); pantallaPrendida(st.corre); };
$('atras').onclick = () => { const b = PASOS[st.i].b, d = bloques[b].desde; ir(st.i - d < 2 && b ? bloques[b - 1].desde : d); };
$('seguir').onclick = () => { const p = PASOS[st.i]; ir(p.tipo !== 'resp' ? st.i + 1 : bloques[p.b + 1]?.desde ?? PASOS.length); };
$('cambiarModo').onclick = () => {
  const i = MODOS.findIndex(m => m[0] === sonido.modo); ponerModo(MODOS[(i + 1) % MODOS.length][0]);
  if (sonido.modo !== 'silencio') { sonido.abrir(); sonido.preparar(voces()).catch(() => {}); const p = PASOS[st.i]; if (st.corre && p.tipo === 'resp' && sonido.modo === 'sonidos') sonido.paso(p, p.dur - st.t); }
};
document.addEventListener('visibilitychange', () => { if (document.hidden && st.corre) correr(false); else if (!document.hidden && st.corre) pantallaPrendida(true); });
document.addEventListener('keydown', e => { if (st.vista !== 'sesion' || e.target.closest?.('button') && (e.key === ' ' || e.key === 'Enter')) return; if (e.key === ' ') { e.preventDefault(); $('pausa').click(); } if (e.key === 'ArrowRight') $('seguir').click(); if (e.key === 'ArrowLeft') $('atras').click(); });

let candado = null;
async function pantallaPrendida(si) {
  try { if (si) { if (!candado) { candado = await navigator.wakeLock.request('screen'); candado.addEventListener('release', () => candado = null); } } else { await candado?.release(); candado = null; } } catch {}
}

// girar la figura con el dedo
let dedo = null;
$('figura').addEventListener('pointerdown', e => { dedo = { x: e.clientX, g: st.giro }; $('figura').setPointerCapture(e.pointerId); });
$('figura').addEventListener('pointermove', e => { if (dedo) st.giro = dedo.g - (e.clientX - dedo.x) * .6; });
for (const ev of ['pointerup', 'pointercancel']) $('figura').addEventListener(ev, () => dedo = null);

// ---------- las flechas ----------
const ease = t => .5 - .5 * Math.cos(Math.PI * Math.min(1, Math.max(0, t)));
let deFlechas = '', flechas = [];
function dibujarFlechas(cam, p, t, w, h) {
  const clave = [p.mov.id, p.tipo, p.izq, p.n, p.exhala].join(); if (clave !== deFlechas) { deFlechas = clave; flechas = flechasDe(p); }
  if (!flechas.length) { if ($('flechas').firstChild) $('flechas').replaceChildren(); return; }
  const k = t / p.dur, u = v => v.map(x => x.toFixed(1)).join(); let html = '';
  for (const { sigue, pts } of flechas) { // la que sigue a una parte del cuerpo se acorta a medida que llega; la fija se dibuja y espera
    const n = pts.length - 1, desde = sigue ? Math.min(.93, ease(k) + .10) : 0, hasta = sigue ? 1 : .35 + .65 * entre(0, .35, k), ver = entre(0, .06, k) * (1 - entre(sigue ? .62 : .80, sigue ? .80 : .97, k)); if (ver < .01) continue;
    const en = x => { const j = Math.min(n - 1, Math.floor(x * n)), f = x * n - j, a = pts[j], b = pts[j + 1]; return enPantalla(cam, a.map((v, q) => v + (b[q] - v) * f), w, h); };
    const P = Array.from({ length: 25 }, (_, j) => en(desde + (hasta - desde) * j / 24)), B = P[24], A = P[sigue ? 20 : 0], g = Math.atan2(B[1] - A[1], B[0] - A[0]), L = Math.max(13, Math.min(20, h * .032)), q = a => u([B[0] - L * Math.cos(g + a), B[1] - L * Math.sin(g + a)]);
    const corte = P.filter(v => Math.hypot(v[0] - B[0], v[1] - B[1]) > L * .84), linea = corte.length > 1 ? 'M' + corte.map(u).join('L') : '', punta = `M${u(B)}L${q(.52)}L${q(-.52)}Z`;
    html += `<g opacity="${ver.toFixed(2)}">` + ['luz', 'luz2', 'trazo'].map(c => `<path class="${c}" d="${linea}"/>`).join('') + `<path class="luz" d="${punta}"/><path class="punta" d="${punta}"/></g>`;
  }
  $('flechas').setAttribute('viewBox', `0 0 ${w} ${h}`); $('flechas').innerHTML = html;
}

// ---------- cada cuadro ----------
let ultimo = 0, clave = '', cambioEn = -1e4;
function dibujar(ahora) {
  const enSesion = st.vista === 'sesion', p = enSesion ? PASOS[st.i] : null;
  const c = p ? cuadroDe(p, st.t) : muestra(st.elegido, st.muestra), mov = p ? p.mov : st.elegido;
  if (p) {
    const b = bloques[p.b]; let hecho = st.t; for (let j = b.desde; j < st.i; j++) hecho += PASOS[j].dur;
    [...$('avance').children].forEach((el, j) => el.style.setProperty('--v', j < p.b ? 1 : j > p.b ? 0 : hecho / b.dur));
  }
  if (pintar) {
    const nueva = st.vista + mov.id; if (nueva !== clave) { clave = nueva; cambioEn = ahora; } // al cambiar de movimiento, la figura aparece de a poco
    const cam = pintar(esqueleto(c.pose), { ...c.vista, giro: c.vista.giro + st.giro }, zonaDe(mov, c.izq), c.brillo, c.aire);
    if (cam) dibujarFlechas(cam, p || c.p, p ? st.t : c.s, $('figura').clientWidth, $('figura').clientHeight);
    const ver = Math.min(1, (ahora - cambioEn) / 450) * c.ver; $('figura').style.opacity = ver; $('flechas').style.opacity = ver;
  }
  $('aire').style.transform = `scale(${(.62 + .38 * c.aire).toFixed(3)})`; $('aire').style.opacity = (.55 + .45 * c.aire).toFixed(3);
}
function cuadro(ahora) {
  const dt = Math.min(.1, (ahora - ultimo) / 1000); ultimo = ahora;
  if (st.vista === 'sesion' && st.corre) {
    st.t += dt;
    while (st.vista === 'sesion' && st.t >= PASOS[st.i].dur) { const r = st.t - PASOS[st.i].dur; ir(st.i + 1); st.t = r; }
  }
  if (st.vista !== 'sesion') st.muestra += dt;
  dibujar(ahora); requestAnimationFrame(cuadro);
}
ponerModo(MODOS.some(m => m[0] === leer('modo')) ? leer('modo') : 'elena');
ponerRutina(RUTINAS[leer('rutina')] ? leer('rutina') : 'corta');
if (!pintar) avisar('Este navegador no puede dibujar la figura.');
if (!grabando) requestAnimationFrame(t => { ultimo = t; cuadro(t); });
// para las pruebas y las fotos: ir a un segundo de un movimiento, contando desde que empieza
window.prueba = { st, ir, correr, sonido, pasos: () => PASOS, irA(id, s) { const r = id.startsWith('g-') ? 'gimnasio' : 'completa'; if (st.rutina !== r) ponerRutina(r); mostrar('sesion'); let i = PASOS.findIndex(p => p.mov.id === id); while (s >= PASOS[i].dur) s -= PASOS[i++].dur; ir(i); st.t = s; clave = 'sesion' + PASOS[i].mov.id; cambioEn = -1e4; dibujar(0); } };
