const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.site-nav');

if (menuToggle && nav) {
  const closeMenu = () => {
    nav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  };

  menuToggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      closeMenu();
      menuToggle.focus();
    }
  });
}

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pointerFine = window.matchMedia('(pointer: fine)').matches;
const cursorDot = document.querySelector('.cursor-dot');
const cursorRing = document.querySelector('.cursor-ring');

if (pointerFine && !prefersReducedMotion && cursorDot && cursorRing) {
  document.body.classList.add('cursor-enabled');
  let frameId = 0;
  let ringX = 0;
  let ringY = 0;
  let targetX = 0;
  let targetY = 0;
  let hasPosition = false;

  const animateRing = () => {
    ringX += (targetX - ringX) * 0.22;
    ringY += (targetY - ringY) * 0.22;
    cursorRing.style.transform = `translate3d(${ringX - 17}px, ${ringY - 17}px, 0)`;

    if (Math.abs(targetX - ringX) > 0.15 || Math.abs(targetY - ringY) > 0.15) {
      frameId = requestAnimationFrame(animateRing);
    } else {
      frameId = 0;
    }
  };

  window.addEventListener('pointermove', (event) => {
    targetX = event.clientX;
    targetY = event.clientY;
    cursorDot.style.transform = `translate3d(${targetX - 5}px, ${targetY - 5}px, 0)`;
    document.body.classList.add('cursor-active');
    document.body.classList.toggle(
      'cursor-hover',
      event.target instanceof Element && Boolean(event.target.closest('a, button, .project-card, .skill-card, .learning-item, .info-card'))
    );

    if (!hasPosition) {
      ringX = targetX;
      ringY = targetY;
      cursorRing.style.transform = `translate3d(${ringX - 17}px, ${ringY - 17}px, 0)`;
      hasPosition = true;
    }
    if (!frameId) frameId = requestAnimationFrame(animateRing);
  }, { passive: true });

  window.addEventListener('pointerleave', () => {
    document.body.classList.remove('cursor-active', 'cursor-hover');
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
  });

}

const revealItems = document.querySelectorAll('.reveal');

if (!prefersReducedMotion && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('reveal-ready');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18 }
  );

  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

const projectCards = document.querySelectorAll('.project-card');

projectCards.forEach((card) => {
  card.addEventListener('pointermove', (event) => {
    if (prefersReducedMotion || !pointerFine) return;

    const rect = card.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
    const y = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));

    card.style.setProperty('--tilt-x', `${(x * 4).toFixed(2)}deg`);
    card.style.setProperty('--tilt-y', `${(-y * 4).toFixed(2)}deg`);
  });

  card.addEventListener('pointerleave', () => {
    card.style.removeProperty('--tilt-x');
    card.style.removeProperty('--tilt-y');
  });
});
