// kit.ts — proyección y piezas básicas para dibujar la máquina en SVG.
// Todo se calcula desde cero en cada fotograma: nada de estado, nada aleatorio.

export type V3 = [number, number, number];
export type Cam = {az: number; el: number; z: number; c: V3};
export type Resalte =
  | 'tapa' | 'aguja' | 'gancho' | 'hilo' | 'canilla' | 'dientes' | 'tela' | null;

export const COL: Record<string, V3> = {
  carcasa: [47, 72, 88],
  carcasa2: [34, 51, 63],
  carcasa3: [63, 92, 111],
  metal: [185, 194, 204],
  metal2: [111, 122, 134],
  metal3: [214, 221, 229],
  laton: [201, 162, 74],
  laton2: [168, 132, 62],
  aguja: [223, 230, 238],
  hilo: [224, 87, 79],
  hilo2: [255, 148, 138],
  canilla: [240, 230, 207],
  tela: [243, 226, 182],
  tela2: [226, 203, 156],
  punto: [192, 57, 43],
  mesa: [141, 153, 166],
  mesa2: [112, 124, 136],
  sombra: [22, 27, 34],
  goma: [40, 44, 50],
  motor: [58, 64, 72],
  tornillo: [214, 220, 227],
};


const D = Math.PI / 180;
const SC = 1.35;
const LIGHT = norm([-0.45, 0.6, 0.66]);

function norm(v: V3): V3 {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];

const Y: V3 = [0, 1, 0];
const X: V3 = [1, 0, 0];

/**
 * Crea un lienzo con la cámara dada. Las piezas se dibujan y al final `fin()`
 * devuelve los polígonos ya ordenados de atrás a adelante.
 */
export function crearLienzo(cam: Cam) {
  const polys: [number, string][] = [];
  let R: V3 = [1, 0, 0];
  let U: V3 = [0, 1, 0];
  let V: V3 = [0, 0, 1];
  let CEN: V3 = [0, 0, 0];
  let ZM = cam.z;
  let HI: Resalte = null;

  const sa = Math.sin(cam.az), ca = Math.cos(cam.az);
  const se = Math.sin(cam.el), ce = Math.cos(cam.el);
  R = [ca, 0, -sa];
  U = [-sa * se, ce, -ca * se];
  V = [sa * ce, se, ca * ce];
  CEN = cam.c;

  const proj = (p: V3): [number, number, number] => {
    const q = sub(p, CEN);
    return [320 + ZM * SC * dot(q, R), 250 - ZM * SC * dot(q, U), dot(q, V)];
  };

  const shade = (c: V3, k: number, hi: boolean) => {
    const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k + (hi ? 40 : 0))));
    return `rgb(${f(c[0])},${f(c[1])},${f(c[2])})`;
  };

  const face = (pts: V3[], n: V3, col: V3) => {
    if (dot(n, V) <= 0) return;
    const m = pts.length;
    let cx = 0, cy = 0, cz = 0;
    for (const p of pts) { cx += p[0]; cy += p[1]; cz += p[2]; }
    const k = 0.42 + 0.58 * Math.max(0, dot(n, LIGHT));
    let s = '';
    for (const p of pts) {
      const q = proj(p);
      s += q[0].toFixed(1) + ',' + q[1].toFixed(1) + ' ';
    }
    const centro: V3 = [cx / m, cy / m, cz / m];
    polys.push([dot(sub(centro, CEN), V), `<polygon points="${s.trim()}" fill="${shade(col, k, HI !== null)}"/>`]);
  };

  // Caja orientada: centro, tres ejes unitarios y semilongitudes.
  const box = (c: V3, ax: V3[], h: V3, col: V3) => {
    for (let k = 0; k < 3; k++) {
      const i = (k + 1) % 3, j = (k + 2) % 3;
      for (const s of [-1, 1]) {
        const fc = add(c, mul(ax[k], s * h[k]));
        const pts = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as [number, number][]).map(([a, b]) =>
          add(fc, add(mul(ax[i], a * h[i]), mul(ax[j], b * h[j]))),
        );
        face(pts, mul(ax[k], s), col);
      }
    }
  };

  const caja = (c: V3, h: V3, col: V3) => box(c, [X, Y, [0, 0, 1]], h, col);

  // Cilindro con eje vertical (Y).
  const cylY = (cx: number, cz: number, r: number, y0: number, y1: number, col: V3, N = 20) => {
    const ring: [number, number][] = [];
    for (let i = 0; i < N; i++) {
      const a = i / N * Math.PI * 2;
      ring.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]);
    }
    face(ring.map(([x, z]): V3 => [x, y1, z]), Y, col);
    face(ring.map(([x, z]): V3 => [x, y0, z]), mul(Y, -1), col);
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      const [ax, az] = ring[i], [bx, bz] = ring[j];
      const n = norm([(ax + bx) / 2 - cx, 0, (az + bz) / 2 - cz]);
      face([[ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az]], n, col);
    }
  };

  // Cilindro con eje horizontal (X): rueda de mano, carrete, canilla de frente.
  const cylX = (cy: number, z: number, x0: number, x1: number, r: number, col: V3, N = 20) => {
    const ring: [number, number][] = [];
    for (let i = 0; i < N; i++) {
      const a = i / N * Math.PI * 2;
      ring.push([cy + r * Math.cos(a), z + r * Math.sin(a)]);
    }
    face(ring.map(([y, zz]): V3 => [x1, y, zz]), X, col);
    face(ring.map(([y, zz]): V3 => [x0, y, zz]), mul(X, -1), col);
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      const [ay, az] = ring[i], [by, bz] = ring[j];
      const n = norm([0, (ay + by) / 2 - cy, (az + bz) / 2 - z]);
      face([[x0, ay, az], [x0, by, bz], [x1, by, bz], [x1, ay, az]], n, col);
    }
  };

  // Varilla entre dos puntos, con sección w × h.
  const beam = (a: V3, b: V3, w: number, h: number, col: V3) => {
    const d = sub(b, a);
    const L = Math.hypot(d[0], d[1], d[2]) || 1;
    const ax1 = mul(d, 1 / L);
    let ax2 = cross(ax1, Y);
    const l2 = Math.hypot(ax2[0], ax2[1], ax2[2]);
    ax2 = l2 < 1e-6 ? X : mul(ax2, 1 / l2);
    const ax3 = cross(ax1, ax2);
    box(mul(add(a, b), 0.5), [ax1, ax2, ax3], [L / 2, w / 2, h / 2], col);
  };

  const esfera = (c: V3, r: number, col: V3, N = 14) => {
    for (let i = 0; i < N; i++) {
      const y0 = c[1] - r + (2 * r * i) / N;
      const rr = Math.sqrt(Math.max(0, r * r - Math.pow(y0 + r / N - c[1], 2)));
      if (rr < 0.01) continue;
      cylY(c[0], c[2], rr, y0, y0 + (2 * r) / N, col, 10);
    }
  };

  return {
    box, caja, cylY, cylX, beam, esfera,
    resaltar: (r: Resalte) => { HI = r; },
    fin: () => {
      polys.sort((a, b) => a[0] - b[0]);
      return polys.map((p) => p[1]).join('');
    },
  };
}

export const grados = D;
