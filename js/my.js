import { courses, unitOf, totalFee, capacity } from './courses.js?v=4';
import { currentUser, reservations, cancel, pay, reschedule, seatsTaken, dayLabel, today } from './store.js?v=4';

const user = currentUser();
if (!user) location.replace('account.html?next=my');

const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
const list = document.querySelector('.booking-list');

const courseOf = (r) => courses.find((c) => c.id === r.course);
// a regular class meets once a week, on the weekday and hour of the first lesson, once for each session
const lessons = (r) => {
  const course = courseOf(r);
  if (course.group !== 'regular') return [{ date: r.date }];
  return course.sessions.map(([title, body], i) => {
    const day = new Date(`${r.date}T00:00`);
    day.setDate(day.getDate() + 7 * i);
    const date = [day.getFullYear(), day.getMonth() + 1, day.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
    return { date, title, body };
  });
};
// over only when the last lesson has gone by; the next lesson is the first one not yet past
const isPast = (r) => lessons(r).at(-1).date < today();
const nextDate = (r) => (lessons(r).find((l) => l.date >= today()) ?? lessons(r).at(-1)).date;
const shortDay = (date) => new Date(`${date}T00:00`).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' });

// the next lesson stays in view; the others unfold under it, so the row on show never moves
function plan(r) {
  const all = lessons(r);
  const next = all.findIndex((l) => l.date >= today());
  const row = (l, i) => el('li', { className: next < 0 || i < next ? 'is-done' : i === next ? 'is-next' : '' },
    el('time', { dateTime: l.date, textContent: `${shortDay(l.date)} ${r.time}` }),
    el('span', {}, el('strong', { textContent: l.title }), ` ${l.body}`),
    el('em', { textContent: next < 0 || i < next ? '완료' : i === next ? '다음 수업' : '예정' }));
  const rows = all.map(row);
  const coming = next < 0 ? [] : rows.slice(next + 1);
  const done = next < 0 ? rows : rows.slice(0, next);
  const more = el('div', { className: 'booking-more', hidden: true },
    coming.length ? el('ol', {}, ...coming) : '',
    done.length ? el('p', { textContent: '지난 수업' }) : '',
    done.length ? el('ol', {}, ...done) : '',
    el('p', { textContent: '첫 수업과 같은 요일·시간에 매주 진행하는 가상 일정입니다.' }));
  const toggle = el('button', { type: 'button', textContent: '전체 일정 보기 ▾' });
  toggle.setAttribute('aria-expanded', 'false');
  unfolding(toggle, more);
  return el('div', { className: 'booking-plan' },
    el('div', { className: 'booking-plan-head' },
      el('strong', { textContent: next < 0 ? `수업 일정 · 총 ${all.length}회 완료` : `수업 일정 · 총 ${all.length}회` }),
      toggle),
    el('div', {}, next < 0 ? '' : el('ol', {}, rows[next]), more));
}

// the same height-and-fade movement as the folding answers (js/motion.js)
function unfolding(toggle, body) {
  let open = false;
  let running;
  toggle.addEventListener('click', () => {
    const from = body.hidden ? 0 : body.offsetHeight;
    running?.cancel();
    open = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? '일정 접기 ▴' : '전체 일정 보기 ▾';
    body.hidden = false;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { body.hidden = !open; return; }
    const to = open ? body.scrollHeight : 0;
    running = body.animate({ height: [`${from}px`, `${to}px`], opacity: open ? [0, 1] : [1, 0] }, { duration: 350, easing: 'ease' });
    running.onfinish = () => { body.hidden = !open; };
  });
}

// the same hours and rules as booking (js/classes.js): closed on Mondays, every class over by 22:00
const slots = { '오전 11시': 11, '오후 3시': 15, '오후 7시': 19 };
const hoursOf = (length) => Number(length.match(/(\d+)시간/)?.[1] || 0) + Number(length.match(/(\d+)분/)?.[1] || 0) / 60;

function changeForm(r, cancelButton) {
  const course = courseOf(r);
  const open = Object.keys(slots).filter((time) => slots[time] + hoursOf(course.time) <= 22);
  const date = el('input', { type: 'date', name: 'date', required: true, min: today(), value: r.date });
  const time = el('select', { name: 'time' }, ...open.map((t) => el('option', { value: t, textContent: t, selected: t === r.time })));
  const message = el('p', { className: 'booking-message' });
  message.setAttribute('role', 'status');
  const form = el('form', { className: 'booking-change', hidden: true },
    el('label', {}, '날짜', date),
    el('label', {}, '시간', time),
    el('button', { type: 'submit', className: 'booking-pay', textContent: '변경 저장' }),
    cancelButton, message);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const own = date.value === r.date && time.value === r.time;
    const left = capacity(course) - seatsTaken(r.course, date.value, time.value) + (own ? r.people || 1 : 0);
    const problem = own ? '지금 일정과 같습니다.'
      : new Date(`${date.value}T00:00`).getDay() === 1 ? '월요일은 휴무입니다. 다른 날짜를 골라 주세요.'
      : reservations().some((o) => o.number !== r.number && o.course === r.course && o.date === date.value && o.time === time.value) ? '같은 일정으로 이미 예약하셨습니다.'
      : left < (r.people || 1) ? '그 시간은 남은 자리가 부족합니다.' : '';
    if (problem) { message.textContent = problem; return; }
    reschedule(r.number, date.value, time.value);
    render();
  });
  return form;
}

function card(r) {
  const course = courseOf(r);
  const past = isPast(r);
  // a course that has begun can no longer be cancelled here
  const started = !past && r.date < today();
  const button = el('button', { type: 'button', textContent: '예약 취소' });
  // a second press confirms, so one slip does not remove a reservation
  button.addEventListener('click', () => {
    if (button.dataset.sure) { cancel(r.number); render(); return; }
    button.dataset.sure = '1';
    button.textContent = '취소 확인';
  });
  button.addEventListener('blur', () => { delete button.dataset.sure; button.textContent = '예약 취소'; });
  let payButton = '';
  if (!past && !r.paid) {
    payButton = el('button', { type: 'button', className: 'booking-pay', textContent: '결제하기' });
    payButton.addEventListener('click', () => { pay(r.number); render(); });
  }
  const form = past || started ? '' : changeForm(r, button);
  const change = el('button', { type: 'button', textContent: '예약 변경' });
  change.setAttribute('aria-expanded', 'false');
  change.addEventListener('click', () => {
    form.hidden = !form.hidden;
    change.setAttribute('aria-expanded', String(!form.hidden));
    change.textContent = form.hidden ? '예약 변경' : '변경 닫기';
  });
  return el('article', { className: `booking-item${past ? ' is-past' : ''}${r.paid ? ' is-paid' : ''}` },
    el('img', { src: course.image, alt: '', width: 120, height: 120 }),
    el('div', {},
      el('span', { className: 'booking-state', textContent: past ? '지난 예약' : started ? (r.paid ? '수강 중' : '수강 중 · 결제 전') : r.paid ? '결제 완료' : '접수 완료 · 결제 전' }),
      el('h2', { textContent: `${course.level} · ${course.name}` }),
      el('p', { className: 'booking-when' },
        el('strong', { textContent: dayLabel(r.date) }), el('strong', { textContent: r.time }), el('span', { textContent: `${r.people || 1}${unitOf(course)}` })),
      el('p', {}, `${totalFee(course, r.people || 1)} · `, el('span', { className: 'booking-number', textContent: `예약번호 ${r.number}` }))),
    past ? '' : el('div', { className: 'booking-buttons' }, payButton, started ? '' : change),
    form,
    course.group === 'regular' ? plan(r) : '');
}

function render() {
  // coming classes first, soonest on top; the ones already held go to the bottom, latest first
  const mine = reservations().sort((a, b) => isPast(a) - isPast(b) || (isPast(a) ? b.date.localeCompare(a.date) : nextDate(a).localeCompare(nextDate(b))));
  list.replaceChildren(...mine.map(card));
  document.querySelector('.booking-empty').hidden = mine.length > 0;
}
if (user) {
  document.querySelector('#my-name').textContent = `${user.name} 님의 예약입니다. 결제와 취소도 여기에서 할 수 있습니다.`;
  render();
}
