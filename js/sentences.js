// Descriptions break between sentences first. A sentence longer than the line is split into even lines (CSS).
(() => {
  const targets = '.story-heading p,.section-heading p,.class-head p,#process-panel p,.process-note,.work-bottom p,.visit-copy p,.pick-card p,.class-inner > p,.course-body > p,.faq-list p,.footer-legal p,.class-disclaimer';
  const split = (p) => {
    if (p.querySelector('.sentence')) return;
    // a middle dot must not start or end a line, so it is glued to its neighbours
    const text = p.textContent.replace(/[ \t\r\n]+/g, ' ').trim().replace(/·/g, '\u2060·\u2060');
    p.replaceChildren(...text.split(/(?<=[.?!]) +/).flatMap((sentence, i) => {
      const span = Object.assign(document.createElement('span'), { className: 'sentence', textContent: sentence });
      return i ? [' ', span] : [span];
    }));
  };
  const run = () => document.querySelectorAll(targets).forEach(split);
  // module scripts add cards and class details, and the process tabs rewrite their text
  addEventListener('DOMContentLoaded', () => {
    run();
    new MutationObserver(run).observe(document.querySelector('main'), { childList: true, subtree: true });
  });
})();
