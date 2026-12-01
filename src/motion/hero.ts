import { animate, createDraggable, createTimeline, stagger } from 'animejs';
import { $ } from '../lib/dom';

export function initHero(reducedMotion: boolean): void {
  const chip = $<HTMLButtonElement>('#hero-chip');
  const coord = $<HTMLElement>('#hero-coord');

  const enableChipDrag = (): void => {
    createDraggable(chip, {
      container: '#hero-stage',
      containerPadding: 14,
      releaseStiffness: 180,
      releaseDamping: 20,
      onUpdate: (self) => {
        coord.textContent = `x ${self.x.toFixed(2)} · y ${self.y.toFixed(2)}`;
      },
    });
  };

  if (reducedMotion) {
    enableChipDrag();
    return;
  }

  const intro = createTimeline({
    defaults: {
      duration: 900,
      ease: 'out(4)',
    },
  });

  intro
    .add('.hero-eyebrow', {
      opacity: [0, 1],
      y: [12, 0],
    })
    .add(
      '.hero-title .line > span',
      {
        opacity: [0, 1],
        y: ['112%', '0%'],
        duration: 1100,
        delay: stagger(90),
      },
      80,
    )
    .add(
      '.hero-sub-copy',
      {
        opacity: [0, 1],
        y: [18, 0],
      },
      '-=720',
    )
    .add(
      '.hero-actions',
      {
        opacity: [0, 1],
        y: [16, 0],
      },
      '-=760',
    )
    .add(
      '.hero-meta',
      {
        opacity: [0, 1],
        y: [14, 0],
      },
      '-=760',
    )
    .add(
      '.hero-stage',
      {
        opacity: [0, 1],
        scale: [0.94, 1],
        rotate: [2, 0],
        duration: 1200,
      },
      120,
    );

  animate('.stage-rings', {
    rotate: 360,
    duration: 38000,
    loop: true,
    ease: 'linear',
  });

  animate('.stage-arcs', {
    rotate: -360,
    duration: 26000,
    loop: true,
    ease: 'linear',
  });

  animate('.stage-satellites', {
    rotate: 360,
    duration: 19000,
    loop: true,
    ease: 'linear',
  });

  animate('.stage-glow', {
    scale: [1, 1.16, 1],
    opacity: [0.72, 1, 0.72],
    duration: 5200,
    loop: true,
    ease: 'inOut(2)',
  });

  animate('.stage-code', {
    y: [0, -5, 0],
    duration: 3400,
    loop: true,
    ease: 'inOut(2)',
  });

  enableChipDrag();
}
