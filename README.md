# Cómo funciona una máquina de coser

Short vertical 1080x1920, 30 fps, 35 segundos. Remotion + SVG.
Siete pasos de 5 segundos: la máquina se abre, la aguja baja, el gancho gira y
se ve cómo se forma la puntada adentro de la tela.

## 1. Instalar (una sola vez)

Necesitas Node.js 20 o superior (nodejs.org).

```
npm install
```

## 2. El audio

- `public/audio/voz.mp3`: la voz en español. El texto exacto para pegar en
  ElevenLabs está en `public/audio/LOCUCION.txt`. Si no lo pones, el render falla.
- `public/audio/ambiente.mp3`: ambiente de taller, bajo la voz.
- `public/audio/sfx/tick.mp3`: el tic de cada puntada, uno cada 1,25 s.

El workflow de GitHub Actions genera sola la voz con Piper (español) y rellena en
silencio los audios que falten, así que no hace falta que los subas para verlo.

## 3. Previsualizar

```
npm run studio
```

## 4. Exportar el MP4

```
npm run render
```

El resultado queda en `out/como-funciona-una-maquina-de-coser.mp4`.

## Qué hay en cada archivo

- `src/guion.ts`: los siete pasos, los textos y la cámara de cada uno.
- `src/maquina.ts`: la máquina dibujada pieza por pieza (mesa, placa, carcasa,
  rueda de mano, motor, correa, carrete, tensor, palanca, aguja, gancho, canilla,
  dientes y tela) y su animación.
- `src/kit.ts`: la cámara, la proyección y las piezas básicas con sombreado.
- `src/Maquina.tsx`: el video, la voz, el ambiente, el tic y los carteles.

## Limitaciones conocidas

- Es un modelo simplificado: las proporciones son aproximadas, no un plano.
- El gancho y la lazada están dibujados con cajas y cilindros, no con una malla.
- El proyecto no se ha compilado ni renderizado en este dispositivo.
