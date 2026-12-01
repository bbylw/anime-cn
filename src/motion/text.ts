import { animate, scrambleText, splitText, stagger } from 'animejs';
import type { TextSplitter } from 'animejs';
import { $ } from '../lib/dom';

export function initText(reducedMotion: boolean): void {
  const copy = $<HTMLElement>('#split-title');
  const scramble = $<HTMLElement>('#scramble-label');
  let split: TextSplitter | undefined;

  const runScramble = (): void => {
    animate(scramble, {
      innerHTML: scrambleText({
        chars: '░▒▓█',
        cursor: '█',
      }),
      duration: 1400,
      ease: 'linear',
    });
  };

  const build = (): void => {
    split?.revert();
    split = splitText(copy, { chars: { class: 'char' }, words: true });
    const chars = split.chars as HTMLElement[];

    if (reducedMotion) {
      return;
    }

    animate(chars, {
      y: [40, 0],
      opacity: [0, 1],
      rotateX: [-90, 0],
      duration: 900,
      delay: stagger(24, { from: 'first' }),
      ease: 'out(4)',
    });

    chars.forEach((char) => {
      char.addEventListener('pointerenter', () => {
        animate(char, {
          y: -8,
          scale: 1.18,
          color: '#ff5c8a',
          duration: 260,
          ease: 'out(2)',
        });
      });

      char.addEventListener('pointerleave', () => {
        animate(char, {
          y: 0,
          scale: 1,
          color: '#f2f1ec',
          duration: 420,
          ease: 'out(3)',
        });
      });
    });

    runScramble();
  };

  document.fonts.ready.then(build);

  $<HTMLButtonElement>('[data-replay="text"]').addEventListener('click', () => {
    build();
  });
}
