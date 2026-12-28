// Course data: the list, the picture, the curriculum window and booking all read from here.
const courses = [
  {
    id: 'oneday',
    group: 'experience',
    level: '원데이',
    name: '흙과의 첫 만남',
    intro: '손끝에서 시작되는 작은 창작. 나만의 생활 도자기를 만들어 보세요.',
    period: '1회',
    time: '2시간',
    size: '6명',
    target: '누구나',
    fee: '65,000원',
    works: '핸드빌딩: 머그컵, 접시, 소스볼 / 물레: 컵, 작은 화병, 그릇',
    image: 'assets/classes/course-oneday.jpg',
    alt: '원데이 대표 작품인 머그컵과 접시의 가상 렌더 이미지',
    unit: '수업 순서',
    sessions: [
      ['흙과 도구 소개 · 10분', '흙의 성질과 도구 사용법을 알아봅니다.'],
      ['작품 선택 · 10분', '만들 형태와 크기를 정합니다.'],
      ['성형 · 60분', '강사의 시범을 보고 직접 만듭니다.'],
      ['장식 · 30분', '문양, 질감, 유약 색상을 고릅니다.'],
      ['기록 및 정리 · 10분', '작품을 촬영하고 수령 방법을 안내받습니다.']
    ],
    goal: '하루 동안 나만의 생활 도자기 형태를 완성합니다.',
    pickup: '건조, 정형, 초벌, 시유, 재벌은 공방에서 이어서 진행합니다. 수령까지 4~6주를 예상하며 작품 상태에 따라 달라집니다.',
  },
  {
    id: 'basic',
    group: 'regular',
    level: '초급',
    name: '흙을 익히다',
    intro: '흙의 성질을 이해하고 생활 도자기의 기본 형태를 익힙니다.',
    period: '8주 · 8회',
    time: '2시간',
    size: '4명',
    target: '입문자',
    fee: '480,000원',
    works: '머그컵, 접시, 생활 그릇',
    image: 'assets/classes/course-basic.jpg',
    alt: '초급 대표 작품인 생활 그릇과 머그컵의 가상 렌더 이미지',
    unit: '주차별 수업',
    sessions: [
      ['1주차 · 흙의 이해', '반죽, 꼬막밀기, 핀칭'],
      ['2주차 · 코일링', '흙가래로 그릇 제작'],
      ['3주차 · 판 성형', '접시 제작'],
      ['4주차 · 정형과 시유', '정형, 준비된 초벌 기물 시유'],
      ['5주차 · 물레 기초', '중심 잡기, 중심 뚫기'],
      ['6주차 · 물레 성형', '원통형 컵 제작'],
      ['7주차 · 굽 깎기', '굽 정형, 손잡이 접합'],
      ['8주차 · 유약과 마무리', '준비된 초벌 작품 시유와 점검']
    ],
    goal: '강사의 도움을 받아 기본 생활 도자기를 제작합니다.',
    pickup: '건조와 소성은 주차에 맞춰 서두르지 않습니다. 수령 시점은 작품 상태와 가마 일정에 따라 안내합니다.',
  },
  {
    id: 'intermediate',
    group: 'regular',
    level: '중급',
    name: '선을 빚다',
    intro: '다양한 성형과 표면 장식으로 자신만의 선과 질감을 발견합니다.',
    period: '8주 · 8회',
    time: '2시간 30분',
    size: '4명',
    target: '기초 경험자',
    fee: '560,000원',
    works: '화병, 주전자, 테이블웨어 세트',
    image: 'assets/classes/course-intermediate.jpg',
    alt: '중급 대표 작품인 화병과 주전자의 가상 렌더 이미지',
    unit: '주차별 수업',
    sessions: [
      ['1주차 · 형태와 비례', '높이, 두께, 균형 조절'],
      ['2주차 · 대형 기물', '넓은 접시, 큰 볼'],
      ['3주차 · 물레 심화', '목이 좁은 화병'],
      ['4주차 · 복합 구조', '뚜껑, 손잡이, 주둥이 접합'],
      ['5주차 · 표면 장식', '음각, 양각, 상감'],
      ['6주차 · 유약 실험', '테스트 타일 제작, 초벌 기물 시유'],
      ['7주차 · 개인 디자인', '디자인과 성형'],
      ['8주차 · 작품 마무리', '정형, 준비된 테스트 결과 분석']
    ],
    goal: '형태를 계획하고 알맞은 성형·장식 기법을 선택합니다.',
    pickup: '건조와 소성은 주차에 맞춰 서두르지 않습니다. 수령 시점은 작품 상태와 가마 일정에 따라 안내합니다.',
  },
  {
    id: 'advanced',
    group: 'regular',
    level: '심화',
    name: '나만의 결을 완성하다',
    intro: '정해진 형태를 넘어 자신만의 조형 언어를 탐구합니다.',
    period: '12주 · 12회',
    time: '3시간',
    size: '3명',
    target: '중급 이수 또는 동등 경험',
    fee: '960,000원',
    works: '비대칭 화병, 조형 오브제, 실험 유약 작품',
    image: 'assets/classes/course-advanced.jpg',
    alt: '심화 대표 작품인 비대칭 화병의 가상 렌더 이미지',
    unit: '주차별 수업',
    sessions: [
      ['1주차 · 작품 기획', '콘셉트, 레퍼런스'],
      ['2주차 · 조형 연구', '스케치, 비례'],
      ['3주차 · 소재 실험', '흙, 수축률, 질감'],
      ['4주차 · 형태 실험', '비대칭, 비틀림'],
      ['5주차 · 샘플 제작', '소형 프로토타입'],
      ['6주차 · 유약 연구', '색상, 광택, 질감'],
      ['7주차 · 결과 분석', '샘플 검토, 디자인 확정'],
      ['8주차 · 본 작품 제작', '개인 작품 성형'],
      ['9주차 · 조형 마무리', '구조 보완, 정형, 장식'],
      ['10주차 · 소성 준비', '건조, 균열 점검'],
      ['11주차 · 시유', '건조·초벌을 마친 작품에 유약 적용'],
      ['12주차 · 작품 평가', '결과물 분석, 크리틱, 촬영']
    ],
    goal: '개인의 디자인 의도를 담은 작품을 만듭니다.',
    pickup: '본 작품의 건조·소성이 늦어지면 최종 평가와 수령은 수업이 끝난 뒤 진행합니다.',
  },
  {
    id: 'kids',
    group: 'experience',
    level: '어린이',
    name: '작은 손의 흙놀이',
    intro: '흙을 만지고 빚으며 내 그릇을 만드는 시간. 4~5세는 보호자와 함께합니다.',
    period: '1회',
    time: '1시간',
    size: '4명',
    target: '4~9세',
    fee: '50,000원',
    works: '작은 그릇, 접시',
    image: 'assets/classes/course-kids.jpg',
    alt: '어린이 수업 작품 예시인 작은 그릇의 가상 렌더 이미지',
    unit: '수업 순서',
    sessions: [
      ['흙 만져보기 · 10분', '흙을 누르고 굴리며 촉감을 익힙니다.'],
      ['손으로 빚기 · 30분', '손성형으로 작은 그릇이나 접시를 만듭니다.'],
      ['색칠하기 · 15분', '원하는 색과 무늬를 골라 꾸밉니다.'],
      ['마무리 · 5분', '작품에 이름을 남기고 수령 방법을 안내합니다.']
    ],
    goalTitle: '수업 목표',
    goal: '흙과 친해지며 나만의 작은 기물을 완성합니다. 유약과 소성은 강사가 맡습니다.',
    pickup: '건조와 소성을 거쳐 수령까지 4~6주를 예상하며, 작품 상태에 따라 달라집니다.',
  },
  {
    id: 'duo',
    group: 'experience',
    level: '2인',
    name: '둘이 빚는 하루',
    intro: '커플, 친구, 부모와 자녀가 나란히 앉아 한 쌍의 기물을 만듭니다.',
    period: '1회',
    time: '2시간',
    size: '3팀',
    target: '2인 1조',
    fee: '120,000원',
    works: '한 쌍의 컵, 함께 쓰는 접시',
    image: 'assets/classes/course-duo.jpg',
    alt: '2인 수업 작품 예시인 컵의 가상 렌더 이미지',
    unit: '수업 순서',
    sessions: [
      ['흙과 도구 소개 · 10분', '흙의 성질과 도구 사용법을 알아봅니다.'],
      ['함께 디자인하기 · 15분', '둘이 어울리는 형태와 크기를 정합니다.'],
      ['성형 · 60분', '강사의 시범을 보고 각자 만듭니다.'],
      ['장식 · 25분', '문양과 유약 색상을 함께 고릅니다.'],
      ['기록 및 정리 · 10분', '작품을 촬영하고 수령 방법을 안내받습니다.']
    ],
    goalTitle: '수업 목표',
    goal: '함께 쓸 한 쌍의 기물을 완성합니다. 수강료는 2인 기준입니다.',
    pickup: '건조와 소성을 거쳐 수령까지 4~6주를 예상하며, 작품 상태에 따라 달라집니다.',
  },
  {
    id: 'painting',
    group: 'experience',
    level: '페인팅',
    name: '그림 얹는 시간',
    intro: '초벌을 마친 기물에 그림을 그립니다. 흙을 처음 만져도 괜찮습니다.',
    period: '1회',
    time: '1시간 30분',
    size: '6명',
    target: '누구나',
    fee: '40,000원',
    works: '그림 접시, 그림 컵',
    image: 'assets/classes/course-painting.jpg',
    alt: '페인팅 수업에 쓰는 초벌 접시의 가상 렌더 이미지',
    unit: '수업 순서',
    sessions: [
      ['기물 고르기 · 10분', '접시, 컵 등 초벌 기물을 고릅니다.'],
      ['밑그림 · 20분', '무늬를 정하고 연필로 옮깁니다.'],
      ['채색 · 50분', '안료로 색을 올립니다.'],
      ['마무리 · 10분', '수령 방법을 안내합니다.']
    ],
    goalTitle: '수업 목표',
    goal: '원하는 그림을 담은 기물을 만듭니다. 유약과 재벌은 공방에서 진행합니다.',
    pickup: '시유와 재벌을 거쳐 수령까지 3~4주를 예상합니다.',
  },
  {
    id: 'member',
    group: 'member',
    level: '회원권',
    name: '자유 작업 회원권',
    intro: '배운 것을 내 속도로 이어가는 작업 시간. 원하는 날 예약해 사용합니다.',
    period: '1개월 · 8회',
    time: '3시간',
    size: '4명',
    target: '초급 수료 이상',
    fee: '180,000원',
    works: '자유 주제의 생활 도자기',
    image: 'assets/classes/course-member.jpg',
    alt: '회원 작업 예시인 테이블웨어의 가상 렌더 이미지',
    unit: '이용 안내',
    sessions: [
      ['예약', '원하는 날짜와 시간을 미리 예약합니다.'],
      ['작업', '물레와 작업대, 기본 도구를 사용해 자유롭게 작업합니다.'],
      ['보관', '진행 중인 작품은 지정된 선반에 보관합니다.'],
      ['소성', '소성 일정과 비용은 작품에 따라 따로 안내합니다.']
    ],
    goalTitle: '이용 조건',
    goal: '초급 과정을 수료했거나 그에 준하는 경험이 있는 분이 이용합니다. 가마는 강사가 관리합니다.',
    pickup: '건조와 소성을 거쳐 수령까지 4~6주를 예상하며, 작품 상태에 따라 달라집니다.',
  },
];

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
const detailButton = (c) => {
  const button = el('button', { type: 'button', className: 'class-button', textContent: '상세 커리큘럼 보기' });
  button.addEventListener('click', () => openDetail(c, button));
  return button;
};

const section = document.querySelector('#classes');
const visual = section.querySelector('.class-visual');
const list = section.querySelector('.class-list');
let selected = courses[0].id;

// ---- picture side (wide screens): all images are stacked and cross-faded, so nothing loads mid-switch ----
const frames = courses.map((c) => picture(c));
visual.append(el('div', { className: 'class-frame' }, ...frames));

// ---- three group tabs, each with its own accordion of courses ----
const tabs = el('div', { className: 'class-tabs' });
tabs.setAttribute('role', 'tablist');
tabs.setAttribute('aria-label', '클래스 종류');
section.querySelector('.class-split').before(tabs);

const tabButtons = new Map();
const panels = new Map();
const items = new Map();
const lastIn = new Map(groups.map((group) => [group.id, inGroup(group.id)[0].id]));

function courseItem(c) {
  const button = el('button', { type: 'button', id: `class-${c.id}` },
    el('span', { className: 'class-level', textContent: c.level }),
    el('span', { className: 'class-name', textContent: c.name }),
    el('i', { ariaHidden: 'true' }));
  button.setAttribute('aria-controls', `panel-${c.id}`);
  // on phones the picture sits inside the open item
  const inner = el('div', { className: 'class-inner' },
    el('figure', { className: 'class-mobile-figure' }, picture(c, { loading: 'lazy' })),
    el('p', { textContent: c.intro }), factList(facts(c)), detailButton(c));
  const panel = el('div', { className: 'class-panel', id: `panel-${c.id}` }, el('div', {}, inner));
  panel.setAttribute('role', 'region');
  panel.setAttribute('aria-labelledby', button.id);
  const item = el('div', { className: 'class-item' }, el('h3', {}, button), panel);
  items.set(c.id, { item, button });
  // Items open and close on their own: nothing above the pressed one changes, so the screen stays put.
  button.addEventListener('click', () => {
    setOpen(c.id, !item.classList.contains('is-open'));
    show(c.id);
  });
  return item;
}

groups.forEach((group, i) => {
  const tab = el('button', { type: 'button', id: `class-tab-${group.id}`, textContent: group.title });
  const panel = el('div', { className: 'class-group', id: `class-group-${group.id}` }, ...inGroup(group.id).map(courseItem));
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', panel.id);
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  tab.addEventListener('click', () => show(lastIn.get(group.id)));
  tab.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = groups[(i + step + groups.length) % groups.length].id;
    show(lastIn.get(next));
    tabButtons.get(next).focus();
  });
  tabs.append(tab);
  tabButtons.set(group.id, tab);
  panels.set(group.id, panel);
});
list.replaceChildren(...panels.values());

function setOpen(id, expanded) {
  const { item, button } = items.get(id);
  item.classList.toggle('is-open', expanded);
  button.setAttribute('aria-expanded', String(expanded));
}

// Switches to the course's tab and puts its picture up.
function show(id) {
  selected = id;
  const { group } = byId(id);
  lastIn.set(group, id);
  tabButtons.forEach((tab, key) => {
    tab.setAttribute('aria-selected', String(key === group));
    tab.tabIndex = key === group ? 0 : -1;
  });
  panels.forEach((panel, key) => { panel.hidden = key !== group; });
  items.forEach(({ item }, key) => item.classList.toggle('is-selected', key === id));
  frames.forEach((frame, i) => {
    const on = courses[i].id === id;
    frame.classList.toggle('is-shown', on);
    frame.setAttribute('aria-hidden', String(!on));
  });
}

// ---- curriculum window ----
const detail = document.querySelector('#detail-dialog');
const detailBody = detail.querySelector('.detail-body');
let opener = null;

// Each week opens and closes on its own; only the first starts open.
function weeks(c) {
  return el('div', { className: 'course-weeks' }, ...c.sessions.map(([title, body], i) => {
    const content = el('div', { id: `session-${c.id}-${i}`, className: 'week-body', hidden: i !== 0 }, el('p', { textContent: body }));
    const button = el('button', { type: 'button' }, el('span', { textContent: title }), el('i', { ariaHidden: 'true' }));
    button.setAttribute('aria-expanded', String(i === 0));
    button.setAttribute('aria-controls', content.id);
    button.addEventListener('click', () => {
      content.hidden = !content.hidden;
      button.setAttribute('aria-expanded', String(!content.hidden));
    });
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

// ---- booking is a demonstration: no personal details are asked for, and nothing is sent or stored ----
const booking = document.querySelector('#booking-dialog');
const form = booking.querySelector('form');
const choice = form.elements.course;
const summary = document.querySelector('#booking-summary');
const result = document.querySelector('#booking-result');
let bookingOpener = null;
choice.replaceChildren(...groups.map((group) => el('optgroup', { label: group.title },
  ...inGroup(group.id).map((c) => el('option', { value: c.id, textContent: `${c.level} · ${c.name}` })))));
const describe = () => {
  const c = byId(choice.value);
  summary.textContent = `${c.period} · 회당 ${c.time} · 정원 ${c.size} · 가상 수강료 ${c.fee}`;
  result.textContent = '';
};
choice.addEventListener('change', () => { setOpen(choice.value, true); show(choice.value); describe(); });
function openBooking(id, from) {
  bookingOpener = from;
  form.reset();
  choice.value = id;
  describe();
  booking.showModal();
}
form.addEventListener('submit', (e) => {
  e.preventDefault();
  result.textContent = `선택 확인: ${byId(choice.value).name}, ${form.elements.day.value}. 데모 화면이라 실제 예약은 접수되지 않았습니다.`;
  result.scrollIntoView({ block: 'nearest' });
});
booking.querySelector('.dialog-header button').addEventListener('click', () => booking.close());
booking.addEventListener('close', () => {
  // the button that led here may belong to an item that has since been folded
  (bookingOpener?.checkVisibility?.({ visibilityProperty: true }) ? bookingOpener : items.get(selected).button).focus({ preventScroll: true });
});

items.forEach((_, id) => setOpen(id, false));
groups.forEach((group) => setOpen(lastIn.get(group.id), true));
show(selected);

// The sticky picture sits below the fixed header, whatever its height.
const header = document.querySelector('.site-header');
const measure = () => section.style.setProperty('--header', `${header.offsetHeight || 90}px`);
addEventListener('resize', measure);
measure();

// Title, picture and list rise in one after another, once.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  section.classList.add('will-reveal');
  const watcher = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    section.classList.add('is-revealed');
    watcher.disconnect();
  }, { rootMargin: '0px 0px -15% 0px' });
  watcher.observe(section);
}
