import { createDraggable } from 'animejs';
import type { Draggable } from 'animejs';
import { $ } from '../lib/dom';

export interface DragCoreState {
  x: number;
  y: number;
  velocity: number;
}

export const dragCoreState: DragCoreState = {
  x: 0,
  y: 0,
  velocity: 0,
};

export function initDrag(reducedMotion: boolean): void {
  const puck = $<HTMLElement>('#drag-puck');
  const readout = $<HTMLElement>('#canvas-readout');
  const snapBtn = $<HTMLButtonElement>('#canvas-snap-btn');
  const resetBtn = $<HTMLButtonElement>('#canvas-reset-puck');

  let snapEnabled = false;
  let draggable: Draggable | undefined;

  const mountDraggable = (): void => {
    draggable?.revert();
    draggable = createDraggable(puck, {
      container: '#drag-zone',
      containerPadding: 10,
      ...(snapEnabled && !reducedMotion ? { snap: 32 } : {}),
      releaseStiffness: 165,
      releaseDamping: 16,
      onUpdate: (self) => {
        dragCoreState.x = self.x;
        dragCoreState.y = self.y;
        dragCoreState.velocity = self.velocity;
        readout.textContent = `x ${Math.round(self.x)} · y ${Math.round(self.y)} · v ${self.velocity.toFixed(2)}`;
      },
    });
  };

  mountDraggable();

  snapBtn.addEventListener('click', () => {
    snapEnabled = !snapEnabled;
    snapBtn.textContent = snapEnabled ? 'SNAP: 32PX' : 'SNAP: OFF';
    snapBtn.classList.toggle('is-active', snapEnabled);
    mountDraggable();
  });

  resetBtn.addEventListener('click', () => {
    draggable?.reset();
    dragCoreState.x = 0;
    dragCoreState.y = 0;
    dragCoreState.velocity = 0;
    readout.textContent = 'x 0 · y 0 · v 0.00';
  });
}
