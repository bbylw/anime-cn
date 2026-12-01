import { animate } from 'animejs';
import { $ } from '../lib/dom';

export function initTicker(reducedMotion: boolean): void {
  if (reducedMotion) {
    return;
  }

  animate($<HTMLElement>('.ticker-track'), {
    x: ['0%', '-50%'],
    duration: 26000,
    loop: true,
    ease: 'linear',
  });
}
