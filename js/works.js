// A pot in a photograph opens its own picture in a window (hovering previews it, see style.css).
const workDialog=document.querySelector('#work-dialog');
let workOpener=null;
// glaze and forming method, listed under the name both on hover and in the window
const facts=spot=>{
  const list=document.createElement('dl');list.className='work-facts';
  for(const [term,value] of [['유약',spot.dataset.glaze],['성형',spot.dataset.form]]){
    const row=list.appendChild(document.createElement('div'));
    row.append(Object.assign(document.createElement('dt'),{textContent:term}),Object.assign(document.createElement('dd'),{textContent:value}));
  }
  return list;
};
const pots=document.querySelectorAll('.work-display .spot,.work-crop');
pots.forEach(spot=>{
  const name=spot.querySelector('.spot-preview>span')||spot.querySelector(':scope>span');
  const caption=Object.assign(document.createElement('span'),{className:'work-caption'});
  name.className='work-name';name.replaceWith(caption);caption.append(name,facts(spot));
});
pots.forEach(spot=>spot.addEventListener('click',e=>{
  // on the home page a pot is a link to the works page, so let it go there
  if(spot.getAttribute('href')==='works.html')return;
  e.preventDefault();
  const picture=spot.querySelector('img'),large=workDialog.querySelector('img');
  large.src=spot.getAttribute('href');large.alt=picture.alt;
  workDialog.querySelector('h2').textContent=spot.dataset.name;
  workDialog.querySelector('.work-facts')?.remove();workDialog.append(facts(spot));
  playTurn(spot,large);
  workOpener=spot;workDialog.showModal();
}));
// pieces with a film of themselves turning show it in place of the photograph
const turning={'04':'is-tall','08':'','14':''};
let film=null;
function playTurn(spot,photograph){
  const number=spot.getAttribute('href').match(/object(\d+)\.jpg/)?.[1];
  const has=number in turning;
  photograph.style.display=has?'none':'';
  if(film){film.pause();film.hidden=true;}
  if(!has)return;
  if(!film){
    film=Object.assign(document.createElement('video'),{muted:true,loop:true,playsInline:true});
    photograph.after(film);
    // a film that cannot be loaded gives the window back to the photograph
    film.addEventListener('error',()=>{film.hidden=true;photograph.style.display='';});
  }
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  film.className=turning[number];
  film.setAttribute('aria-label',`${spot.dataset.name}을 돌려 보는 영상`);
  film.controls=still;
  film.poster=spot.getAttribute('href');
  film.src=`img/web/object${number}_around.mp4`;
  film.hidden=false;
  if(!still)film.play().catch(()=>{film.controls=true;});
}
workDialog.addEventListener('close',()=>film?.pause());
workDialog.querySelector('button').addEventListener('click',()=>workDialog.close());
// only a tap outside the window closes it; its own margin also reports the dialog as the target
workDialog.addEventListener('click',e=>{
  if(e.target!==workDialog)return;
  const r=workDialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)workDialog.close();
});
workDialog.addEventListener('close',()=>workOpener?.focus({preventScroll:true}));

// Home works: a magnifier for a mouse only. The glass stands beside the pot, clear of its spotlight,
// and a thin square on the pot marks the part that is shown.
const study=document.querySelector('.work-display');
if(study&&matchMedia('(hover: hover) and (min-width: 801px)').matches){
  const zoom=2.4,photo=study.querySelector(':scope>img');
  const lens=Object.assign(document.createElement('div'),{className:'work-lens',ariaHidden:'true'});
  const label=lens.appendChild(document.createElement('span'));
  const mark=Object.assign(document.createElement('div'),{className:'work-mark',ariaHidden:'true'});
  study.append(mark,lens);study.classList.add('has-lens');
  const hide=()=>{lens.classList.remove('is-on');mark.classList.remove('is-on');study.classList.remove('is-looking');};
  study.addEventListener('pointermove',e=>{
    const spot=e.target.closest('.spot');
    if(e.pointerType!=='mouse'||!spot)return hide();
    const r=photo.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    const size=lens.offsetWidth,half=size/2;
    const at=name=>Number(spot.style.getPropertyValue(name))/100;
    // the spotlight is as wide as this (js/motion.js); the glass starts where it ends
    const centre=(at('--x')+at('--w')/2)*r.width,beam=Math.max(at('--w')*1.5,.17)*r.width/2;
    const right=centre+beam,left=right+size<=r.width+40?right:centre-beam-size;
    const top=Math.min(Math.max((at('--y')+at('--h')/2)*r.height-half,0),r.height-size);
    lens.style.left=`${Math.max(left,-40)}px`;
    lens.style.top=`${top}px`;
    lens.style.backgroundImage=`url("${photo.currentSrc||photo.src}")`;
    lens.style.backgroundSize=`${r.width*zoom}px ${r.height*zoom}px`;
    // the point under the pointer lands in the middle of the glass (clientLeft is its border)
    lens.style.backgroundPosition=`${half-lens.clientLeft-x*zoom}px ${half-lens.clientTop-y*zoom}px`;
    const view=size/zoom;
    Object.assign(mark.style,{left:`${x-view/2}px`,top:`${y-view/2}px`,width:`${view}px`,height:`${view}px`});
    label.textContent=`${spot.dataset.name} · ${spot.dataset.glaze}`;
    lens.classList.add('is-on');mark.classList.add('is-on');study.classList.add('is-looking');
  });
  study.addEventListener('pointerleave',hide);
}

// Phones, home page: a dot for each swipe card, the one in view lit.
const swipe=document.querySelector('.work-swipe');
if(swipe){
  const cards=[...swipe.children],dots=document.querySelector('.work-dots');
  cards.forEach(()=>dots.append(document.createElement('i')));
  const light=()=>{
    const step=cards[1].offsetLeft-cards[0].offsetLeft;
    // the last card cannot reach the left edge, so the end of the row lights the last dot
    const end=swipe.scrollLeft+swipe.clientWidth>=swipe.scrollWidth-2;
    const now=end&&swipe.scrollLeft>0?cards.length-1:Math.round(swipe.scrollLeft/(step||1));
    [...dots.children].forEach((dot,i)=>dot.classList.toggle('is-on',i===now));
  };
  swipe.addEventListener('scroll',light,{passive:true});
  light();
}

// Works page: a card on the home page asks for one piece (?work=08), so its window opens on arrival.
const asked=new URLSearchParams(location.search).get('work');
if(/^\d\d$/.test(asked??'')){
  document.querySelector(`.work-crop[href$="object${asked}.jpg"]`)?.click();
}
