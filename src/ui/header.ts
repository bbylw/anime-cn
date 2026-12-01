import { $, $$ } from '../lib/dom';

export function initHeader(): void {
  const header = $<HTMLElement>('.site-header');
  const toggle = $<HTMLButtonElement>('.menu-toggle');
  const mobileNav = $<HTMLElement>('.mobile-nav');
  const progressBar = $<HTMLElement>('#page-progress-bar');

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

  const updateScroll = (): void => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    progressBar.style.width = `${Math.min(100, Math.max(0, progress * 100))}%`;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };

  window.addEventListener('scroll', updateScroll, { passive: true });
  window.addEventListener('resize', updateScroll);
  updateScroll();

  const sections = $$<HTMLElement>('[data-section]');
  const links = $$<HTMLAnchorElement>('.main-nav a, .chapter-rail a');

  const setActive = (id: string): void => {
    links.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (visible?.target instanceof HTMLElement && visible.target.dataset.section) {
        setActive(visible.target.dataset.section);
      }
    },
    {
      rootMargin: '-35% 0px -55% 0px',
      threshold: [0, 0.15, 0.35, 0.6],
    },
  );

  sections.forEach((section) => observer.observe(section));
}
