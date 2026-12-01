import { animate, stagger, svg } from 'animejs';
import { $ } from '../lib/dom';

export function initSvg(reducedMotion: boolean): void {
  const drawable = svg.createDrawable('.svg-stage .draw-path');

  if (reducedMotion) {
    animate(drawable, { draw: '0 1', duration: 0 });
    return;
  }

  const animation = animate(drawable, {
    draw: ['0 0', '0 1'],
    duration: 2200,
    delay: stagger(100, { from: 'center' }),
    loop: true,
    alternate: true,
    ease: 'inOut(3)',
  });

  $<HTMLButtonElement>('[data-replay="svg"]').addEventListener('click', () => {
    animation.restart();
  });
}
