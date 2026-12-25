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
const classes={hand:{title:'손으로 빚는 형태',intro:'빠르게 회전하는 물레 없이, 손의 움직임으로 작은 볼이나 접시를 만드는 수업입니다.',steps:['흙의 촉감과 기본 도구를 익힙니다.','누르거나 쌓는 방법으로 작은 형태를 만듭니다.','가장자리와 표면을 다듬고 이후 건조·소성 과정을 알아봅니다.']},wheel:{title:'물레로 그리는 곡선',intro:'물레의 회전에 손을 맞추며 작은 잔이나 미니 화병을 만드는 과정을 경험합니다.',steps:['물레와 흙을 다루는 기본 자세를 익힙니다.','도움을 받아 중심을 잡고 기물의 벽을 끌어올립니다.','형태를 마무리하고 이후 다듬기·건조·소성 과정을 알아봅니다.']}};
const dialog=document.querySelector('#class-dialog');let opener=null;
document.querySelectorAll('.class-open').forEach(button=>button.addEventListener('click',()=>{opener=button;const c=classes[button.dataset.class];document.querySelector('#dialog-title').textContent=c.title;document.querySelector('#dialog-intro').textContent=c.intro;const list=document.querySelector('#dialog-steps');list.replaceChildren(...c.steps.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));dialog.showModal();}));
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
