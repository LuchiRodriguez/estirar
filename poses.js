// Las poses. Se escriben para el lado derecho; el izquierdo sale espejado. Medidas en metros, giros en grados.
// Para mirarlas: herramientas/lab.html. Para ver si apoyan bien: herramientas/apoyos.mjs.
import { esqueleto, punto, M } from './cuerpo.js';

export const cambia = (base, c) => { // una pose nueva a partir de otra, cambiando solo lo distinto
  const o = structuredClone(base);
  for (const [k, v] of Object.entries(c)) o[k] = v && !Array.isArray(v) && typeof v === 'object' ? { ...o[k], ...v } : v;
  return o;
};
const espejo = v => [-v[0], v[1], v[2]];
// los dos lados iguales: se escribe el izquierdo
const pares = c => Object.fromEntries(Object.entries(c).flatMap(([k, v]) => [[k + 'I', v], [k + 'D', Array.isArray(v) ? v : Object.fromEntries(Object.entries(v).map(([q, x]) => [q, Array.isArray(x) ? espejo(x) : x]))]]));
// una pierna por la dirección del muslo y de la pierna, en vez de por dónde cae el pie
const pierna = (p, k, muslo, abajo, pie) => { const c = esqueleto(p)['pierna' + k].cadera, r = mas(c, muslo, M.muslo), t = mas(r, abajo, M.pierna); return { p: t, polo: r.map((v, i) => v - (c[i] + t[i]) / 2), ...pie }; };
const mas = (a, d, l) => a.map((v, i) => v + d[i] / Math.hypot(...d) * l);
// las manos apoyadas arriba del muslo, a `t` del largo desde la cadera
const enMuslo = (p, k, t, ancho = .055) => { const { cadera: c, rodilla: r } = esqueleto(p)['pierna' + k], u = r.map((v, i) => (v - c[i]) / M.muslo), q = [0, u[2], -u[1]].map(v => v / Math.hypot(u[1], u[2])); const q2 = q[1] < 0 ? q.map(v => -v) : q;
  return cambia(p, Object.fromEntries([['I', 1], ['D', -1]].map(([m, s]) => ['mano' + m, { p: c.map((v, i) => v + u[i] * M.muslo * t + q2[i] * .105 + (i ? 0 : s * ancho)), polo: [s, 0, -.6], d: [-s * .35, u[1] - .12, u[2]], n: [s * .25, q2[1], q2[2]], c: .2 }]))); };
const enPelvis = (p, v) => punto(esqueleto(p).pelvis, v); // un punto pegado a la cadera, para las manos en la cintura

// ---- De pie ----
export const dePie = {
  pelvis: { p: [0, .866, 0], r: [0, 0, 0] }, lumbar: [0, 0, 0], dorsal: [0, 0, 0], pecho: [0, 0, 0], cuello: [0, 0, 0], cabeza: [0, 0, 0],
  ...pares({ hombro: [-.008, 0], mano: { p: [.225, .893, .04], polo: [.3, 0, -1], d: [.02, -1, .12], n: [1, 0, .25], c: .28 }, pie: { p: [.112, .073, 0], polo: [.1, 0, 1], d: [.16, 0, 1], n: [0, 1, 0] } }),
};
// 1. Ángeles
export const codosAbajo = cambia(dePie, {
  dorsal: [-3, 0, 0], pecho: [-2, 0, 0], cuello: [3, 0, 0], cabeza: [-2, 0, 0],
  ...pares({ hombro: [-.018, -.022], mano: { p: [.405, 1.365, -.05], polo: [.25, -1, -.25], d: [.10, 1, .03], n: [.15, 0, -1], c: .05 } }),
});
export const brazosArriba = cambia(codosAbajo, {
  dorsal: [0, 0, 0], ...pares({ hombro: [.035, 0], mano: { p: [.325, 1.795, -.01], polo: [1, -.2, -.25], d: [.16, 1, 0], n: [.1, 0, -1] } }),
});
// 2. Cuello: la oreja derecha va al hombro derecho
export const mentonAtras = cambia(dePie, { cuello: [-9, 0, 0], cabeza: [13, 0, 0] });
export const oreja = cambia(dePie, { cuello: [-5, 0, 21], cabeza: [7, 0, 17], hombroI: [-.026, 0], manoI: { p: [.235, .872, .03], polo: [.3, 0, -1], d: [.02, -1, .12], n: [1, 0, .25], c: .1 } });
export const orejaAire = cambia(oreja, { cuello: [-6, 0, 18], cabeza: [8, 0, 14], hombroI: [-.012, 0] });
// 3. Pecho y brazos, manos atrás
export const manosAtras = cambia(dePie, { ...pares({ hombro: [-.008, -.012], mano: { p: [.045, .945, -.165], polo: [1, .1, -.5], d: [-.25, -1, -.10], n: [1, -.2, -.3], c: .75 } }) });
export const pechoAbierto = cambia(manosAtras, { dorsal: [-8, 0, 0], pecho: [-6, 0, 0], cuello: [5, 0, 0], cabeza: [3, 0, 0], ...pares({ hombro: [-.012, -.035], mano: { p: [.045, .965, -.275], polo: [1, .1, -.5], d: [-.25, -1, -.45], n: [1, -.2, -.3], c: .75 } }) });
export const pechoAire = cambia(manosAtras, { dorsal: [-7, 0, 0], pecho: [-5, 0, 0], cuello: [4, 0, 0], cabeza: [3, 0, 0], ...pares({ hombro: [-.004, -.03], mano: { p: [.045, .955, -.235], polo: [1, .1, -.5], d: [-.25, -1, -.35], n: [1, -.2, -.3], c: .75 } }) });

// ---- En cuatro patas ----
// 4. Hilo de aguja
export const cuatro = {
  pelvis: { p: [0, .444, 0], r: [83, 0, 0] }, lumbar: [-2, 0, 0], dorsal: [6, 0, 0], pecho: [0, 0, 0], cuello: [-12, 0, 0], cabeza: [-4, 0, 0],
  hombroI: [0, 0], hombroD: [0, 0],
  manoI: { p: [.175, .051, .455], polo: [.5, 0, -1], d: [.10, .112, 1], n: [0, 1, 0] },
  manoD: { p: [-.175, .051, .455], polo: [-.5, 0, -1], d: [-.10, .112, 1], n: [0, 1, 0] },
  pieI: { p: [.098, .056, -.402], polo: [0, -1, .25], d: [0, -.56, -1], n: [0, -1, 0] },
  pieD: { p: [-.098, .056, -.402], polo: [0, -1, .25], d: [0, -.56, -1], n: [0, -1, 0] },
};
export const abierto = cambia(cuatro, {
  pelvis: { p: [-.01, .444, 0], r: [80, -4, 0] }, lumbar: [-2, -8, 0], dorsal: [4, -24, 0], pecho: [0, -18, 0], cuello: [-8, -14, 0], cabeza: [-4, -26, 0],
  hombroD: [0, -.02],
  manoI: { polo: [1, 0, -.6] },
  manoD: { p: [-.215, 1.118, .43], polo: [-.3, -.2, -1], d: [-.08, 1, .02], n: [-.2, 0, -1] },
});
export const enhebrado = cambia(cuatro, { // buscada con herramientas/apoyos.mjs: el hombro y la sien apoyan justo en el piso
  pelvis: { p: [.01, .432, -.05], r: [117.8, 4, 1.2] }, lumbar: [1.8, 10, 3.3], dorsal: [4.5, 33.9, -2.9], pecho: [2.9, 30, .4], cuello: [-6.2, -1.2, -5.5], cabeza: [-3.2, 9.2, -20.8],
  hombroD: [-.01, .016],
  manoI: { p: [.26, .051, .60], polo: [1, .6, -.3], d: [-.2, .112, 1] },
  manoD: { p: [.444, .021, .195], polo: [0, .2, -1], d: [1, -.158, .10], n: [0, -1, 0] },
});
export const enhebradoAire = cambia(enhebrado, { pelvis: { p: [.01, .435, -.042], r: [116.6, 4, 1.2] }, manoD: { p: [.440, .024, .20] } });
// 5. Gato y vaca
export const vaca = cambia(cuatro, { pelvis: { p: [0, .444, -.01], r: [102, 0, 0] }, lumbar: [-24, 0, 0], dorsal: [-10, 0, 0], pecho: [-4, 0, 0], cuello: [-20, 0, 0], cabeza: [-14, 0, 0], ...pares({ hombro: [.012, -.02] }) });
export const gato = cambia(cuatro, { pelvis: { p: [0, .444, .038], r: [52.2, 0, 0] }, lumbar: [18, 0, 0], dorsal: [40.5, 0, 0], pecho: [13.5, 0, 0], cuello: [22, 0, 0], cabeza: [22, 0, 0], ...pares({ hombro: [0, .035] }) });
// 6. Postura del niño
export const nino = cambia(cuatro, {
  pelvis: { p: [0, .214, -.353], r: [87.6, 0, 0] }, lumbar: [6.2, 0, 0], dorsal: [3.3, 0, 0], pecho: [.9, 0, 0], cuello: [8.6, 0, 0], cabeza: [5.4, 0, 0],
  ...pares({ hombro: [.035, 0], mano: { p: [.19, .051, .53], polo: [1, .5, -.2], d: [.05, .112, 1], n: [0, 1, 0] }, pie: { p: [.075, .047, -.391], polo: [.32, -.057, 1], d: [-.05, -.56, -1], n: [0, -1, 0] } }),
});
export const ninoAire = cambia(nino, { pelvis: { p: [0, .220, -.343], r: [88.2, 0, 0] } });

// ---- En el piso ----
// 7. Glúteo: tobillo derecho sobre la rodilla izquierda, boca arriba
const figura4 = (base, muslo, abajo) => { // la pierna izquierda sube, el tobillo derecho cruza sobre ese muslo y las manos lo agarran por atrás
  const p = structuredClone(base); p.pieI = pierna(p, 'I', muslo, abajo, { d: [0, .75, .65], n: [0, .65, -.75] });
  const { cadera, rodilla } = esqueleto(p).piernaI, u = rodilla.map((v, i) => (v - cadera[i]) / M.muslo), arriba = [0, u[2], -u[1]].map(v => v * Math.sign(u[1])), en = (t, x, f) => cadera.map((v, i) => v + u[i] * M.muslo * t + [x, 0, 0][i] + arriba[i] * f);
  p.pieD = { p: en(.80, .055, .105), polo: [-1, .25, .25], d: [u[0] + .35, u[1], u[2]], n: [-1, .3, 0] };
  for (const [k, sx] of [['I', 1], ['D', -1]]) p['mano' + k] = { p: en(.60, sx * .098, -.025), polo: [sx, -.3, .1], d: [-sx * .75, -arriba[1], -arriba[2]].map((v, i) => v + u[i] * .1), n: [sx * .8, -arriba[1] * .6, -arriba[2] * .6], c: .5 };
  return p;
};
const bocaArriba = {
  pelvis: { p: [0, .103, .12], r: [-90.7, 0, 0] }, lumbar: [1.3, 0, 0], dorsal: [-5.2, 0, 0], pecho: [-3.7, 0, 0], cuello: [1, 0, 0], cabeza: [-1.5, 0, 0], hombroI: [0, .022], hombroD: [0, .022],
  manoI: dePie.manoI, manoD: dePie.manoD, pieI: dePie.pieI, pieD: dePie.pieD,
};
export const cuatroPiernas = figura4(bocaArriba, [.02, .87, -.40], [0, .12, 1]);
export const cuatroPiernasCerca = figura4(bocaArriba, [.03, .74, -.62], [0, .28, 1]);
// 8. Mariposa
export const mariposa = {
  pelvis: { p: [0, .10, -.10], r: [10, 0, 0] }, lumbar: [2, 0, 0], dorsal: [2, 0, 0], pecho: [0, 0, 0], cuello: [0, 0, 0], cabeza: [0, 0, 0],
  ...pares({ hombro: [-.01, .01], mano: { p: [.10, .155, .17], polo: [1, .1, -.4], d: [-.45, -.45, .75], n: [.5, .8, .2], c: .45 }, pie: { p: [.055, .055, .20], polo: [1, .22, .35], d: [.02, .05, 1], n: [1, .25, 0] } }),
};
export const mariposaAdelante = cambia(mariposa, { pelvis: { p: [0, .10, -.10], r: [30, 0, 0] }, lumbar: [6, 0, 0], dorsal: [4, 0, 0], cuello: [-4, 0, 0], ...pares({ mano: { p: [.10, .155, .19], polo: [1, .1, -.4], d: [-.45, -.45, .75], n: [.5, .8, .2], c: .45 }, pie: { p: [.055, .055, .20], polo: [1, .10, .35], d: [.02, .05, 1], n: [1, .25, 0] } }) });
export const mariposaAire = cambia(mariposaAdelante, { pelvis: { p: [0, .10, -.10], r: [25, 0, 0] }, lumbar: [4, 0, 0], dorsal: [2, 0, 0] });
// 9. Superman suave
export const bocaAbajo = {
  pelvis: { p: [0, .169, -.10], r: [91.7, 0, 0] }, lumbar: [2.2, 0, 0], dorsal: [.5, 0, 0], pecho: [-.6, 0, 0], cuello: [-5.1, 0, 0], cabeza: [12.2, 0, 0],
  ...pares({ hombro: [.03, 0], mano: { p: [.27, .051, .78], polo: [1, .5, -.2], d: [.12, .112, 1], n: [0, 1, 0] }, pie: { p: [.115, .053, -.895], polo: [0, -1, 0], d: [.05, -.65, -1], n: [0, -1, 0] } }),
};
export const superman = cambia(bocaAbajo, {
  pelvis: { p: [0, .162, -.10], r: [97.9, 0, 0] }, lumbar: [-17.4, 0, 0], dorsal: [-17, 0, 0], pecho: [-4, 0, 0], cuello: [4.6, 0, 0], cabeza: [4.5, 0, 0],
  ...pares({ hombro: [.02, -.01], mano: { p: [.27, .33, .77], polo: [1, .1, -.2], d: [.12, .15, 1], n: [0, 1, 0] }, pie: { p: [.115, .235, -.88], polo: [0, -1, 0], d: [.05, .05, -1], n: [0, -1, 0] } }),
});

// ---- En estocada ----
// 10. Frente de la cadera: rodilla derecha al piso
export const estocada = {
  pelvis: { p: [0, .448, -.08], r: [4, 0, 0] }, lumbar: [0, 0, 0], dorsal: [0, 0, 0], pecho: [0, 0, 0], cuello: [0, 0, 0], cabeza: [0, 0, 0],
  hombroI: [0, .01], hombroD: [0, .01],
  manoI: { p: [.165, .565, .20], polo: [1, -.2, -.5], d: [-.35, -.15, 1], n: [.1, 1, .1], c: .15 },
  manoD: { p: [.035, .565, .20], polo: [-1, -.2, -.5], d: [.35, -.15, 1], n: [-.1, 1, .1], c: .15 },
  pieI: { p: [.105, .073, .42], polo: [0, .3, 1], d: [.06, 0, 1], n: [0, 1, 0] },
  pieD: { p: [-.098, .056, -.50], polo: [0, -1, .6], d: [0, -.56, -1], n: [0, -1, 0] },
};
export const caderaAdelante = cambia(estocada, { pelvis: { p: [0, .394, .10], r: [-6, 0, 0] }, lumbar: [0, 0, 0], dorsal: [2, 0, 0], manoI: { p: [.165, .545, .36] }, manoD: { p: [.035, .545, .36] } });
export const caderaAire = cambia(caderaAdelante, { pelvis: { p: [0, .400, .075], r: [-3, 0, 0] } });
// 11. Isquios: pierna derecha estirada adelante, rodilla izquierda al piso
export const piernaAdelante = enMuslo({
  manoI: dePie.manoI, manoD: dePie.manoD,
  pelvis: { p: [0, .444, -.165], r: [24, 0, 0] }, lumbar: [0, 0, 0], dorsal: [0, 0, 0], pecho: [0, 0, 0], cuello: [0, 0, 0], cabeza: [-4, 0, 0],
  hombroI: [0, .01], hombroD: [0, .01],
  pieD: { p: [-.105, .076, .53], polo: [0, 1, .3], d: [0, .55, 1], n: [0, 1, -.55] },
  pieI: { p: [.105, .056, -.50], polo: [0, -1, .6], d: [0, -.56, -1], n: [0, -1, 0] },
}, 'D', .52);
export const caderaAtras = enMuslo(cambia(piernaAdelante, { pelvis: { p: [0, .432, -.185], r: [55, 0, 0] }, lumbar: [2, 0, 0], cuello: [-6, 0, 0], cabeza: [-6, 0, 0], pieD: { p: [-.105, .071, .53], d: [0, .77, 1], n: [0, 1, -.8] } }), 'D', .80);
export const caderaAtrasAire = enMuslo(cambia(caderaAtras, { pelvis: { p: [0, .435, -.175], r: [50, 0, 0] } }), 'D', .74);
// 12. Gemelos: pierna derecha atrás, talón al piso
const cintura = p => cambia(p, { ...Object.fromEntries([['I', 1], ['D', -1]].map(([k, s]) => ['mano' + k, { p: enPelvis(p, [s * .185, .135, -.01]), polo: [s, -.1, -.7], d: [-s * .25, -.35, 1], n: [s, .1, .3], c: .25 }])) });
export const pasoAtras = cintura({ ...dePie,
  pelvis: { p: [0, .775, .02], r: [8, 0, 0] }, lumbar: [0, 0, 0],
  pieI: { p: [.105, .073, .27], polo: [.05, 0, 1], d: [.04, 0, 1], n: [0, 1, 0] }, pieD: { p: [-.105, .075, -.36], polo: [0, 0, 1], d: [-.02, 0, 1], n: [0, 1, 0] },
});
export const talonAlPiso = cintura(cambia(pasoAtras, { pelvis: { p: [0, .735, .085], r: [14, 0, 0] } }));
export const talonAire = cintura(cambia(pasoAtras, { pelvis: { p: [0, .745, .07], r: [12, 0, 0] } }));
// Cierre: manos en la cintura, peso apenas atrás
export const enCintura = cintura(dePie);
export const pesoAtras = cintura(cambia(dePie, { pelvis: { p: [0, .862, .045], r: [-7, 0, 0] }, lumbar: [-9, 0, 0], dorsal: [-9, 0, 0], pecho: [-4, 0, 0], cuello: [2, 0, 0], cabeza: [0, 0, 0] }));

// ---- Gimnasio: todo de pie y en movimiento ----
// Las manos cruzadas sobre el pecho, pegadas al torso: giran con él
const abrazado = p => { const t = esqueleto(p).torax, v = ([x, y, z]) => [0, 1, 2].map(i => t.x[i] * x + t.y[i] * y + t.z[i] * z), en = q => punto(t, q);
  return cambia(p, { manoI: { p: en([-.020, -.105, .150]), polo: v([.55, -1, .55]), d: v([-1, .34, -.42]), n: v([-.35, .2, 1]), c: .34 }, manoD: { p: en([.020, -.145, .182]), polo: v([-.55, -1, .55]), d: v([1, .34, -.50]), n: v([.35, .2, 1]), c: .34 } }); };
// Abrazos
export const brazosAbiertos = cambia(dePie, { dorsal: [-6, 0, 0], pecho: [-4, 0, 0], cuello: [4, 0, 0], cabeza: [2, 0, 0], ...pares({ hombro: [0, -.03], mano: { p: [.62, 1.31, -.13], polo: [0, -1, -.25], d: [1, .05, -.18], n: [0, .15, -1], c: .08 } }) });
export const abrazo = abrazado(cambia(dePie, { dorsal: [9, 0, 0], pecho: [7, 0, 0], cuello: [4, 0, 0], cabeza: [2, 0, 0], hombroI: [0, .035], hombroD: [0, .035] }));
// Giros
export const cruzada = abrazado(cambia(dePie, { hombroI: [0, .02], hombroD: [0, .02] }));
export const girada = abrazado(cambia(dePie, { pelvis: { p: [0, .866, 0], r: [0, -4, 0] }, lumbar: [0, -8, 0], dorsal: [0, -26, 0], pecho: [0, -14, 0], cuello: [0, -4, 0], cabeza: [0, -4, 0], hombroI: [0, .02], hombroD: [0, .02] }));
// Bisagra: la cadera va atrás y la espalda queda larga
export const bisagra = cintura(cambia(dePie, { pelvis: { p: [0, .805, -.165], r: [62, 0, 0] }, cuello: [-10, 0, 0], cabeza: [-8, 0, 0] }));
// Paso atrás con el pie derecho
export const pasoLargo = cintura(cambia(dePie, { pelvis: { p: [0, .690, -.235], r: [-3, 0, 0] }, lumbar: [0, 0, 0], pieD: { p: [-.105, .156, -.735], polo: [0, 0, 1], d: [0, -.80, 1], n: [0, 1, .8] } }));
// Sentadilla
export const piesAnchos = cambia(dePie, { pelvis: { p: [0, .862, 0] }, ...pares({ pie: { p: [.165, .073, 0], polo: [.35, 0, 1], d: [.36, 0, 1], n: [0, 1, 0] } }) });
export const sentadilla = cambia(piesAnchos, { pelvis: { p: [0, .500, -.255], r: [38, 0, 0] }, lumbar: [0, 0, 0], cuello: [-12, 0, 0], cabeza: [-10, 0, 0], ...pares({ hombro: [0, .02], mano: { p: [.150, .930, .470], polo: [.6, -1, -.2], d: [-.05, .05, 1], n: [.3, 1, 0], c: .12 } }) });
