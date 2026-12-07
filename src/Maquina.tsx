import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {DURACION_PASO, PASOS, TOTAL_SEG, TRANSICION, pasoEn} from './guion';
import {Armado, dibujo} from './maquina';

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeInOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// Giro por el camino corto, para no dar la vuelta entera entre pasos.
const lerpAngulo = (a: number, b: number, p: number) => {
  const d = (((b - a) % 360) + 540) % 360 - 180;
  return a + d * p;
};

const armar = (a: Armado, b: Armado, p: number): Armado => ({
  tapa: lerp(a.tapa, b.tapa, p),
  placa: lerp(a.placa, b.placa, p),
  corte: lerp(a.corte, b.corte, p),
  dientes: lerp(a.dientes, b.dientes, p),
});

export const Maquina: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const i = pasoEn(t);
  const local = t - i * DURACION_PASO;
  const p = easeInOutCubic(clamp01(local / TRANSICION));
  const desde = i === 0 ? PASOS[0] : PASOS[i - 1];
  const hasta = PASOS[i];

  // La cámara nunca se queda quieta: deriva lenta en todo el video.
  const deriva = 0.06 * Math.sin(2 * Math.PI * t / TOTAL_SEG);
  const cam = {
    az: (lerpAngulo(desde.cam.az, hasta.cam.az, p) + deriva) * Math.PI / 180,
    el: lerp(desde.cam.el, hasta.cam.el, p) * Math.PI / 180 + 0.02 * Math.sin(Math.PI * t / (TOTAL_SEG / 2)),
    z: lerp(desde.cam.z, hasta.cam.z, p),
    c: [
      lerp(desde.cam.c[0], hasta.cam.c[0], p),
      lerp(desde.cam.c[1], hasta.cam.c[1], p),
      lerp(desde.cam.c[2], hasta.cam.c[2], p),
    ] as [number, number, number],
  };

  const cuerpo = dibujo(cam, armar(desde.ex, hasta.ex, p), hasta.hl, t);

  const aparece = clamp01(local / 0.5);
  const segundos = Math.floor(t);
  const ss = String(segundos % 60).padStart(2, '0');
  const ff = String(Math.floor((t % 1) * 30)).padStart(2, '0');
  const progreso = ((t % TOTAL_SEG) / TOTAL_SEG) * 100;

  return (
    <AbsoluteFill style={{backgroundColor: '#0b0d12', fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'}}>
      <AbsoluteFill style={{background: 'radial-gradient(120% 80% at 50% 40%, #1b2430 0%, #0c0f14 70%)'}} />

      <div style={{position: 'absolute', top: 84, left: 64, right: 64, display: 'flex', justifyContent: 'space-between', fontSize: 30, color: '#9aa0ab', fontVariantNumeric: 'tabular-nums'}}>
        <span>Fig. 2 · Máquina de coser</span>
        <span>{`Puntada ${String(segundos).padStart(2, '0')}:${ff}`}</span>
      </div>
      <div style={{position: 'absolute', top: 150, left: 64, right: 64, height: 6, background: '#25303c', borderRadius: 4, overflow: 'hidden'}}>
        <div style={{height: '100%', width: `${progreso}%`, background: '#e0574f'}} />
      </div>

      <svg viewBox="0 0 640 480" style={{position: 'absolute', top: 300, left: 0, width: 1080, height: 810}}>
        <g
          stroke="#07080a"
          strokeOpacity={0.5}
          strokeWidth={0.6}
          strokeLinejoin="round"
          dangerouslySetInnerHTML={{__html: cuerpo}}
        />
      </svg>

      <div style={{position: 'absolute', top: 1180, left: 72, right: 72, opacity: aparece, transform: `translateY(${(1 - aparece) * 24}px)`}}>
        <div style={{fontSize: 56, fontWeight: 700, color: '#e0574f', marginBottom: 22}}>{hasta.titulo}</div>
        <div style={{fontSize: 40, lineHeight: 1.45, color: '#f3efe6'}}>{hasta.texto}</div>
      </div>

      <div style={{position: 'absolute', bottom: 150, left: 0, right: 0, display: 'flex', gap: 14, justifyContent: 'center'}}>
        {PASOS.map((_, k) => (
          <div key={k} style={{width: 66, height: 8, borderRadius: 4, background: k === i ? '#e0574f' : '#3a4450'}} />
        ))}
      </div>

      <div style={{position: 'absolute', bottom: 74, left: 72, right: 72, fontSize: 24, lineHeight: 1.4, color: '#6f7685'}}>
        Modelo simplificado para entender el mecanismo: proporciones aproximadas, no un plano de fabricación.
      </div>
    </AbsoluteFill>
  );
};
