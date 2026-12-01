import { animate } from 'animejs';
import { $$ } from '../lib/dom';

export function initReveal(reducedMotion: boolean): void {
  if (reducedMotion) {
    return;
  }

  const targets = $$<HTMLElement>(
    '.section-heading, .toolbox-visual, .feature-copy, .feature-demo, .modules-head, .modules-body, .start > *',
  );

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        animate(entry.target, {
          opacity: [0, 1],
          y: [22, 0],
          duration: 900,
          ease: 'out(4)',
        });

        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -6% 0px',
    },
  );

  targets.forEach((target) => observer.observe(target));
}
