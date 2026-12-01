import { animate, createTimeline, stagger } from 'animejs';
import { $ } from '../lib/dom';

const SVG_NS = 'http://www.w3.org/2000/svg';

function buildWave(): SVGLineElement[] {
  const group = $<SVGGElement>('#engine-wave');
  group.replaceChildren();

  const count = 38;
  const lines: SVGLineElement[] = [];

  for (let index = 0; index < count; index += 1) {
    const progress = index / (count - 1);
    const halfWidth = 130 * Math.sin(Math.PI * progress) ** 0.68;
    const y = 330 + progress * 140;
    const line = document.createElementNS(SVG_NS, 'line');

    line.setAttribute('x1', String(400 - halfWidth));
    line.setAttribute('x2', String(400 + halfWidth));
    line.setAttribute('y1', String(y));
    line.setAttribute('y2', String(y));
    line.setAttribute('stroke', index % 5 === 0 ? '#ff5e5b' : 'rgba(255, 94, 91, 0.58)');
    line.setAttribute('stroke-width', index % 5 === 0 ? '1.8' : '1.2');
    line.style.opacity = String(0.35 + Math.sin(progress * Math.PI) * 0.55);

    group.appendChild(line);
    lines.push(line);
  }

  return lines;
}

export function initHero(reducedMotion: boolean): void {
  const waveLines = buildWave();

  if (reducedMotion) {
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
      y: [10, 0],
    })
    .add(
      '.hero-title span',
      {
        opacity: [0, 1],
        y: [26, 0],
        duration: 1100,
        delay: stagger(90),
      },
      70,
    )
    .add(
      '.hero-lede',
      {
        opacity: [0, 1],
        y: [16, 0],
      },
      '-=700',
    )
    .add(
      '.hero-actions',
      {
        opacity: [0, 1],
        y: [14, 0],
      },
      '-=740',
    )
    .add(
      '.hero-stats',
      {
        opacity: [0, 1],
        y: [12, 0],
      },
      '-=740',
    )
    .add(
      '.engine-frame',
      {
        opacity: [0, 1],
        scale: [0.92, 1],
        duration: 1500,
      },
      100,
    );

  animate('.engine-ticks--outer', {
    rotate: 360,
    duration: 90000,
    loop: true,
    ease: 'linear',
  });

  animate('.engine-ticks--inner', {
    rotate: -360,
    duration: 60000,
    loop: true,
    ease: 'linear',
  });

  animate('.engine-arcs', {
    rotate: -360,
    duration: 36000,
    loop: true,
    ease: 'linear',
  });

  animate('.engine-orbits', {
    rotate: 360,
    duration: 50000,
    loop: true,
    ease: 'linear',
  });

  animate('.engine-satellites', {
    rotate: 360,
    duration: 22000,
    loop: true,
    ease: 'linear',
  });

  animate('.engine-core-ring', {
    scale: [1, 1.035, 1],
    opacity: [0.4, 0.8, 0.4],
    duration: 3600,
    loop: true,
    ease: 'inOut(2)',
  });

  animate('.engine-dot', {
    scale: [1, 1.6, 1],
    opacity: [0.7, 1, 0.7],
    duration: 1600,
    loop: true,
    ease: 'inOut(2)',
  });

  animate(waveLines, {
    scaleX: [0.2, 1, 0.2],
    opacity: [0.15, 0.9, 0.15],
    duration: 1800,
    delay: stagger(28, { from: 'center' }),
    loop: true,
    alternate: true,
    ease: 'inOut(2)',
  });
}
