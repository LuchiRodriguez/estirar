// Los doce movimientos y el cierre: qué se hace en cada respiración, desde dónde se mira, qué zona trabaja y qué se dice.
// {lado}, {lada}, {otro} y {otra} se cambian por derecho/derecha, izquierdo/izquierda.
import * as P from './poses.js';

// Una respiración: a qué pose va al inhalar y al exhalar, qué se lee, qué dice Elena y qué flechas muestra.
const R = (inh, exh, tIn, tEx, vIn = 'Inhalá.', vEx = 'Exhalá.', flechas = {}) => ({ inh, exh, tIn, tEx, vIn: vIn || 'Inhalá.', vEx: vEx || 'Exhalá.', flechas });
const QUEDATE = ['Quedate ahí', 'Quedate ahí. Inhalá.'], ULTIMA = ['La última. Inhalá.', 'Y exhalá.'];
const espejo = pts => pts.map(([x, y]) => [-x, y]);
const simetrico = pts => [...pts, ...espejo(pts.filter(q => q[0])).reverse()]; // se escribe la mitad izquierda, del centro al centro
const dosLados = (cara, pts) => [{ cara, pts }, { cara, pts: espejo(pts) }];

// Las zonas se dibujan sobre el cuerpo de pie, visto de atrás o de frente: metros desde la cadera, +x es la izquierda.
export const MOVIMIENTOS = [
  // ---- Arriba, de pie ----
  {
    id: 'angeles', nombre: 'Ángeles', grupo: 'Arriba', trabaja: 'Fortalece entre los omóplatos', lados: false, brilla: 'exhala',
    vista: { giro: 196, alto: 8, mira: [0, 1.06, 0], campo: [1.12, 2.08] },
    prep: 'De pie, rodillas flojas y codos doblados a los costados.', previa: P.codosAbajo,
    voz: 'Ángeles. Parate con las rodillas flojas, y doblá los codos a los costados, con las manos hacia arriba.',
    zonas: [{ cara: 'atras', pts: simetrico([[0, .555], [.05, .53], [.085, .49], [.105, .44], [.085, .39], [.045, .33], [0, .25]]) }],
    resp: [
      R(P.brazosArriba, P.codosAbajo, 'Subí los brazos', 'Bajá los codos y juntá los omóplatos', 'Inhalá, y subí los brazos.', 'Exhalá, bajá los codos, y juntá los omóplatos.', { inh: ['manoI', 'manoD'], exh: ['codoI', 'codoD'] }),
      R(P.brazosArriba, P.codosAbajo, 'Subí', 'Bajá, hombros lejos de las orejas', '', 'Exhalá, con los hombros lejos de las orejas.', { inh: ['manoI', 'manoD'], exh: ['codoI', 'codoD'] }),
      R(P.brazosArriba, P.codosAbajo, 'Subí', 'Bajá y juntá los omóplatos', '', '', { inh: ['manoI', 'manoD'], exh: ['codoI', 'codoD'] }),
      R(P.brazosArriba, P.codosAbajo, 'Subí', 'Bajá y juntá los omóplatos', '', '', { inh: ['manoI', 'manoD'], exh: ['codoI', 'codoD'] }),
      R(P.brazosArriba, P.codosAbajo, 'La última: subí', 'Bajá y juntá los omóplatos', ...ULTIMA, { inh: ['manoI', 'manoD'], exh: ['codoI', 'codoD'] }),
    ],
  },
  {
    id: 'cuello', nombre: 'Cuello', grupo: 'Arriba', trabaja: 'Estira el costado del cuello', lados: true, brilla: 'sostiene',
    vista: { giro: 200, alto: 8, mira: [0, 1.34, 0], campo: [.86, .98] },
    prep: 'De pie, brazos sueltos. Sin usar las manos y sin llegar al dolor.', previa: P.dePie,
    voz: 'Cuello. Quedate de pie, con los brazos sueltos. Va sin usar las manos, y sin llegar al dolor.',
    zonas: [
      { cara: 'atras', pts: [[.012, .655], [.055, .655], [.066, .60], [.165, .515], [.150, .475], [.075, .47], [.012, .50]] },
      { cara: 'frente', pts: [[.030, .650], [.060, .60], [.150, .515], [.095, .505], [.045, .555]] },
    ],
    resp: [
      R(P.mentonAtras, P.oreja, 'Llevá el mentón hacia atrás', 'Oreja {lada} hacia el hombro', 'Inhalá, y llevá el mentón hacia atrás.', 'Exhalá, y llevá la oreja {lada} hacia el hombro.', { exh: ['cabeza'] }),
      R(P.orejaAire, P.oreja, 'Alargá la nuca', 'Dejá caer el otro hombro', 'Inhalá, y alargá la nuca.', 'Exhalá, y dejá caer el otro hombro.', { exh: [[[.30, 1.42, 0], [.30, 1.20, 0]]] }),
      R(P.orejaAire, P.oreja, QUEDATE[0], 'Sin subir los hombros', QUEDATE[1], 'Exhalá, sin subir los hombros.', { exh: [[[.30, 1.42, 0], [.30, 1.20, 0]]] }),
      R(P.orejaAire, P.oreja, 'Quedate ahí', 'Soltá un poco más'),
      R(P.orejaAire, P.oreja, 'La última', 'Soltá un poco más', ...ULTIMA),
    ],
  },
  {
    id: 'pecho', nombre: 'Pecho y brazos', grupo: 'Arriba', trabaja: 'Abre el pecho y el frente de los hombros', lados: false, brilla: 'sostiene',
    vista: { giro: 52, alto: 8, mira: [0, 1.17, -.03], campo: [.95, 1.30] },
    prep: 'De pie, manos entrelazadas atrás y codos flojos.', previa: P.manosAtras,
    voz: 'Pecho y brazos. De pie, entrelazá las manos detrás de la espalda, con los codos flojos.',
    zonas: dosLados('frente', [[.012, .475], [.06, .505], [.13, .505], [.185, .475], [.195, .42], [.150, .385], [.09, .345], [.03, .355], [.012, .39]]),
    resp: [
      R(P.pechoAire, P.pechoAbierto, 'Abrí el pecho', 'Alejá las manos de la espalda', 'Inhalá, y abrí el pecho.', 'Exhalá, y alejá las manos de la espalda.', { exh: [[[0, .93, -.24], [0, 1.00, -.46]]] }),
      R(P.pechoAire, P.pechoAbierto, QUEDATE[0], 'Sin arquear la cintura', QUEDATE[1], 'Exhalá, sin arquear la cintura.', { exh: [[[0, .93, -.24], [0, 1.00, -.46]]] }),
      R(P.pechoAire, P.pechoAbierto, 'Quedate ahí', 'Hombros lejos de las orejas', '', 'Exhalá, con los hombros lejos de las orejas.'),
      R(P.pechoAire, P.pechoAbierto, 'Quedate ahí', 'Alejá un poco más las manos', '', '', { exh: [[[0, .93, -.24], [0, 1.00, -.46]]] }),
      R(P.pechoAire, P.pechoAbierto, 'La última', 'Alejá un poco más las manos', ...ULTIMA, { exh: [[[0, .93, -.24], [0, 1.00, -.46]]] }),
    ],
  },
  // ---- Espalda, en cuatro patas ----
  {
    id: 'hilo', nombre: 'Hilo de aguja', grupo: 'Espalda', trabaja: 'Gira y estira la espalda alta', lados: true, brilla: 'sostiene',
    vista: { giro: -27, alto: 16, mira: [.03, .50, .12], campo: [1.32, 1.55] },
    quieta: { alto: 19, mira: [.05, .29, .14], campo: [1.22, 1.20] }, // mientras sostiene, la cámara se acerca
    prep: 'En cuatro patas: manos bajo los hombros, rodillas bajo la cadera.', previa: P.cuatro,
    voz: 'Hilo de aguja. Ponete en cuatro patas, con las manos debajo de los hombros, y las rodillas debajo de la cadera.',
    // la mano no atraviesa el cuerpo: abre por el costado y entra por abajo del pecho
    caminos: [
      [P.cuatro, P.abierto, { manoD: [[.28, [-.42, .22, .37]], [.62, [-.58, .74, .35]]] }],
      [P.abierto, P.enhebrado, { manoD: [[.22, [-.52, .74, .30]], [.42, [-.42, .27, .13]], [.56, [-.17, .10, .095]], [.72, [.12, .065, .125]]] }],
    ],
    // entre la columna y el omóplato del lado que pasa por abajo, y la parte de atrás de ese hombro
    zonas: [{ cara: 'atras', pts: [[-.004, .565], [-.004, .30], [-.045, .345], [-.085, .385], [-.118, .425], [-.150, .455], [-.168, .478], [-.150, .515], [-.112, .60], [-.030, .60]] }],
    resp: [
      R(P.abierto, P.enhebrado, 'Abrí el brazo {lado} hacia el cielo', 'Pasalo por debajo del pecho', 'Inhalá, y abrí el brazo {lado} hacia el cielo.', 'Exhalá, y pasalo por debajo del pecho, despacio.', { inh: ['manoD'], exh: ['manoD'] }),
      R(P.enhebradoAire, P.enhebrado, QUEDATE[0], 'Dejá caer el hombro', QUEDATE[1], 'Exhalá, y dejá caer el hombro.', { exh: [[[-.17, .37, .30], [-.17, .11, .30]]] }),
      R(P.enhebradoAire, P.enhebrado, 'Quedate ahí', 'Sin cargar peso en el cuello', '', 'Exhalá, sin cargar peso en el cuello.', { exh: [[[-.17, .37, .30], [-.17, .11, .30]]] }),
      R(P.enhebradoAire, P.enhebrado, 'Quedate ahí', 'Soltá el hombro', '', '', { exh: [[[-.17, .37, .30], [-.17, .11, .30]]] }),
      R(P.enhebradoAire, P.enhebrado, 'La última', 'Soltá el hombro', ...ULTIMA, { exh: [[[-.17, .37, .30], [-.17, .11, .30]]] }),
    ],
  },
  {
    id: 'gato', nombre: 'Gato y vaca', grupo: 'Espalda', trabaja: 'Mueve toda la columna', lados: false, brilla: 'exhala',
    vista: { giro: -52, alto: 20, mira: [0, .33, .12], campo: [1.32, 1.25] },
    prep: 'En cuatro patas: manos bajo los hombros, rodillas bajo la cadera.', previa: P.cuatro,
    voz: 'Gato y vaca. En cuatro patas, vas a mover toda la espalda al ritmo de la respiración.',
    zonas: [{ cara: 'atras', pts: simetrico([[0, .56], [.035, .54], [.05, .45], [.052, .30], [.055, .18], [.04, .11], [0, .10]]) }],
    resp: [
      R(P.vaca, P.gato, 'Bajá la panza y mirá adelante', 'Redondeá la espalda', 'Inhalá, bajá la panza, y mirá adelante.', 'Exhalá, y redondeá la espalda.', { inh: [[[0, .80, .22], [0, .62, .22]]], exh: [[[0, .62, .22], [0, .82, .22]]] }),
      R(P.vaca, P.gato, 'Abrí el pecho', 'Empujá el piso con las manos', 'Inhalá, y abrí el pecho.', 'Exhalá, y empujá el piso con las manos.', { inh: [[[0, .80, .22], [0, .62, .22]]], exh: [[[0, .62, .22], [0, .82, .22]]] }),
      R(P.vaca, P.gato, 'Bajá la panza', 'Redondeá la espalda', '', '', { inh: [[[0, .80, .22], [0, .62, .22]]], exh: [[[0, .62, .22], [0, .82, .22]]] }),
      R(P.vaca, P.gato, 'Bajá la panza', 'Redondeá la espalda', '', '', { inh: [[[0, .80, .22], [0, .62, .22]]], exh: [[[0, .62, .22], [0, .82, .22]]] }),
      R(P.vaca, P.gato, 'La última: bajá la panza', 'Redondeá la espalda', ...ULTIMA, { inh: [[[0, .80, .22], [0, .62, .22]]], exh: [[[0, .62, .22], [0, .82, .22]]] }),
    ],
  },
  {
    id: 'nino', nombre: 'Postura del niño', grupo: 'Espalda', trabaja: 'Alarga la espalda y los costados', lados: false, brilla: 'sostiene',
    vista: { giro: -52, alto: 20, mira: [0, .12, .11], campo: [1.36, .95] },
    prep: 'Cola a los talones, brazos adelante y frente apoyada.', previa: P.nino,
    voz: 'Postura del niño. Llevá la cola a los talones, los brazos adelante, y apoyá la frente.',
    zonas: dosLados('atras', [[.012, .12], [.075, .115], [.120, .20], [.150, .32], [.165, .42], [.115, .41], [.06, .30], [.012, .22]]),
    resp: [
      R(P.ninoAire, P.nino, 'Llevá el aire a la espalda', 'Cola hacia los talones', 'Inhalá, y llevá el aire a la espalda.', 'Exhalá, y llevá la cola a los talones.', { exh: [[[0, .42, -.08], [0, .40, -.38]]] }),
      R(P.ninoAire, P.nino, QUEDATE[0], 'Alargá los brazos', QUEDATE[1], 'Exhalá, y alargá los brazos.', { exh: [[[0, .32, .38], [0, .20, .70]]] }),
      R(P.ninoAire, P.nino, 'Quedate ahí', 'Soltá el peso de la cabeza', '', 'Exhalá, y soltá el peso de la cabeza.'),
      R(P.ninoAire, P.nino, 'Aire a la espalda', 'Cola hacia los talones', '', '', { exh: [[[0, .42, -.08], [0, .40, -.38]]] }),
      R(P.ninoAire, P.nino, 'La última', 'Soltá todo el peso', ...ULTIMA),
    ],
  },
  // ---- Cadera, en el piso ----
  {
    id: 'gluteo', nombre: 'Glúteo', grupo: 'Cadera', trabaja: 'Estira el glúteo', lados: true, brilla: 'sostiene',
    vista: { giro: -42, alto: 14, mira: [.02, .25, -.04], campo: [1.12, 1.05] },
    prep: 'Boca arriba, tobillo {lado} sobre la rodilla {otra}. Agarrá ese muslo por atrás.', previa: P.cuatroPiernas,
    voz: 'Glúteo. Acostate boca arriba, cruzá el tobillo derecho sobre la rodilla izquierda, y agarrá ese muslo por atrás.',
    zonas: [{ cara: 'atras', pts: [[-.012, .070], [-.07, .095], [-.140, .085], [-.215, .03], [-.225, -.08], [-.190, -.135], [-.100, -.130], [-.05, -.11], [-.012, -.06]] }],
    resp: [
      R(P.cuatroPiernas, P.cuatroPiernasCerca, 'Espalda y cabeza apoyadas', 'Acercá la pierna al pecho', 'Inhalá, con la espalda apoyada.', 'Exhalá, y acercá la pierna al pecho.', { exh: [[[.10, .60, .22], [.10, .57, -.12]]] }),
      R(P.cuatroPiernas, P.cuatroPiernasCerca, 'Aflojá apenas', 'Alejá la rodilla {lada}', 'Inhalá, y aflojá apenas.', 'Exhalá, y alejá la rodilla {lada}.'),
      R(P.cuatroPiernas, P.cuatroPiernasCerca, 'Aflojá apenas', 'Hombros sueltos', '', 'Exhalá, con los hombros sueltos.', { exh: [[[.10, .60, .22], [.10, .57, -.12]]] }),
      R(P.cuatroPiernas, P.cuatroPiernasCerca, 'Aflojá apenas', 'Acercá la pierna al pecho', '', '', { exh: [[[.10, .60, .22], [.10, .57, -.12]]] }),
      R(P.cuatroPiernas, P.cuatroPiernasCerca, 'La última', 'Acercá la pierna al pecho', ...ULTIMA, { exh: [[[.10, .60, .22], [.10, .57, -.12]]] }),
    ],
  },
  {
    id: 'mariposa', nombre: 'Mariposa', grupo: 'Cadera', trabaja: 'Estira la parte interna de los muslos', lados: false, brilla: 'sostiene',
    vista: { giro: 28, alto: 18, mira: [0, .43, .02], campo: [1.05, 1.24] },
    prep: 'Sentada, plantas de los pies juntas y rodillas a los costados.', previa: P.mariposa,
    voz: 'Mariposa. Sentate, juntá las plantas de los pies, y dejá caer las rodillas a los costados.',
    zonas: [...dosLados('frente', [[.012, -.02], [.055, -.035], [.085, -.12], [.105, -.24], [.120, -.34], [.080, -.34], [.050, -.22], [.012, -.08]]), ...dosLados('atras', [[.012, -.06], [.05, -.10], [.075, -.22], [.10, -.34], [.07, -.34], [.012, -.12]])],
    resp: [
      R(P.mariposa, P.mariposaAdelante, 'Crecé con la espalda', 'Inclinate desde la cadera', 'Inhalá, y crecé con la espalda.', 'Exhalá, e inclinate desde la cadera.', { inh: [[[-.27, .72, -.05], [-.27, .92, -.05]]], exh: ['cabeza'] }),
      R(P.mariposaAire, P.mariposaAdelante, 'Alargá la espalda', 'Soltá las rodillas', 'Inhalá, y alargá la espalda.', 'Exhalá, y soltá las rodillas.', { exh: [[[.42, .40, .08], [.42, .22, .08]], [[-.42, .40, .08], [-.42, .22, .08]]] }),
      R(P.mariposaAire, P.mariposaAdelante, 'Quedate ahí', 'Con la espalda larga', '', 'Exhalá, con la espalda larga.'),
      R(P.mariposaAire, P.mariposaAdelante, 'Quedate ahí', 'Soltá las rodillas', '', '', { exh: [[[.42, .40, .08], [.42, .22, .08]], [[-.42, .40, .08], [-.42, .22, .08]]] }),
      R(P.mariposaAire, P.mariposaAdelante, 'La última', 'Soltá las rodillas', ...ULTIMA),
    ],
  },
  {
    id: 'superman', nombre: 'Superman suave', grupo: 'Cadera', trabaja: 'Fortalece la espalda y los glúteos', lados: false, brilla: 'inhala',
    vista: { giro: -48, alto: 18, mira: [0, .16, .01], campo: [1.86, 1.05] },
    prep: 'Boca abajo, brazos adelante y frente apoyada.', previa: P.bocaAbajo,
    voz: 'Superman suave. Acostate boca abajo, con los brazos adelante y la frente apoyada.',
    zonas: [{ cara: 'atras', pts: simetrico([[0, .44], [.045, .43], [.055, .30], [.058, .16], [.09, .085], [.150, .05], [.165, -.03], [.12, -.09], [.02, -.08], [0, -.03]]) }],
    resp: [
      R(P.superman, P.bocaAbajo, 'Subí apenas brazos y piernas', 'Bajá despacio', 'Inhalá, y subí apenas brazos y piernas.', 'Exhalá, y bajá despacio.', { inh: ['manoI', 'manoD', 'pieI', 'pieD'] }),
      R(P.superman, P.bocaAbajo, 'Mirada al piso, nuca larga', 'Bajá despacio', 'Inhalá, con la mirada al piso.', '', { inh: ['manoI', 'manoD', 'pieI', 'pieD'] }),
      R(P.superman, P.bocaAbajo, 'Subí apenas', 'Bajá despacio', '', '', { inh: ['manoI', 'manoD', 'pieI', 'pieD'] }),
      R(P.superman, P.bocaAbajo, 'Subí apenas', 'Bajá despacio', '', '', { inh: ['manoI', 'manoD', 'pieI', 'pieD'] }),
      R(P.superman, P.bocaAbajo, 'La última: subí', 'Bajá y soltá todo', ...ULTIMA, { inh: ['manoI', 'manoD', 'pieI', 'pieD'] }),
    ],
  },
  // ---- Piernas, en estocada ----
  {
    id: 'cadera', nombre: 'Frente de la cadera', grupo: 'Piernas', trabaja: 'Estira el frente de la cadera', lados: true, brilla: 'sostiene',
    vista: { giro: -58, alto: 10, mira: [0, .55, -.02], campo: [1.25, 1.35] },
    prep: 'Rodilla {lada} al piso, y el otro pie adelante.', previa: P.estocada,
    voz: 'Frente de la cadera. Apoyá la rodilla derecha en el piso, y llevá el pie izquierdo adelante.',
    zonas: [{ cara: 'frente', pts: [[-.035, .085], [-.095, .10], [-.150, .075], [-.180, -.02], [-.185, -.16], [-.165, -.29], [-.115, -.31], [-.085, -.18], [-.055, -.06]] }],
    resp: [
      R(P.estocada, P.caderaAdelante, 'Alargá la espalda', 'Apretá el glúteo y llevá la cadera adelante', 'Inhalá, y alargá la espalda.', 'Exhalá, apretá el glúteo, y llevá la cadera adelante.', { exh: [[[-.24, .47, -.22], [-.24, .43, .06]]] }),
      R(P.caderaAire, P.caderaAdelante, 'Aflojá apenas', 'Adelante, sin arquear la espalda', 'Inhalá, y aflojá apenas.', 'Exhalá, adelante, sin arquear la espalda.', { exh: [[[-.24, .47, -.22], [-.24, .43, .06]]] }),
      R(P.caderaAire, P.caderaAdelante, 'Aflojá apenas', 'Glúteo firme, cadera adelante', '', '', { exh: [[[-.24, .47, -.22], [-.24, .43, .06]]] }),
      R(P.caderaAire, P.caderaAdelante, 'Aflojá apenas', 'Glúteo firme, cadera adelante', '', '', { exh: [[[-.24, .47, -.22], [-.24, .43, .06]]] }),
      R(P.caderaAire, P.caderaAdelante, 'La última', 'Glúteo firme, cadera adelante', ...ULTIMA, { exh: [[[-.24, .47, -.22], [-.24, .43, .06]]] }),
    ],
  },
  {
    id: 'isquios', nombre: 'Isquios', grupo: 'Piernas', trabaja: 'Estira la parte de atrás del muslo', lados: true, brilla: 'sostiene',
    vista: { giro: -98, alto: 5, mira: [0, .47, .05], campo: [1.46, 1.25] },
    prep: 'Rodilla {otra} al piso, pierna {lada} estirada adelante, talón apoyado.', previa: P.piernaAdelante,
    voz: 'Isquios. Con la rodilla izquierda en el piso, estirá la pierna derecha adelante, y apoyá el talón.',
    zonas: [{ cara: 'atras', pts: [[-.055, -.10], [-.110, -.095], [-.185, -.10], [-.205, -.22], [-.200, -.36], [-.150, -.39], [-.100, -.37], [-.070, -.22]] }],
    resp: [
      R(P.piernaAdelante, P.caderaAtras, 'Alargá la espalda', 'Llevá la cadera atrás', 'Inhalá, y alargá la espalda.', 'Exhalá, y llevá la cadera atrás.', { exh: [[[-.22, .62, -.10], [-.22, .56, -.38]]] }),
      R(P.caderaAtrasAire, P.caderaAtras, QUEDATE[0], 'La punta del pie hacia vos', QUEDATE[1], 'Exhalá, con la punta del pie hacia vos.', { exh: [[[-.105, .34, .72], [-.105, .30, .50]]] }),
      R(P.caderaAtrasAire, P.caderaAtras, 'Quedate ahí', 'Con la espalda larga', '', 'Exhalá, con la espalda larga.'),
      R(P.caderaAtrasAire, P.caderaAtras, 'Alargá la espalda', 'Llevá la cadera atrás', '', '', { exh: [[[-.22, .62, -.10], [-.22, .56, -.38]]] }),
      R(P.caderaAtrasAire, P.caderaAtras, 'La última', 'Llevá la cadera atrás', ...ULTIMA, { exh: [[[-.22, .62, -.10], [-.22, .56, -.38]]] }),
    ],
  },
  {
    id: 'gemelos', nombre: 'Gemelos', grupo: 'Piernas', trabaja: 'Estira la pantorrilla', lados: true, brilla: 'sostiene',
    vista: { giro: -118, alto: 8, mira: [0, .80, .0], campo: [1.12, 1.80] },
    prep: 'De pie, pierna {lada} un paso atrás, talón al piso.', previa: P.pasoAtras,
    voz: 'Gemelos. De pie, llevá la pierna derecha un paso atrás, y apoyá el talón en el piso.',
    zonas: [{ cara: 'atras', pts: [[-.105, -.42], [-.150, -.415], [-.215, -.42], [-.225, -.53], [-.210, -.64], [-.190, -.73], [-.150, -.73], [-.125, -.62], [-.105, -.52]] }],
    resp: [
      R(P.pasoAtras, P.talonAlPiso, 'Estirá la rodilla de atrás', 'Llevá la cadera adelante', 'Inhalá, y estirá la rodilla de atrás.', 'Exhalá, y llevá la cadera adelante.', { exh: [[[-.26, .88, -.18], [-.26, .84, .12]]] }),
      R(P.talonAire, P.talonAlPiso, QUEDATE[0], 'Empujá el piso con el talón', QUEDATE[1], 'Exhalá, y empujá el piso con el talón.', { exh: [[[-.25, .30, -.40], [-.25, .06, -.40]]] }),
      R(P.talonAire, P.talonAlPiso, 'Quedate ahí', 'Las dos puntas hacia adelante', '', 'Exhalá, con las puntas de los pies hacia adelante.'),
      R(P.talonAire, P.talonAlPiso, 'Quedate ahí', 'Empujá el piso con el talón', '', '', { exh: [[[-.25, .30, -.40], [-.25, .06, -.40]]] }),
      R(P.talonAire, P.talonAlPiso, 'La última', 'Empujá el piso con el talón', ...ULTIMA, { exh: [[[-.25, .30, -.40], [-.25, .06, -.40]]] }),
    ],
  },
  // ---- Cierre ----
  {
    id: 'cierre', nombre: 'Cierre', grupo: null, trabaja: 'Abre el frente del cuerpo', lados: false, brilla: 'exhala',
    vista: { giro: 58, alto: 7, mira: [0, .96, 0], campo: [1.05, 2.08] },
    prep: 'De pie, manos en la cintura y rodillas flojas.', previa: P.enCintura,
    voz: 'Para terminar, parate con las manos en la cintura, y las rodillas flojas.',
    zonas: [{ cara: 'frente', pts: simetrico([[0, .33], [.05, .32], [.085, .22], [.095, .10], [.075, .03], [0, -.01]]) }],
    resp: [
      R(P.enCintura, P.pesoAtras, 'Crecé hacia arriba', 'Llevá el peso apenas atrás', 'Inhalá, y crecé hacia arriba.', 'Exhalá, y llevá el peso apenas atrás.', { inh: [[[0, 1.76, 0], [0, 1.92, 0]]], exh: ['cabeza'] }),
      R(P.enCintura, P.pesoAtras, 'La última: crecé', 'Abrí el frente del cuerpo', ...ULTIMA, { exh: ['cabeza'] }),
    ],
  },
];
export const GRUPOS = ['Arriba', 'Espalda', 'Cadera', 'Piernas'];
// La corta es el primero de cada grupo; las dos terminan con el cierre.
export const RUTINAS = {
  corta: MOVIMIENTOS.filter((m, i) => !m.grupo || MOVIMIENTOS.findIndex(x => x.grupo === m.grupo) === i),
  completa: MOVIMIENTOS,
};
