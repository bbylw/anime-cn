import { engine } from 'animejs';
import { $, $$ } from '../lib/dom';

export function initEngineDock(reducedMotion: boolean): void {
  const dock = $<HTMLElement>('#engine-dock');
  const fpsReadout = $<HTMLElement>('#dock-fps-readout');
  const heroFps = $<HTMLElement>('#engine-fps');
  const heroStatFps = $<HTMLElement>('#hero-stat-fps');
  const collapseBtn = $<HTMLButtonElement>('#dock-collapse-btn');
  const pauseBtn = $<HTMLButtonElement>('#dock-pause-btn');
  const speedButtons = $$<HTMLButtonElement>('[data-engine-speed]');
  const fpsButtons = $$<HTMLButtonElement>('[data-engine-fps]');

  collapseBtn.addEventListener('click', () => {
    const collapsed = dock.classList.toggle('is-collapsed');
    collapseBtn.setAttribute('aria-expanded', String(!collapsed));
    collapseBtn.textContent = collapsed ? '▴' : '▾';
  });

  speedButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = Number(btn.dataset.engineSpeed || '1');
      engine.speed = next;
      speedButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
    });
  });

  fpsButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = Number(btn.dataset.engineFps || '60');
      engine.fps = next;
      fpsButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
    });
  });

  pauseBtn.addEventListener('click', () => {
    if (engine.paused) {
      engine.resume();
      pauseBtn.classList.remove('is-paused');
      pauseBtn.textContent = '❚❚ PAUSE ALL';
    } else {
      engine.pause();
      pauseBtn.classList.add('is-paused');
      pauseBtn.textContent = '▶ RESUME ALL';
    }
  });

  if (reducedMotion) {
    fpsReadout.textContent = 'REDUCED MOTION';
    return;
  }

  let frames = 0;
  let lastReport = performance.now();

  const tickFps = (now: number): void => {
    frames += 1;
    const elapsed = now - lastReport;
    if (elapsed >= 500) {
      const measured = Math.round((frames * 1000) / elapsed);
      const dt = engine.paused ? 0 : Math.max(0.1, engine.deltaTime).toFixed(1);
      fpsReadout.textContent = engine.paused
        ? `PAUSED · ${engine.fps} CAP`
        : `${measured} FPS · ${dt}ms`;
      heroFps.textContent = `${measured} FPS`;
      heroStatFps.textContent = String(measured);
      frames = 0;
      lastReport = now;
    }
    window.requestAnimationFrame(tickFps);
  };

  window.requestAnimationFrame(tickFps);
}
