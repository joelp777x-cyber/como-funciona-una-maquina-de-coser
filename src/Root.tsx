import React from 'react';
import {Composition} from 'remotion';
import {Maquina} from './Maquina';
import {FPS, TOTAL_SEG} from './guion';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="MaquinaDeCoser"
    component={Maquina}
    durationInFrames={Math.round(TOTAL_SEG * FPS)}
    fps={FPS}
    width={1080}
    height={1920}
  />
);
