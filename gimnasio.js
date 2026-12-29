// La entrada en calor del gimnasio: seis movimientos de pie, ocho repeticiones de cada uno y sin sostener.
import * as P from './poses.js';
import { MOVIMIENTOS, R, simetrico, dosLados } from './movimientos.js';

const RITMO = { prep: 10, inhala: 3, exhala: 3 }, NUMERO = ['Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete'];
// Ocho repeticiones. `lee` y `dice`: [al inhalar, al exhalar]; `ojo` cambia lo que se lee y se dice en algunas. Con `alterna`, las pares van a la izquierda.
const ocho = (inh, exh, lee, dice, flechas, { alterna = false, ojo = {} } = {}) => Array.from({ length: 8 }, (_, n) => {
  const o = ojo[n] || {}, primeras = n < (alterna ? 2 : 1);
  const vIn = o.vIn || (primeras ? dice[0] : n === 7 ? 'La última. Inhalá.' : NUMERO[n - 1] + ', inhalá.'), vEx = o.vEx || (primeras ? dice[1] : n === 7 ? 'Y exhalá.' : 'Exhalá.');
  return { ...R(inh, exh, o.tIn || lee[0], o.tEx || lee[1], vIn, vEx, flechas), izq: alterna && n % 2 === 1 };
});
// la flecha de los giros: el hombro que va hacia atrás, por el costado del cuerpo
const porElCostado = Array.from({ length: 17 }, (_, i) => { const a = (-40 + i * 6) * Math.PI / 180; return [-.34 * Math.cos(a), 1.24, -.34 * Math.sin(a)]; });
const angeles = MOVIMIENTOS.find(m => m.id === 'angeles');

export const GIMNASIO = [
  { ...angeles, id: 'g-angeles', prepDe: 'angeles',
    resp: ocho(P.brazosArriba, P.codosAbajo, ['Subí los brazos', 'Bajá los codos y juntá los omóplatos'], ['Inhalá, y subí los brazos.', 'Exhalá, y bajá los codos.'], { inh: ['manoI', 'manoD'], exh: ['codoI', 'codoD'] }, { ojo: { 1: { vEx: 'Exhalá, y juntá los omóplatos.' }, 2: { tEx: 'Hombros lejos de las orejas' } } }) },
  {
    id: 'g-abrazos', nombre: 'Abrazos', grupo: 'Arriba', trabaja: 'Abre el pecho y suelta los hombros', brilla: 'inhala',
    vista: { giro: 24, alto: 9, mira: [0, 1.14, .02], campo: [1.62, 1.30] },
    prep: 'De pie, rodillas flojas y brazos sueltos.', previa: P.dePie,
    voz: 'Abrazos. De pie, con las rodillas flojas y los brazos sueltos.',
    // las manos van por adelante, en arco: no atraviesan el pecho
    caminos: [[P.brazosAbiertos, P.abrazo, { manoI: [[.30, [.60, 1.32, .16]], [.62, [.33, 1.32, .36]], [.85, [.09, 1.30, .31]]], manoD: [[.30, [-.60, 1.30, .18]], [.62, [-.33, 1.27, .40]], [.85, [-.09, 1.25, .36]]] }]],
    zonas: dosLados('frente', [[.012, .475], [.06, .505], [.13, .505], [.185, .475], [.195, .42], [.150, .385], [.09, .345], [.03, .355], [.012, .39]]),
    resp: ocho(P.brazosAbiertos, P.abrazo, ['Abrí los brazos y el pecho', 'Abrazate y separá los omóplatos'], ['Inhalá, y abrí los brazos.', 'Exhalá, y abrazate.'], { inh: ['manoI', 'manoD'], exh: ['manoI', 'manoD'] }, { ojo: { 1: { vEx: 'Exhalá, y separá los omóplatos.' } } }),
  },
  {
    id: 'g-giros', nombre: 'Giros', grupo: 'Espalda', trabaja: 'Gira la espalda alta', alterna: true, brilla: 'exhala',
    vista: { giro: 200, alto: 14, mira: [0, 1.14, 0], campo: [.98, 1.30] },
    prep: 'De pie, brazos cruzados sobre el pecho.', previa: P.cruzada,
    voz: 'Giros. De pie, cruzá los brazos sobre el pecho. La cadera queda mirando adelante.',
    zonas: [{ cara: 'atras', pts: simetrico([[0, .60], [.05, .58], [.10, .52], [.125, .45], [.10, .37], [.055, .29], [0, .24]]) }],
    resp: ocho(P.cruzada, P.girada, ['Volvé al centro', 'Girá a la {lada}'], ['Inhalá, y volvé al centro.', 'Exhalá, y girá a la {lada}.'], { exh: [porElCostado] },
      { alterna: true, ojo: { 0: { tIn: 'Crecé hacia arriba', vIn: 'Inhalá, y crecé hacia arriba.' }, 2: { tEx: 'A la {lada}, con la cadera quieta', vEx: 'Exhalá, con la cadera quieta.' } } }),
  },
  {
    id: 'g-bisagra', nombre: 'Bisagra', grupo: 'Cadera', trabaja: 'Despierta los glúteos y la parte de atrás de los muslos', brilla: 'inhala',
    vista: { giro: -98, alto: 8, mira: [0, .90, .06], campo: [1.34, 2.04] },
    prep: 'De pie, manos en la cintura y rodillas flojas.', previa: P.enCintura,
    voz: 'Bisagra. De pie, con las manos en la cintura y las rodillas flojas.',
    zonas: dosLados('atras', [[.02, .06], [.09, .09], [.17, .07], [.215, -.02], [.205, -.20], [.190, -.36], [.140, -.38], [.085, -.35], [.065, -.18], [.03, -.08]]),
    resp: ocho(P.bisagra, P.enCintura, ['Llevá la cola atrás, con la espalda larga', 'Subí y apretá los glúteos'], ['Inhalá, y llevá la cola atrás.', 'Exhalá, y apretá los glúteos.'], { inh: [[[-.24, .92, .02], [-.24, .86, -.28]]], exh: ['cabeza'] }, { ojo: { 2: { tIn: 'Cola atrás, rodillas apenas flojas' } } }),
  },
  {
    id: 'g-paso', nombre: 'Paso atrás', grupo: 'Piernas', trabaja: 'Abre el frente de la cadera', alterna: true, brilla: 'inhala',
    vista: { giro: -50, alto: 9, mira: [0, .88, -.20], campo: [1.40, 2.02] },
    prep: 'De pie, manos en la cintura. Una pierna por vez.', previa: P.enCintura,
    voz: 'Paso atrás. De pie, con las manos en la cintura. Vas a ir una pierna por vez.',
    caminos: [[P.enCintura, P.pasoLargo, { pieD: [[.30, [-.110, .150, -.20]], [.70, [-.106, .185, -.55]]] }]],
    zonas: [{ cara: 'frente', pts: [[-.035, .085], [-.095, .10], [-.150, .075], [-.180, -.02], [-.185, -.16], [-.165, -.29], [-.115, -.31], [-.085, -.18], [-.055, -.06]] }],
    resp: ocho(P.pasoLargo, P.enCintura, ['Pie {lado} atrás, y bajá apenas', 'Empujá el piso y volvé'], ['Inhalá, pie {lado} atrás.', 'Exhalá, y volvé.'], { inh: ['pieD'], exh: ['pieD'] }, { alterna: true, ojo: { 2: { tIn: 'Pie {lado} atrás, glúteo firme' }, 3: { tIn: 'Pie {lado} atrás, glúteo firme' } } }),
  },
  {
    id: 'g-sentadilla', nombre: 'Sentadilla', grupo: 'Piernas', trabaja: 'Prepara rodillas, muslos y glúteos', brilla: 'exhala',
    vista: { giro: 40, alto: 9, mira: [0, .89, .02], campo: [1.20, 2.00] },
    prep: 'Pies apenas abiertos. Bajá solo hasta donde esté cómodo.', previa: P.piesAnchos,
    voz: 'Sentadilla. Abrí los pies un poco más que la cadera. Bajá solo hasta donde esté cómodo.',
    zonas: dosLados('frente', [[.04, -.05], [.09, .01], [.160, .00], [.200, -.10], [.200, -.26], [.165, -.36], [.100, -.36], [.070, -.22]]),
    resp: ocho(P.sentadilla, P.piesAnchos, ['Bajá, como a una silla', 'Subí empujando el piso'], ['Inhalá, bajá como a una silla.', 'Exhalá, y empujá el piso.'], { inh: [[[-.34, .98, -.10], [-.34, .62, -.30]]], exh: ['cabeza'] }, { ojo: { 2: { tIn: 'Rodillas hacia las puntas de los pies' } } }),
  },
].map(m => ({ lados: false, ...m, ritmo: RITMO }));
