import {
  animate,
  createAnimatable,
  createTimeline,
  scrambleText,
  splitText,
  spring,
  stagger,
} from 'animejs';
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
  const statusEl = $<HTMLElement>('#hero-status');
  const frame = $<HTMLElement>('#engine-frame');

  if (reducedMotion) {
    return;
  }

  const heroTitle = $<HTMLElement>('#hero-title');
  const split = splitText(heroTitle, { chars: { class: 'hero-char' } });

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
      split.chars,
      {
        opacity: [0, 1],
        y: [28, 0],
        duration: 850,
        delay: stagger(22),
      },
      70,
    )
    .add(
      '.hero-lede',
      {
        opacity: [0, 1],
        y: [16, 0],
      },
      '-=650',
    )
    .add(
      '.hero-actions',
      {
        opacity: [0, 1],
        y: [14, 0],
      },
      '-=700',
    )
    .add(
      '.hero-stats',
      {
        opacity: [0, 1],
        y: [12, 0],
      },
      '-=700',
    )
    .add(
      '.engine-frame',
      {
        opacity: [0, 1],
        scale: [0.92, 1],
        duration: 1400,
      },
      100,
    );

  animate(statusEl, {
    innerHTML: scrambleText({
      chars: 'shades',
      cursor: '█',
    }),
    duration: 1200,
    ease: 'linear',
  });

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

  const tilt = createAnimatable(frame, {
    rotateX: { duration: 480, ease: 'out(3)' },
    rotateY: { duration: 480, ease: 'out(3)' },
  });

  frame.addEventListener('pointermove', (event) => {
    const rect = frame.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    tilt.rotateY(nx * 14);
    tilt.rotateX(-ny * 14);
  });

  frame.addEventListener('pointerleave', () => {
    tilt.rotateY(0);
    tilt.rotateX(0);
  });

  frame.addEventListener('click', () => {
    animate('#engine-pulse-ring', {
      scale: [1, 1.85],
      opacity: [0.85, 0],
      duration: 950,
      ease: 'out(3)',
      composition: 'blend',
    });

    animate('.engine-core', {
      scale: [1, 1.09, 1],
      duration: 620,
      ease: spring({ bounce: 0.45, duration: 580 }),
      composition: 'blend',
    });

    animate(statusEl, {
      innerHTML: scrambleText({
        text: 'COMPOSITION: BLEND · PULSE FIRED',
        chars: 'braille',
        cursor: '█',
      }),
      duration: 750,
      ease: 'linear',
    });
  });
}
