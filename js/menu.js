const toggle=document.querySelector('.menu-toggle');
const menu=document.querySelector('#mobile-menu');
function closeMenu(){toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','메뉴 열기');menu.hidden=true;}
toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'메뉴 닫기':'메뉴 열기');menu.hidden=!open;});
// account links follow whether someone is logged in (the key is the one js/store.js writes)
const loggedIn=(()=>{try{return Boolean(JSON.parse(localStorage.getItem('heukseon:user')));}catch{return false;}})();
document.querySelectorAll('.desktop-nav,.mobile-menu,.hero-menu nav').forEach(nav=>{
  // home opens just past the intro, so it is not sat through again
  const home=Object.assign(document.createElement('a'),{href:'index.html#intro-story',textContent:'홈'});
  nav.prepend(home);
  home.addEventListener('click',e=>{
    const next=document.querySelector('#intro-story');
    if(!next)return; // on another page the link simply goes there (js/home.js finishes the arrival)
    e.preventDefault();
    next.scrollIntoView({behavior:'instant'});
    const heroMenu=home.closest('.hero-menu');
    if(heroMenu)heroMenu.open=false;
  });
  const link=(href,text)=>{const a=Object.assign(document.createElement('a'),{href,textContent:text});if(location.pathname.endsWith('/'+href))a.setAttribute('aria-current','page');nav.append(a);return a;};
  link('my.html','내 예약');
  if(loggedIn)link('account.html','로그아웃').addEventListener('click',e=>{e.preventDefault();localStorage.removeItem('heukseon:user');location.reload();});
  else link('account.html','로그인');
});
menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){closeMenu();toggle.focus();}});

// The header takes the colour of whatever section is passing beneath it, and light text on dark ones.
const siteHeader=document.querySelector('.site-header');
const bands=[...document.querySelectorAll('.about-works,.about-start,.about-cta,#works,#story,#intro-story,#classes,#visit,#faq,.account,.site-footer')];
function tintHeader(){
  const line=siteHeader.offsetHeight;
  const under=bands.findLast(band=>{const r=band.getBoundingClientRect();return r.top<=line&&r.bottom>line-1;});
  let color='';
  for(let node=under;node;node=node.parentElement){
    color=getComputedStyle(node).backgroundColor;
    if(color!=='rgba(0, 0, 0, 0)')break;
  }
  const [r,g,b]=(color.match(/[\d.]+/g)||[255,255,255]).map(Number);
  const dark=Boolean(under)&&.299*r+.587*g+.114*b<128;
  for(const part of [siteHeader,menu]){
    part.style.setProperty('--gnb-bg',under?color:'');
    if(!under)part.style.removeProperty('--gnb-bg');
    part.classList.toggle('is-dark',dark);
  }
}
let tintQueued=false;
const queueTint=()=>{if(!tintQueued){tintQueued=true;requestAnimationFrame(()=>{tintQueued=false;tintHeader();});}};
addEventListener('scroll',queueTint,{passive:true});
addEventListener('resize',queueTint);
addEventListener('load',queueTint);
tintHeader();

// Focus rings are only for people moving with the keyboard: Tab turns them on, a tap or click turns them off.
addEventListener('keydown',e=>{if(e.key==='Tab')document.documentElement.classList.add('by-keyboard');},true);
addEventListener('pointerdown',()=>document.documentElement.classList.remove('by-keyboard'),true);

// Windows leave the way they came, backwards: they sink, shrink and fade, then close.
const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('dialog').forEach(dialog=>{
  const close=dialog.close.bind(dialog);
  dialog.close=value=>{
    if(!dialog.open||still())return close(value);
    if(dialog.classList.contains('is-closing'))return;
    dialog.classList.add('is-closing');
    setTimeout(()=>{dialog.classList.remove('is-closing');close(value);},180);
  };
  // Escape takes the same way out
  dialog.addEventListener('cancel',e=>{if(!e.cancelable||still())return;e.preventDefault();dialog.close();});
});

// The X turns a quarter while the window leaves.
document.addEventListener('click',e=>{
  const button=e.target.closest?.('dialog .dialog-header button');
  if(!button||!button.animate||still())return;
  const turn=button.animate([{rotate:'0deg'},{rotate:'90deg'}],{duration:150,easing:'ease-out',fill:'forwards'});
  setTimeout(()=>turn.cancel(),200);
},true);

// Every button swells a little, sinks, and only then does its work: the click is held back and sent again.
const pressable='button,.hero-cta,.about-button,a.course-book,.class-more,.work-more,.visit-way,.about-more,.group-nav a,.hero-skip';
const released=new WeakSet();
addEventListener('click',e=>{
  const button=e.target.closest?.(pressable);
  // the X turns instead, and a week opens at once
  if(!button||!button.animate||button.closest('.dialog-header,.week,.calendar'))return;
  if(released.delete(button))return;
  if(e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if(button.getAnimations().some(a=>a.id==='press'))return;
  button.animate([{scale:1},{scale:1.08,offset:.4},{scale:.94,offset:.75},{scale:1}],{duration:200,easing:'ease-out',id:'press'})
    .finished.then(()=>{released.add(button);button.click();released.delete(button);},()=>{});
},true);

// The intro has its own menu button (the header is hidden there): a tap elsewhere or Escape shuts it.
const heroMenu=document.querySelector('.hero-menu');
if(heroMenu){
  addEventListener('click',e=>{if(!heroMenu.contains(e.target))heroMenu.open=false;});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&heroMenu.open){heroMenu.open=false;heroMenu.querySelector('summary').focus();}});
}
