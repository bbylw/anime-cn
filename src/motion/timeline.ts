import { animate, createTimeline, spring, stagger } from 'animejs';
import { $, $$ } from '../lib/dom';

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
  const rateBtn = $<HTMLButtonElement>('#clock-rate-btn');
  const playhead = $<HTMLElement>('#tl-playhead');
  const cueLog = $<HTMLElement>('#timeline-cue-log');
  const labelButtons = $$<HTMLButtonElement>('[data-tl-label]');

  if (reducedMotion) {
    toggle.disabled = true;
    reverse.disabled = true;
    restart.disabled = true;
    rateBtn.disabled = true;
    progress.disabled = true;
    labelButtons.forEach((btn) => {
      btn.disabled = true;
    });
    toggleIcon.textContent = '—';
    toggleLabel.textContent = '静态';
    cueLog.textContent = '静态模式（已遵循 prefers-reduced-motion）';
    return;
  }

  const setPlayingState = (playing: boolean): void => {
    toggleIcon.textContent = playing ? '❚❚' : '▶';
    toggleLabel.textContent = playing ? '暂停' : '播放';
    toggle.setAttribute('aria-label', playing ? '暂停时间线' : '播放时间线');
  };

  const setActiveLabel = (name: string): void => {
    labelButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.tlLabel === name);
    });
  };

  const satelliteAnim = animate('#clock-satellite', {
    rotate: [0, 360],
    duration: LOOP_MS * 0.5,
    ease: 'inOut(2)',
    autoplay: false,
  });

  const timeline = createTimeline({
    loop: true,
    defaults: {
      duration: LOOP_MS,
      ease: 'linear',
    },
    onUpdate: (self) => {
      const p = self.iterationProgress;
      const value = Math.round(p * 1000);
      progress.value = String(value);
      percent.textContent = `${Math.round(p * 100)}%`;
      readout.textContent = formatClock(p);
      playhead.style.left = `calc(74px + (100% - 86px) * ${p.toFixed(4)})`;
    },
    onPause: () => setPlayingState(false),
  });

  timeline
    .label('launch', 0)
    .call(() => {
      cueLog.textContent = '00.00s · LAUNCH：主指针与外圈同步启动';
      setActiveLabel('launch');
    }, 0)
    .add(
      '.clock-hand',
      {
        rotate: 360,
        duration: LOOP_MS,
        ease: 'linear',
      },
      'launch',
    )
    .add(
      '.clock-arcs',
      {
        rotate: -360,
        duration: LOOP_MS,
        ease: 'linear',
      },
      '<<',
    )
    .label('orbit', 600)
    .call(() => {
      cueLog.textContent = '00.60s · ORBIT：sync() 接入外轨脉冲卫星';
      setActiveLabel('orbit');
    }, 'orbit')
    .sync(satelliteAnim, 'orbit')
    .label('burst', 1500)
    .call(() => {
      cueLog.textContent = '01.50s · BURST：12 枚刻度交错点亮';
      setActiveLabel('burst');
    }, 'burst')
    .add(
      '.clock-ticks span',
      {
        opacity: [0.35, 1, 0.35],
        scale: [1, 1.35, 1],
        duration: 420,
        delay: stagger(170, { from: 'first' }),
        ease: 'inOut(2)',
      },
      'burst',
    )
    .label('settle', 2900)
    .call(() => {
      cueLog.textContent = '02.90s · SETTLE：核心数字 Spring 弹性回弹';
      setActiveLabel('settle');
    }, 'settle')
    .add(
      '.clock-center',
      {
        scale: [1, 1.14, 1],
        ease: spring({ bounce: 0.45, duration: 700 }),
      },
      'settle',
    );

  setPlayingState(true);

  labelButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.tlLabel;
      if (!name || timeline.labels[name] === undefined) {
        return;
      }
      timeline.seek(timeline.labels[name]);
      setActiveLabel(name);
    });
  });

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

  const rates = [1, 2, 0.5];
  let rateIdx = 0;
  rateBtn.addEventListener('click', () => {
    rateIdx = (rateIdx + 1) % rates.length;
    const nextRate = rates[rateIdx];
    timeline.speed = nextRate;
    rateBtn.textContent = `${nextRate}×`;
  });

  progress.addEventListener('input', () => {
    const value = Number(progress.value);
    timeline.pause();
    timeline.iterationProgress = value / 1000;
    percent.textContent = `${Math.round(value / 10)}%`;
    readout.textContent = formatClock(value / 1000);
    playhead.style.left = `calc(74px + (100% - 86px) * ${(value / 1000).toFixed(4)})`;
    setPlayingState(false);
  });
}
