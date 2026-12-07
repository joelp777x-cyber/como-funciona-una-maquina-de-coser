import {Config} from '@remotion/cli/config';

// Solo SVG en DOM: no hace falta GPU, así que rinde igual en un portátil y en CI.
Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
