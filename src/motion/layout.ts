import { createLayout } from 'animejs';
import { $, $$ } from '../lib/dom';

type LayoutView = 'tiles' | 'list' | 'grid';

const VIEWS: LayoutView[] = ['tiles', 'list', 'grid'];

export function initLayout(reducedMotion: boolean): void {
  const cards = $<HTMLElement>('#layout-cards');
  const buttons = $$<HTMLButtonElement>('[data-layout]');

  const layout = createLayout(cards, {
    duration: reducedMotion ? 0 : 750,
    ease: 'inOut(5)',
  });

  let current: LayoutView = 'tiles';

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const next = button.dataset.layout as LayoutView | undefined;

      if (!next || !VIEWS.includes(next) || next === current) {
        return;
      }

      current = next;
      buttons.forEach((item) => item.classList.toggle('is-active', item === button));

      layout.update(
        () => {
          cards.classList.remove(...VIEWS.map((view) => `layout-${view}`));
          cards.classList.add(`layout-${next}`);
        },
        {
          duration: reducedMotion ? 0 : 750,
          ease: 'inOut(5)',
        },
      );
    });
  });
}
