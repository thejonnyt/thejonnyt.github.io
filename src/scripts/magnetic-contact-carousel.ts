export {};

function initMagneticCarousels() {
  for (const carousel of document.querySelectorAll<HTMLElement>('[data-magnetic-carousel]')) {
    const card = carousel.querySelector<HTMLElement>('.carousel-card--focus');
    if (!card || window.matchMedia('(prefers-reduced-motion: reduce)').matches) continue;

    const reset = () => { card.style.transform = ''; };
    carousel.addEventListener('mouseleave', reset);
    carousel.addEventListener('mousemove', event => {
      const rect = card.getBoundingClientRect();
      const dx = event.clientX - rect.left - rect.width / 2;
      const dy = event.clientY - rect.top - rect.height / 2;
      const distance = Math.hypot(dx, dy);
      const min = 40;
      const max = 150;
      if (distance < min || distance > max) return reset();

      const strength = Math.sin((distance - min) / (max - min) * Math.PI);
      card.style.transform = `translate(${dx / distance * strength * 12}px, ${dy / distance * strength * 6}px)`;
    });
  }
}

document.addEventListener('astro:page-load', initMagneticCarousels);
