import * as THREE from '../vendor/three.module.js';
import {createKilnStory,chapters,finishedChapter} from './kiln-story.js?v=copy-2';
import {GLTFLoader} from '../vendor/GLTFLoader.js';
import {showFilm} from './film.js?v=swap1cta-1';

const $=s=>document.querySelector(s);
const stage=$('#stage'), status=$('#load-status'), fallback=$('#fallback');
const hero=document.querySelector('.home-hero'), isHero=!!hero;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
// Lifts the loading screen (index.html) once there is something finished to show.
const reveal=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>dispatchEvent(new Event('heukseon:ready'))));
let renderer;
// ?no3d shows what a browser without WebGL gets.
try { if(isHero&&new URLSearchParams(location.search).has('no3d'))throw new Error('3D turned off'); renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'}); }
catch(error){status.textContent='3D를 표시할 수 없어 콘셉트 이미지를 보여드립니다.';console.error(error);showFilm(hero);reveal();}
if(renderer) init().catch(error=>{status.textContent='모델을 불러오지 못했습니다. 새로고침해 주세요.'; fallback.hidden=false; renderer.domElement.hidden=true; console.error(error); showFilm(hero); reveal();});

async function init(){
  const stageButtons=[...document.querySelectorAll('[data-stage]')];
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=.95;
  renderer.shadowMap.enabled=true;
  // Trial look for the first scene; only the plain PCF filter can soften shadow edges.
  renderer.shadowMap.type=isHero?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;
  const canvas=renderer.domElement;
  canvas.setAttribute('aria-label','비틀린 곡선 3D 화병. 드래그와 방향키로 회전합니다. 빛 이동 모드에서는 조명이 움직입니다.');
  canvas.tabIndex=0;
  stage.append(canvas);
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(34,1,.1,50);
  const target=new THREE.Vector3(0,-.02,0);
  const group=new THREE.Group();scene.add(group);
  let yaw=.48, tilt=12, auto=!reduced.matches, visible=true, frame=0,last=0,transition=null;
  const glazes={
    ivory:{color:'#ddd0b7',roughness:.78,clearcoat:.04,description:'빛을 따라 드러나는 미세한 흙의 결, 부드럽게 마감한 입구.',finish:'무광 · 미세한 흙의 요철'},
    ink:{color:'#343d38',roughness:.63,clearcoat:.10,description:'깊은 먹빛 위로 흐르는 빛이 비틀린 윤곽을 드러냅니다.',finish:'은은한 광택 · 차분한 먹빛'},
    blue:{color:'#426e80',roughness:.54,clearcoat:.16,description:'푸른 표면 위의 반사가 곡선에 또렷한 깊이를 더합니다.',finish:'유광 · 깊은 푸른 표면'}
  };
  // Deterministic fine grain: the same texture remains fixed as the object rotates.
  const grainSize=128,grain=new Uint8Array(grainSize*grainSize*4);
  let seed=47;for(let i=0;i<grainSize*grainSize;i++){seed=(1664525*seed+1013904223)>>>0;const value=65+(seed%150);grain.set([value,value,value,255],i*4);}
  const bump=new THREE.DataTexture(grain,grainSize,grainSize);bump.wrapS=bump.wrapT=THREE.RepeatWrapping;bump.repeat.set(2,2);bump.magFilter=THREE.LinearFilter;bump.minFilter=THREE.LinearFilter;bump.needsUpdate=true;
  const material=new THREE.MeshPhysicalMaterial({color:glazes.ivory.color,roughness:.78,metalness:0,clearcoat:.04,clearcoatRoughness:.6,bumpMap:bump,bumpScale:.045});
  const clayPixels=new Uint8Array(grain.length);
  for(let i=0;i<grain.length;i+=4){const v=grain[i]<83?207:232+Math.floor((grain[i]-65)/150*23);clayPixels.set([v,v,v,255],i);}
  const clayColor=new THREE.DataTexture(clayPixels,grainSize,grainSize);clayColor.wrapS=clayColor.wrapT=THREE.RepeatWrapping;clayColor.repeat.set(2,2);clayColor.magFilter=THREE.LinearFilter;clayColor.minFilter=THREE.LinearFilter;clayColor.needsUpdate=true;material.map=clayColor;
  // A locally generated studio environment: large softboxes, no external HDR download.
  const studio=new THREE.Scene();studio.background=new THREE.Color('#c2c4bc');
  function softbox(w,h,pos,intensity){const light=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color().setScalar(intensity),side:THREE.DoubleSide}));light.position.set(...pos);light.lookAt(0,0,0);studio.add(light);}
  softbox(4,7,[-4,3,4],4);softbox(2,6,[4,1,2],2);softbox(5,3,[0,5,-2],3);
  const pmrem=new THREE.PMREMGenerator(renderer);const env=pmrem.fromScene(studio,.03);scene.environment=env.texture;material.envMapIntensity=.22;
  studio.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});pmrem.dispose();
  const hemi=new THREE.HemisphereLight(0xfff9ef,0x827664,.32);scene.add(hemi);
  const key=new THREE.DirectionalLight(0xfff4de,3.7);key.position.set(-3.8,4,3.5);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-3;key.shadow.camera.right=3;key.shadow.camera.top=4;key.shadow.camera.bottom=-3;key.shadow.normalBias=.012;key.shadow.bias=-.0001;key.shadow.radius=2;scene.add(key);
  const fill=new THREE.DirectionalLight(0xe1eaf0,.18);fill.position.set(4,2,-3);scene.add(fill);
  const gltf=await new GLTFLoader().loadAsync('./models/heukseon-rounded-vase.glb');
  const vase=gltf.scene;
  const meshes=[];
  vase.traverse(o=>{if(o.isMesh){meshes.push(o);const old=o.material;if(Array.isArray(old))old.forEach(m=>m.dispose());else old?.dispose();o.material=material;o.castShadow=true;o.receiveShadow=true;}});
  // Generated Blender mesh has no UVs: add a continuous cylindrical mapping for fine grain.
  meshes.forEach(o=>{if(!o.geometry.attributes.uv){const pos=o.geometry.attributes.position,uv=[];o.geometry.computeBoundingBox();const box=o.geometry.boundingBox;const height=box.max.y-box.min.y||1;for(let i=0;i<pos.count;i++)uv.push(Math.atan2(pos.getZ(i),pos.getX(i))/(2*Math.PI)+.5,(pos.getY(i)-box.min.y)/height);o.geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));}});
  const bounds=new THREE.Box3().setFromObject(vase),center=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3());
  const scale=3.1/size.y;vase.scale.setScalar(scale);vase.position.copy(center).multiplyScalar(-scale);group.add(vase);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.ShadowMaterial({opacity:.43}));floor.rotation.x=-Math.PI/2;floor.position.y=-1.515;floor.receiveShadow=true;scene.add(floor);
  // Broad contact shadow grounds the narrow foot without a visible pedestal.
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;const ctx=shadowCanvas.getContext('2d');const gradient=ctx.createRadialGradient(64,64,0,64,64,64);gradient.addColorStop(0,'rgba(40,40,30,.22)');gradient.addColorStop(.35,'rgba(40,40,30,.12)');gradient.addColorStop(1,'rgba(40,40,30,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);
  const shadowTex=new THREE.CanvasTexture(shadowCanvas);const contact=new THREE.Mesh(new THREE.PlaneGeometry(2.5,1.8),new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));contact.rotation.x=-Math.PI/2;contact.position.y=-1.51;scene.add(contact);
  const narrative=isHero?createKilnStory({scene,group,meshes,material,key,fill,hemi,irregular:isHero}):null;
  const studioLook=isHero?(await import('./studio-look.js?v=20')).createStudioLook({renderer,scene,group,material,key,hemi,fill,floor,contact,narrative,hero}):null;
  let storyState={index:0,t:0,growth:1,angle:0,dark:0,fire:0},storyTime=0,storyPaused=false,lastChapter=-1,shownCopy=0,frameDt=.016;
  let scrollTarget=0,progress=0,hoverX=0,hoverY=0,hoverTargetX=0,hoverTargetY=0;
  const pointer={x:0,y:0,active:false};
  let lightMode=false, lightAzimuth=-.82,lightHeight=4;
  function updateLight(){key.position.set(Math.sin(lightAzimuth)*5.4,lightHeight,Math.cos(lightAzimuth)*5.4);}
  function updateCamera(){
    const phase=storyState.index+storyState.t;
    const extra=isHero?5+7*Math.sin(Math.PI*THREE.MathUtils.smoothstep(phase,.75,2.25)):0;
    const a=THREE.MathUtils.clamp(tilt+extra,-85,85)*Math.PI/180;
    const radius=7.8;
    const aimY=target.y-(isHero?.25*(1-storyState.growth):0);
    camera.position.set(0,aimY+Math.sin(a)*radius,Math.cos(a)*radius);camera.lookAt(0,aimY,0);floor.visible=contact.visible=tilt+extra>=0;
  }
  function resize(){const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w/h<.65?45:34;fit(w,h);updateCamera();draw();}
  // Narrow screens put the words under the piece: size and place the piece in the room between logo and words.
  const stacked=matchMedia('(max-width:1100px)');
  let frames=null;
  function fit(w,h){
    frames=null;camera.zoom=1;camera.clearViewOffset();camera.updateProjectionMatrix();
    if(!isHero||!stacked.matches)return;
    const copy=$('.hero-copy'),title=$('#story-title'),text=$('#story-copy');
    const shown=[title.textContent,text.textContent];
    let copyTop=h;
    // The longest chapter decides, so the piece does not change size from one chapter to the next.
    [...chapters,finishedChapter].forEach(words=>{
      title.textContent=words.title;text.textContent=words.copy;
      copyTop=Math.min(copyTop,copy.offsetTop);
    });
    [title.textContent,text.textContent]=shown;
    const brand=$('.hero-brand'),top=brand.offsetTop+brand.offsetHeight+16,end=copyTop-12;
    group.position.set(0,0,0);updateCamera();camera.updateMatrixWorld();
    const at=(x,y,z=0)=>{const v=new THREE.Vector3(x,y,z).project(camera);return {x:(v.x+1)/2*w,y:(1-v.y)/2*h};};
    const head=at(0,1.35).y,wide=at(1.5,-1.5).x-at(-1.5,-1.5).x;
    const place=foot=>{
      const zoom=Math.min(1.15,Math.max(.3,(end-top)/(foot-head)),w*.92/wide);
      return {zoom,offset:h/2+((head+foot)/2-h/2)*zoom-(top+end)/2};
    };
    // The wheel reaches further down than the piece, so the first stage is framed on its own.
    frames={bare:place(at(0,-1.85).y),wheel:place(at(0,-1.65,1.35).y)};
    camera.zoom=frames.wheel.zoom;camera.setViewOffset(w,h,0,frames.wheel.offset,w,h);camera.updateProjectionMatrix();
  }
  document.fonts.ready.then(resize);
  const warmBackground=new THREE.Color('#e7e4db'),darkBackground=new THREE.Color('#1b202c'),fireBackground=new THREE.Color('#20100c'),finishedBackground=new THREE.Color('#b3ada0');
  function draw(){
    group.position.x=isHero&&!stacked.matches?.5:0;
    group.position.y=0;
    group.rotation.x=0;
    if(isHero){lightAzimuth=-.82+hoverX*1.1;lightHeight=4-hoverY*2;updateLight();}
    if(narrative){
      storyState=narrative.update(progress,storyTime,reduced.matches,{azimuth:lightAzimuth,height:lightHeight,pointer,camera,dt:frameDt});
      group.rotation.y=yaw+storyState.angle+hoverX*.14;group.rotation.z=0;
      const bg=warmBackground.clone().lerp(darkBackground.clone().lerp(fireBackground,storyState.fire),storyState.dark).lerp(finishedBackground,storyState.finished);
      hero.style.setProperty('--story-bg','#'+bg.getHexString());
      hero.style.setProperty('--story-ink','#'+new THREE.Color('#30352e').lerp(new THREE.Color('#ece4d5'),storyState.dark).getHexString());
      hero.style.setProperty('--story-muted','#'+new THREE.Color('#69705e').lerp(new THREE.Color('#aaa99f'),storyState.dark).lerp(new THREE.Color('#30352e'),storyState.finished).getHexString());
      const edge=storyState.t,last=storyState.index===4,done=last&&edge>=.75;
      // Each description fades out before the next one; the last one hands over to the finished piece.
      const fadeIn=storyState.index===0?1:THREE.MathUtils.smoothstep(edge,0,.13);
      const fade=done?THREE.MathUtils.smoothstep(edge,.75,.81):fadeIn*(1-THREE.MathUtils.smoothstep(edge,last?.69:.86,last?.75:1));
      for(const id of ['#story-stage','#story-title','#story-copy'])$(id).style.opacity=fade;
      hero.dataset.finished=storyState.finished.toFixed(3);hero.dataset.tone=storyState.dark>.45?'dark':'light';
      hero.dataset.chapter=String(storyState.index);hero.dataset.growth=storyState.growth.toFixed(3);hero.dataset.rotation=group.rotation.y.toFixed(3);hero.dataset.coating=storyState.coating.toFixed(3);
      const copyKey=done?5:storyState.index;
      if(shownCopy!==copyKey){
        shownCopy=copyKey;const words=done?finishedChapter:chapters[copyKey];
        $('#story-title').textContent=words.title;$('#story-copy').textContent=words.copy;
        const stage=$('#story-stage');if(stage)stage.textContent=done?'COMPLETE':chapters[copyKey].en.replace(/^\d+ — /,'');
        // the new words arrive one after another: stage name, title, then description
        if(!matchMedia('(prefers-reduced-motion:reduce)').matches)['#story-stage','#story-title','#story-copy'].forEach((id,i)=>{
          const line=$(id);if(!line)return;
          line.getAnimations().forEach(a=>a.cancel());
          line.animate([{opacity:0,translate:'0 18px'},{opacity:1,translate:'0 0'}],{duration:600,delay:i*180,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'});
        });
      }
      if(lastChapter!==storyState.index){
        lastChapter=storyState.index;
        stageButtons.forEach((button,i)=>button.toggleAttribute('data-done',i<lastChapter));
        stageButtons.forEach((button,i)=>i===lastChapter?button.setAttribute('aria-current','step'):button.removeAttribute('aria-current'));
        const hint=$('.scroll-cue');if(hint)hint.textContent=lastChapter===2||lastChapter===4?'불 앞에서 마우스나 손끝을 움직여 보세요':'스크롤해서 흙을 빚어 보세요';
        document.querySelectorAll('button[data-chapter]').forEach((button,i)=>button.setAttribute('aria-current',String(i===lastChapter)));
        $('.glaze-panel')?.classList.toggle('is-relevant',lastChapter>=3);
      }
    }else group.rotation.y=yaw+hoverX*.14;
    floor.position.y=-1.515+group.position.y;contact.position.y=floor.position.y+.005;contact.position.x=group.position.x;
    updateCamera();
    if(frames){
      const left=1-THREE.MathUtils.smoothstep(storyState.index+storyState.t,.75,1.35),mix=key=>THREE.MathUtils.lerp(frames.bare[key],frames.wheel[key],left);
      camera.zoom=mix('zoom');camera.view.offsetY=mix('offset');camera.updateProjectionMatrix();
    }
    studioLook?.(storyState,storyTime);renderer.render(scene,camera);
  }
  function loop(now){frame=0;if(!visible||document.hidden)return;const dt=Math.min((now-last)/1000,.05)||0;last=now;frameDt=dt;
    if(auto)yaw+=dt*.18;
    if(!storyPaused&&!reduced.matches)storyTime+=dt;
    const ease=1-Math.exp(-dt*4);
    progress+= (scrollTarget-progress)*ease;hoverX+=(hoverTargetX-hoverX)*ease;hoverY+=(hoverTargetY-hoverY)*ease;
    if(isHero)hero.style.setProperty('--hero-p',progress.toFixed(4));
    if(transition){const t=Math.min(1,(now-transition.start)/650),e=t*t*(3-2*t);material.color.copy(transition.color).lerp(transition.target.color,e);material.roughness=THREE.MathUtils.lerp(transition.roughness,transition.target.roughness,e);material.clearcoat=THREE.MathUtils.lerp(transition.clearcoat,transition.target.clearcoat,e);if(t===1)transition=null;}
    draw();if(auto||transition||(isHero&&!storyPaused&&!reduced.matches&&(storyState.embers>.005))||Math.abs(scrollTarget-progress)>.0001||Math.abs(hoverTargetX-hoverX)>.001||Math.abs(hoverTargetY-hoverY)>.001)frame=requestAnimationFrame(loop);
  }
  function onScroll(){if(!isHero)return;const rect=hero.getBoundingClientRect();scrollTarget=THREE.MathUtils.clamp(-rect.top/Math.max(1,hero.offsetHeight-2*innerHeight),0,1);if(reduced.matches)progress=scrollTarget;wake();}
  window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll);
  function wake(){if(!frame&&visible&&!document.hidden){last=performance.now();frame=requestAnimationFrame(loop);}}
  function setAuto(value){auto=value;$('#auto')?.setAttribute('aria-pressed',String(value));if($('#auto'))$('#auto').textContent=value?'회전 멈춤':'자동 회전';wake();}
  document.querySelectorAll('.swatches [data-glaze]').forEach((button,index)=>button.addEventListener('click',()=>{const g=glazes[button.dataset.glaze];document.querySelectorAll('.swatches [data-glaze]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));$('#glaze-description').textContent=g.description;$('#finish').textContent=g.finish;$('.number').textContent=`유약 0${index+1} / 03`;if(reduced.matches){material.color.set(g.color);material.roughness=g.roughness;material.clearcoat=g.clearcoat;transition=null;draw();}else transition={start:performance.now(),color:material.color.clone(),roughness:material.roughness,clearcoat:material.clearcoat,target:{color:new THREE.Color(g.color),roughness:g.roughness,clearcoat:g.clearcoat}};wake();}));
  if(isHero){
    // Each step jumps to the point where that stage has finished changing; the pot then eases there.
    const stops=[.8,.65,.83,.8,.84];
    stageButtons.forEach((button,i)=>button.addEventListener('click',()=>{const top=window.scrollY+hero.getBoundingClientRect().top;window.scrollTo({top:top+(i+stops[i])/5*.72*(hero.offsetHeight-2*innerHeight),behavior:'instant'});}));
    canvas.setAttribute('aria-label','스크롤로 감상하는 도자기 제작 과정. 마우스를 움직이면 빛이 반응하고 불씨가 피어납니다.');
    canvas.style.touchAction='pan-y';
    hero.addEventListener('pointermove',e=>{const r=stage.getBoundingClientRect();hoverTargetX=(e.clientX-r.left)/r.width*2-1;hoverTargetY=(e.clientY-r.top)/r.height*2-1;pointer.x=hoverTargetX;pointer.y=-hoverTargetY;pointer.active=true;wake();},{passive:true});
    // Touch drags scroll the page and cancel pointer events, so follow touches as well.
    const touch=e=>{const r=stage.getBoundingClientRect(),p=e.touches[0];pointer.x=(p.clientX-r.left)/r.width*2-1;pointer.y=1-(p.clientY-r.top)/r.height*2;pointer.active=true;wake();};
    hero.addEventListener('touchstart',touch,{passive:true});hero.addEventListener('touchmove',touch,{passive:true});
    hero.addEventListener('touchend',()=>{pointer.active=false;},{passive:true});
    hero.addEventListener('pointerleave',()=>{pointer.active=false;hoverTargetX=hoverTargetY=0;wake();});
  }else{
  document.querySelectorAll('button[data-chapter]').forEach(button=>button.addEventListener('click',()=>{
    const index=Number(button.dataset.chapter),local=index===4?.96:.45;
    const start=window.scrollY+hero.getBoundingClientRect().top;
    window.scrollTo({top:start+(index+local)/5*(hero.offsetHeight-innerHeight),behavior:reduced.matches?'instant':'smooth'});
  }));
  $('#story-pause')?.addEventListener('click',()=>{storyPaused=!storyPaused;$('#story-pause').setAttribute('aria-pressed',String(storyPaused));$('#story-pause').textContent=storyPaused?'불씨 움직임 재생':'불씨 움직임 멈춤';wake();});
  $('#auto').addEventListener('click',()=>setAuto(!auto));
  function rotate(delta){setAuto(false);yaw+=delta;draw();}
  $('#left').addEventListener('click',()=>rotate(-Math.PI/8));$('#right').addEventListener('click',()=>rotate(Math.PI/8));
  $('#reset').addEventListener('click',()=>{setAuto(false);yaw=.48;tilt=12;$('#tilt').value=12;$('#tilt-value').textContent='12°';updateCamera();draw();});
  function setTilt(value){tilt=THREE.MathUtils.clamp(value,-85,85);$('#tilt').value=tilt;$('#tilt-value').textContent=Math.round(tilt)+'°';updateCamera();draw();}
  $('#up').addEventListener('click',()=>{setAuto(false);setTilt(tilt+15);});
  $('#down').addEventListener('click',()=>{setAuto(false);setTilt(tilt-15);});
  canvas.addEventListener('keydown',event=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)){event.preventDefault();if(lightMode){lightAzimuth+=event.key==='ArrowLeft'?-.15:event.key==='ArrowRight'?.15:0;lightHeight=THREE.MathUtils.clamp(lightHeight+(event.key==='ArrowUp'?.3:event.key==='ArrowDown'?-.3:0),.8,8);updateLight();draw();return;}setAuto(false);if(event.key==='ArrowLeft'||event.key==='ArrowRight')rotate(event.key==='ArrowLeft'?-.15:.15);else setTilt(tilt+(event.key==='ArrowUp'?10:-10));}});
  let freeTouch=false,drag=null;
  function gesture(){if(!isHero)return;$('.gesture').textContent=lightMode?'빛 이동 중 · 드래그 또는 방향키로 조명 조절':freeTouch?'상하좌우 드래그 · 3D 조작 종료 후 스크롤':'드래그로 회전 · 빛 이동을 누르면 조명 조절';}
  function syncTouch(){canvas.style.touchAction=freeTouch||lightMode?'none':'pan-y';gesture();}
  $('#light-mode')?.addEventListener('click',()=>{lightMode=!lightMode;$('#light-mode').setAttribute('aria-pressed',String(lightMode));$('.gallery').classList.toggle('light-drag',lightMode);syncTouch();});
  $('#light-reset')?.addEventListener('click',()=>{lightAzimuth=-.82;lightHeight=4;updateLight();draw();});
  $('#interact').addEventListener('click',()=>{freeTouch=!freeTouch;$('#interact').setAttribute('aria-pressed',String(freeTouch));$('#interact').textContent=freeTouch?'3D 조작 종료':'3D 조작';syncTouch();drag=null;});
  canvas.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;setAuto(false);drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,tilt,lightAzimuth,lightHeight,axis:null};canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{
    if(!drag){if(e.pointerType==='mouse'&&!reduced.matches){const r=canvas.getBoundingClientRect();hoverTargetX=(e.clientX-r.left)/r.width*2-1;hoverTargetY=(e.clientY-r.top)/r.height*2-1;wake();}return;}
    if(e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(lightMode){lightAzimuth=drag.lightAzimuth+dx*.009;lightHeight=THREE.MathUtils.clamp(drag.lightHeight-dy*.025,.8,8);updateLight();draw();return;}
    if(!drag.axis&&Math.hypot(dx,dy)>5)drag.axis=Math.abs(dx)>Math.abs(dy)?'x':'y';
    if(e.pointerType==='mouse'||freeTouch){yaw=drag.yaw+dx*.008;setTilt(drag.tilt+dy*.3);}else if(drag.axis==='x'){yaw=drag.yaw+dx*.008;draw();}
  });
  canvas.addEventListener('pointerleave',()=>{hoverTargetX=hoverTargetY=0;wake();});
  const end=()=>{drag=null;};canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);canvas.addEventListener('lostpointercapture',end);
  $('#tilt').addEventListener('input',()=>{setAuto(false);setTilt(+$('#tilt').value);});
  }
  const ro=new ResizeObserver(resize);ro.observe(stage);
  const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)wake();});io.observe(stage);document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake();});reduced.addEventListener('change',()=>{if(reduced.matches){setAuto(false);hoverX=hoverY=hoverTargetX=hoverTargetY=0;onScroll();draw();}else{setAuto(true);onScroll();}});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();setAuto(false);fallback.hidden=false;canvas.hidden=true;status.textContent='3D 연결이 중단되었습니다. 페이지를 새로고침해 주세요.';showFilm(hero);});
  updateLight();resize();onScroll();fallback.hidden=true;status.textContent='';setAuto(auto);reveal();
  window.addEventListener('pagehide',event=>{if(event.persisted)return;cancelAnimationFrame(frame);ro.disconnect();io.disconnect();window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',onScroll);scene.traverse(o=>{o.geometry?.dispose();if(o.material) o.material.dispose();});narrative?.dispose();bump.dispose();clayColor.dispose();shadowTex.dispose();env.dispose();renderer.dispose();},{once:true});
  // Read-only diagnostics for verifying the generated surface and UI state.
  window.heukseon={getState:()=>({source:'Blender GLB · rounded rim revision',story:narrative?.getState(),progress,lightAzimuth,lightHeight,lightMode,meshCount:meshes.length,vertices:meshes.reduce((sum,o)=>sum+o.geometry.attributes.position.count,0),yaw,auto,tilt,glaze:document.querySelector('[data-glaze][aria-pressed="true"]').dataset.glaze})};
}
