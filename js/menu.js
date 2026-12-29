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
