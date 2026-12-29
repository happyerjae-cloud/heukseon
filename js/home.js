const processData=[
 ['흙에 첫 번째 선을 만듭니다.','손으로 누르고 쌓거나, 물레 위에서 천천히 끌어올립니다. 손의 힘과 속도에 따라 기물의 곡선이 달라집니다.'],
 ['기다리는 동안 형태가 자리 잡습니다.','성형한 기물의 수분을 천천히 줄이고 굽과 표면을 다듬습니다. 충분히 건조한 뒤 초벌을 거쳐 유약을 입힐 준비를 합니다.'],
 ['첫 번째 불로 형태를 단단하게 만듭니다.','충분히 건조한 기물을 초벌구이합니다. 이후 식힌 기물에 유약을 입힐 준비를 합니다.'],
 ['형태 위에 표면의 표정을 더합니다.','초벌한 기물에 유약을 입힙니다. 완성된 색과 광택은 유약뿐 아니라 흙과 소성 조건의 영향을 함께 받습니다.'],
 ['불을 지나 일상의 기물이 됩니다.','시유한 기물을 다시 굽고 충분히 식힙니다. 완성 상태를 확인한 뒤 사용할 수 있는 기물로 마무리합니다.']
];
// One picture per stage: file, description for screen readers, caption.
const processPhotos=[
 ['home-making.png','물레 위 작은 기물의 벽을 손으로 다듬는 제작 장면','손이 지나간 자리'],
 ['process-drying.jpg','줄지어 놓고 말리는 유약 없는 연회색 컵들','천천히 마르는 시간'],
 ['process-bisque.jpg','선반 위에 놓인 유약 없는 붉은 흙빛 기물들','유약 전의 흙빛'],
 ['process-glaze.jpg','작업대에서 접시에 흰 유약을 부어 입히는 장면','표면에 입히는 유약'],
 ['process-firing.jpg','불빛이 비치는 가마 벽돌 위에 놓인 유약 컵들','불을 지나 남은 색']
];
const photo=document.querySelector('.process-photo img'),caption=document.querySelector('.process-photo figcaption span');
function showPhoto(index){const [file,alt,text]=processPhotos[index],src='assets/'+file;if(photo.getAttribute('src')===src)return;photo.src=src;photo.alt=alt;photo.dataset.stage=index;caption.textContent=text;
 photo.animate?.([{opacity:.2},{opacity:1}],{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:400,easing:'ease-out'});}
// Fetch the other pictures as the section comes near, so a tab change does not flash.
new IntersectionObserver(([entry],watcher)=>{if(!entry.isIntersecting)return;processPhotos.forEach(([file])=>{new Image().src='assets/'+file;});watcher.disconnect();},{rootMargin:'100% 0px'}).observe(document.querySelector('.process-photo'));
const tabs=[...document.querySelectorAll('[data-step]')], panel=document.querySelector('#process-panel');
function selectStep(index,focus=false){tabs.forEach((t,i)=>{t.setAttribute('aria-selected',String(i===index));t.tabIndex=i===index?0:-1;});panel.setAttribute('aria-labelledby',tabs[index].id);panel.querySelector('.process-number').textContent='0'+(index+1);panel.querySelector('h4').textContent=processData[index][0];panel.querySelector('p').textContent=processData[index][1];showPhoto(index);if(focus)tabs[index].focus();}
tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>selectStep(i));tab.addEventListener('keydown',e=>{let next;if(e.key==='ArrowRight')next=(i+1)%tabs.length;if(e.key==='ArrowLeft')next=(i+tabs.length-1)%tabs.length;if(e.key==='Home')next=0;if(e.key==='End')next=tabs.length-1;if(next!==undefined){e.preventDefault();selectStep(next,true);}});});
// The header stays out of the 3D sequence and appears once it has been scrolled past.
const header=document.querySelector('.site-header'),hero=document.querySelector('.home-hero');
function syncHeader(){const show=document.querySelector('#story').getBoundingClientRect().top<=header.offsetHeight+30;header.classList.toggle('is-visible',show);if(!show&&!menu.hidden)closeMenu();}
addEventListener('scroll',syncHeader,{passive:true});addEventListener('resize',syncHeader);syncHeader();
// Skip jumps straight past the sequence instead of smooth-scrolling through every scene.
function jumpFromIntro(link,target){document.querySelector(link).addEventListener('click',e=>{e.preventDefault();const next=document.querySelector(target);next.tabIndex=-1;next.scrollIntoView({behavior:'instant'});next.focus({preventScroll:true});syncHeader();});}
jumpFromIntro('.hero-skip','#story');
jumpFromIntro('.hero-cta','#classes');
// When the sequence ends the hero shrinks away while the next section slides over it.
function syncExit(){const past=-hero.getBoundingClientRect().top-(hero.offsetHeight-2*innerHeight);hero.style.setProperty('--exit',Math.min(1,Math.max(0,past/innerHeight)).toFixed(3));}
addEventListener('scroll',syncExit,{passive:true});addEventListener('resize',syncExit);syncExit();
// Arriving from another page at a section: go there, and hold it for a moment while late fonts and pictures
// still move the page. The visitor's first touch, wheel, key or click ends the hold at once.
const arrival=location.hash&&document.getElementById(location.hash.slice(1));
if(arrival){
 let held=true;const let_go=()=>{held=false;document.documentElement.style.scrollBehavior='';};
 ['wheel','touchstart','pointerdown','keydown'].forEach(type=>addEventListener(type,let_go,{once:true,passive:true}));
 const go=()=>{if(!held)return;arrival.scrollIntoView({behavior:'instant'});syncHeader();};
 addEventListener('load',()=>{go();const timer=setInterval(go,200);setTimeout(()=>{clearInterval(timer);let_go();},2500);});
}
