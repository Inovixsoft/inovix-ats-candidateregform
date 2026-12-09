// Card spotlight from the Inovix design system: a soft glow that follows the
// pointer across glass cards. Purely visual; sets --spot-x / --spot-y on the
// hovered card. Skipped for touch pointers and reduced-motion users.
const CARD_SELECTOR = '.form-section, .review-card';

export function initCardSpotlight() {
  if (typeof window === 'undefined') return;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!fine.matches || reduced.matches) return;

  document.addEventListener(
    'pointermove',
    (event) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>(CARD_SELECTOR) : null;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
      target.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
    },
    { passive: true },
  );
}
