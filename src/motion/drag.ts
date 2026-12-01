import { createDraggable } from 'animejs';
import { $ } from '../lib/dom';

export function initDrag(reducedMotion: boolean): void {
  const puck = $<HTMLElement>('#drag-puck');
  const readout = $<HTMLElement>('#canvas-readout');

  createDraggable(puck, {
    container: '#drag-zone',
    containerPadding: 8,
    ...(reducedMotion ? {} : { snap: 28 }),
    releaseStiffness: 170,
    releaseDamping: 18,
    onUpdate: (self) => {
      readout.textContent = `x ${Math.round(self.x)} · y ${Math.round(self.y)} · v ${self.velocity.toFixed(2)}`;
    },
  });
}
