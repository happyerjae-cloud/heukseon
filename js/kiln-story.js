import * as THREE from '../vendor/three.module.js';

export const chapters=[
  {name:'성형',en:'01 — SHAPING',title:'흙을 치대어\n형태를 빚다.',copy:'흙 속 공기를 빼고 물레 가운데에 올린 뒤,\n손으로 천천히 끌어올려 모양을 잡습니다.',note:'흙 치대기 → 중심 잡기 → 끌어올리기'},
  {name:'건조',en:'02 — DRYING',title:'그늘에서\n천천히 말리다.',copy:'갈라지지 않도록 며칠에 걸쳐 말립니다.\n반쯤 말랐을 때 바닥의 굽을 깎아 다듬습니다.',note:'굽 깎기 → 완전 건조'},
  {name:'초벌구이',en:'03 — BISQUE FIRING',title:'첫 번째 불,\n초벌구이.',copy:'800~900℃에서 구워 단단하게 만듭니다.\n표면의 작은 틈이 남아 유약을 잘 머금습니다.',note:'약 800~900℃'},
  {name:'시유',en:'04 — GLAZING',title:'유약을\n고르게 입히다.',copy:'유약에 담그거나 부어 표면을 감쌉니다.\n가마에 붙지 않도록 굽의 유약은 닦아냅니다.',note:'담그기 → 굽 닦기'},
  {name:'재벌구이',en:'05 — GLAZE FIRING',title:'두 번째 불,\n재벌구이.',copy:'1,200℃가 넘는 불에서 유약이 녹아 유리막이 됩니다.\n가마 안에서 천천히 식히면 완성입니다.',note:'약 1,230~1,280℃'}
];
export const finishedChapter={title:'불이 남긴\n하나의 곡선.',copy:'손끝에서 시작한 흙이 일상의 그릇이 되었습니다.\n당신의 손으로 빚는 시간도 만나보세요.'};
const clamp=THREE.MathUtils.clamp;
const smooth=(a,b,v)=>THREE.MathUtils.smoothstep(v,a,b);
const colors={wet:new THREE.Color('#827d76'),dry:new THREE.Color('#c6b9a8'),bisque:new THREE.Color('#dca98a')};

export function createKilnStory({scene,group,meshes,material,key,fill,hemi,irregular=false}){
  // One topology throughout: the vase itself starts as a ridged clay column and is pulled into shape.
  const columnHeight=2.3;
  for(const mesh of meshes){
    const g=mesh.geometry,original=g.attributes.position,normal=g.attributes.normal;g.computeBoundingBox();
    const box=g.boundingBox,height=box.max.y-box.min.y,positions=original.array.slice();const unit=height/3.1;
    for(let i=0;i<original.count;i++){
      const x=original.getX(i),y=original.getY(i),z=original.getZ(i),h=(y-box.min.y)/height;
      const radius=Math.hypot(x,z),angle=Math.atan2(z,x),flat=Math.abs(normal.getY(i))>.9&&h<.2;
      // Outward faces form the column skin, inward faces sit just inside it.
      const outward=radius>1e-6?(normal.getX(i)*x+normal.getZ(i)*z)/radius:0;
      const waves=irregular
        ?.017*Math.sin(h*23+1.8*Math.sin(h*9+angle)+angle)+.009*Math.sin(h*47-angle*2+2*Math.sin(h*17))+.006*Math.sin(h*13+angle*3)
        :.022*Math.sin(h*34);
      const skin=(.74-.2*h)*(1-.12*smooth(.93,1,h))+waves;
      const r=flat?radius:skin*unit*(.95+.05*clamp(outward*2,-1,1))*(1+.035*Math.sin(angle*2+h*7));
      // At the top the inner wall gathers to the centre, closing the column; the mouth opens as it rises.
      const closed=r*(1-smooth(.86,.945,h)*clamp(.5-outward,0,1)*(flat?0:1)),level=Math.min(1,h/.95);
      positions[i*3]=Math.cos(angle)*closed;positions[i*3+1]=box.min.y+level*height*columnHeight/3.1;positions[i*3+2]=Math.sin(angle)*closed;
    }
    const blank=g.clone();blank.setAttribute('position',new THREE.BufferAttribute(positions,3));blank.computeVertexNormals();
    g.morphAttributes.position=[blank.attributes.position.clone()];g.morphAttributes.normal=[blank.attributes.normal.clone()];
    mesh.updateMorphTargets();blank.dispose();
  }
  let spin=0;
  const wet={value:0},tooth={value:0},grit={value:1},real={value:0},fired={value:0};
  meshes[0].geometry.computeBoundingBox();grit.value=28/(meshes[0].geometry.boundingBox.max.y-meshes[0].geometry.boundingBox.min.y);
  const coating={value:0},glazeColor={value:new THREE.Color('#efede6')},bodyColor={value:colors.wet.clone()},heat={value:0};
  material.onBeforeCompile=shader=>{
    shader.uniforms.uCoating=coating;shader.uniforms.uBodyColor=bodyColor;shader.uniforms.uHeat=heat;shader.uniforms.uGlaze=glazeColor;shader.uniforms.uWet=wet;shader.uniforms.uGrit=grit;shader.uniforms.uTooth=tooth;shader.uniforms.uReal=real;shader.uniforms.uFired=fired;
    // Cylindrical coordinates from the UVs, so the spreading stain has no seam.
    shader.vertexShader='varying vec3 vClay;\nvarying vec3 vSkin;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <morphtarget_vertex>','#include <morphtarget_vertex>\nvSkin = transformed;');
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvClay = vec3(cos(uv.x * 6.28318) * 0.7, uv.y * 2.0, sin(uv.x * 6.28318) * 0.7);');
    shader.fragmentShader=`uniform float uCoating, uHeat, uWet, uGrit, uTooth, uReal, uFired; uniform vec3 uBodyColor, uGlaze; varying vec3 vClay; varying vec3 vSkin;
      float glazeHash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
      float glazeNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(mix(glazeHash(i),glazeHash(i+vec3(1,0,0)),f.x),mix(glazeHash(i+vec3(0,1,0)),glazeHash(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(glazeHash(i+vec3(0,0,1)),glazeHash(i+vec3(1,0,1)),f.x),mix(glazeHash(i+vec3(0,1,1)),glazeHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
    `+shader.fragmentShader;
    // Glaze poured over the mouth: a level front with round-tipped drips, blended into one smooth outline.
    shader.fragmentShader=shader.fragmentShader.replace('void main() {',`
      float blendEdge(float a, float b, float k){float h=clamp(0.5+0.5*(b-a)/k,0.0,1.0);return mix(b,a,h)-k*h*(1.0-h);}
      float dripShape(vec2 p, float angle, float front, float reach, float width){
        float side=(mod(p.x-angle+3.14159,6.28318)-3.14159)*0.22;
        float along=clamp((front-p.y)/max(reach,0.001),0.0,1.0);
        return length(vec2(side,p.y-clamp(p.y,front-reach,front)))-width*(0.8+0.2*along);}
      void main() {`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 p = vec2(atan(vClay.z, vClay.x), vClay.y * 0.5);
      float grow = smoothstep(0.0, 0.25, uCoating);
      float front = mix(1.08, -0.08, uCoating) + 0.008 * sin(p.x * 3.0);
      float edge = front - p.y;
      edge = blendEdge(edge, dripShape(p, -2.75, front, 0.11 * grow, 0.030), 0.045);
      edge = blendEdge(edge, dripShape(p, -1.90, front, 0.19 * grow, 0.036), 0.045);
      edge = blendEdge(edge, dripShape(p, -1.05, front, 0.07 * grow, 0.028), 0.045);
      edge = blendEdge(edge, dripShape(p, -0.20, front, 0.15 * grow, 0.033), 0.045);
      edge = blendEdge(edge, dripShape(p,  0.70, front, 0.09 * grow, 0.038), 0.045);
      edge = blendEdge(edge, dripShape(p,  1.60, front, 0.21 * grow, 0.031), 0.045);
      edge = blendEdge(edge, dripShape(p,  2.45, front, 0.06 * grow, 0.034), 0.045);
      // Dipped: the glaze climbs from the foot to the mouth in one slightly wavy line.
      if (uReal > 0.5) edge = p.y - mix(-0.08, 1.08, uCoating) - 0.008 * sin(p.x * 3.0);
      float soft = fwidth(edge) + mix(0.0015, 0.022, uReal);
      float coated = uCoating <= 0.0 ? 0.0 : uCoating >= 1.0 ? 1.0 : 1.0 - smoothstep(-soft, soft, edge);
      float bead = coated * smoothstep(-0.022, 0.0, edge) * (1.0 - smoothstep(0.88, 1.0, uCoating));
      vec3 grain = diffuseColor.rgb / max(diffuse, vec3(0.01));
      diffuseColor.rgb = mix(uBodyColor, uGlaze, coated) * mix(grain, vec3(1.0), coated * 0.7) * (1.0 - 0.07 * bead);
      vec3 skin = vSkin * uGrit;
      float footLine = 0.065 + 0.03 * glazeNoise(skin * 0.45);
      coated *= mix(1.0, smoothstep(footLine - 0.004, footLine + 0.004, p.y), uReal);
      float pooled = coated * (1.0 - smoothstep(footLine, footLine + 0.05, p.y));
      float thin = coated * smoothstep(0.955, 0.995, p.y + 0.02 * (glazeNoise(skin) - 0.5));
      float speck = smoothstep(0.83, 0.9, glazeNoise(skin * 3.1)) + 0.5 * smoothstep(0.85, 0.92, glazeNoise(skin * 7.0));
      vec3 surface = mix(uBodyColor * (1.0 + (glazeNoise(skin * 0.2) - 0.5) * 0.45),
        // Unfired glaze is a flat, powdery white; the kiln turns it into the speckled cream.
        mix(vec3(0.9, 0.89, 0.87), uGlaze * vec3(0.93, 0.89, 0.81) * (0.93 + 0.14 * glazeNoise(skin * 0.3)), uFired), coated);
      surface = mix(surface, uBodyColor * 1.05, thin * 0.75);
      surface *= 1.0 - 0.14 * pooled * uFired;
      surface = mix(surface, vec3(0.12, 0.065, 0.035), clamp(speck, 0.0, 1.0) * mix(0.3, mix(0.08, 0.65, uFired), coated));
      diffuseColor.rgb = mix(diffuseColor.rgb, surface * mix(grain, vec3(1.0), coated * 0.8), uReal);
      diffuseColor.rgb *= 1.0 + uTooth * (1.0 - coated) * ((glazeNoise(vSkin * uGrit) - 0.5) * 0.3 + (glazeNoise(vSkin * uGrit * 6.0) - 0.5) * 0.32);`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      roughnessFactor = mix(mix(0.91, 0.36, uWet * (0.55 + 0.45 * glazeNoise(vClay * 6.0))), 0.3, coated);
      roughnessFactor = mix(roughnessFactor, mix(roughnessFactor * (0.9 + 0.2 * glazeNoise(vSkin * uGrit * 2.0)), mix(0.97, 0.2 + 0.18 * glazeNoise(vSkin * uGrit * 0.6), uFired), coated), uReal);`);
    // Hand-made unevenness: the surface is never quite smooth, under glaze or bare.
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      {
        vec3 s = vSkin * uGrit;
        float rise = s.y + 2.2 * (glazeNoise(s * 0.17) - 0.5) + 0.7 * (glazeNoise(s * 0.8) - 0.5);
        float rings = 2.0 * (glazeNoise(vec3(rise * 1.15, 3.7, 1.9)) - 0.5) + (glazeNoise(vec3(rise * 2.9, 8.2, 4.4)) - 0.5);
        rings *= smoothstep(0.2, 0.75, glazeNoise(s * 0.33 + 11.0));
        float relief = glazeNoise(s * 0.28) * 0.022 + rings * 0.0034
          + mix(glazeNoise(s * 3.0) * 0.0022, glazeNoise(s * 1.7) * 0.004, coated);
        relief *= uReal;
        vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
        vec3 r1 = cross(sy, normal), r2 = cross(normal, sx);
        float det = dot(sx, r1);
        normal = normalize(abs(det) * normal - sign(det) * (dFdx(relief) * r1 + dFdy(relief) * r2));
      }`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <clearcoat_normal_fragment_maps>',`#include <clearcoat_normal_fragment_maps>
      #ifdef USE_CLEARCOAT
        clearcoatNormal = normalize(mix(clearcoatNormal, normal, 0.85 * uReal));
      #endif`);
    // A clear wet-looking layer only where there is glaze.
    shader.fragmentShader=shader.fragmentShader.replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
      #ifdef USE_CLEARCOAT
        material.clearcoat = mix(material.clearcoat, 0.6 * coated * uFired, uReal);
        material.clearcoatRoughness = mix(material.clearcoatRoughness, 0.07, uReal);
      #endif`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      totalEmissiveRadiance += vec3(0.32, 0.036, 0.004) * uHeat * (1.0 - 0.75 * coated) * (1.0 - 0.65 * uReal);`);
  };
  material.customProgramCacheKey=()=> 'heukseon-kiln-v15';material.needsUpdate=true;
  const wheel=new THREE.Group();scene.add(wheel);
  const wheelMat=new THREE.MeshStandardMaterial({color:'#615d54',roughness:.64,metalness:.32,transparent:true});
  const disc=new THREE.Mesh(new THREE.CylinderGeometry(1.08,1.08,.10,80),wheelMat);disc.castShadow=true;disc.receiveShadow=true;wheel.add(disc);
  const ringMat=new THREE.MeshStandardMaterial({color:'#918a79',roughness:.58,metalness:.3,transparent:true});
  for(const r of [.8,.98]){const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.009,8,80),ringMat);ring.rotation.x=Math.PI/2;ring.position.y=.055;wheel.add(ring);}
  // A small off-centre mark makes the wheel's two turns readable.
  const mark=new THREE.Mesh(new THREE.BoxGeometry(.12,.006,.025),ringMat);mark.position.set(.94,.055,0);wheel.add(mark);
  const spot=new THREE.SpotLight('#f3eee6',0,14,.35,.6,1.3);scene.add(spot,spot.target);
  // Only the key light casts a shadow; it travels with the drying light. Wide frustum keeps the long shadow whole.
  Object.assign(key.shadow.camera,{left:-6,right:6,bottom:-6,top:6});key.shadow.camera.updateProjectionMatrix();
  const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=64;
  const ctx=glowCanvas.getContext('2d'),grad=ctx.createRadialGradient(32,32,0,32,32,32);grad.addColorStop(0,'rgba(255,244,210,1)');grad.addColorStop(.12,'rgba(255,212,140,.8)');grad.addColorStop(1,'rgba(255,120,20,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);
  const glowMap=new THREE.CanvasTexture(glowCanvas);
  const lamp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowMap,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));lamp.scale.setScalar(.16);scene.add(lamp);
  const emberLight=new THREE.PointLight('#ff5412',0,9,1.4);scene.add(emberLight);
  const flameCount=180,flames=[];
  const flameGeometry=new THREE.PlaneGeometry(1,1);
  const flameBase=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
    uniforms:{uTime:{value:0},uSeed:{value:0},uOpacity:{value:0},uSoft:{value:0}},
    vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 vUv;uniform float uTime,uSeed,uOpacity,uSoft;
      void main(){float d=length(vUv-.5)*2.;
        float core=1.-smoothstep(.18,mix(.34,.62,uSoft),d);float halo=pow(max(0.,1.-d),2.2);
        float flicker=.82+.18*sin(uTime*5.+uSeed*7.)*sin(uTime*2.3+uSeed);
        vec3 c=mix(vec3(1.,.14,.01),vec3(1.,.72,.22),core);
        gl_FragColor=vec4(c,clamp(core*mix(1.,.65,uSoft)+halo*.6,0.,1.)*flicker*uOpacity);}`});
  let rng=819;const random=()=>{rng=(Math.imul(1664525,rng)+1013904223)>>>0;return rng/4294967296;};
  for(let i=0;i<flameCount;i++){
    const mat=flameBase.clone(),mesh=new THREE.Mesh(flameGeometry,mat),seed=random()*20;
    const near=i%5===0,far=i%3===0;mat.uniforms.uSeed.value=seed;mat.uniforms.uSoft.value=near?.85:far?.65:.12;
    scene.add(mesh);flames.push({mesh,seed,x:(random()-.5)*6,z:near?2+random()*1.4:far?-2-random()*1.2:(random()-.5)*3,
      speed:.14+random()*.22,size:near?.2+random()*.2:.06+random()*.13,phase:random(),lit:0,near});
  }
  // The second firing burns hotter: a further crowd of small embers that only appears there.
  const extraCount=innerWidth<800?100:200;
  for(let i=0;i<extraCount;i++){
    const mat=flameBase.clone(),mesh=new THREE.Mesh(flameGeometry,mat),seed=random()*20;
    const far=i%3===0;mat.uniforms.uSeed.value=seed;mat.uniforms.uSoft.value=far?.6:.12;
    mesh.visible=false;scene.add(mesh);flames.push({mesh,seed,x:(random()-.5)*7,z:far?-2-random()*1.4:(random()-.5)*3,
      speed:.18+random()*.3,size:.05+random()*.11,phase:random(),lit:0,near:false,extra:true});
  }
  // Embers born at the pointer; the surrounding field catches from there.
  const sparks=[];let nextSpark=0,lastPointer=null;
  for(let i=0;i<140;i++){const mesh=new THREE.Mesh(flameGeometry,flameBase.clone());mesh.visible=false;mesh.material.uniforms.uSeed.value=random()*20;mesh.material.uniforms.uSoft.value=i%6?.12:.7;scene.add(mesh);sparks.push({mesh,age:1,life:1,size:0,velocity:new THREE.Vector3()});}
  const ray=new THREE.Vector3(),origin=new THREE.Vector3();
  function emit(x,y,camera){
    ray.set(x,y,.5).unproject(camera).sub(camera.position);
    origin.copy(camera.position).addScaledVector(ray,(1.3-camera.position.z)/ray.z);
    const p=sparks[nextSpark=(nextSpark+1)%sparks.length];
    p.age=0;p.life=1+random()*1.4;p.size=.07+random()*.17;
    p.mesh.position.copy(origin);p.mesh.position.x+=(random()-.5)*.35;p.mesh.position.y+=(random()-.5)*.35;
    p.velocity.set((random()-.5)*.9,.25+random()*.9,(random()-.5)*.5);
  }
  const projected=new THREE.Vector3();
  let current={index:0,t:0,growth:0,angle:0,dark:0,fire:0,coating:0};
  function sample(progress){const p=clamp(progress,0,1);const q=p<.72?p/.72*5:5;const index=Math.min(4,Math.floor(q));return {index,t:index===4?Math.min(1,q-4):q-index,phase:q,finished:smooth(.68,.74,p)};}
  function update(progress,time,reduced,manualLight){
    let {index,t,finished}=sample(progress);if(reduced)t=index===4?1:.65;
    const phase=index+t;
    const dtSpin=manualLight.dt||.016;
    let growth=index===0?smooth(0,.25,t):1; // the raw lump is only glimpsed: a short scroll pulls it into shape
    let angle=index===0?4*Math.PI*t:4*Math.PI;
    if(index===2)angle+=2*Math.PI*t;
    if(index>=3)angle+=2*Math.PI;
    if(index===3)angle+=Math.PI*.45*t;
    if(index===4)angle+=Math.PI*.45+Math.PI*2*smooth(0,.88,t);
    // Wheel speed while shaping; afterwards settle onto a whole turn so later poses stay the same.
    const throwing=reduced?0:1-smooth(.75,1.15,phase),turn=Math.PI*2;
    spin+=dtSpin*5*throwing;
    if(throwing<.01)spin+=(Math.round(spin/turn)*turn-spin)*Math.min(1,dtSpin*3);
    angle+=spin;
    if(reduced){growth=1;angle=.5;}
    for(const m of meshes){m.morphTargetInfluences[0]=1-growth;m.visible=true;}
    const dryIn=smooth(.72,1.3,phase),dryOut=1-smooth(1.7,2.28,phase),dry=dryIn*dryOut;
    const bisque=.75*smooth(1.8,2.3,phase)*(1-smooth(2.45,2.85,phase));
    const glazeFire=smooth(3.9,4.15,phase)*(1-smooth(4.4,4.8,phase));
    fired.value=smooth(4.3,4.75,phase);
    const fire=Math.max(bisque,glazeFire),dark=1-(1-dry)*(1-fire);
    // Embers are as thick in the first firing as in the second, and linger while the pot cools.
    const embers=Math.max(glazeFire,smooth(1.8,2.25,phase)*(1-smooth(2.88,3.08,phase)));
    bodyColor.value.copy(colors.wet).lerp(colors.dry,smooth(.95,1.7,phase)).lerp(colors.bisque,smooth(2.2,2.8,phase));
    coating.value=index<3?0:index===3?clamp((t-.06)/.88,0,1):1;
    heat.value=fire*(index===4?1.1:.23);
    // Without any input the field still fills in as the visitor scrolls.
    const base=.1+.45*smooth(.4,1,t);
    material.envMapIntensity=THREE.MathUtils.lerp(.22,.025,dark);
    material.bumpScale=THREE.MathUtils.lerp(.05,.035,smooth(2.8,3.5,phase));
    key.color.set('#fff4de').lerp(new THREE.Color('#ff7426'),fire);
    key.intensity=THREE.MathUtils.lerp(3.7,.18,dark)+fire*.65;
    hemi.intensity=THREE.MathUtils.lerp(.32,.045,dark);fill.intensity=THREE.MathUtils.lerp(.18,.12,dark);fill.color.set('#dba888').lerp(new THREE.Color('#6789bb'),dry);
    spot.intensity=85*dry;spot.visible=dry>.005;
    // Drying sweep: front left -> above the mouth -> back right. The one shadow swings the opposite way.
    const sweep=smooth(.85,2.05,phase),arc=sweep*Math.PI,offset=manualLight.azimuth+.82;
    const orbit=new THREE.Vector3(-3.8*Math.cos(arc),3.1+Math.sin(arc)*2.3+manualLight.height-4,3.5*Math.cos(arc)).applyAxisAngle(THREE.Object3D.DEFAULT_UP,offset);
    spot.position.copy(group.position).add(orbit);spot.target.position.copy(group.position);
    lamp.visible=false; // drying is shade and soft side light, no visible lamp
    lamp.material.opacity=dry;lamp.scale.setScalar(1.1);
    lamp.position.set(-2.5*Math.cos(arc),-.1+Math.sin(arc)*2.15,1.6*Math.cos(arc)).applyAxisAngle(THREE.Object3D.DEFAULT_UP,offset).add(group.position);
    // Hide the shadow briefly while the key light returns home for the firing.
    const follow=smooth(.72,1.0,phase)*(1-smooth(2.1,2.2,phase));
    key.position.lerp(orbit,follow);
    key.shadow.intensity=1-smooth(1.95,2.1,phase)*(1-smooth(2.2,2.45,phase));
    wheel.visible=phase<1.35;wheelMat.opacity=ringMat.opacity=1-smooth(.75,1.35,phase);wheel.position.set(group.position.x,-1.61+group.position.y,0);wheel.rotation.y=angle;
    const pointer=manualLight.pointer,camera=manualLight.camera,dt=manualLight.dt||.016;
    for(const f of flames){
      const life=(f.phase+time*(reduced?0:f.speed*.2))%1;
      const x=group.position.x+f.x+Math.sin(time*f.speed+f.seed)*.65+Math.sin(time*.7+f.seed*3)*.19;
      const y=group.position.y-2+life*5;
      const z=f.z+Math.sin(time*.3+f.seed)*.5;
      projected.set(x,y,z).project(camera);
      if(embers<.01)f.lit=0;
      else if(pointer.active&&!reduced&&Math.hypot((projected.x-pointer.x)*camera.aspect,projected.y-pointer.y)<.45)f.lit=1;
      f.mesh.visible=embers>.003;
      f.mesh.position.set(x,y,z);f.mesh.quaternion.copy(camera.quaternion);
      f.mesh.scale.setScalar(f.size*(.9+.1*Math.sin(time*1.3+f.seed)));
      f.mesh.material.uniforms.uTime.value=time;f.mesh.material.uniforms.uOpacity.value=embers*Math.sin(life*Math.PI)*(f.near?.55:.95)*Math.max(base,f.lit,embers*.8);
    }
    if(pointer.active&&!reduced&&fire>.25){
      const moved=lastPointer?Math.hypot(pointer.x-lastPointer.x,pointer.y-lastPointer.y):.05;
      for(let i=Math.min(5,Math.ceil(moved*45));i>0;i--)emit(pointer.x,pointer.y,camera);
      lastPointer={x:pointer.x,y:pointer.y};
    }else lastPointer=null;
    for(const p of sparks){
      p.age+=dt;const alive=p.age<p.life&&fire>.003;p.mesh.visible=alive;if(!alive)continue;
      const k=p.age/p.life;p.velocity.y+=dt*.35;p.mesh.position.addScaledVector(p.velocity,dt);p.mesh.position.x+=Math.sin(time*3+p.size*90)*dt*.18;
      p.mesh.quaternion.copy(camera.quaternion);p.mesh.scale.setScalar(p.size*(1-.4*k));
      p.mesh.material.uniforms.uTime.value=time;p.mesh.material.uniforms.uOpacity.value=fire*(1-k*k);
    }
    emberLight.intensity=fire*(7+Math.sin(time*1.2)*1.2)*(.6+.4*base);emberLight.position.set(group.position.x+Math.sin(time*.41)*1.8,.4+Math.sin(time*.32),Math.cos(time*.27)*1.7);
    current={index,t,growth,angle,dark,fire,embers,coating:coating.value,finished,dry,sparks:sparks.filter(p=>p.mesh.visible).length};return current;
  }
  return {update,sample,wet,tooth,real,fired,wheel,wheelMat,ringMat,getState:()=>({...current}),dispose:()=>{glowMap.dispose();flameBase.dispose();}};
}
