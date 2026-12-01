import { createTimeline, stagger } from 'animejs';
import { $, $$ } from '../lib/dom';

export function initTimeline(reducedMotion: boolean): void {
  const progress = $<HTMLInputElement>('#timeline-progress');
  const readout = $<HTMLElement>('#timeline-readout');
  const toggle = $<HTMLButtonElement>('[data-timeline-action="toggle"]');
  const toggleIcon = $<HTMLElement>('.play-icon', toggle);
  const toggleLabel = $<HTMLElement>('.control-label', toggle);
  const reverse = $<HTMLButtonElement>('[data-timeline-action="reverse"]');
  const restart = $<HTMLButtonElement>('[data-timeline-action="restart"]');
  const tiles = $$<HTMLElement>('.timeline-tile');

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
    alternate: true,
    defaults: {
      duration: 900,
      ease: 'inOutExpo',
    },
    onUpdate: (self) => {
      const value = Math.round(self.iterationProgress * 1000);
      progress.value = String(value);
      readout.textContent = `${Math.round(self.iterationProgress * 100)}%`;
    },
    onPause: () => setPlayingState(false),
  });

  timeline.add(
    tiles,
    {
      y: [0, -13],
      rotate: [0, 42],
      scale: [1, 0.78],
      opacity: [1, 0.62],
      delay: stagger(42, { from: 'center' }),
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
    readout.textContent = `${Math.round(value / 10)}%`;
    setPlayingState(false);
  });
}
