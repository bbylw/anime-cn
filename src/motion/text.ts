import { animate, splitText, stagger } from 'animejs';
import type { TextSplitter } from 'animejs';
import { $ } from '../lib/dom';

export function initText(reducedMotion: boolean): void {
  const copy = $<HTMLElement>('#split-copy');
  let split: TextSplitter | undefined;

  const build = (): void => {
    split?.revert();
    split = splitText(copy, { chars: { class: 'char' }, words: true });
    const chars = split.chars as HTMLElement[];

    if (reducedMotion) {
      return;
    }

    animate(chars, {
      y: [26, 0],
      opacity: [0, 1],
      rotateX: [-80, 0],
      duration: 820,
      delay: stagger(20, { from: 'first' }),
      ease: 'out(4)',
    });

    chars.forEach((char) => {
      char.addEventListener('pointerenter', () => {
        animate(char, {
          y: -6,
          scale: 1.18,
          color: '#d9ff6b',
          duration: 260,
          ease: 'out(2)',
        });
      });

      char.addEventListener('pointerleave', () => {
        animate(char, {
          y: 0,
          scale: 1,
          color: '#f0f0f4',
          duration: 420,
          ease: 'out(3)',
        });
      });
    });
  };

  document.fonts.ready.then(build);

  $<HTMLButtonElement>('[data-replay="text"]').addEventListener('click', () => {
    build();
  });
}
