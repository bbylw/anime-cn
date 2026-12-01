import { createTimeline, stagger } from 'animejs';
import { $ } from '../lib/dom';

const LOOP_MS = 4000;

function formatClock(progress: number): string {
  const total = Math.round(progress * LOOP_MS);
  const seconds = Math.floor(total / 1000);
  const centiseconds = Math.floor((total % 1000) / 10);
  return `00:0${seconds}.${String(centiseconds).padStart(2, '0')}`;
}

export function initTimeline(reducedMotion: boolean): void {
  const progress = $<HTMLInputElement>('#clock-progress');
  const percent = $<HTMLElement>('#clock-percent');
  const readout = $<HTMLElement>('#clock-readout');
  const toggle = $<HTMLButtonElement>('[data-clock-action="toggle"]');
  const toggleIcon = $<HTMLElement>('.play-icon', toggle);
  const toggleLabel = $<HTMLElement>('.control-label', toggle);
  const reverse = $<HTMLButtonElement>('[data-clock-action="reverse"]');
  const restart = $<HTMLButtonElement>('[data-clock-action="restart"]');

  if (reducedMotion) {
    toggle.disabled = true;
    reverse.disabled = true;
    restart.disabled = true;
    progress.disabled = true;
    toggleIcon.textContent = '—';
    toggleLabel.textContent = '静态';
    return;
  }

  const setPlayingState = (playing: boolean): void => {
    toggleIcon.textContent = playing ? '❚❚' : '▶';
    toggleLabel.textContent = playing ? '暂停' : '播放';
    toggle.setAttribute('aria-label', playing ? '暂停时间线' : '播放时间线');
  };

  const timeline = createTimeline({
    loop: true,
    defaults: {
      duration: LOOP_MS,
      ease: 'linear',
    },
    onUpdate: (self) => {
      const value = Math.round(self.iterationProgress * 1000);
      progress.value = String(value);
      percent.textContent = `${Math.round(self.iterationProgress * 100)}%`;
      readout.textContent = formatClock(self.iterationProgress);
    },
    onPause: () => setPlayingState(false),
  });

  timeline.add(
    '.clock-hand',
    {
      rotate: 360,
      duration: LOOP_MS,
      ease: 'linear',
    },
    0,
  );

  timeline.add(
    '.clock-arcs',
    {
      rotate: -360,
      duration: LOOP_MS,
      ease: 'linear',
    },
    0,
  );

  timeline.add(
    '.clock-ticks span',
    {
      opacity: [0.35, 1, 0.35],
      duration: 420,
      delay: stagger(300, { from: 'first' }),
      ease: 'inOut(2)',
    },
    0,
  );

  setPlayingState(true);

  toggle.addEventListener('click', () => {
    if (timeline.paused) {
      timeline.play();
      setPlayingState(true);
    } else {
      timeline.pause();
    }
  });

  reverse.addEventListener('click', () => {
    timeline.reverse();
    if (timeline.paused) {
      timeline.play();
    }
    setPlayingState(true);
  });

  restart.addEventListener('click', () => {
    timeline.restart();
    setPlayingState(true);
  });

  progress.addEventListener('input', () => {
    const value = Number(progress.value);
    timeline.pause();
    timeline.iterationProgress = value / 1000;
    percent.textContent = `${Math.round(value / 10)}%`;
    readout.textContent = formatClock(value / 1000);
    setPlayingState(false);
  });
}
