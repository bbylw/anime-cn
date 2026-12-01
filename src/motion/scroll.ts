import { createTimeline, onScroll, stagger } from 'animejs';
import { $ } from '../lib/dom';
import { clamp } from '../lib/math';

export function initScrollStory(reducedMotion: boolean): void {
  if (reducedMotion) {
    return;
  }

  const bar = $<HTMLElement>('#scroll-progress-bar');
  const percent = $<HTMLElement>('#scroll-percent');

  const observer = onScroll({
    target: '#scroll-track',
    enter: 'bottom top',
    leave: 'top bottom',
    sync: 0.35,
    onUpdate: (self) => {
      const progress = clamp(self.progress, 0, 1);
      bar.style.width = `${progress * 100}%`;
      percent.textContent = `${Math.round(progress * 100)}%`;
    },
  });

  const timeline = createTimeline({
    autoplay: observer,
    defaults: {
      duration: 760,
      ease: 'out(3)',
    },
  });

  timeline.add(
    '.scroll-card',
    {
      y: [72, 0],
      rotateX: [-28, 0],
      scale: [0.94, 1],
      opacity: [0, 1],
      delay: stagger(80),
    },
    0,
  );

  timeline.add(
    '.scroll-card-visual',
    {
      rotate: [0, 90],
      scale: [0.82, 1],
      duration: 900,
    },
    0,
  );
}
