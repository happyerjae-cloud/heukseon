// Brand story page: words and pictures rise in once, and the large photographs drift very slowly.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const watcher = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-in');
    watcher.unobserve(entry.target);
  }), { rootMargin: '0px 0px -8% 0px' });
  // the page is only hidden-until-seen once this script is able to show it again
  document.documentElement.classList.add('can-reveal');
  document.querySelectorAll('[data-reveal]').forEach((part) => watcher.observe(part));

  const pictures = [...document.querySelectorAll('.about-drift')];
  let queued = false;
  function drift() {
    queued = false;
    pictures.forEach((picture) => {
      const frame = picture.parentElement.getBoundingClientRect();
      if (frame.bottom < 0 || frame.top > innerHeight) return;
      // -1 as the frame enters from below, 1 as it leaves above
      const passed = (innerHeight / 2 - (frame.top + frame.height / 2)) / ((innerHeight + frame.height) / 2);
      picture.style.setProperty('--drift', `${(passed * 18).toFixed(1)}px`);
    });
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(drift); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  drift();
})();
