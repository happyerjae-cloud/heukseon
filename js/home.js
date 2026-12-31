// The header stays out of the 3D sequence and appears once it has been scrolled past.
const header=document.querySelector('.site-header'),hero=document.querySelector('.home-hero');
function syncHeader(){const show=document.querySelector('#intro-story').getBoundingClientRect().top<=header.offsetHeight+30;header.classList.toggle('is-visible',show);if(!show&&!menu.hidden)closeMenu();}
addEventListener('scroll',syncHeader,{passive:true});addEventListener('resize',syncHeader);syncHeader();
// Skip jumps straight past the sequence instead of smooth-scrolling through every scene.
function jumpFromIntro(link,target){document.querySelector(link).addEventListener('click',e=>{e.preventDefault();const next=document.querySelector(target);next.tabIndex=-1;next.scrollIntoView({behavior:'instant'});next.focus({preventScroll:true});syncHeader();});}
jumpFromIntro('.hero-skip','#intro-story');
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
// Pictures below the intro are fetched and decoded ahead of time. Left to load as they arrive, they are
// decoded in the middle of their entrance, which Safari shows as a jolt.
addEventListener('load',()=>setTimeout(()=>{
 document.querySelectorAll('#intro-story img, .class-cards img, #works .work-display > img, #works .work-swipe img').forEach(img=>{
  if(!img.offsetParent)return; // not shown at this width
  img.loading='eager';img.decode().catch(()=>{});
 });
},600));
