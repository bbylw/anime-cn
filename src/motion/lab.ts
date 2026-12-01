import { animate, waapi } from 'animejs';
import type { JSAnimation } from 'animejs';
import { $ } from '../lib/dom';

export function initLab(reducedMotion: boolean): void {
  const orb = $<HTMLElement>('#lab-orb');
  const track = $<HTMLElement>('.lab-track');
  const easeSelect = $<HTMLSelectElement>('#lab-ease');
  const durationInput = $<HTMLInputElement>('#lab-duration');
  const durationValue = $<HTMLElement>('#lab-duration-value');
  const loopInput = $<HTMLInputElement>('#lab-loop');
  const playButton = $<HTMLButtonElement>('#lab-play');

  const codeX = $<HTMLElement>('#code-x');
  const codeDuration = $<HTMLElement>('#code-duration');
  const codeEase = $<HTMLElement>('#code-ease');
  const codeLoop = $<HTMLElement>('#code-loop');
  const codeAlternate = $<HTMLElement>('#code-alternate');

  let animation: JSAnimation | undefined;
  let lastWidth = 0;

  const run = (): void => {
    animation?.revert();

    const duration = Number(durationInput.value);
    const ease = easeSelect.value;
    const loop = loopInput.checked;
    const maxX = Math.max(80, Math.min(220, track.clientWidth - 96));

    codeX.textContent = String(maxX);
    codeDuration.textContent = String(duration);
    codeEase.textContent = `'${ease}'`;
    codeLoop.textContent = String(loop);
    codeAlternate.textContent = String(loop);
    durationValue.textContent = `${duration}ms`;

    animation = animate(orb, {
      x: [0, maxX],
      rotate: [0, 180],
      scale: [1, 0.72],
      duration: reducedMotion ? 0 : duration,
      ease,
      loop: reducedMotion ? false : loop,
      alternate: reducedMotion ? false : loop,
    });
  };

  durationInput.addEventListener('input', () => {
    durationValue.textContent = `${durationInput.value}ms`;
    codeDuration.textContent = durationInput.value;
  });

  durationInput.addEventListener('change', run);
  easeSelect.addEventListener('change', run);
  loopInput.addEventListener('change', run);
  playButton.addEventListener('click', run);

  const resizeObserver = new ResizeObserver(() => {
    if (track.clientWidth !== lastWidth) {
      lastWidth = track.clientWidth;
      run();
    }
  });

  resizeObserver.observe(track);
  lastWidth = track.clientWidth;
  requestAnimationFrame(run);

  if (!reducedMotion) {
    waapi.animate('#waapi-dot', {
      scale: [1, 1.7, 1],
      opacity: [1, 0.35, 1],
      duration: 1600,
      loop: true,
      ease: 'inOut(2)',
    });
  }
}
