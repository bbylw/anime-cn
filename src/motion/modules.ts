import { animate, utils } from 'animejs';
import { $, $$ } from '../lib/dom';
import {
  ANIME_MODULES,
  calculateSelectedBundleKb,
  generateSubpathImports,
} from '../lib/modules-data';

export function initModules(reducedMotion: boolean): void {
  const list = $<HTMLElement>('#module-list');
  const totalEl = $<HTMLElement>('#modules-total-kb');
  const codeEl = $<HTMLElement>('#modules-import-code');
  const copyBtn = $<HTMLButtonElement>('#modules-copy-btn');

  const selectedIds = new Set<string>(['animation', 'timeline', 'svg', 'text', 'waapi', 'scope']);
  const counterState = { kb: calculateSelectedBundleKb(selectedIds) };

  list.replaceChildren();

  ANIME_MODULES.forEach((mod) => {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'module-row is-clickable';
    row.dataset.moduleId = mod.id;
    row.classList.toggle('is-selected', selectedIds.has(mod.id));
    row.setAttribute('aria-pressed', String(selectedIds.has(mod.id)));
    row.title = `${mod.subpath} — ${mod.description}`;
    row.innerHTML = `<span>${mod.name}</span><i style="--w: ${mod.barPercent}%"></i><b>${mod.kb.toFixed(2)}</b>`;
    list.appendChild(row);
  });

  const syncSummary = (animateNumber: boolean): void => {
    const nextKb = calculateSelectedBundleKb(selectedIds);
    const code = generateSubpathImports(selectedIds);
    codeEl.textContent = code;
    copyBtn.dataset.copy = code;

    if (!animateNumber || reducedMotion) {
      counterState.kb = nextKb;
      totalEl.textContent = nextKb.toFixed(2);
      return;
    }

    animate(counterState, {
      kb: nextKb,
      duration: 420,
      ease: 'out(3)',
      modifier: utils.round(2),
      onUpdate: () => {
        totalEl.textContent = Number(counterState.kb).toFixed(2);
      },
    });
  };

  list.addEventListener('click', (event) => {
    const target = event.target;
    const row =
      target instanceof Element ? target.closest<HTMLButtonElement>('[data-module-id]') : null;
    if (!row || !row.dataset.moduleId) {
      return;
    }

    const id = row.dataset.moduleId;
    if (selectedIds.has(id)) {
      selectedIds.delete(id);
    } else {
      selectedIds.add(id);
    }

    $$<HTMLButtonElement>('[data-module-id]', list).forEach((btn) => {
      const active = selectedIds.has(btn.dataset.moduleId || '');
      btn.classList.toggle('is-selected', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    syncSummary(true);
  });

  syncSummary(false);
}
