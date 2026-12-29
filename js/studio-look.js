// Trial look (?look=studio): a plain dark backdrop so only the pot is looked at, with a
// photographic lighting set-up reflected in its surface.
import * as THREE from '../vendor/three.module.js';

const smooth = (a, b, v) => THREE.MathUtils.smoothstep(v, a, b);
const mixNumber = THREE.MathUtils.lerp;

let seed = 7;
const random = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
function canvas(width, height) {
  const element = document.createElement('canvas');
  element.width = width;
  element.height = height;
  return [element, element.getContext('2d')];
}
function texture(element, color = true) {
  const map = new THREE.CanvasTexture(element);
  if (color) map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}
function blob(ctx, x, y, radius, color, alpha = 1) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, `rgba(${color},${alpha})`);
  gradient.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

// Dark room with a few softboxes: their reflections are what make glaze read as glaze.
function studioReflections(renderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color('#0d0b0a');
  const panel = (width, height, position, color, strength) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(strength), side: THREE.DoubleSide }));
    mesh.position.set(...position);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  panel(2.2, 5.5, [-4.2, 1.6, 3], '#fff1dc', 7);
  panel(0.55, 5, [4.4, 1.2, -1.2], '#ffe0bd', 6);
  panel(0.25, 4, [2.2, 1, 4.6], '#e8eeff', 2.2);
  panel(4, 2, [0, 5, 0.5], '#ffffff', 1.6);
  panel(8, 3, [0, -4, 1], '#6a4a34', 0.5);
  const generator = new THREE.PMREMGenerator(renderer);
  const target = generator.fromScene(room, 0.02);
  generator.dispose();
  room.traverse((o) => {
    o.geometry?.dispose();
    o.material?.dispose();
  });
  return target.texture;
}

// Plain maps: throwing marks are drawn irregularly in the clay shader instead.
function clayMaps() {
  const [color, c] = canvas(4, 4);
  const [height, h] = canvas(4, 4);
  c.fillStyle = '#ececec';
  c.fillRect(0, 0, 4, 4);
  h.fillStyle = '#808080';
  h.fillRect(0, 0, 4, 4);
  return [texture(color), texture(height, false)];
}

// Wheel head: brushed metal with slip smeared into rings.
function wheelMap() {
  const [element, ctx] = canvas(512, 512);
  ctx.fillStyle = '#6f6a63';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 420; i++) {
    const clay = random() > 0.62;
    ctx.strokeStyle = clay
      ? `rgba(${130 + random() * 30},${116 + random() * 28},98,${0.15 + random() * 0.4})`
      : `rgba(${random() > 0.5 ? '255,255,255' : '30,28,25'},${0.04 + random() * 0.1})`;
    ctx.lineWidth = 0.5 + random() * (clay ? 7 : 1.6);
    const start = random() * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(256, 256, 20 + random() * 232, start, start + 0.3 + random() * 2.6);
    ctx.stroke();
  }
  return texture(element);
}

export function createStudioLook({ renderer, scene, group, material, key, hemi, fill, floor, contact, narrative, hero }) {
  const TABLE = -1.75;
  const root = new THREE.Group();
  scene.add(root);
  const add = (geometry, mat) => {
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  };

  // Splash tray while throwing; a turning stand once the wheel is gone.
  const trayMat = new THREE.MeshStandardMaterial({ color: '#1f1d1a', roughness: 0.38, metalness: 0.6, transparent: true });
  const tray = add(new THREE.CylinderGeometry(1.42, 1.5, 0.09, 72), trayMat);
  const lip = add(new THREE.TorusGeometry(1.43, 0.035, 12, 90), trayMat);
  lip.rotation.x = Math.PI / 2;
  // One disc serves as wheel head and drying stand, so two surfaces never share the same place.
  // The clay-smeared metal is a skin over it that fades away as the wheel stops.
  const disc = new THREE.CylinderGeometry(1, 1, 1, 80);
  const boardMat = new THREE.MeshStandardMaterial({ roughness: 0.7, transparent: true });
  const board = add(disc, boardMat);
  const skinMat = new THREE.MeshStandardMaterial({ map: wheelMap(), metalness: 0.55, roughness: 0.34, transparent: true,
    depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const skin = add(disc, skinMat);
  tray.castShadow = lip.castShadow = board.castShadow = true;
  const wood = new THREE.Color('#6e4f35'), refractory = new THREE.Color('#8a6b58'), slate = new THREE.Color('#38332e');

  const shade = canvas(128, 128);
  blob(shade[1], 64, 64, 64, '0,0,0', 0.8);
  const contactShade = add(new THREE.PlaneGeometry(4.2, 3.6),
    new THREE.MeshBasicMaterial({ map: texture(shade[0]), transparent: true, depthWrite: false }));
  contactShade.rotation.x = -Math.PI / 2;
  contactShade.receiveShadow = false;

  // Rim light separating the pot from the dark wall.
  const rim = new THREE.DirectionalLight('#ffd2a0', 0);
  rim.position.set(4, 2.5, -2.5);
  scene.add(rim);

  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 5;
  key.shadow.normalBias = 0.035; // no stripes where the pot shades itself
  [material.map, material.bumpMap] = clayMaps();
  material.envMap = studioReflections(renderer);
  material.clearcoat = 0.04;
  material.needsUpdate = true;
  narrative.real.value = 1;
  floor.renderOrder = -1;

  const warmWhite = new THREE.Color('#ffd9ae'), neutral = new THREE.Color('#fff0dc');
  const backdrop = '#1b1816';
  const tint = new THREE.Color(), dryRoom = new THREE.Color('#24231f'), fireRoom = new THREE.Color('#2a140d');
  const ink = '#f2e9da', muted = '#cbbda9';

  // Fine clay dust in the workshop air, from the first lump until the kiln is lit. Fewer and smaller than embers.
  const DUST = 70;
  const seeds = new Float32Array(DUST * 4);
  for (let i = 0; i < seeds.length; i++) seeds[i] = random();
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(DUST * 3), 3));
  dustGeometry.setAttribute('seed', new THREE.BufferAttribute(seeds, 4));
  const dustMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: { value: 0 }, uAmount: { value: 0 }, uScale: { value: 1 } },
    vertexShader: `
      attribute vec4 seed; uniform float uTime, uScale; varying float vAlpha;
      void main() {
        float rise = fract(seed.y + uTime * (0.006 + 0.012 * seed.w));
        vec3 p = vec3((seed.x - 0.5) * 9.0, -1.7 + rise * 5.0, (seed.z - 0.5) * 4.0);
        p.x += sin(uTime * (0.15 + 0.2 * seed.z) + seed.w * 20.0) * 0.22;
        p.z += cos(uTime * (0.12 + 0.18 * seed.x) + seed.y * 20.0) * 0.18;
        vec4 view = viewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * view;
        gl_PointSize = (0.016 + 0.026 * seed.w * seed.w) * uScale / -view.z;
        // fade at both ends of the climb so no speck pops in or out
        vAlpha = (0.25 + 0.45 * seed.z) * smoothstep(0.0, 0.12, rise) * (1.0 - smoothstep(0.85, 1.0, rise));
      }`,
    fragmentShader: `
      uniform float uAmount; varying float vAlpha;
      void main() {
        float soft = 1.0 - smoothstep(0.15, 0.5, length(gl_PointCoord - 0.5));
        gl_FragColor = vec4(0.86, 0.76, 0.62, soft * vAlpha * uAmount);
        #include <colorspace_fragment>
      }`,
  });
  const dust = new THREE.Points(dustGeometry, dustMat);
  dust.frustumCulled = false;
  scene.add(dust);
  const bufferSize = new THREE.Vector2();

  return function update(state, time = 0) {
    const phase = state.index + state.t;
    dustMat.uniforms.uAmount.value = 1 - smooth(1.72, 2.05, phase);
    dustMat.uniforms.uTime.value = time;
    // half the drawing height over tan(fov / 2) turns a size in the scene into pixels
    dustMat.uniforms.uScale.value = renderer.getDrawingBufferSize(bufferSize).y * 1.75;
    dust.visible = phase < 2.05;
    // How much each scene is showing.
    const shaping = 1 - smooth(0.86, 1.18, phase);
    const firstFire = 0.75 * smooth(1.8, 2.3, phase) * (1 - smooth(2.45, 2.85, phase));
    const lastFire = smooth(3.9, 4.15, phase) * (1 - smooth(4.4, 4.8, phase));
    const firing = firstFire + lastFire;
    const drying = smooth(0.86, 1.18, phase) * (1 - smooth(1.72, 2.2, phase));
    const glazing = smooth(2.5, 2.95, phase) * (1 - smooth(3.9, 4.15, phase));
    const finished = smooth(4.4, 4.8, phase);
    const lit = glazing + finished;
    const wheelLeft = 1 - smooth(0.75, 1.1, phase);
    narrative.wet.value = 1 - smooth(0.95, 1.65, phase);
    narrative.tooth.value = 1;
    // The dark room keeps its value but takes a tint from the stage.
    tint.set(backdrop).lerp(dryRoom, drying).lerp(fireRoom, Math.min(1, firstFire + lastFire));
    hero.style.setProperty('--story-bg', '#' + tint.getHexString());
    hero.style.setProperty('--story-ink', ink);
    hero.style.setProperty('--story-muted', muted);

    trayMat.opacity = wheelLeft;
    tray.visible = lip.visible = wheelLeft > 0.001;
    narrative.wheel.visible = false;
    skinMat.opacity = wheelLeft;
    skin.visible = wheelLeft > 0.001;
    skin.rotation.y = narrative.wheel.rotation.y;
    boardMat.color.copy(wood).lerp(refractory, firing).lerp(slate, lit);

    const x = group.position.x, y = group.position.y;
    tray.position.set(x, TABLE + y + 0.045, 0);
    lip.position.set(x, TABLE + y + 0.1, 0);
    // Once shaping is over the disc fades away and the floor rises to meet the foot of the pot (table + .19).
    const off = smooth(0.85, 1.2, phase);
    for (const part of [board, skin]) {
      part.scale.set(1.08, 0.1, 1.08);
      part.position.set(x, TABLE + y + 0.14, 0);
    }
    boardMat.opacity = 1 - off;
    boardMat.depthWrite = off === 0;
    board.visible = off < 0.999;
    board.castShadow = off < 0.5;
    const ground = TABLE + y + mixNumber(0.012, 0.188, off);
    contactShade.position.set(x, ground - 0.007, 0);
    floor.position.y = ground;
    floor.visible = true;
    floor.material.opacity = 0.55;
    contact.material.opacity = 0.7;

    material.bumpScale = mixNumber(0.35, 0.7, shaping);
    material.envMapIntensity = 0.5 * shaping + 0.95 * lit + 0.16 * drying + 0.22 * firing;
    key.color.lerp(warmWhite, shaping).lerp(neutral, lit);
    key.intensity = mixNumber(mixNumber(key.intensity, 4.6, shaping), 2.5, lit);
    hemi.intensity = 0.45 * shaping + 0.85 * drying + 0.06 * firing + 0.14 * lit;
    fill.intensity = mixNumber(mixNumber(fill.intensity, 0.4, shaping), 0.1, lit);
    rim.intensity = 2.4 * shaping + 1.6 * drying + 1.5 * firing + 1.5 * lastFire + 2.2 * glazing + 2.6 * finished;
    rim.color.set('#ffd2a0').lerp(new THREE.Color('#ddd6ca'), drying).lerp(new THREE.Color('#ff6a1c'), firing);

  };
}
