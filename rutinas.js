// Las tres rutinas. La corta es el primero de cada grupo; la corta y la completa terminan con el cierre.
import { MOVIMIENTOS } from './movimientos.js';
import { GIMNASIO } from './gimnasio.js';

export const GRUPOS = ['Arriba', 'Espalda', 'Cadera', 'Piernas'];
export const TODOS = [...MOVIMIENTOS, ...GIMNASIO];
export const RUTINAS = {
  corta: { nombre: 'Corta', movs: MOVIMIENTOS.filter((m, i) => !m.grupo || MOVIMIENTOS.findIndex(x => x.grupo === m.grupo) === i), fin: 'fin', despedida: 'Que tengas un lindo día.' },
  completa: { nombre: 'Completa', movs: MOVIMIENTOS, fin: 'fin', despedida: 'Que tengas un lindo día.' },
  gimnasio: { nombre: 'Gimnasio', movs: GIMNASIO, fin: 'fin-gimnasio', despedida: 'Ya podés entrenar. Al terminar, la Corta te sirve para estirar.' },
};
