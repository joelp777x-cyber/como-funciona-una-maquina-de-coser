// maquina.ts — la máquina de coser como geometría 2D en SVG.
// Se dibuja desde cero en cada fotograma: nada de estado, nada aleatorio.
//
// El hecho que contamos: la puntada no la hace la aguja. La aguja solo perfora;
// un gancho giratorio, escondido debajo de la placa, atrapa la lazada y la pasa
// alrededor de la canilla. Los dos hilos se cruzan dentro de la tela.

import {Cam, COL, Resalte, V3, crearLienzo, grados} from './kit';

export type Armado = {
  tapa: number; // 1 = la carcasa sube y se va
  placa: number; // 1 = la placa se abre en dos
  corte: number; // 1 = la tela se abre para ver el nudo
  dientes: number; // 1 = los dientes de arrastre se ven
};

// Segundos que tarda una puntada completa.
export const T_PUNTADA = 1.25;

// La aguja y el gancho, en fase: la aguja baja, toca la tela y sube una vez
// por puntada, mientras el gancho da una vuelta entera.
export function animacion(t: number) {
  const fase = (t / T_PUNTADA) % 1;
  const abajo = Math.sin(Math.PI * fase); // 0 arriba, 1 abajo, 0 arriba
  const gancho = 2 * Math.PI * fase; // una vuelta por puntada
  const tela = 1.1 * (t / T_PUNTADA); // la tela avanza: una puntada por vuelta
  return {fase, abajo, gancho, tela};
}

const AGUJA_X = -2;
const AGUJA_Z = 0;
const TELA_Y = 6.2;

export function dibujo(cam: Cam, ex: Armado, hl: Resalte, t: number): string {
  const L = crearLienzo(cam);
  const {fase, abajo, gancho, tela} = animacion(t);

  const tapa = 78 * ex.tapa; // la carcasa se va hacia arriba
  const abre = 26 * ex.placa;
  const corta = 14 * ex.corte;

  /* ── la mesa ─────────────────────────────────────────────────────────── */
  L.caja([0, 1, 0], [64, 2, 26], COL.mesa);
  L.box([0, 2, 0], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [58, 0.5, 22], COL.metal2);

  /* ── la placa, que se abre para dejar ver el gancho ───────────────────── */
  L.caja([-16 - abre, 4.2, 0], [24, 0.8, 20], COL.metal);
  L.caja([16 + abre, 4.2, 0], [24, 0.8, 20], COL.metal);

  /* ── la tela, que avanza una puntada por vuelta ───────────────────────── */
  L.resaltar(hl === 'tela' ? 'tela' : null);
  const tx = tela % 8;
  L.caja([-24 + tx * 0.9, TELA_Y + corta * 0, 0], [26, 1.2, 18 - corta * 2], COL.tela);
  L.caja([-24 + tx * 0.9, TELA_Y, corta * 6 + 0.2], [24, 1, 0.4], COL.punto);
  L.resaltar(null);
  // las dos puntadas ya cosidas, cada vez más atrás
  for (let k = 1; k < 4; k++) {
    L.caja([-24 + tx * 0.9 - k * 3.4, TELA_Y + 0.7, 0], [1.4, 0.5, 5], COL.punto);
  }

  /* ── el gancho, debajo de la placa: una vuelta por puntada ────────────── */
  L.resaltar(hl === 'gancho' ? 'gancho' : null);
  L.cylY(AGUJA_X, AGUJA_Z, 5.4, -5.6, -4.2, COL.metal2, 18);
  // la punta del gancho, que es la que atrapa la lazada
  for (let k = 0; k < 7; k++) {
    const a = gancho + k * 0.20;
    const r = 5.0;
    L.box(
      [AGUJA_X + r * Math.sin(a), -2.6, AGUJA_Z + r * Math.cos(a)],
      [[Math.cos(a), 0, -Math.sin(a)], [0, 1, 0], [Math.sin(a), 0, Math.cos(a)]],
      [1.5, 2.0, 0.9],
      k === 6 ? COL.laton : COL.metal,
    );
  }
  L.resaltar(hl === 'canilla' ? 'canilla' : null);
  L.cylY(AGUJA_X, AGUJA_Z, 4.0, -5.4, -4.0, COL.laton, 16);
  L.cylY(AGUJA_X, AGUJA_Z, 2.6, -4.6, -2.4, COL.canilla, 14);
  L.resaltar(null);

  /* ── los dientes de arrastre: suben, avanzan, bajan y vuelven ──────────── */
  L.resaltar(hl === 'dientes' ? 'dientes' : null);
  for (let k = 0; k < 4; k++) {
    const ciclo = (fase + k * 0.25) % 1;
    const sube = Math.max(0, Math.sin(2 * Math.PI * ciclo));
    const corre = Math.cos(2 * Math.PI * ciclo);
    L.caja(
      [AGUJA_X - 6 + k * 3.2, 3.2 + sube * 1.2, corre * 1.4],
      [0.7, 0.9 + sube * 0.8, 1.2],
      COL.metal2,
    );
  }
  L.resaltar(null);

  /* ── la carcasa: columna, brazo y cabezal. Se van en el paso 2 ─────────── */
  L.resaltar(hl === 'tapa' ? 'tapa' : null);
  L.caja([44, 28 + tapa, 0], [10, 24, 14], COL.carcasa);
  L.caja([16, 54 + tapa, 0], [34, 5, 10], COL.carcasa2);
  L.caja([-8, 36 + tapa, 0], [10, 14, 10], COL.carcasa);
  L.caja([-8, 22 + tapa, 0], [6, 6, 8], COL.carcasa2);
  L.resaltar(null);

  /* ── la rueda de mano: gira una vuelta por puntada ────────────────────── */
  L.cylX(44, 0, 58, 61, 13, COL.metal, 18);
  for (let k = 0; k < 4; k++) {
    const a = gancho + (k * Math.PI) / 2;
    L.box(
      [59.5, 44, 0],
      [[0, 1, 0], [0, 0, 1], [1, 0, 0]],
      [12 * Math.abs(Math.cos(a)) + 1, 1, 1],
      COL.laton,
    );
  }
  L.cylX(44, 0, 61, 63, 3, COL.laton, 12);

  /* ── el carrete de hilo, arriba ──────────────────────────────────────── */
  L.cylX(58, -12, 26, 34, 4, COL.canilla, 16);
  L.cylX(58, -12, 27, 33, 2, COL.hilo, 12);

  /* ── el hilo: carrete → tensor → palanca → aguja ────────────────────── */
  L.resaltar(hl === 'hilo' ? 'hilo' : null);
  const ojo: V3 = [AGUJA_X, 10 + abajo * 7, 0];
  L.beam([30, 62, -12], [10, 56 + tapa, -2], 0.5, 0.5, COL.hilo);
  L.beam([10, 56 + tapa, -2], [-6, 46 + tapa, 0], 0.5, 0.5, COL.hilo);
  L.beam([-6, 46 + tapa, 0], [-6, 30 + tapa, 0], 0.5, 0.5, COL.hilo);
  L.beam([-6, 30 + tapa, 0], ojo, 0.5, 0.5, COL.hilo);
  // la lazada: el hilo baja de la aguja y el gancho la arrastra
  if (fase > 0.45) {
    const largo = Math.min(1, (fase - 0.45) / 0.35);
    for (let k = 0; k < 6; k++) {
      const a = gancho - 1.8 + (largo * 3.0 * k) / 6;
      const p: V3 = [AGUJA_X + 4.6 * Math.sin(a), -2.6 + 0.0, 4.6 * Math.cos(a)];
      L.beam(ojo, p, 0.45, 0.45, COL.hilo);
    }
  }
  L.resaltar(null);

  /* ── la aguja y su barra ─────────────────────────────────────────────── */
  L.resaltar(hl === 'aguja' ? 'aguja' : null);
  L.box([AGUJA_X, 34 + tapa, 0], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [1.4, 14, 1.4], COL.metal2);
  L.beam([AGUJA_X, 20 + abajo * 7, 0], [AGUJA_X, 8 + abajo * 7, 0], 1.1, 1.1, COL.aguja);
  // el ojo de la aguja, por donde pasa el hilo
  L.box([AGUJA_X, 12 + abajo * 7, 0], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [1.3, 1.0, 0.4], COL.hilo);
  L.resaltar(null);

  /* ── el pie prénsatela, que sujeta la tela ───────────────────────────── */
  L.caja([AGUJA_X - 1, 9 + abajo * 3, 0], [6, 0.7, 4], COL.metal2);
  L.caja([AGUJA_X - 3.6, 6.6 + abajo * 3, 0], [0.8, 4, 4], COL.metal2);

  /* ── el tensor, que le da tensión al hilo de arriba ───────────────────── */
  L.caja([10, 56 + tapa, -2], [3, 5, 3], COL.laton);
  L.caja([-6, 46 + tapa, 0], [2, 4, 2], COL.laton);

  return L.fin();
}

// Ángulos para las escenas: giro lento de la vista, sin cortes duros.
export const ESCALA_CAM = grados;
