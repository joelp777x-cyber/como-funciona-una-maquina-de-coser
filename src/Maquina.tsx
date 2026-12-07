import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {DURACION_PASO, FPS, PASOS, TOTAL_SEG, TRANSICION, pasoEn} from './guion';
import {Armado, T_PUNTADA, animacion, dibujo} from './maquina';

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeInOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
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

const numero = (n: number, largo = 2) => String(n).padStart(largo, '0');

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

  const aparece = clamp01(local / 0.45);
  const entra = easeOutCubic(clamp01(local / 0.6));
  const segundos = Math.floor(t);
  const puntadas = Math.floor(t / T_PUNTADA);
  const {abajo, gancho} = animacion(t);

  return (
    <AbsoluteFill style={{backgroundColor: '#0a0d12', fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'}}>
      <AbsoluteFill style={{background: 'radial-gradient(120% 80% at 50% 38%, #1c2531 0%, #0b0f14 70%)'}} />

      {/* voz en español + ambiente + un tic por puntada */}
      <Audio src={staticFile('audio/voz.mp3')} />
      <Audio src={staticFile('audio/ambiente.mp3')} volume={0.14} />
      {Array.from({length: Math.floor(TOTAL_SEG / T_PUNTADA) + 1}, (_, k) => (
        <Sequence key={k} from={Math.round(k * T_PUNTADA * FPS)} durationInFrames={20} layout="none">
          <Audio src={staticFile('audio/sfx/tick.mp3')} volume={0.55} />
        </Sequence>
      ))}

      {/* cabecera */}
      <div style={{position: 'absolute', top: 76, left: 64, right: 64, display: 'flex', alignItems: 'center', gap: 18}}>
        <div style={{fontSize: 26, fontWeight: 700, letterSpacing: 3, textTransform: 'uppercase', color: '#0a0d12', background: '#e0574f', borderRadius: 6, padding: '8px 12px'}}>
          Fig. 2
        </div>
        <div style={{fontSize: 30, color: '#9aa0ab', letterSpacing: 0.5}}>
          Máquina de coser · recta
        </div>
      </div>

      {/* contador de puntadas */}
      <div style={{position: 'absolute', top: 140, left: 64, right: 64, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between'}}>
        <div>
          <div style={{fontSize: 22, letterSpacing: 4, textTransform: 'uppercase', color: '#6f7685'}}>Puntada</div>
          <div style={{fontSize: 92, fontWeight: 800, lineHeight: 1, color: '#f3efe6', fontVariantNumeric: 'tabular-nums'}}>
            {numero(puntadas)}
          </div>
        </div>
        <div style={{fontSize: 28, color: '#9aa0ab', textAlign: 'right', fontVariantNumeric: 'tabular-nums'}}>
          aguja {abajo > 0.5 ? 'abajo' : 'arriba'} · gancho {numero(Math.round(((gancho * 180) / Math.PI) % 360), 3)}°
        </div>
      </div>

      {/* barra de progreso con sus marcas por paso */}
      <div style={{position: 'absolute', top: 268, left: 64, right: 64, height: 8, background: '#25303c', borderRadius: 4, overflow: 'hidden'}}>
        <div style={{height: '100%', width: `${((t % TOTAL_SEG) / TOTAL_SEG) * 100}%`, background: 'linear-gradient(90deg, #e0574f, #f0a35e)'}} />
      </div>
      <div style={{position: 'absolute', top: 280, left: 64, right: 64, display: 'flex', justifyContent: 'space-between'}}>
        {PASOS.map((_, k) => (
          <div key={k} style={{width: 2, height: 12, background: k <= i ? '#e0574f' : '#3a4450'}} />
        ))}
      </div>

      {/* la máquina, con su halo y su sombra */}
      <div style={{position: 'absolute', top: 300, left: 0, width: 1080, height: 810, background: 'radial-gradient(46% 40% at 50% 54%, rgba(224,87,79,0.16) 0%, rgba(224,87,79,0) 70%)'}} />
      <svg viewBox="0 0 640 480" style={{position: 'absolute', top: 300, left: 0, width: 1080, height: 810}}>
        <defs>
          <linearGradient id="brillo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g
          stroke="#07080a"
          strokeOpacity={0.55}
          strokeWidth={0.6}
          strokeLinejoin="round"
          dangerouslySetInnerHTML={{__html: cuerpo}}
        />
        <rect x="0" y="0" width="640" height="200" fill="url(#brillo)" />
      </svg>

      {/* tarjeta de la explicación */}
      <div
        style={{
          position: 'absolute',
          top: 1150,
          left: 64,
          right: 64,
          padding: '30px 34px 34px 44px',
          borderRadius: 24,
          background: 'linear-gradient(180deg, rgba(28,37,49,0.92) 0%, rgba(14,19,25,0.94) 100%)',
          boxShadow: '0 24px 60px rgba(0,0,0,0.45)',
          opacity: aparece,
          transform: `translateY(${(1 - entra) * 26}px)`,
        }}
      >
        <div style={{position: 'absolute', left: 0, top: 30, bottom: 30, width: 6, borderRadius: 3, background: '#e0574f'}} />
        <div style={{display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16}}>
          <div style={{fontSize: 24, fontWeight: 800, color: '#0a0d12', background: '#e0574f', borderRadius: 6, padding: '4px 10px', letterSpacing: 1}}>
            {numero(i + 1)}/{numero(PASOS.length)}
          </div>
          <div style={{display: 'flex', alignItems: 'flex-end', gap: 4, height: 26}}>
            {[0, 1, 2, 3, 4].map((k) => (
              <div
                key={k}
                style={{
                  width: 5,
                  height: 6 + 18 * Math.abs(Math.sin(Math.PI * t * 2 + k * 1.3)),
                  borderRadius: 2,
                  background: '#f0a35e',
                  opacity: 0.85,
                }}
              />
            ))}
          </div>
        </div>
        <div style={{fontSize: 50, fontWeight: 800, color: '#f3efe6', marginBottom: 14, lineHeight: 1.1}}>{hasta.titulo}</div>
        <div style={{fontSize: 36, lineHeight: 1.45, color: '#c9cfda'}}>{hasta.texto}</div>
      </div>

      {/* pie */}
      <div style={{position: 'absolute', bottom: 96, left: 64, right: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 23, color: '#5f6674'}}>
        <span>Modelo simplificado: proporciones aproximadas, no un plano de fabricación.</span>
        <span style={{fontVariantNumeric: 'tabular-nums'}}>{`0:${numero(segundos % 60)}`}</span>
      </div>

      {/* viñeta y grano para que se sienta filmado */}
      <AbsoluteFill style={{background: 'radial-gradient(120% 90% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)'}} />
      <AbsoluteFill style={{backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.022) 0 1px, rgba(0,0,0,0) 1px 3px)'}} />
    </AbsoluteFill>
  );
};
