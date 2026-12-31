// The works page scatters its pieces: a new mix of sizes and places on every visit, never overlapping.
(() => {
  const wall = document.querySelector('.work-gallery');
  if (!wall) return;
  const between = (min, max) => min + Math.random() * (max - min);
  const items = [...wall.children];
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  // the pieces with a turning film (js/works.js) stay near the top, mixed at random with three others
  const filmed = (item) => /object(04|08|14)\./.test(item.getAttribute('href'));
  const others = items.filter((item) => !filmed(item));
  const upper = [...items.filter(filmed), ...others.splice(0, 3)];
  for (let i = upper.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [upper[i], upper[j]] = [upper[j], upper[i]];
  }
  items.splice(0, items.length, ...upper, ...others);
  // drawn once, so resizing the window does not reshuffle the wall
  const dice = items.map((item, i) => ({ size: i % 3 === 0 ? between(.75, 1) : between(0, .65), side: Math.random(), pick: Math.random(), gap: Math.random() }));
  items.forEach((item) => wall.append(item));
  wall.classList.add('is-scattered');

  // The wall is cut into narrow strips; each piece goes to one of the highest free places.
  const strips = 24;
  function lay() {
    const width = wall.clientWidth;
    const phone = width < 600;
    const strip = width / strips;
    const depth = Array(strips).fill(0);
    items.forEach((item, i) => {
      const die = dice[i];
      const [small, large] = phone ? [11, 17] : [6, 11];
      const span = Math.round(small + die.size * (large - small));
      const places = [];
      for (let start = 0; start + span <= strips; start++) places.push({ start, top: Math.max(...depth.slice(start, start + span)) });
      const highest = Math.min(...places.map((place) => place.top));
      const near = places.filter((place) => place.top <= highest + width * .06);
      const place = near[Math.floor(die.pick * near.length)];
      const space = phone ? 16 : 32;
      const top = place.top + (place.top ? space + die.gap * space * 2 : die.gap * space * 2);
      item.style.width = `${span * strip - space / 2}px`;
      item.style.left = `${place.start * strip + die.side * space / 2}px`;
      item.style.top = `${top}px`;
      depth.fill(top + item.offsetHeight, place.start, place.start + span);
    });
    wall.style.height = `${Math.max(...depth)}px`;
  }
  let width = 0;
  new ResizeObserver(() => { if (wall.clientWidth !== width) { width = wall.clientWidth; lay(); } }).observe(wall);
})();
