import { animate, stagger } from 'animejs';
import type { JSAnimation } from 'animejs';
import {
  EASING_PRESETS,
  buildCurveSvgPath,
  createEasingFromConfig,
  generateStudioSnippet,
  mapCurveYToSvg,
} from '../lib/curves';
import type { EasingPresetId, StaggerOrigin, StudioConfig } from '../lib/curves';
import { $, $$ } from '../lib/dom';

const GRID_COLS = 7;
const GRID_ROWS = 5;
const CELL_COUNT = GRID_COLS * GRID_ROWS;

export function initToolbox(reducedMotion: boolean): void {
  const grid = $<HTMLElement>('#studio-grid');
  const presetsRoot = $<HTMLElement>('#studio-presets');
  const presetDesc = $<HTMLElement>('#studio-preset-desc');
  const curvePath = $<SVGPathElement>('#studio-curve-path');
  const curveDot = $<SVGCircleElement>('#studio-curve-dot');
  const curveName = $<HTMLElement>('#studio-curve-name');
  const curveDuration = $<HTMLElement>('#studio-curve-duration');
  const originReadout = $<HTMLElement>('#studio-origin-readout');
  const bounceWrap = $<HTMLElement>('#spring-bounce-wrap');
  const bounceInput = $<HTMLInputElement>('#studio-bounce');
  const bounceVal = $<HTMLElement>('#studio-bounce-val');
  const durationInput = $<HTMLInputElement>('#studio-duration');
  const durationVal = $<HTMLElement>('#studio-duration-val');
  const jitterInput = $<HTMLInputElement>('#studio-jitter');
  const jitterVal = $<HTMLElement>('#studio-jitter-val');
  const codeOutput = $<HTMLElement>('#studio-code-output');
  const copyBtn = $<HTMLButtonElement>('#studio-copy-btn');
  const fireBtn = $<HTMLButtonElement>('#studio-fire');
  const originButtons = $$<HTMLButtonElement>('[data-studio-from]');

  const config: StudioConfig = {
    preset: 'spring',
    bounce: 0.4,
    duration: 850,
    from: 'center',
    jitter: 0,
  };

  grid.replaceChildren();
  const cells: HTMLButtonElement[] = [];
  for (let i = 0; i < CELL_COUNT; i += 1) {
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'studio-cell';
    cell.setAttribute('aria-label', `网格节点 ${i + 1}`);
    cell.dataset.index = String(i);
    grid.appendChild(cell);
    cells.push(cell);
  }

  presetsRoot.replaceChildren();
  EASING_PRESETS.forEach((meta) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = meta.label;
    btn.dataset.preset = meta.id;
    btn.classList.toggle('is-active', meta.id === config.preset);
    presetsRoot.appendChild(btn);
  });

  let activeGridAnim: JSAnimation | undefined;
  let activeDotAnim: JSAnimation | undefined;

  const syncUi = (): void => {
    const meta = EASING_PRESETS.find((item) => item.id === config.preset) ?? EASING_PRESETS[0];
    presetDesc.textContent = meta.description;
    curveName.textContent = `${meta.label.toUpperCase()} · ${meta.badge}`;
    bounceWrap.classList.toggle('is-disabled', !meta.hasSpringControls);
    bounceVal.textContent = config.bounce.toFixed(2);
    durationVal.textContent = String(config.duration);
    jitterVal.textContent = config.jitter.toFixed(2);

    const originLabel =
      typeof config.from === 'number' ? `INDEX (${config.from})` : config.from.toUpperCase();
    originReadout.textContent = `FROM: ${originLabel}`;

    const originIndex =
      typeof config.from === 'number'
        ? config.from
        : config.from === 'center'
          ? 17
          : config.from === 'first'
            ? 0
            : config.from === 'last'
              ? CELL_COUNT - 1
              : -1;
    cells.forEach((cell, idx) => {
      cell.classList.toggle('is-origin', idx === originIndex);
    });

    const snippet = generateStudioSnippet(config);
    codeOutput.textContent = snippet;
    copyBtn.dataset.copy = snippet;
  };

  const fire = (): void => {
    const { ease, effectiveDuration, sampleFn } = createEasingFromConfig(config);
    curveDuration.textContent = `~${effectiveDuration} ms`;
    curvePath.setAttribute('d', buildCurveSvgPath(sampleFn, 320, 120, 12, 18, 90));

    if (reducedMotion) {
      return;
    }

    activeGridAnim?.revert();
    activeDotAnim?.revert();

    activeGridAnim = animate(cells, {
      scale: [0.42, 1],
      rotate: [-22, 0],
      opacity: [0.4, 1],
      ease,
      ...(config.preset === 'spring' ? {} : { duration: config.duration }),
      delay: stagger(36, {
        grid: [GRID_COLS, GRID_ROWS],
        from: config.from,
        ...(config.jitter > 0 ? { jitter: config.jitter, seed: 7 } : {}),
      }),
    });

    const dotState = { t: 0 };
    activeDotAnim = animate(dotState, {
      t: [0, 1],
      duration: effectiveDuration,
      ease: 'linear',
      onUpdate: () => {
        const cx = 12 + dotState.t * (320 - 24);
        const cy = mapCurveYToSvg(sampleFn(dotState.t), 120, 18);
        curveDot.setAttribute('cx', cx.toFixed(2));
        curveDot.setAttribute('cy', cy.toFixed(2));
      },
    });
  };

  presetsRoot.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLButtonElement) || !target.dataset.preset) {
      return;
    }
    config.preset = target.dataset.preset as EasingPresetId;
    $$<HTMLButtonElement>('button', presetsRoot).forEach((btn) =>
      btn.classList.toggle('is-active', btn === target),
    );
    syncUi();
    fire();
  });

  cells.forEach((cell, index) => {
    cell.addEventListener('click', () => {
      config.from = index;
      originButtons.forEach((b) => b.classList.remove('is-active'));
      syncUi();
      fire();
    });
  });

  originButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.studioFrom as StaggerOrigin | undefined;
      if (!val) {
        return;
      }
      config.from = val;
      originButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      syncUi();
      fire();
    });
  });

  bounceInput.addEventListener('input', () => {
    config.bounce = Number(bounceInput.value);
    syncUi();
    fire();
  });

  durationInput.addEventListener('input', () => {
    config.duration = Number(durationInput.value);
    syncUi();
    fire();
  });

  jitterInput.addEventListener('input', () => {
    config.jitter = Number(jitterInput.value);
    syncUi();
    fire();
  });

  fireBtn.addEventListener('click', fire);

  syncUi();
  fire();
}
