import { $, $$ } from '../lib/dom';

export function initHeader(): void {
  const header = $<HTMLElement>('.site-header');
  const toggle = $<HTMLButtonElement>('.menu-toggle');
  const mobileNav = $<HTMLElement>('.mobile-nav');

  const setOpen = (open: boolean): void => {
    header.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    mobileNav.setAttribute('aria-hidden', String(!open));
  };

  toggle.addEventListener('click', () => {
    setOpen(!header.classList.contains('is-open'));
  });

  $$<HTMLAnchorElement>('.mobile-nav a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      setOpen(false);
    }
  });
}
