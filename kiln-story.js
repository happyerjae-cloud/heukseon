import * as THREE from './vendor/three.module.js';

export const chapters=[
  {name:'성형',en:'01 — SHAPING',title:'돌고,\n빚어지고.',copy:'물레 위의 흙이 두 바퀴를 돌며\n비틀린 곡선의 화병으로 자랍니다.',note:'회전하며 올라오는 형태'},
  {name:'건조',en:'02 — DRYING',title:'빛이 머무는\n기다림.',copy:'형태를 지키며 천천히 마르는 시간.\n작은 빛이 앞면에서 입구, 뒷면으로 흐릅니다.',note:'앞면 → 입구 → 뒷면'},
  {name:'초벌구이',en:'03 — BISQUE FIRING',title:'첫 번째\n불을 지나.',copy:'붉은 불씨가 주황빛으로 번집니다.\n한 바퀴 회전하며 첫 소성의 시간을 보여줍니다.',note:'불씨가 감싸는 첫 소성'},
  {name:'시유',en:'04 — GLAZING',title:'흙 위에\n색을 입히다.',copy:'초벌한 표면 위로 유약이 올라옵니다.\n흙의 표면에 색과 질감이 자리 잡습니다.',note:'아래에서 위로 입혀지는 유약'},
  {name:'재벌구이',en:'05 — GLAZE FIRING',title:'다시 불로,\n일상의 기물로.',copy:'두 번째 불을 지나 충분히 식으면,\n흙과 유약이 하나의 표면으로 남습니다.',note:'가마의 온기 → 냉각 → 완성'}
];
const clamp=THREE.MathUtils.clamp;
const smooth=(a,b,v)=>THREE.MathUtils.smoothstep(v,a,b);
const colors={wet:new THREE.Color('#8e7156'),dry:new THREE.Color('#bba58a'),bisque:new THREE.Color('#c5ad91')};

export function createKilnStory({scene,group,meshes,material,key,fill,hemi}){
  // One topology throughout: morph the finished shell into a low clay blank.
  // Recomputed morph normals preserve the lip and lighting during the rise.
  for(const mesh of meshes){
    const g=mesh.geometry,original=g.attributes.position;g.computeBoundingBox();
    const box=g.boundingBox,height=box.max.y-box.min.y,positions=original.array.slice();
    for(let i=0;i<original.count;i++){
      const x=original.getX(i),y=original.getY(i),z=original.getZ(i),h=(y-box.min.y)/height;
      const radius=Math.hypot(x,z),angle=Math.atan2(z,x);
      const roundness=.64+.12*Math.sin(h*Math.PI),r=radius<.05?radius:THREE.MathUtils.lerp(radius,roundness,.78);
      positions[i*3]=Math.cos(angle)*r;positions[i*3+1]=box.min.y+(y-box.min.y)*.15;positions[i*3+2]=Math.sin(angle)*r;
    }
    const blank=g.clone();blank.setAttribute('position',new THREE.BufferAttribute(positions,3));blank.computeVertexNormals();
    g.morphAttributes.position=[blank.attributes.position.clone()];g.morphAttributes.normal=[blank.attributes.normal.clone()];
    mesh.updateMorphTargets();blank.dispose();
  }
  const lumpGeometry=new THREE.SphereGeometry(1,64,40);
  const lp=lumpGeometry.attributes.position;
  for(let i=0;i<lp.count;i++){const x=lp.getX(i),y=lp.getY(i),z=lp.getZ(i);const wobble=1+.065*Math.sin(x*7+z*3)*Math.cos(y*6)+.025*Math.sin(z*15);lp.setXYZ(i,x*wobble,y*wobble,z*wobble);}
  lumpGeometry.computeVertexNormals();
  const lumpMaterial=new THREE.MeshPhysicalMaterial({color:'#69503d',roughness:.83,map:material.map,bumpMap:material.bumpMap,bumpScale:.055,envMapIntensity:.2});
  const lump=new THREE.Mesh(lumpGeometry,lumpMaterial);lump.castShadow=true;lump.receiveShadow=true;group.add(lump);
  const coating={value:-.1},bodyColor={value:colors.wet.clone()},heat={value:0};
  material.onBeforeCompile=shader=>{
    shader.uniforms.uCoating=coating;shader.uniforms.uBodyColor=bodyColor;shader.uniforms.uHeat=heat;
    shader.vertexShader='varying float vClayHeight;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvClayHeight = uv.y;');
    shader.fragmentShader='uniform float uCoating; uniform vec3 uBodyColor; uniform float uHeat; varying float vClayHeight;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float coated = 1.0 - smoothstep(uCoating - 0.035, uCoating + 0.035, vClayHeight);
      diffuseColor.rgb = mix(uBodyColor * diffuseColor.rgb / max(diffuse, vec3(0.01)), diffuseColor.rgb, coated);`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      roughnessFactor = mix(0.91, roughnessFactor, coated);`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      totalEmissiveRadiance += vec3(0.32, 0.036, 0.004) * uHeat;`);
  };
  material.customProgramCacheKey=()=> 'heukseon-kiln-v1';material.needsUpdate=true;
  const wheel=new THREE.Group();scene.add(wheel);
  const wheelMat=new THREE.MeshStandardMaterial({color:'#615d54',roughness:.64,metalness:.32,transparent:true});
  const disc=new THREE.Mesh(new THREE.CylinderGeometry(1.08,1.08,.10,80),wheelMat);disc.castShadow=true;disc.receiveShadow=true;wheel.add(disc);
  const ringMat=new THREE.MeshStandardMaterial({color:'#918a79',roughness:.58,metalness:.3,transparent:true});
  for(const r of [.8,.98]){const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.009,8,80),ringMat);ring.rotation.x=Math.PI/2;ring.position.y=.055;wheel.add(ring);}
  // A small off-centre mark makes the wheel's two turns readable.
  const mark=new THREE.Mesh(new THREE.BoxGeometry(.12,.006,.025),ringMat);mark.position.set(.94,.055,0);wheel.add(mark);
  const spot=new THREE.SpotLight('#e9f0ff',0,14,.35,.6,1.3);spot.castShadow=true;spot.shadow.mapSize.set(1024,1024);spot.shadow.normalBias=.015;scene.add(spot,spot.target);
  const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=64;
  const ctx=glowCanvas.getContext('2d'),grad=ctx.createRadialGradient(32,32,0,32,32,32);grad.addColorStop(0,'rgba(255,244,210,1)');grad.addColorStop(.12,'rgba(255,212,140,.8)');grad.addColorStop(1,'rgba(255,120,20,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);
  const glowMap=new THREE.CanvasTexture(glowCanvas);
  const lamp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowMap,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));lamp.scale.setScalar(.16);scene.add(lamp);
  const emberLight=new THREE.PointLight('#ff5412',0,9,1.4);scene.add(emberLight);
  const flameCount=64,flames=[];
  const flameGeometry=new THREE.PlaneGeometry(1,1);
  const flameBase=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
    uniforms:{uTime:{value:0},uSeed:{value:0},uOpacity:{value:0},uSoft:{value:0}},
    vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 vUv;uniform float uTime,uSeed,uOpacity,uSoft;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
      void main(){vec2 p=vUv;float n=noise(vec2(p.x*4.+uSeed,p.y*5.-uTime*1.6));
        float bend=sin(p.y*6.-uTime*2.+uSeed)*.11*p.y+(n-.5)*.22*p.y;
        float width=mix(.31,.015,pow(p.y,.65));float d=abs(p.x-.5-bend)/width;
        float edge=mix(.25,.85,uSoft);float shape=(1.-smoothstep(1.-edge,1.25,d))*smoothstep(0.,.14,p.y)*(1.-smoothstep(.75,1.,p.y));
        shape*=mix(.58,1.,n);vec3 c=mix(vec3(1.,.09,.008),vec3(1.,.65,.11),pow(max(0.,1.-d),2.)*(1.-p.y));
        gl_FragColor=vec4(c,shape*uOpacity);}`});
  let rng=819;const random=()=>{rng=(Math.imul(1664525,rng)+1013904223)>>>0;return rng/4294967296;};
  for(let i=0;i<flameCount;i++){
    const mat=flameBase.clone(),mesh=new THREE.Mesh(flameGeometry,mat),seed=random()*20;
    const near=i%5===0,far=i%3===0;mat.uniforms.uSeed.value=seed;mat.uniforms.uSoft.value=near?.85:far?.65:.12;
    scene.add(mesh);flames.push({mesh,seed,x:(random()-.5)*6,z:near?2+random()*1.4:far?-2-random()*1.2:(random()-.5)*3,
      speed:.14+random()*.22,size:near?.55+random()*.55:.12+random()*.46,phase:random(),offset:new THREE.Vector2(),near});
  }
  const projected=new THREE.Vector3();
  let current={index:0,t:0,growth:0,angle:0,dark:0,fire:0,coating:0};
  function sample(progress){const p=clamp(progress,0,1);const q=p<.72?p/.72*5:5;const index=Math.min(4,Math.floor(q));return {index,t:index===4?Math.min(1,q-4):q-index,phase:q,finished:smooth(.68,.74,p)};}
  function update(progress,time,reduced,manualLight){
    let {index,t,finished}=sample(progress);if(reduced)t=index===4?1:.65;
    const phase=index+t;
    let growth=index===0?smooth(.04,.92,t):1;
    let angle=index===0?4*Math.PI*t:4*Math.PI;
    if(index===2)angle+=2*Math.PI*t;
    if(index>=3)angle+=2*Math.PI;
    if(index===3)angle+=Math.PI*.45*t;
    if(index===4)angle+=Math.PI*.45+Math.PI*2*smooth(0,.88,t);
    if(reduced){growth=1;angle=.5;}
    for(const m of meshes){m.morphTargetInfluences[0]=1-growth;m.visible=growth>.025;}
    const lumpPresence=1-smooth(.04,.48,growth);lump.visible=lumpPresence>.001;
    lump.scale.set(.82*(.5+.5*lumpPresence),.5*lumpPresence,.73*(.5+.5*lumpPresence));lump.position.set(0,-1.51+.5*lumpPresence,0);
    const dryIn=smooth(.72,1.3,phase),dryOut=1-smooth(1.7,2.28,phase),dry=dryIn*dryOut;
    const bisque=smooth(1.72,2.3,phase)*(1-smooth(2.65,3.25,phase));
    const glazeFire=smooth(3.65,4.25,phase)*(1-smooth(4.42,4.96,phase));
    const fire=Math.max(bisque,glazeFire),dark=1-(1-dry)*(1-fire);
    bodyColor.value.copy(colors.wet).lerp(colors.dry,smooth(.8,1.25,phase)).lerp(colors.bisque,smooth(2.1,2.9,phase));
    coating.value=index<3?-.1:index===3?THREE.MathUtils.lerp(-.08,1.08,smooth(.06,.94,t)):1.1;
    heat.value=fire*(index===4?.65:.23);
    material.envMapIntensity=THREE.MathUtils.lerp(.22,.025,dark);
    material.bumpScale=THREE.MathUtils.lerp(.05,.035,smooth(2.8,3.5,phase));
    key.color.set('#fff4de').lerp(new THREE.Color('#ff7426'),fire);
    key.intensity=THREE.MathUtils.lerp(3.7,.18,dark)+fire*.65;
    hemi.intensity=THREE.MathUtils.lerp(.32,.045,dark);fill.intensity=THREE.MathUtils.lerp(.18,.12,dark);fill.color.set('#dba888').lerp(new THREE.Color('#6789bb'),dry);
    spot.intensity=32*dry;spot.visible=dry>.005;
    const arc=clamp(phase-1,0,1)*Math.PI,offset=manualLight.azimuth+.82;
    spot.position.set(group.position.x-.65+Math.sin(offset)*2,1+Math.sin(arc)*3.2+manualLight.height-4,Math.cos(arc+offset)*4);
    spot.target.position.copy(group.position);lamp.visible=dry>.03;lamp.material.opacity=dry;lamp.position.copy(spot.position).multiplyScalar(.65);lamp.position.x+=group.position.x*.35;
    wheel.visible=phase<1.35;wheelMat.opacity=ringMat.opacity=1-smooth(.75,1.35,phase);wheel.position.set(group.position.x,-1.61+group.position.y,0);wheel.rotation.y=angle;
    const pointer=manualLight.pointer,camera=manualLight.camera,dt=manualLight.dt||.016;
    for(const f of flames){
      const life=(f.phase+time*(reduced?0:f.speed*.2))%1;
      const x=group.position.x+f.x+Math.sin(time*f.speed+f.seed)*.65+Math.sin(time*.7+f.seed*3)*.19;
      const y=group.position.y-2+life*5;
      const z=f.z+Math.sin(time*.3+f.seed)*.5;
      projected.set(x+f.offset.x,y+f.offset.y,z).project(camera);
      if(pointer.active&&!reduced){const dx=projected.x-pointer.x,dy=projected.y-pointer.y;const dist=Math.hypot(dx,dy),radius=.38;
        if(dist<radius){const force=(1-dist/radius)*dt*3.5;f.offset.x+=dx/Math.max(.03,dist)*force;f.offset.y+=dy/Math.max(.03,dist)*force+.5*force;}}
      f.offset.multiplyScalar(Math.exp(-dt*1.8));f.mesh.visible=fire>.003;
      f.mesh.position.set(x+f.offset.x,y+f.offset.y,z);f.mesh.quaternion.copy(camera.quaternion);f.mesh.rotateZ(Math.sin(time*.7+f.seed)*.3);
      f.mesh.scale.set(f.size*(.8+.15*Math.sin(time*1.3+f.seed)),f.size*(1.8+.4*Math.sin(time*.9+f.seed)),1);
      f.mesh.material.uniforms.uTime.value=time;f.mesh.material.uniforms.uOpacity.value=fire*Math.sin(life*Math.PI)*(f.near?.38:.78);
    }
    emberLight.intensity=fire*(7+Math.sin(time*1.2)*1.2);emberLight.position.set(group.position.x+Math.sin(time*.41)*1.8,.4+Math.sin(time*.32),Math.cos(time*.27)*1.7);
    current={index,t,growth,angle,dark,fire,coating:coating.value,finished,dry};return current;
  }
  return {update,sample,getState:()=>({...current}),dispose:()=>{glowMap.dispose();flameBase.dispose();}};
}
