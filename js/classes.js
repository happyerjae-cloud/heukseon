import { courses, capacity, unitOf, totalFee } from './courses.js?v=4';
import { currentUser, reservations, reserve, seatsTaken, dayLabel, today, hasPassed } from './store.js?v=5';

const groups = [
  { id: 'experience', title: '체험 클래스' },
  { id: 'regular', title: '정규 클래스' },
  { id: 'member', title: '공방 회원권' },
];
const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
const byId = (id) => courses.find((c) => c.id === id);
const inGroup = (group) => courses.filter((c) => c.group === group);
const facts = (c) => [['수강 기간', c.period], ['회당 시간', c.time], ['정원', c.size], ['수강 대상', c.target], ['수강료', c.fee]];
const factList = (list) => el('dl', { className: 'class-facts' }, ...list.map(([a, b]) => el('div', {}, el('dt', { textContent: a }), el('dd', { textContent: b }))));
const picture = (c, props = {}) => el('img', { src: c.image, alt: c.alt, width: 960, height: 720, decoding: 'async', ...props });
const actionButton = (className, label, onClick) => {
  const button = el('button', { type: 'button', className, textContent: label });
  button.addEventListener('click', () => onClick(button));
  return button;
};

// ---- every course in view, grouped; no folding ----
function courseRow(c) {
  return el('article', { className: 'course-row', id: `class-${c.id}`, tabIndex: -1 },
    picture(c, { loading: 'lazy' }),
    el('div', { className: 'course-body' },
      el('h3', {}, el('span', { className: 'course-kind', textContent: c.level }), el('span', { className: 'course-name', textContent: c.name })),
      el('p', { textContent: c.intro }),
      factList(facts(c).slice(0, 4)),
      el('div', { className: 'course-foot' },
        el('strong', { className: 'course-fee', textContent: c.fee }),
        actionButton('class-button', '커리큘럼', (from) => openDetail(c, from)),
        actionButton('class-button is-primary', '예약하기', (from) => openBooking(c.id, from)))));
}

const section = document.querySelector('#classes');
const nav = section.querySelector('.group-nav');
nav.replaceChildren(...groups.map((group) => el('a', { href: `#group-${group.id}` }, group.title,
  el('span', { textContent: String(inGroup(group.id).length) }))));
section.querySelector('.course-groups').replaceChildren(...groups.map((group) =>
  el('section', { className: 'course-group', id: `group-${group.id}` },
    el('h2', { textContent: group.title }), ...inGroup(group.id).map(courseRow))));

// ---- curriculum window ----
const detail = document.querySelector('#detail-dialog');
const detailBody = detail.querySelector('.detail-body');
let opener = null;

// A week folds open and shut like the questions on the home page: height and opacity together.
function fold(button, content) {
  const open = button.getAttribute('aria-expanded') !== 'true';
  button.setAttribute('aria-expanded', String(open));
  if (!content.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) { content.hidden = !open; return; }
  const from = content.hidden ? 0 : content.offsetHeight; // part way if it is still moving
  content.getAnimations().forEach((a) => a.cancel());
  content.hidden = false;
  const full = content.offsetHeight;
  content.style.overflow = 'hidden';
  const move = content.animate(
    [{ height: `${from}px`, opacity: from / full || 0 }, { height: `${open ? full : 0}px`, opacity: open ? 1 : 0 }],
    { duration: 300, easing: 'ease', fill: 'forwards' });
  move.onfinish = () => {
    content.hidden = !open;
    content.style.overflow = '';
    move.cancel();
  };
}

// Each week opens and closes on its own; only the first starts open.
function weeks(c) {
  return el('div', { className: 'course-weeks' }, ...c.sessions.map(([title, body], i) => {
    const content = el('div', { id: `session-${c.id}-${i}`, className: 'week-body', hidden: i !== 0 }, el('p', { textContent: body }));
    const button = el('button', { type: 'button' }, el('span', { textContent: title }), el('i', { ariaHidden: 'true' }));
    button.setAttribute('aria-expanded', String(i === 0));
    button.setAttribute('aria-controls', content.id);
    button.addEventListener('click', () => fold(button, content));
    return el('div', { className: 'week' }, el('h4', {}, button), content);
  }));
}

function openDetail(c, from) {
  opener = from;
  const book = el('button', { type: 'button', className: 'course-book', textContent: `${c.name} 예약하기` });
  book.addEventListener('click', () => {
    const back = opener;
    opener = null;
    detail.close();
    openBooking(c.id, back);
  });
  const note = (title, text) => el('div', { className: 'course-note' }, el('h3', { textContent: title }), el('p', { textContent: text }));
  detailBody.replaceChildren(
    el('h2', { id: 'detail-title', textContent: c.name }),
    el('p', { textContent: c.intro }),
    el('p', { className: 'detail-works', textContent: `대표 작품 · ${c.works}` }),
    el('h3', { textContent: c.unit }), weeks(c),
    note(c.goalTitle || '수료 목표', c.goal),
    el('div', { className: 'course-note' }, el('h3', { textContent: '수강 조건' }), factList(facts(c))),
    note('작품 수령 안내', c.pickup),
    book);
  detail.showModal();
  detail.scrollTop = 0;
}
detail.querySelector('.dialog-header button').addEventListener('click', () => detail.close());
detail.addEventListener('close', () => opener?.focus({ preventScroll: true }));

// ---- booking: a pretend reservation kept in this browser (see store.js) ----
const booking = document.querySelector('#booking-dialog');
const form = booking.querySelector('form');
const choice = form.elements.course;
const title = booking.querySelector('#dialog-title');
const summary = document.querySelector('#booking-summary');
const result = document.querySelector('#booking-result');
const done = document.querySelector('#booking-done');
let bookingOpener = null;
choice.replaceChildren(...groups.map((group) => el('optgroup', { label: group.title },
  ...inGroup(group.id).map((c) => el('option', { value: c.id, textContent: `${c.level} · ${c.name}` })))));
const describe = () => {
  const c = byId(choice.value);
  summary.replaceChildren(el('strong', { textContent: `${c.level} · ${c.name}` }), el('br'), `${c.period} · 회당 ${c.time} · 정원 ${c.size} · 가상 수강료 ${c.fee}`);
};
choice.addEventListener('change', describe);

// The party can be as large as the seats still free for the chosen class, date and time.
const people = form.elements.people;
const seats = document.querySelector('#booking-seats');
const sends = [...form.querySelectorAll('[type="submit"]')];
// Open hours, as visit.html states them: closed on Mondays, and every class has to end by 22:00.
const closingMinute = 22 * 60;
const startMinute = { '오전 11시': 11 * 60, '오후 3시': 15 * 60, '오후 7시': 19 * 60 };
const minutesOf = (length) => Number(length.match(/(\d+)시간/)?.[1] || 0) * 60 + Number(length.match(/(\d+)분/)?.[1] || 0);
const closedDay = document.querySelector('#booking-day');
const hours = document.querySelector('#booking-hours');
function applyHours(c) {
  const picked = form.elements.date.value;
  let gone = false; // an hour of today that has already started
  const tooLate = [...form.querySelectorAll('[name="time"]')].filter((slot) => {
    const late = startMinute[slot.value] + minutesOf(c.time) > closingMinute;
    const passed = Boolean(picked) && hasPassed(picked, slot.value);
    gone ||= passed;
    slot.disabled = late || passed;
    if (slot.disabled) slot.checked = false;
    return late;
  });
  hours.textContent = tooLate.length
    ? `22시에 문을 닫아, ${c.time} 수업은 ${tooLate.map((slot) => slot.value).join(', ')}를 고를 수 없습니다.`
    : '운영 시간 10:00~22:00 · 월요일 휴무';
  if (gone) hours.textContent = '오늘 이미 지난 시간은 고를 수 없습니다. ' + hours.textContent;
  const date = form.elements.date.value;
  const monday = Boolean(date) && new Date(`${date}T00:00`).getDay() === 1;
  closedDay.textContent = monday ? '월요일은 휴무입니다. 다른 날짜를 골라 주세요.' : '';
  closedDay.hidden = !monday;
  return monday;
}
function fillPeople() {
  const c = byId(choice.value);
  const unit = unitOf(c);
  const monday = applyHours(c);
  const date = form.elements.date.value;
  const time = form.elements.time.value;
  const taken = date && time ? seatsTaken(c.id, date, time) : 0;
  const left = Math.max(capacity(c) - taken, 0);
  const picked = Number(people.value) || 1;
  people.replaceChildren(...(left
    ? Array.from({ length: left }, (_, i) => el('option', { value: i + 1, textContent: `${i + 1}${unit}${unit === '팀' ? ` (${(i + 1) * 2}명)` : ''}` }))
    : [el('option', { value: '', textContent: '예약 마감' })]));
  people.value = left ? Math.min(picked, left) : '';
  people.disabled = !left || monday;
  sends.forEach((button) => { button.disabled = people.disabled; });
  seats.textContent = date && time && !monday
    ? `남은 자리 ${left}${unit} / 정원 ${c.size}`
    : `정원 ${c.size} · 날짜와 시간을 고르면 남은 자리를 알려드립니다.`;
}
// ---- the month on show; past days and Mondays (closed) cannot be chosen ----
const calendar = form.querySelector('.calendar');
const [monthBack, monthOn] = ['.calendar-prev', '.calendar-next'].map((name) => calendar.querySelector(name));
const days = calendar.querySelector('.calendar-days');
let month = new Date();
const isoOf = (date) => [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
function drawCalendar() {
  const year = month.getFullYear();
  const at = month.getMonth();
  const first = today();
  calendar.querySelector('strong').textContent = `${year}년 ${at + 1}월`;
  monthBack.disabled = isoOf(new Date(year, at, 1)) <= first;
  days.replaceChildren(
    ...Array.from({ length: new Date(year, at, 1).getDay() }, () => el('span')),
    ...Array.from({ length: new Date(year, at + 1, 0).getDate() }, (_, i) => {
      const date = new Date(year, at, i + 1);
      const value = isoOf(date);
      const monday = date.getDay() === 1;
      const day = el('button', { type: 'button', textContent: i + 1, disabled: value < first || monday });
      day.setAttribute('aria-label', `${dayLabel(value)}${monday ? ' 휴무' : ''}`);
      day.setAttribute('aria-pressed', String(value === form.elements.date.value));
      day.addEventListener('click', () => {
        form.elements.date.value = value;
        result.textContent = '';
        for (const other of days.querySelectorAll('button')) other.setAttribute('aria-pressed', String(other === day));
        fillPeople();
      });
      return day;
    }));
}
const turnMonth = (way) => { month = new Date(month.getFullYear(), month.getMonth() + way, 1); drawCalendar(); };
monthBack.addEventListener('click', () => turnMonth(-1));
monthOn.addEventListener('click', () => turnMonth(1));

function openBooking(id, from) {
  // log in first; the chosen class is kept and the window opens on the way back
  if (!currentUser()) {
    sessionStorage.setItem('heukseon:pending', JSON.stringify({ course: id, date: '', time: '' }));
    location.assign('account.html?next=book');
    return;
  }
  bookingOpener = from;
  form.reset();
  form.elements.date.value = ''; // reset() leaves hidden fields as they are
  month = new Date();
  month.setDate(1);
  drawCalendar();
  choice.value = id;
  describe();
  people.replaceChildren();
  fillPeople();
  title.textContent = '수업 예약';
  result.textContent = '';
  form.hidden = false;
  done.hidden = true;
  booking.showModal();
}
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const paying = e.submitter?.name === 'pay';
  const wantedSlot = { course: choice.value, date: form.elements.date.value, time: form.elements.time.value, people: people.value };
  if (!currentUser()) {
    // keep the choice while the visitor logs in
    sessionStorage.setItem('heukseon:pending', JSON.stringify(wantedSlot));
    location.assign('account.html?next=book');
    return;
  }
  if (!wantedSlot.date) {
    result.textContent = '희망 날짜를 골라 주세요.';
    return;
  }
  // the window may have been left open while the hour went by
  if (!wantedSlot.time || hasPassed(wantedSlot.date, wantedSlot.time)) {
    fillPeople();
    result.textContent = '이미 지난 시간은 예약할 수 없습니다. 시간대를 다시 골라 주세요.';
    return;
  }
  if (reservations().some((r) => r.course === wantedSlot.course && r.date === wantedSlot.date && r.time === wantedSlot.time)) {
    result.textContent = '같은 일정으로 이미 예약하셨습니다.';
    return;
  }
  const count = Number(people.value);
  const c = byId(wantedSlot.course);
  // seats may have been taken in another tab since the list was made
  if (!count || count > capacity(c) - seatsTaken(c.id, wantedSlot.date, wantedSlot.time)) {
    fillPeople();
    result.textContent = '남은 자리가 바뀌었습니다. 인원을 다시 확인해 주세요.';
    return;
  }
  const r = reserve(wantedSlot.course, wantedSlot.date, wantedSlot.time, count, paying);
  done.querySelector('dl').replaceWith(factList([['예약번호', r.number], ['과정', `${c.level} · ${c.name}`], ['날짜', dayLabel(r.date)], ['시간', r.time], ['인원', `${r.people}${unitOf(c)}`], ['수강료', totalFee(c, r.people)], ['결제', r.paid ? '결제 완료 (가상)' : '결제 전 · 내 예약에서 할 수 있습니다']]));
  title.textContent = paying ? '예약과 결제가 완료되었습니다' : '예약이 접수되었습니다';
  result.textContent = '';
  form.hidden = true;
  done.hidden = false;
  booking.scrollTop = 0;
});
form.addEventListener('change', (e) => {
  result.textContent = '';
  if (e.target !== people) fillPeople();
});
booking.querySelector('.dialog-header button').addEventListener('click', () => booking.close());
booking.addEventListener('close', () => bookingOpener?.focus({ preventScroll: true }));

// back from logging in: reopen the window with what was chosen
const pending = sessionStorage.getItem('heukseon:pending');
if (pending && currentUser() && new URLSearchParams(location.search).has('resume')) {
  sessionStorage.removeItem('heukseon:pending');
  const slot = JSON.parse(pending);
  openBooking(slot.course, null);
  form.elements.date.value = slot.date;
  if (slot.date) month = new Date(`${slot.date.slice(0, 7)}-01T00:00`);
  drawCalendar();
  form.elements.time.value = slot.time;
  fillPeople();
  if (slot.people && Number(slot.people) <= people.options.length) people.value = slot.people;
  result.textContent = '로그인되었습니다. 내용을 확인하고 예약하기나 결제하기를 눌러 주세요.';
}

// A card on the home page links here as classes.html#<course id>: bring that course into view.
const wanted = document.getElementById(`class-${location.hash.slice(1)}`);
if (wanted) addEventListener('load', () => wanted.scrollIntoView({ block: 'start', behavior: 'instant' }));
