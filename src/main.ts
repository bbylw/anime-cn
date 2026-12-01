import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import './style.css';

import { initCanvas } from './motion/canvas';
import { initDrag } from './motion/drag';
import { initHero } from './motion/hero';
import { initLab } from './motion/lab';
import { initScrollStory } from './motion/scroll';
import { initSvg } from './motion/svg';
import { initText } from './motion/text';
import { initTicker } from './motion/ticker';
import { initTimeline } from './motion/timeline';
import { initCopy } from './ui/copy';
import { initHeader } from './ui/header';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

initHeader();
initTicker(reducedMotion);
initHero(reducedMotion);
initTimeline(reducedMotion);
initSvg(reducedMotion);
initText(reducedMotion);
initDrag(reducedMotion);
initCanvas(reducedMotion);
initScrollStory(reducedMotion);
initLab(reducedMotion);
initCopy();
