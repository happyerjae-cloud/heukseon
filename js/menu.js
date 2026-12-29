const toggle=document.querySelector('.menu-toggle');
const menu=document.querySelector('#mobile-menu');
function closeMenu(){toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','메뉴 열기');menu.hidden=true;}
toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'메뉴 닫기':'메뉴 열기');menu.hidden=!open;});
// account links follow whether someone is logged in (the key is the one js/store.js writes)
const loggedIn=(()=>{try{return Boolean(JSON.parse(localStorage.getItem('heukseon:user')));}catch{return false;}})();
document.querySelectorAll('.desktop-nav,.mobile-menu').forEach(nav=>{
  const link=(href,text)=>{const a=Object.assign(document.createElement('a'),{href,textContent:text});if(location.pathname.endsWith('/'+href))a.setAttribute('aria-current','page');nav.append(a);return a;};
  link('my.html','내 예약');
  if(loggedIn)link('account.html','로그아웃').addEventListener('click',e=>{e.preventDefault();localStorage.removeItem('heukseon:user');location.reload();});
  else link('account.html','로그인');
});
menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){closeMenu();toggle.focus();}});

// The header takes the colour of whatever section is passing beneath it, and light text on dark ones.
const siteHeader=document.querySelector('.site-header');
const bands=[...document.querySelectorAll('.about-works,.about-start,.about-cta,#works,#story,#classes,#visit,#faq,.account,.site-footer')];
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
