import { createAnimatable, createTimer, utils } from 'animejs';
import { $ } from '../lib/dom';

type Particle = {
  angle: number;
  radius: number;
  size: number;
  speed: number;
  phase: number;
  color: string;
  alpha: number;
};

const COLORS = ['#ff5e5b', '#a78bfa', '#22d3ee', '#d9ff6b', '#f4f4f7'];

export function initCanvas(reducedMotion: boolean): void {
  const canvas = $<HTMLCanvasElement>('#particle-canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    return;
  }

  let width = 0;
  let height = 0;
  let dpr = 1;

  const pointer = createAnimatable(
    { x: 0, y: 0 },
    {
      x: { duration: 850, ease: 'out(3)' },
      y: { duration: 850, ease: 'out(3)' },
    },
  );

  const particles: Particle[] = Array.from({ length: 90 }, () => ({
    angle: utils.random(0, Math.PI * 2),
    radius: utils.random(38, 228),
    size: utils.random(1.2, 3.4, 2),
    speed: utils.random(-0.00018, 0.00018, 6),
    phase: utils.random(0, Math.PI * 2),
    color: COLORS[Math.floor(utils.random(0, COLORS.length - 1, 0))],
    alpha: utils.random(0.28, 0.9, 2),
  }));

  const resize = (): void => {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pointer.x(width / 2);
    pointer.y(height / 2);
  };

  const draw = (time: number): void => {
    const centerX = width / 2;
    const centerY = height / 2;
    const pointerX = Number(pointer.x()) || centerX;
    const pointerY = Number(pointer.y()) || centerY;

    ctx.clearRect(0, 0, width, height);

    const glow = ctx.createRadialGradient(pointerX, pointerY, 0, pointerX, pointerY, 190);
    glow.addColorStop(0, 'rgba(167, 139, 250, 0.12)');
    glow.addColorStop(0.45, 'rgba(34, 211, 238, 0.04)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    particles.forEach((particle) => {
      const angle = particle.angle + time * particle.speed;
      const radius = particle.radius * (1 + Math.sin(time * 0.00055 + particle.phase) * 0.07);
      const pull = (particle.radius / 228) * 0.12;
      const x = centerX + Math.cos(angle) * radius + (pointerX - centerX) * pull;
      const y = centerY + Math.sin(angle) * radius + (pointerY - centerY) * pull;
      const distance = Math.hypot(x - pointerX, y - pointerY);

      if (distance < 110) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(pointerX, pointerY);
        ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - distance / 110) * 0.08})`;
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(x, y, particle.size, 0, Math.PI * 2);
      ctx.fillStyle = particle.color;
      ctx.globalAlpha = particle.alpha;
      ctx.fill();
    });

    ctx.globalAlpha = 1;
  };

  resize();
  const observer = new ResizeObserver(() => {
    resize();
    if (reducedMotion) {
      draw(0);
    }
  });
  observer.observe(canvas);

  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x(event.clientX - rect.left);
    pointer.y(event.clientY - rect.top);
  });

  canvas.addEventListener('pointerleave', () => {
    pointer.x(width / 2);
    pointer.y(height / 2);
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
