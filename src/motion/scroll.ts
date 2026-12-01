import { animate, createTimeline, onScroll, stagger, svg } from 'animejs';
import type { ScrollObserver, Timeline } from 'animejs';
import { $, $$ } from '../lib/dom';
import { clamp } from '../lib/math';

type ScrollSyncMode = 'smooth' | 'direct' | 'trigger';

export function initScrollStory(reducedMotion: boolean): void {
  const bar = $<HTMLElement>('#scroll-progress-bar');
  const percent = $<HTMLElement>('#scroll-percent');
  const velocityEl = $<HTMLElement>('#scroll-velocity');
  const directionEl = $<HTMLElement>('#scroll-direction');
  const modeReadout = $<HTMLElement>('#scroll-mode-readout');
  const debugBtn = $<HTMLButtonElement>('#scroll-debug-btn');
  const syncButtons = $$<HTMLButtonElement>('[data-scroll-sync]');

  if (reducedMotion) {
    modeReadout.textContent = 'SYNC: STATIC';
    debugBtn.disabled = true;
    syncButtons.forEach((btn) => {
      btn.disabled = true;
    });
    return;
  }

  let currentMode: ScrollSyncMode = 'smooth';
  let debugEnabled = false;
  let observer: ScrollObserver | undefined;
  let timeline: Timeline | undefined;

  const drawableRail = svg.createDrawable('#scroll-rail-path');

  const mountScroll = (): void => {
    observer?.revert();
    timeline?.revert();

    const syncParam =
      currentMode === 'smooth' ? 0.25 : currentMode === 'direct' ? true : 'play reverse';

    modeReadout.textContent =
      currentMode === 'smooth'
        ? 'SYNC: SMOOTH 0.25'
        : currentMode === 'direct'
          ? 'SYNC: DIRECT TRUE'
          : 'SYNC: PLAY / REVERSE';

    observer = onScroll({
      target: '#scroll-track',
      enter: 'bottom top',
      leave: 'top bottom',
      sync: syncParam,
      debug: debugEnabled,
      onUpdate: (self) => {
        const progress = clamp(self.progress, 0, 1);
        bar.style.width = `${progress * 100}%`;
        percent.textContent = `${Math.round(progress * 100)}%`;
        velocityEl.textContent = Math.abs(self.velocity).toFixed(2);
        directionEl.textContent =
          Math.abs(self.velocity) < 0.02 ? 'IDLE' : self.backward ? '↑ UP' : '↓ DOWN';
      },
    });

    timeline = createTimeline({
      autoplay: observer,
      defaults: {
        duration: 760,
        ease: 'out(3)',
      },
    });

    timeline
      .add(
        drawableRail,
        {
          draw: ['0 0', '0 1'],
          duration: 840,
          ease: 'inOut(2)',
        },
        0,
      )
      .add(
        '.scroll-card',
        {
          y: [72, 0],
          rotateX: [-28, 0],
          scale: [0.94, 1],
          opacity: [0, 1],
          delay: stagger(80),
        },
        0,
      )
      .add(
        '.scroll-card-visual',
        {
          rotate: [0, 90],
          scale: [0.82, 1],
          duration: 900,
        },
        0,
      );
  };

  syncButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.scrollSync as ScrollSyncMode | undefined;
      if (!mode || mode === currentMode) {
        return;
      }
      currentMode = mode;
      syncButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      mountScroll();
    });
  });

  debugBtn.addEventListener('click', () => {
    debugEnabled = !debugEnabled;
    debugBtn.textContent = debugEnabled ? 'DEBUG: ON' : 'DEBUG: OFF';
    debugBtn.classList.toggle('is-active', debugEnabled);
    mountScroll();
  });

  // Initial draw state before scroll enters
  animate(drawableRail, { draw: '0 0', duration: 0 });
  mountScroll();
}
