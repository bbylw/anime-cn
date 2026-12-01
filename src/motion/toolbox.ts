import { animate, stagger } from 'animejs';
import type { JSAnimation } from 'animejs';
import { $ } from '../lib/dom';

export function initToolbox(reducedMotion: boolean): void {
  if (reducedMotion) {
    return;
  }

  const timeline = $<HTMLElement>('.editor-timeline');
  const playhead = $<HTMLElement>('#editor-playhead');
  let playheadAnimation: JSAnimation | undefined;

  const runPlayhead = (): void => {
    playheadAnimation?.revert();
    const travel = Math.max(0, timeline.clientWidth - 32);
    playheadAnimation = animate(playhead, {
      x: [0, travel],
      duration: 6000,
      loop: true,
      ease: 'linear',
    });
  };

  const resizeObserver = new ResizeObserver(runPlayhead);
  resizeObserver.observe(timeline);
  runPlayhead();

  animate('.track-bar', {
    scaleX: [0.86, 1],
    opacity: [0.62, 1],
    duration: 1200,
    delay: stagger(120),
    loop: true,
    alternate: true,
    ease: 'inOut(2)',
  });
}
