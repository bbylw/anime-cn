import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import './style.css';

import { initCanvas } from './motion/canvas';
import { initDrag } from './motion/drag';
import { initHero } from './motion/hero';
import { initLayout } from './motion/layout';
import { initReveal } from './motion/reveal';
import { initScrollStory } from './motion/scroll';
import { initSvg } from './motion/svg';
import { initText } from './motion/text';
import { initTicker } from './motion/ticker';
import { initTimeline } from './motion/timeline';
import { initToolbox } from './motion/toolbox';
import { initCopy } from './ui/copy';
import { initHeader } from './ui/header';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

initHeader();
initHero(reducedMotion);
initTicker(reducedMotion);
initToolbox(reducedMotion);
initTimeline(reducedMotion);
initText(reducedMotion);
initScrollStory(reducedMotion);
initLayout(reducedMotion);
initSvg(reducedMotion);
initCanvas(reducedMotion);
initDrag(reducedMotion);
initReveal(reducedMotion);
initCopy();
