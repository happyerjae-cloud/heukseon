import { courses } from './courses.js?v=4';

// A row of course cards to drag through: the recommended ones come first. Full details are on classes.html.
const picks = ['oneday', 'painting', 'kids', 'duo'];
const hidden = ['advanced', 'member']; // on the class page only
const order = [...picks, ...courses.map((c) => c.id).filter((id) => !picks.includes(id) && !hidden.includes(id))];
const el = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });

const row = document.querySelector('.class-cards');
row.replaceChildren(...order.map((id) => {
  const c = courses.find((course) => course.id === id);
  const card = el('a', 'pick-card');
  card.href = `classes.html#${c.id}`;
  const image = Object.assign(new Image(960, 720), { src: c.image, alt: c.alt, loading: 'lazy' });
  const length = c.group === 'experience' ? c.time : c.period.split(' · ')[0];
  card.append(image, el('span', 'pick-level', c.level), el('h3', '', c.name), el('p', '', c.intro), el('span', 'pick-meta', `${length} · ${c.fee}`));
  return card;
}));

// Touch and trackpads scroll the row by themselves; this adds dragging with a mouse.
let start = null;
let dragged = false;
row.addEventListener('pointerdown', (e) => {
  dragged = false;
  if (e.pointerType === 'mouse' && e.button === 0) start = { x: e.clientX, left: row.scrollLeft };
});
addEventListener('pointermove', (e) => {
  if (!start) return;
  const moved = e.clientX - start.x;
  if (Math.abs(moved) > 5) { dragged = true; row.classList.add('is-dragging'); }
  if (dragged) row.scrollLeft = start.left - moved;
});
const release = () => { start = null; row.classList.remove('is-dragging'); };
addEventListener('pointerup', release);
addEventListener('pointercancel', release);
// letting go of a drag must not open the card under the pointer
row.addEventListener('click', (e) => { if (dragged) { e.preventDefault(); dragged = false; } }, true);
row.addEventListener('dragstart', (e) => e.preventDefault());

// < and > move one card at a time; each disappears at its end of the row.
const [prev, next] = ['.is-prev', '.is-next'].map((name) => document.querySelector(`.row-nav${name}`));
const step = (way) => {
  const card = row.firstElementChild.offsetWidth + parseFloat(getComputedStyle(row).columnGap);
  row.scrollBy({ left: way * card, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
};
prev.addEventListener('click', () => step(-1));
next.addEventListener('click', () => step(1));
const sync = () => {
  // cards snap to the text margin, not to the screen edge
  row.style.scrollPaddingInline = getComputedStyle(row).paddingLeft;
  prev.hidden = row.scrollLeft < 8;
  next.hidden = row.scrollLeft > row.scrollWidth - row.clientWidth - 8;
};
row.addEventListener('scroll', sync, { passive: true });
new ResizeObserver(sync).observe(row);
