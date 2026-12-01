import { animate, spring, stagger, svg } from 'animejs';
import type { JSAnimation } from 'animejs';
import { $, $$ } from '../lib/dom';

type MorphShapeId = 'star' | 'prism' | 'orbit' | 'wave';

const SHAPE_ORDER: MorphShapeId[] = ['star', 'prism', 'orbit', 'wave'];

export function initSvg(reducedMotion: boolean): void {
  const drawable = svg.createDrawable('.svg-demo .svg-path');
  const motionPath = svg.createMotionPath('#svg-motion-path');
  const morphButtons = $$<HTMLButtonElement>('[data-morph-target]');
  const drawSlider = $<HTMLInputElement>('#svg-draw-slider');
  const drawVal = $<HTMLElement>('#svg-draw-val');

  let currentShape: MorphShapeId = 'star';
  let morphAnim: JSAnimation | undefined;

  const morphToShape = (shapeId: MorphShapeId): void => {
    currentShape = shapeId;
    morphButtons.forEach((btn) =>
      btn.classList.toggle('is-active', btn.dataset.morphTarget === shapeId),
    );

    morphAnim?.revert();
    morphAnim = animate('#svg-morph-shape', {
      d: svg.morphTo(`#morph-target-${shapeId}`, 0.35),
      duration: reducedMotion ? 0 : 880,
      ease: reducedMotion ? 'linear' : spring({ bounce: 0.36, duration: 920 }),
    });
  };

  morphButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.morphTarget as MorphShapeId | undefined;
      if (!next || next === currentShape) {
        return;
      }
      morphToShape(next);
    });
  });

  if (reducedMotion) {
    animate(drawable, { draw: '0 1', duration: 0 });
    drawSlider.disabled = true;
    drawVal.textContent = '100%';
    return;
  }

  const drawAnimation = animate(drawable, {
    draw: ['0 0', '0 1'],
    duration: 2200,
    delay: stagger(100, { from: 'center' }),
    loop: true,
    alternate: true,
    ease: 'inOut(3)',
  });

  const probeAnimation = animate('#svg-probe', {
    ...motionPath,
    duration: 5600,
    loop: true,
    ease: 'linear',
  });

  drawSlider.addEventListener('input', () => {
    const ratio = Number(drawSlider.value) / 100;
    drawAnimation.pause();
    drawVal.textContent = `${Math.round(ratio * 100)}%`;
    animate(drawable, {
      draw: `0 ${ratio.toFixed(2)}`,
      duration: 80,
      ease: 'linear',
    });
  });

  $<HTMLButtonElement>('[data-replay="svg"]').addEventListener('click', () => {
    drawVal.textContent = 'AUTO';
    drawSlider.value = '100';
    drawAnimation.restart();
    probeAnimation.restart();
    const nextIdx = (SHAPE_ORDER.indexOf(currentShape) + 1) % SHAPE_ORDER.length;
    morphToShape(SHAPE_ORDER[nextIdx]);
  });
}
