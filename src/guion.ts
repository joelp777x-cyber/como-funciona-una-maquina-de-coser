// Guion del short: siete pasos, cinco segundos cada uno.
// El hecho real: la puntada la forma un gancho giratorio debajo de la placa,
// no la aguja. La aguja solo perfora y sube.

import {Armado} from './maquina';

export type Camara = {az: number; el: number; z: number; c: [number, number, number]};

export type Paso = {
  titulo: string;
  texto: string;
  cam: Camara;
  ex: Armado;
  hl: 'tapa' | 'aguja' | 'gancho' | 'hilo' | 'canilla' | 'dientes' | 'tela' | null;
};

export const FPS = 30;
export const DURACION_PASO = 5;
export const TRANSICION = 1.4;

export const PASOS: Paso[] = [
  {
    titulo: 'La aguja solo perfora',
    texto: 'La puntada no la hace la aguja: la hace un gancho que gira escondido debajo de la placa.',
    cam: {az: -22, el: 26, z: 1, c: [0, 32, 0]},
    ex: {tapa: 0, placa: 0, corte: 0, dientes: 0},
    hl: null,
  },
  {
    titulo: 'Quitamos la carcasa',
    texto: 'El brazo esconde la barra de la aguja, el tensor y el gancho. Sin carcasa se ve todo el mecanismo.',
    cam: {az: 26, el: 32, z: 0.95, c: [8, 42, 0]},
    ex: {tapa: 1, placa: 0, corte: 0, dientes: 0},
    hl: 'tapa',
  },
  {
    titulo: 'La aguja baja, el gancho gira',
    texto: 'En cada puntada la aguja baja una vez, y el gancho da una vuelta entera debajo de la tela.',
    cam: {az: -12, el: 14, z: 1.9, c: [-4, 14, 0]},
    ex: {tapa: 1, placa: 1, corte: 0, dientes: 0},
    hl: 'aguja',
  },
  {
    titulo: 'El gancho atrapa el hilo',
    texto: 'Cuando la aguja sube, el hilo forma una lazada, y el gancho la arrastra alrededor de la canilla.',
    cam: {az: 4, el: -18, z: 2.2, c: [-4, 0, 0]},
    ex: {tapa: 1, placa: 1, corte: 0, dientes: 0},
    hl: 'gancho',
  },
  {
    titulo: 'La canilla tira el otro hilo',
    texto: 'El hilo de arriba y el de la canilla se cruzan en el medio de la tela: eso es la puntada.',
    cam: {az: 18, el: 8, z: 2.6, c: [-6, 6, 0]},
    ex: {tapa: 1, placa: 1, corte: 1, dientes: 0},
    hl: 'canilla',
  },
  {
    titulo: 'Los dientes empujan la tela',
    texto: 'Una placa con dientes sube, avanza, baja y vuelve, y mueve la tela justo el largo de una puntada.',
    cam: {az: -32, el: 16, z: 1.9, c: [-6, 8, 0]},
    ex: {tapa: 1, placa: 1, corte: 0, dientes: 1},
    hl: 'dientes',
  },
  {
    titulo: 'Una vuelta es una puntada',
    texto: 'La rueda, la aguja, el gancho y los dientes avanzan juntos. Si el gancho llega tarde, la puntada se traba.',
    cam: {az: -22, el: 26, z: 1, c: [0, 32, 0]},
    ex: {tapa: 0, placa: 0, corte: 0, dientes: 0},
    hl: null,
  },
];

export const TOTAL_SEG = PASOS.length * DURACION_PASO;

export const pasoEn = (t: number) =>
  Math.max(0, Math.min(PASOS.length - 1, Math.floor(t / DURACION_PASO)));
