import { courses, unitOf, totalFee } from './courses.js?v=4';
import { currentUser, reservations, cancel, pay, dayLabel, today } from './store.js?v=3';

const user = currentUser();
if (!user) location.replace('account.html?next=my');

const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
const list = document.querySelector('.booking-list');

function card(r) {
  const course = courses.find((c) => c.id === r.course);
  const past = r.date < today();
  const button = el('button', { type: 'button', textContent: '예약 취소' });
  // a second press confirms, so one slip does not remove a reservation
  button.addEventListener('click', () => {
    if (button.dataset.sure) { cancel(r.number); render(); return; }
    button.dataset.sure = '1';
    button.textContent = '한 번 더 누르면 취소됩니다';
  });
  button.addEventListener('blur', () => { delete button.dataset.sure; button.textContent = '예약 취소'; });
  let payButton = '';
  if (!past && !r.paid) {
    payButton = el('button', { type: 'button', className: 'booking-pay', textContent: '결제하기' });
    payButton.addEventListener('click', () => { pay(r.number); render(); });
  }
  return el('article', { className: `booking-item${past ? ' is-past' : ''}` },
    el('img', { src: course.image, alt: '', width: 120, height: 120 }),
    el('div', {},
      el('span', { className: 'booking-state', textContent: past ? '지난 예약' : r.paid ? '결제 완료' : '접수 완료 · 결제 전' }),
      el('h2', { textContent: `${course.level} · ${course.name}` }),
      el('p', { textContent: `${dayLabel(r.date)} ${r.time} · ${r.people || 1}${unitOf(course)}` }),
      el('p', { textContent: `${totalFee(course, r.people || 1)} · 예약번호 ${r.number}` })),
    past ? '' : el('div', { className: 'booking-buttons' }, payButton, button));
}

function render() {
  const mine = reservations().sort((a, b) => a.date.localeCompare(b.date));
  list.replaceChildren(...mine.map(card));
  document.querySelector('.booking-empty').hidden = mine.length > 0;
}
if (user) {
  document.querySelector('#my-name').textContent = `${user.name} 님의 예약입니다.`;
  render();
}
