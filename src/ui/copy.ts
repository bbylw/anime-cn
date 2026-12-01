import { $ } from '../lib/dom';

export function initCopy(): void {
  const button = $<HTMLButtonElement>('#copy-install');
  const command = 'pnpm add animejs@5.0.0';

  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(command);
      button.textContent = '已复制';
    } catch {
      button.textContent = command;
    }

    window.setTimeout(() => {
      button.textContent = '复制';
    }, 1600);
  });
}
