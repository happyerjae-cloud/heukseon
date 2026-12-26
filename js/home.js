const toggle=document.querySelector('.menu-toggle');
const menu=document.querySelector('#mobile-menu');
function closeMenu(){toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','메뉴 열기');menu.hidden=true;}
toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'메뉴 닫기':'메뉴 열기');menu.hidden=!open;});
menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){closeMenu();toggle.focus();}});
const processData=[
 ['흙에 첫 번째 선을 만듭니다.','손으로 누르고 쌓거나, 물레 위에서 천천히 끌어올립니다. 손의 힘과 속도에 따라 기물의 곡선이 달라집니다.'],
 ['기다리는 동안 형태가 자리 잡습니다.','성형한 기물의 수분을 천천히 줄이고 굽과 표면을 다듬습니다. 충분히 건조한 뒤 초벌을 거쳐 유약을 입힐 준비를 합니다.'],
 ['첫 번째 불로 형태를 단단하게 만듭니다.','충분히 건조한 기물을 초벌구이합니다. 이후 식힌 기물에 유약을 입힐 준비를 합니다.'],
 ['형태 위에 표면의 표정을 더합니다.','초벌한 기물에 유약을 입힙니다. 완성된 색과 광택은 유약뿐 아니라 흙과 소성 조건의 영향을 함께 받습니다.'],
 ['불을 지나 일상의 기물이 됩니다.','시유한 기물을 다시 굽고 충분히 식힙니다. 완성 상태를 확인한 뒤 사용할 수 있는 기물로 마무리합니다.']
];
const tabs=[...document.querySelectorAll('[data-step]')], panel=document.querySelector('#process-panel');
function selectStep(index,focus=false){tabs.forEach((t,i)=>{t.setAttribute('aria-selected',String(i===index));t.tabIndex=i===index?0:-1;});panel.setAttribute('aria-labelledby',tabs[index].id);panel.querySelector('.process-number').textContent='0'+(index+1);panel.querySelector('h4').textContent=processData[index][0];panel.querySelector('p').textContent=processData[index][1];if(focus)tabs[index].focus();}
tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>selectStep(i));tab.addEventListener('keydown',e=>{let next;if(e.key==='ArrowRight')next=(i+1)%tabs.length;if(e.key==='ArrowLeft')next=(i+tabs.length-1)%tabs.length;if(e.key==='Home')next=0;if(e.key==='End')next=tabs.length-1;if(next!==undefined){e.preventDefault();selectStep(next,true);}});});
const classes={
 "oneday": {
  "title": "흙과의 첫 만남",
  "intro": "핸드빌딩으로 머그컵·접시·소스볼을, 물레로 컵·작은 화병·그릇을 만듭니다.",
  "works": "2시간 진행 순서",
  "numbered": false,
  "steps": [
   "흙과 도구 소개 (10분): 흙의 성질과 도구 사용법",
   "작품 선택 (10분): 형태와 크기 결정",
   "성형 (60분): 강사 시범과 실습",
   "장식 (30분): 문양, 질감, 유약 색상 선택",
   "기록 및 정리 (10분): 촬영과 수령 안내"
  ],
  "goalTitle": "수업 이후",
  "goal": "건조, 정형, 초벌, 시유, 재벌은 공방에서 이어서 진행합니다. 수령까지 4~6주를 예상하며 작품 상태에 따라 달라집니다."
 },
 "basic": {
  "title": "흙을 익히다",
  "intro": "흙의 성질을 이해하고 생활 도자기의 기본 형태를 익힙니다.",
  "works": "대표 작품: 머그컵, 접시, 생활 그릇",
  "numbered": true,
  "steps": [
   "흙의 이해: 반죽, 꼬막밀기, 핀칭",
   "코일링: 흙가래로 그릇 제작",
   "판 성형: 접시 제작",
   "정형과 시유: 정형, 준비된 초벌 기물 시유",
   "물레 기초: 중심 잡기, 중심 뚫기",
   "물레 성형: 원통형 컵 제작",
   "굽 깎기: 굽 정형, 손잡이 접합",
   "유약과 마무리: 준비된 초벌 작품 시유와 점검"
  ],
  "goalTitle": "수료 목표",
  "goal": "강사의 도움을 받아 기본 생활 도자기를 제작합니다."
 },
 "intermediate": {
  "title": "선을 빚다",
  "intro": "다양한 성형과 표면 장식으로 자신만의 선과 질감을 발견합니다.",
  "works": "대표 작품: 화병, 주전자, 테이블웨어 세트",
  "numbered": true,
  "steps": [
   "형태와 비례: 높이, 두께, 균형 조절",
   "대형 기물: 넓은 접시, 큰 볼",
   "물레 심화: 목이 좁은 화병",
   "복합 구조: 뚜껑, 손잡이, 주둥이 접합",
   "표면 장식: 음각, 양각, 상감",
   "유약 실험: 테스트 타일 제작, 초벌 기물 시유",
   "개인 디자인: 디자인과 성형",
   "작품 마무리: 정형, 준비된 테스트 결과 분석"
  ],
  "goalTitle": "수료 목표",
  "goal": "형태를 계획하고 알맞은 성형·장식 기법을 선택합니다."
 },
 "advanced": {
  "title": "나만의 결을 완성하다",
  "intro": "정해진 형태를 넘어 자신만의 조형 언어를 탐구합니다.",
  "works": "대표 작품: 비대칭 화병, 조형 오브제, 실험 유약 작품",
  "numbered": true,
  "steps": [
   "작품 기획: 콘셉트, 레퍼런스",
   "조형 연구: 스케치, 비례",
   "소재 실험: 흙, 수축률, 질감",
   "형태 실험: 비대칭, 비틀림",
   "샘플 제작: 소형 프로토타입",
   "유약 연구: 색상, 광택, 질감",
   "결과 분석: 샘플 검토, 디자인 확정",
   "본 작품 제작: 개인 작품 성형",
   "조형 마무리: 구조 보완, 정형, 장식",
   "소성 준비: 건조, 균열 점검",
   "시유: 건조·초벌을 마친 작품에 유약 적용",
   "작품 평가: 결과물 분석, 크리틱, 촬영"
  ],
  "goalTitle": "수료 목표",
  "goal": "개인의 디자인 의도를 담은 작품을 만듭니다. 본 작품의 건조·소성이 늦어지면 최종 평가와 수령은 수업이 끝난 뒤 진행합니다."
 }
};
const dialog=document.querySelector('#class-dialog');let opener=null;
document.querySelectorAll('.class-open').forEach(button=>button.addEventListener('click',()=>{opener=button;const c=classes[button.dataset.class];document.querySelector('#dialog-title').textContent=c.title;document.querySelector('#dialog-intro').textContent=c.intro;['works','goal'].forEach(k=>document.querySelector('#dialog-'+k).textContent=c[k]);document.querySelector('#dialog-goal-title').textContent=c.goalTitle;document.querySelector('#dialog-steps').classList.toggle('is-timed',!c.numbered);const list=document.querySelector('#dialog-steps');list.replaceChildren(...c.steps.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));dialog.showModal();dialog.scrollTop=0;}));
const closeDialog=()=>dialog.close();document.querySelector('#dialog-close').addEventListener('click',closeDialog);document.querySelector('.dialog-back').addEventListener('click',closeDialog);dialog.addEventListener('close',()=>opener?.focus());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
// The header stays out of the 3D sequence and appears once it has been scrolled past.
const header=document.querySelector('.site-header'),hero=document.querySelector('.home-hero');
function syncHeader(){const show=document.querySelector('#story').getBoundingClientRect().top<=header.offsetHeight+30;header.classList.toggle('is-visible',show);if(!show&&!menu.hidden)closeMenu();}
addEventListener('scroll',syncHeader,{passive:true});addEventListener('resize',syncHeader);syncHeader();
// Skip jumps straight past the sequence instead of smooth-scrolling through every scene.
document.querySelector('.hero-skip').addEventListener('click',e=>{e.preventDefault();const next=document.querySelector('#story');next.tabIndex=-1;next.scrollIntoView({behavior:'instant'});next.focus({preventScroll:true});syncHeader();});
// When the sequence ends the hero shrinks away while the next section slides over it.
function syncExit(){const past=-hero.getBoundingClientRect().top-(hero.offsetHeight-2*innerHeight);hero.style.setProperty('--exit',Math.min(1,Math.max(0,past/innerHeight)).toFixed(3));}
addEventListener('scroll',syncExit,{passive:true});addEventListener('resize',syncExit);syncExit();
