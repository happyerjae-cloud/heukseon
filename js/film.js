// Stands in for the 3D intro when it cannot run: a recording of the same sequence with its words on top.
import {chapters,finishedChapter} from './kiln-story.js?v=copy-2';

// Where each stage begins in assets/video/intro.mp4, in seconds.
const starts=[0,3.5,6.85,10.2,13.55,16.7];

export function showFilm(hero){
  if(!hero||hero.classList.contains('no-3d'))return;
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const film=document.createElement('section');
  film.className='hero-film';
  film.setAttribute('aria-label','도자기가 만들어지는 과정 영상');
  film.innerHTML=`<video muted playsinline preload="${still?'none':'auto'}" poster="assets/video/intro-poster.jpg?v=1" src="assets/video/intro.mp4?v=1"></video>
    <div class="film-copy"><p class="film-stage"></p><h1></h1><p class="film-text"></p><a class="hero-cta" href="#classes">클래스 보기</a></div>
    <div class="film-actions"><button type="button"></button><a href="#intro-story">건너뛰기</a></div>`;
  const video=film.querySelector('video'),button=film.querySelector('button');
  const stage=film.querySelector('.film-stage'),title=film.querySelector('h1'),text=film.querySelector('.film-text');
  let shown=-1;
  function show(index){
    if(index===shown)return;
    shown=index;
    const chapter=chapters[index]||finishedChapter;
    stage.textContent=chapter.name||'완성';
    title.textContent=chapter.title;
    text.textContent=chapter.copy;
  }
  function label(){button.textContent=video.ended?'다시 보기':video.paused?'영상 재생':'일시정지';}
  video.muted=true;
  video.addEventListener('timeupdate',()=>show(starts.findLastIndex(start=>video.currentTime>=start)));
  ['play','pause','ended'].forEach(type=>video.addEventListener(type,label));
  button.addEventListener('click',()=>{if(video.paused)video.play();else video.pause();});
  film.querySelectorAll('a').forEach(link=>link.addEventListener('click',e=>{e.preventDefault();document.querySelector(link.getAttribute('href')).scrollIntoView({behavior:'instant'});}));
  // Visitors who asked for less motion see the finished piece and choose whether to play.
  show(still?chapters.length:0);
  label();
  hero.classList.add('no-3d');
  hero.append(film);
  if(!still)video.play().catch(label);
}
