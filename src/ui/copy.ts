import { $$ } from '../lib/dom';

export function initCopy(): void {
  $$<HTMLButtonElement>('[data-copy]').forEach((button) => {
    const original = button.textContent ?? 'COPY';

    button.addEventListener('click', async () => {
      const command = button.dataset.copy || 'npm i animejs';
      try {
        await navigator.clipboard.writeText(command);
        button.textContent = 'COPIED';
      } catch {
        button.textContent = 'SELECT';
      }

      window.setTimeout(() => {
        button.textContent = original;
      }, 1600);
    });
  });
}
