import { createLayout, stagger } from 'animejs';
import { $, $$ } from '../lib/dom';

type LayoutView = 'tiles' | 'list' | 'grid';
type LayoutFilter = 'all' | 'core' | 'dom' | 'visual';

const VIEWS: LayoutView[] = ['tiles', 'list', 'grid'];

const EXTRA_CARDS: Array<{
  category: Exclude<LayoutFilter, 'all'>;
  title: string;
  detail: string;
}> = [
  { category: 'core', title: 'Scope', detail: '媒体查询响应式作用域与一键清理。' },
  { category: 'visual', title: 'WAAPI', detail: '合成器线程硬件加速与 linear() 转换。' },
  { category: 'dom', title: 'Draggable', detail: '物理拖拽、抛掷惯性与网格吸附。' },
  { category: 'core', title: 'Spring', detail: '基于物理模型的弹性阻尼与 stretch()。' },
];

export function initLayout(reducedMotion: boolean): void {
  const cardsContainer = $<HTMLElement>('#layout-cards');
  const viewButtons = $$<HTMLButtonElement>('[data-layout]');
  const filterButtons = $$<HTMLButtonElement>('[data-layout-filter]');
  const shuffleBtn = $<HTMLButtonElement>('#layout-shuffle');
  const addBtn = $<HTMLButtonElement>('#layout-add');

  const duration = reducedMotion ? 0 : 680;
  let currentView: LayoutView = 'tiles';
  let currentFilter: LayoutFilter = 'all';
  let extraCounter = 7;

  const layout = createLayout(cardsContainer, {
    children: '.layout-card',
    duration,
    delay: reducedMotion ? 0 : stagger(28),
    ease: 'inOut(4)',
    enterFrom: {
      opacity: 0,
      scale: 0.72,
      y: 20,
    },
    leaveTo: {
      opacity: 0,
      scale: 0.72,
    },
  });

  const applyFilter = (): void => {
    $$<HTMLElement>('.layout-card', cardsContainer).forEach((card) => {
      const cat = card.dataset.category;
      const hidden = currentFilter !== 'all' && cat !== currentFilter;
      card.classList.toggle('is-hidden', hidden);
    });
  };

  viewButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const next = button.dataset.layout as LayoutView | undefined;
      if (!next || !VIEWS.includes(next) || next === currentView) {
        return;
      }
      currentView = next;
      viewButtons.forEach((item) => item.classList.toggle('is-active', item === button));

      layout.update(() => {
        cardsContainer.classList.remove(...VIEWS.map((view) => `layout-${view}`));
        cardsContainer.classList.add(`layout-${next}`);
      });
    });
  });

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const next = button.dataset.layoutFilter as LayoutFilter | undefined;
      if (!next || next === currentFilter) {
        return;
      }
      currentFilter = next;
      filterButtons.forEach((item) => item.classList.toggle('is-active', item === button));

      layout.update(() => {
        applyFilter();
      });
    });
  });

  shuffleBtn.addEventListener('click', () => {
    layout.update(() => {
      const items = $$<HTMLElement>('.layout-card', cardsContainer);
      for (let i = items.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        cardsContainer.appendChild(items[j]);
        items.splice(j, 1, items[i]);
      }
    });
  });

  addBtn.addEventListener('click', () => {
    const template = EXTRA_CARDS[(extraCounter - 7) % EXTRA_CARDS.length];
    const num = String(extraCounter).padStart(2, '0');
    extraCounter += 1;

    const card = document.createElement('article');
    card.className = 'layout-card';
    card.dataset.category = template.category;
    card.innerHTML = `
      <div class="layout-card-top">
        <span>${num} · ${template.category.toUpperCase()}</span>
        <button class="layout-remove" type="button" aria-label="移除卡片">×</button>
      </div>
      <strong>${template.title}</strong>
      <p class="layout-card-detail">${template.detail}</p>
    `;

    layout.update(() => {
      cardsContainer.appendChild(card);
      applyFilter();
    });
  });

  cardsContainer.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) {
      return;
    }

    const removeBtn = target.closest('.layout-remove');
    const card = target.closest<HTMLElement>('.layout-card');
    if (!card) {
      return;
    }

    if (removeBtn) {
      event.stopPropagation();
      layout.update(() => {
        card.remove();
      });
      return;
    }

    layout.update(() => {
      const wasExpanded = card.classList.contains('is-expanded');
      $$<HTMLElement>('.layout-card', cardsContainer).forEach((el) =>
        el.classList.remove('is-expanded'),
      );
      if (!wasExpanded) {
        card.classList.add('is-expanded');
      }
    });
  });
}
