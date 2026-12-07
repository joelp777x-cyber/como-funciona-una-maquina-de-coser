// maquina.ts — la máquina de coser como geometría 2D en SVG.
// Se dibuja desde cero en cada fotograma: nada de estado, nada aleatorio.
//
// El hecho que contamos: la puntada no la hace la aguja. La aguja solo perfora;
// un gancho giratorio, escondido debajo de la placa, atrapa la lazada y la pasa
// alrededor de la canilla. Los dos hilos se cruzan adentro de la tela.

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

const X: V3 = [1, 0, 0];
const Y: V3 = [0, 1, 0];
const Z: V3 = [0, 0, 1];

type Lienzo = ReturnType<typeof crearLienzo>;

// Anillo de segmentos en plano XZ (aros, ruedas, poleas).
function aro(L: Lienzo, cx: number, cz: number, r: number, y: number, seg: number, col: V3, N = 16) {
  for (let k = 0; k < N; k++) {
    const a = (k / N) * Math.PI * 2;
    L.box(
      [cx + r * Math.sin(a), y, cz + r * Math.cos(a)],
      [[Math.cos(a), 0, -Math.sin(a)], Y, [Math.sin(a), 0, Math.cos(a)]],
      [seg, 1.2, 1.0],
      col,
    );
  }
}

export function dibujo(cam: Cam, ex: Armado, hl: Resalte, t: number): string {
  const L = crearLienzo(cam);
  const {fase, abajo, gancho, tela} = animacion(t);

  const tapa = 84 * ex.tapa; // la carcasa se va hacia arriba
  const abre = 30 * ex.placa; // la placa se abre
  const corta = 15 * ex.corte; // la tela se abre para ver el nudo
  const agujaY = abajo * 8; // recorrido de la aguja

  /* ── la mesa, con su sombra y sus patas ──────────────────────────────── */
  L.box([0, -1.6, 0], [X, Y, Z], [72, 0.4, 31], COL.sombra);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      L.cylY(sx * 27, sz * 11, 2.6, -6, 0.4, COL.goma, 12);
    }
  }
  L.box([0, 0.6, 0], [X, Y, Z], [70, 2.2, 30], COL.mesa);
  L.box([0, 3.4, 0], [X, Y, Z], [64, 1.0, 27], COL.mesa2);
  L.box([0, 4.1, 0], [X, Y, Z], [60, 0.3, 25], COL.metal2);
  // tornillos de la mesa
  for (const sx of [-1, 1]) {
    L.cylY(sx * 29, 11, 1.3, 4.0, 4.8, COL.tornillo, 10);
  }

  /* ── la placa de puntadas: se abre para dejar ver el gancho ───────────── */
  L.box([-17 - abre, 5.0, 0], [X, Y, Z], [26, 0.7, 21], COL.metal3);
  L.box([17 + abre, 5.0, 0], [X, Y, Z], [26, 0.7, 21], COL.metal3);
  for (const sx of [-1, 1]) {
    L.box([sx * (4 + abre), 5.4, 0], [X, Y, Z], [0.9, 0.5, 21], COL.metal2);
  }
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      L.cylY(AGUJA_X + sx * 8, sz * 8, 0.9, 5.3, 5.9, COL.tornillo, 8);
    }
  }

  /* ── la tela: avanza una puntada por vuelta ──────────────────────────── */
  L.resaltar(hl === 'tela' ? 'tela' : null);
  const tx = (tela % 8) * 0.9;
  L.box([-26 + tx, TELA_Y + 0.7, -corta * 0.3], [X, Y, Z], [26, 0.8, 18 - corta * 1.6], COL.tela);
  L.box([-26 + tx, TELA_Y, -corta * 0.3], [X, Y, Z], [25, 0.6, 17 - corta * 1.6], COL.tela2);
  L.box([-0.4 + tx, TELA_Y + 0.7, 0], [X, Y, Z], [0.5, 0.8, 18 - corta * 1.6], COL.tela2);
  // las puntadas ya cosidas, una atrás de otra
  for (let k = 1; k < 6; k++) {
    L.box([-26 + tx - k * 3.2, TELA_Y + 1.2, 0], [X, Y, Z], [1.6, 0.5, 4.6], COL.punto);
  }
  L.resaltar(null);

  /* ── el gancho: debajo de la placa, una vuelta por puntada ────────────── */
  L.resaltar(hl === 'gancho' ? 'gancho' : null);
  L.cylY(AGUJA_X, AGUJA_Z, 6.2, -6.0, -4.6, COL.metal2, 20);
  aro(L, AGUJA_X, AGUJA_Z, 5.4, -3.2, 1.5, COL.metal, 18);
  for (let k = 0; k < 8; k++) {
    const a = gancho + k * 0.18;
    const r = 5.2;
    L.box(
      [AGUJA_X + r * Math.sin(a), -2.8, AGUJA_Z + r * Math.cos(a)],
      [[Math.cos(a), 0, -Math.sin(a)], Y, [Math.sin(a), 0, Math.cos(a)]],
      [1.6, 2.2, 0.9],
      k === 7 ? COL.laton : COL.metal,
    );
  }
  // la punta afilada, la que atrapa la lazada
  const puntaA = gancho + 1.4;
  L.beam(
    [AGUJA_X + 5.2 * Math.sin(puntaA), -2.8, AGUJA_Z + 5.2 * Math.cos(puntaA)],
    [AGUJA_X + 8.6 * Math.sin(puntaA + 0.35), -2.2, AGUJA_Z + 8.6 * Math.cos(puntaA + 0.35)],
    1.1, 1.1, COL.metal3,
  );
  L.resaltar(hl === 'canilla' ? 'canilla' : null);
  L.cylY(AGUJA_X, AGUJA_Z, 4.4, -5.8, -4.2, COL.laton, 18);
  L.cylY(AGUJA_X, AGUJA_Z, 2.8, -4.9, -2.6, COL.canilla, 16);
  L.box([AGUJA_X, -2.4, 0], [X, Y, Z], [5.4, 0.5, 0.5], COL.hilo);
  L.resaltar(null);

  /* ── los dientes de arrastre: suben, avanzan, bajan y vuelven ─────────── */
  L.resaltar(hl === 'dientes' ? 'dientes' : null);
  for (let k = 0; k < 4; k++) {
    const ciclo = (fase + k * 0.25) % 1;
    const sube = Math.max(0, Math.sin(2 * Math.PI * ciclo));
    const corre = Math.cos(2 * Math.PI * ciclo);
    L.box(
      [AGUJA_X - 6 + k * 3.2, 3.6 + sube * 1.3, corre * 1.5],
      [X, Y, Z],
      [0.8, 0.9 + sube * 0.9, 1.3],
      COL.metal2,
    );
  }
  L.resaltar(null);

  /* ── la carcasa: columna, brazo, cabezal y placa de marca ────────────── */
  L.resaltar(hl === 'tapa' ? 'tapa' : null);
  L.box([44, 26 + tapa, 0], [X, Y, Z], [11, 24, 15], COL.carcasa);
  L.box([44, 40 + tapa, 0], [X, Y, Z], [13, 3, 17], COL.carcasa3);
  L.box([16, 52 + tapa, 0], [X, Y, Z], [34, 5, 10], COL.carcasa2);
  L.box([16, 55 + tapa, 0], [X, Y, Z], [32, 1.6, 8], COL.carcasa3);
  L.box([-8, 38 + tapa, 0], [X, Y, Z], [11, 15, 11], COL.carcasa);
  L.box([-8, 27 + tapa, 0], [X, Y, Z], [7, 7, 9], COL.carcasa2);
  L.box([-8, 22 + tapa, 0], [X, Y, Z], [9, 3, 10], COL.metal2);
  // la placa del nombre, en latón
  L.box([-8, 44 + tapa, 5.6], [X, Y, Z], [7, 1.6, 0.4], COL.laton2);
  L.box([-8, 46.6 + tapa, 5.6], [X, Y, Z], [5, 0.9, 0.3], COL.laton);
  L.resaltar(null);

  /* ── la rueda de mano: un giro por puntada ──────────────────────────── */
  aro(L, 44, 0, 13.5, 0, 1.9, COL.metal, 20);
  for (let k = 0; k < 4; k++) {
    const a = gancho + (k * Math.PI) / 2;
    L.box(
      [59.6, 44 + 6.5 * Math.sin(a), 6.5 * Math.cos(a)],
      [X, Y, Z],
      [1.6, 1.6, 11],
      COL.laton,
    );
  }
  L.cylX(44, 0, 58, 62, 3.2, COL.laton, 14);
  L.cylX(44, 0, 62, 65, 4.4, COL.goma, 14);
  L.cylX(44, 0, 65, 66.4, 1.6, COL.tornillo, 10);

  /* ── el motor, la polea y la correa ──────────────────────────────────── */
  L.cylX(26, -14, 36, 50, 6.5, COL.motor, 16);
  L.cylX(26, -14, 50, 53, 4.2, COL.goma, 14);
  L.beam([52, 26, -14], [60, 30, -9], 1.2, 0.8, COL.goma);
  L.beam([52, 38, -14], [60, 33, -9], 1.2, 0.8, COL.goma);

  /* ── el carrete, arriba, con su hilo ────────────────────────────────── */
  L.cylX(60, -13, 26, 33, 4.6, COL.canilla, 16);
  L.cylX(60, -13, 27, 32, 2.4, COL.hilo, 14);
  L.cylX(60, -13, 23, 26, 1.2, COL.metal2, 10);
  L.box([40, 60, -13], [X, Y, Z], [14, 0.8, 0.8], COL.metal2);

  /* ── el hilo: carrete → guía → tensor → palanca → aguja ─────────────── */
  L.resaltar(hl === 'hilo' ? 'hilo' : null);
  const ojo: V3 = [AGUJA_X, 13 + agujaY, 0];
  const guia1: V3 = [24, 58 + tapa, -9];
  const disco: V3 = [12, 46 + tapa, -1];
  const palanca: V3 = [-4, 43 + tapa, 0];
  L.beam([29, 62, -13], guia1, 0.55, 0.55, COL.hilo);
  L.beam(guia1, [-2, 52 + tapa, -4], 0.55, 0.55, COL.hilo);
  L.beam([-2, 52 + tapa, -4], disco, 0.55, 0.55, COL.hilo);
  L.beam(disco, palanca, 0.55, 0.55, COL.hilo);
  L.beam(palanca, [AGUJA_X, 30 + tapa, 0], 0.55, 0.55, COL.hilo);
  L.beam([AGUJA_X, 30 + tapa, 0], ojo, 0.5, 0.5, COL.hilo2);
  // las guías del hilo: dos aros chicos
  L.cylX(58 + tapa, -9, 23, 25, 1.4, COL.tornillo, 10);
  L.cylX(52 + tapa, -4, -3, -1, 1.2, COL.tornillo, 10);
  // la lazada: el hilo baja de la aguja y el gancho la arrastra
  if (fase > 0.42) {
    const largo = Math.min(1, (fase - 0.42) / 0.35);
    for (let k = 0; k < 7; k++) {
      const a = gancho - 2.0 + (largo * 3.2 * k) / 7;
      const p: V3 = [AGUJA_X + 5.6 * Math.sin(a), -2.4, AGUJA_Z + 5.6 * Math.cos(a)];
      L.beam(ojo, p, 0.5, 0.5, k === 0 ? COL.hilo2 : COL.hilo);
    }
  }
  L.resaltar(null);

  /* ── el tensor: dos discos y su resorte ──────────────────────────────── */
  L.cylX(46 + tapa, -1.4, 10, 11.4, 3.6, COL.metal3, 14);
  L.cylX(46 + tapa, -1.4, 11.6, 13, 3.2, COL.metal, 14);
  L.cylX(46 + tapa, -1.4, 13, 16, 1.8, COL.metal2, 10);
  L.cylX(46 + tapa, -1.4, 16, 18, 2.4, COL.laton, 12);

  /* ── la palanca tirahilos ───────────────────────────────────────────── */
  L.beam([-4, 43 + tapa, 0], [-1, 47 + tapa, 0], 1.2, 0.8, COL.metal);
  L.beam([-1, 47 + tapa, 0], [-1, 52 + tapa, 0], 1.0, 0.7, COL.metal2);
  L.box([-6, 43 + tapa, 0], [X, Y, Z], [2.2, 2.2, 1.2], COL.metal2);

  /* ── la aguja, su barra y su tornillo de sujeción ───────────────────── */
  L.resaltar(hl === 'aguja' ? 'aguja' : null);
  L.box([AGUJA_X, 36 + tapa, 0], [X, Y, Z], [1.6, 16, 1.6], COL.metal2);
  L.box([AGUJA_X, 26 + tapa, 0], [X, Y, Z], [2.4, 2.0, 2.0], COL.metal);
  L.cylX(28 + agujaY, 0, AGUJA_X + 2.6, AGUJA_X + 3.6, 0.8, COL.tornillo, 10);
  L.beam([AGUJA_X, 22 + agujaY, 0], [AGUJA_X, 9 + agujaY, 0], 1.1, 1.1, COL.aguja);
  L.box([AGUJA_X, 9 + agujaY, 0], [X, Y, Z], [1.2, 1.8, 1.2], COL.metal3);
  L.box([AGUJA_X, 13 + agujaY, 0], [X, Y, Z], [1.4, 1.1, 0.5], COL.hilo);
  L.resaltar(null);

  /* ── el pie prénsatela, con sus dos dedos ────────────────────────────── */
  L.box([AGUJA_X - 1, 10 + abajo * 3, 0], [X, Y, Z], [7, 0.8, 4.4], COL.metal2);
  for (const sz of [-1, 1]) {
    L.box([AGUJA_X - 3.4, 7.8 + abajo * 3, sz * 1.4], [X, Y, Z], [3.4, 0.6, 1.2], COL.metal);
  }
  L.box([AGUJA_X - 5.6, 14 + abajo * 3, 0], [X, Y, Z], [1.2, 8, 1.2], COL.metal2);
  L.box([AGUJA_X - 5.6, 19 + abajo * 3, 0], [X, Y, Z], [2.4, 1.4, 2.4], COL.metal);

  /* ── el devanador de canilla, arriba a la derecha ────────────────────── */
  L.cylX(50, 9, AGUJA_X + 6, AGUJA_X + 8, 3.4, COL.goma, 14);
  L.cylX(50, 9, AGUJA_X + 8, AGUJA_X + 12, 1.4, COL.metal2, 10);

  return L.fin();
}

export const ESCALA_CAM = grados;
