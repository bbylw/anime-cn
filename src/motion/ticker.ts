import { animate } from 'animejs';
import { $ } from '../lib/dom';

export function initTicker(reducedMotion: boolean): void {
  if (reducedMotion) {
    return;
  }

  animate($<HTMLElement>('.footer-marquee-track'), {
    x: ['0%', '-50%'],
    duration: 24000,
    loop: true,
    ease: 'linear',
  });
}
