import { animate, createScope, eases, spring, waapi } from 'animejs';
import type { Scope } from 'animejs';
import { $, $$ } from '../lib/dom';

export function initWaapi(reducedMotion: boolean): void {
  const gpuDot = $<HTMLElement>('#waapi-gpu-dot');
  const jsDot = $<HTMLElement>('#waapi-js-dot');
  const jankBtn = $<HTMLButtonElement>('#waapi-jank-btn');
  const linearOut = $<HTMLElement>('#waapi-linear-output');

  const compBox = $<HTMLElement>('#comp-box');
  const compPulseBtn = $<HTMLButtonElement>('#comp-pulse-btn');
  const compReadout = $<HTMLElement>('#comp-readout');
  const compButtons = $$<HTMLButtonElement>('[data-comp-mode]');

  const mqCompactEl = $<HTMLElement>('#scope-mq-compact');
  const mqReducedEl = $<HTMLElement>('#scope-mq-reduced');
  const scopeStateEl = $<HTMLElement>('#scope-active-state');
  const scopeRefreshBtn = $<HTMLButtonElement>('#scope-refresh-btn');
  const scopeRevertBtn = $<HTMLButtonElement>('#scope-revert-btn');

  // 1. WAAPI + convertEase
  const elasticFn = eases.outElastic(1.2, 0.45);
  const convertedLinear = waapi.convertEase(elasticFn, 28);
  linearOut.textContent = convertedLinear;

  if (!reducedMotion) {
    const getLaneTravel = (): number => {
      const lane = gpuDot.parentElement;
      return lane ? Math.max(80, lane.clientWidth - 36) : 180;
    };

    const travel = getLaneTravel();

    waapi.animate(gpuDot, {
      x: [0, travel],
      duration: 1800,
      ease: convertedLinear,
      loop: true,
      alternate: true,
    });

    animate(jsDot, {
      x: [0, travel],
      duration: 1800,
      ease: elasticFn,
      loop: true,
      alternate: true,
    });
  }

  jankBtn.addEventListener('click', () => {
    jankBtn.textContent = '主线程阻塞中...';
    window.setTimeout(() => {
      const end = performance.now() + 500;
      while (performance.now() < end) {
        // Intentional 500ms busy-wait to demonstrate compositor-thread WAAPI resilience
      }
      jankBtn.textContent = '阻塞主线程 500ms';
    }, 20);
  });

  // 2. Composition: blend vs replace
  let compMode: 'blend' | 'replace' = 'blend';
  let pulseStep = 0;

  compButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.compMode as 'blend' | 'replace' | undefined;
      if (!next) {
        return;
      }
      compMode = next;
      compButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      compReadout.textContent =
        compMode === 'blend' ? 'MODE: BLEND · 叠加平滑' : 'MODE: REPLACE · 硬切换重置';
    });
  });

  compPulseBtn.addEventListener('click', () => {
    pulseStep = (pulseStep + 1) % 2;
    const targetRotate = pulseStep === 1 ? 135 : -45;
    const targetScale = pulseStep === 1 ? 1.32 : 0.92;

    animate(compBox, {
      rotate: targetRotate,
      scale: targetScale,
      duration: reducedMotion ? 0 : 900,
      ease: reducedMotion ? 'linear' : spring({ bounce: 0.42, duration: 850 }),
      composition: compMode,
    });
  });

  // 3. createScope()
  let scope: Scope | undefined;

  const mountScope = (): void => {
    scope?.revert();
    scope = createScope({
      root: '#waapi',
      mediaQueries: {
        compact: '(max-width: 768px)',
        reduced: '(prefers-reduced-motion: reduce)',
      },
    }).add((self) => {
      if (!self) {
        return;
      }
      mqCompactEl.textContent = String(Boolean(self.matches.compact));
      mqReducedEl.textContent = String(Boolean(self.matches.reduced));
      scopeStateEl.textContent = 'ACTIVE';

      if (!self.matches.reduced) {
        animate('#scope-orb', {
          rotate: 360,
          scale: self.matches.compact ? [0.9, 1.05] : [0.95, 1.15],
          duration: self.matches.compact ? 2800 : 1800,
          loop: true,
          alternate: true,
          ease: 'inOut(2)',
        });
      }
    });
  };

  mountScope();

  scopeRefreshBtn.addEventListener('click', () => {
    if (!scope || scopeStateEl.textContent === 'REVERTED') {
      mountScope();
    } else {
      scope.refresh();
    }
  });

  scopeRevertBtn.addEventListener('click', () => {
    scope?.revert();
    scopeStateEl.textContent = 'REVERTED';
  });
}
