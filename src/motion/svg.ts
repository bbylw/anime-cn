import { animate, stagger, svg } from 'animejs';
import { $ } from '../lib/dom';

export function initSvg(reducedMotion: boolean): void {
  const drawable = svg.createDrawable('.svg-demo .svg-path');
  const motionPath = svg.createMotionPath('#svg-motion-path');

  if (reducedMotion) {
    animate(drawable, { draw: '0 1', duration: 0 });
    return;
  }

  const drawAnimation = animate(drawable, {
    draw: ['0 0', '0 1'],
    duration: 2200,
    delay: stagger(100, { from: 'center' }),
    loop: true,
    alternate: true,
    ease: 'inOut(3)',
  });

  const probeAnimation = animate('#svg-probe', {
    ...motionPath,
    duration: 6000,
    loop: true,
    ease: 'linear',
  });

  $<HTMLButtonElement>('[data-replay="svg"]').addEventListener('click', () => {
    drawAnimation.restart();
    probeAnimation.restart();
  });
}
