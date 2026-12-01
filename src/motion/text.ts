import { animate, scrambleText, splitText, spring, stagger } from 'animejs';
import type { TextSplitter } from 'animejs';
import { $, $$ } from '../lib/dom';

type ScrambleFrom = 'left' | 'center' | 'right' | 'random';

const PHRASES = [
  'ANIME.JS V5 · TEXT ENGINE',
  'SPLIT · CLONE · SCRAMBLE',
  'RESPONSIVE ADDEFFECT()',
  'PHYSICS FOR TYPOGRAPHY',
];

export function initText(reducedMotion: boolean): void {
  const copy = $<HTMLElement>('#split-title');
  const stage = $<HTMLElement>('#split-stage');
  const scramble = $<HTMLElement>('#scramble-label');
  const nextPhraseBtn = $<HTMLButtonElement>('#scramble-next');
  const charsetButtons = $$<HTMLButtonElement>('[data-scramble-chars]');
  const fromButtons = $$<HTMLButtonElement>('[data-scramble-from]');
  const widthButtons = $$<HTMLButtonElement>('[data-text-width]');

  let currentCharset = 'shades';
  let currentFrom: ScrambleFrom = 'left';
  let phraseIdx = 0;
  let split: TextSplitter | undefined;

  const runScramble = (nextText?: string): void => {
    const targetText = nextText ?? PHRASES[phraseIdx];
    if (reducedMotion) {
      scramble.textContent = targetText;
      return;
    }

    animate(scramble, {
      innerHTML: scrambleText({
        text: targetText,
        chars: currentCharset,
        from: currentFrom,
        perturbation: 0.35,
        cursor: '█',
      }),
      duration: 1100,
      ease: 'linear',
    });
  };

  const setupSplitter = (): void => {
    split?.revert();
    split = splitText(copy, {
      lines: { wrap: 'clip' },
      words: true,
      chars: { class: 'char', wrap: 'clip', clone: 'bottom' },
    });

    if (reducedMotion) {
      return;
    }

    split.addEffect((instance) => {
      const chars = instance.chars as HTMLElement[];

      const introAnim = animate(chars, {
        y: ['0%', '-100%'],
        duration: 820,
        delay: stagger(28, { from: 'first' }),
        ease: 'inOut(3)',
      });

      const cleanups: Array<() => void> = [];

      chars.forEach((char, idx) => {
        const onEnter = (): void => {
          animate(char, {
            y: ['0%', '-100%'],
            color: '#ff5c8a',
            duration: 360,
            ease: 'out(3)',
          });
        };

        const onLeave = (): void => {
          animate(char, {
            y: '0%',
            color: '#f2f1ec',
            duration: 420,
            ease: 'out(3)',
          });
        };

        const onClick = (): void => {
          animate(chars, {
            y: ['-100%', '-128%', '-100%'],
            scale: [1, 1.18, 1],
            delay: stagger(32, { from: idx }),
            ease: spring({ bounce: 0.45, duration: 680 }),
          });
        };

        char.addEventListener('pointerenter', onEnter);
        char.addEventListener('pointerleave', onLeave);
        char.addEventListener('click', onClick);

        cleanups.push(() => {
          char.removeEventListener('pointerenter', onEnter);
          char.removeEventListener('pointerleave', onLeave);
          char.removeEventListener('click', onClick);
        });
      });

      return () => {
        introAnim.revert();
        cleanups.forEach((fn) => fn());
      };
    });
  };

  document.fonts.ready.then(() => {
    setupSplitter();
    runScramble();
  });

  charsetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentCharset = btn.dataset.scrambleChars || 'shades';
      charsetButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      runScramble();
    });
  });

  fromButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentFrom = (btn.dataset.scrambleFrom as ScrambleFrom) || 'left';
      fromButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      runScramble();
    });
  });

  nextPhraseBtn.addEventListener('click', () => {
    phraseIdx = (phraseIdx + 1) % PHRASES.length;
    runScramble(PHRASES[phraseIdx]);
  });

  widthButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.textWidth;
      widthButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      stage.classList.toggle('is-narrow', mode === 'narrow');
      stage.classList.toggle('is-wide', mode !== 'narrow');
      window.setTimeout(() => {
        split?.refresh();
      }, 300);
    });
  });

  $<HTMLButtonElement>('[data-replay="text"]').addEventListener('click', () => {
    setupSplitter();
    runScramble();
  });
}
