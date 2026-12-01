import { animate, createTimer, spring, stagger, utils } from 'animejs';
import type { JSAnimation } from 'animejs';
import { $, $$ } from '../lib/dom';
import { dragCoreState } from './drag';

type FormationType = 'orbit' | 'grid' | 'helix' | 'burst';

type Particle = {
  tx: number;
  ty: number;
  size: number;
  angle: number;
  radius: number;
  speed: number;
  phase: number;
  color: string;
  alpha: number;
};

const COLORS = ['#ff5e5b', '#a78bfa', '#22d3ee', '#d9ff6b', '#f4f4f7'];

export function initCanvas(reducedMotion: boolean): void {
  const canvas = $<HTMLCanvasElement>('#particle-canvas');
  const ctx = canvas.getContext('2d');
  const perfReadout = $<HTMLElement>('#canvas-perf-readout');
  const formationButtons = $$<HTMLButtonElement>('[data-formation]');
  const countButtons = $$<HTMLButtonElement>('[data-particle-count]');

  if (!ctx) {
    return;
  }

  let width = 0;
  let height = 0;
  let dpr = 1;
  let particleCount = 300;
  let formation: FormationType = 'orbit';
  let formationAnim: JSAnimation | undefined;

  const createParticles = (count: number): Particle[] =>
    Array.from({ length: count }, (_, idx) => {
      const angle = (idx / count) * Math.PI * 2 + utils.random(-0.2, 0.2, 3);
      const radius = utils.random(36, 224, 1);
      return {
        tx: Math.cos(angle) * radius,
        ty: Math.sin(angle) * radius,
        size: utils.random(1.2, 3.1, 2),
        angle,
        radius,
        speed: utils.random(-0.00024, 0.00024, 6),
        phase: utils.random(0, Math.PI * 2, 3),
        color: COLORS[idx % COLORS.length],
        alpha: utils.random(0.32, 0.92, 2),
      };
    });

  let particles = createParticles(particleCount);

  const computeTargetPos = (
    index: number,
    total: number,
    type: FormationType,
  ): { x: number; y: number } => {
    const halfW = Math.max(120, width * 0.4);
    const halfH = Math.max(120, height * 0.38);

    switch (type) {
      case 'grid': {
        const cols = Math.ceil(Math.sqrt(total * 1.35));
        const rows = Math.ceil(total / cols);
        const col = index % cols;
        const row = Math.floor(index / cols);
        const spacingX = (halfW * 2) / Math.max(1, cols - 1);
        const spacingY = (halfH * 2) / Math.max(1, rows - 1);
        return {
          x: -halfW + col * spacingX,
          y: -halfH + row * spacingY,
        };
      }
      case 'helix': {
        const t = index / Math.max(1, total - 1);
        const strand = index % 2 === 0 ? 1 : -1;
        return {
          x: (t - 0.5) * halfW * 2,
          y: Math.sin(t * Math.PI * 4) * halfH * 0.65 * strand,
        };
      }
      case 'burst': {
        const angle = (index / total) * Math.PI * 2 * 5;
        const r = 24 + ((index % 17) / 16) * Math.min(halfW, halfH) * 1.15;
        return {
          x: Math.cos(angle) * r,
          y: Math.sin(angle) * r,
        };
      }
      case 'orbit':
      default: {
        const p = particles[index];
        return {
          x: Math.cos(p.angle) * p.radius,
          y: Math.sin(p.angle) * p.radius,
        };
      }
    }
  };

  const applyFormation = (nextFormation: FormationType): void => {
    formation = nextFormation;
    formationAnim?.revert();

    const targets = particles.map((_, idx) =>
      computeTargetPos(idx, particles.length, nextFormation),
    );

    formationAnim = animate(particles, {
      tx: (_target: unknown, idx = 0) => targets[idx].x,
      ty: (_target: unknown, idx = 0) => targets[idx].y,
      duration: reducedMotion ? 0 : 950,
      delay: reducedMotion ? 0 : stagger(2, { from: 'center' }),
      ease: reducedMotion ? 'linear' : spring({ bounce: 0.32, duration: 900 }),
    });
  };

  const resize = (): void => {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  let lastPerfLog = 0;

  const draw = (time: number): void => {
    const start = performance.now();
    const centerX = width / 2;
    const centerY = height / 2;
    const coreX = centerX + dragCoreState.x;
    const coreY = centerY + dragCoreState.y;

    ctx.clearRect(0, 0, width, height);

    const glow = ctx.createRadialGradient(coreX, coreY, 0, coreX, coreY, 175);
    glow.addColorStop(0, 'rgba(94, 234, 212, 0.16)');
    glow.addColorStop(0.5, 'rgba(179, 136, 255, 0.05)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    let linksDrawn = 0;

    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      let px = centerX + p.tx;
      let py = centerY + p.ty;

      if (formation === 'orbit') {
        const drift = time * p.speed;
        const cos = Math.cos(drift);
        const sin = Math.sin(drift);
        const rx = p.tx * cos - p.ty * sin;
        const ry = p.tx * sin + p.ty * cos;
        px = centerX + rx;
        py = centerY + ry;
      }

      // Gravity/repulsion coupling with Draggable core
      const dx = px - coreX;
      const dy = py - coreY;
      const dist = Math.hypot(dx, dy);
      if (dist > 1 && dist < 130) {
        const force = (1 - dist / 130) * (16 + Math.min(28, dragCoreState.velocity * 4));
        px += (dx / dist) * force;
        py += (dy / dist) * force;

        if (linksDrawn < 48 && dist < 96) {
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(coreX, coreY);
          ctx.strokeStyle = `rgba(94, 234, 212, ${(1 - dist / 96) * 0.22})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
          linksDrawn += 1;
        }
      }

      ctx.beginPath();
      ctx.arc(px, py, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.fill();
    }

    ctx.globalAlpha = 1;

    const frameCost = performance.now() - start;
    if (time - lastPerfLog > 280) {
      perfReadout.textContent = `${particles.length} PARTICLES · ${frameCost.toFixed(1)}ms`;
      lastPerfLog = time;
    }
  };

  resize();
  const observer = new ResizeObserver(() => {
    resize();
    if (reducedMotion) {
      draw(0);
    }
  });
  observer.observe(canvas);

  formationButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.formation as FormationType | undefined;
      if (!next) {
        return;
      }
      formationButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      applyFormation(next);
    });
  });

  countButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextCount = Number(btn.dataset.particleCount || '300');
      if (nextCount === particleCount) {
        return;
      }
      particleCount = nextCount;
      countButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      particles = createParticles(particleCount);
      applyFormation(formation);
    });
  });

  if (reducedMotion) {
    draw(0);
    return;
  }

  createTimer({
    duration: 1000,
    loop: true,
    onUpdate: () => draw(performance.now()),
  });
}
