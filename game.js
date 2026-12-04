import * as THREE from './vendor/three.module.js';
import { MAPS, isSolid, rampHeightIn, rampBlocks, HALF_X, HALF_Z } from './map.js?v=11';
import { Room } from './room.js?v=11';
window.__fp7Loaded = true;

// 사지방처럼 저장소가 막힌 브라우저에서도 멈추지 않게
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} },
};

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ================= 설정 =================
const WEAP = {
  rifle:  { name: 'AR-7 돌격소총', auto: true,  interval: 0.1,  mag: 30, reserve: 150, reload: 2.1, spread: 0.006, move: 0.035, air: 0.08, recoil: 0.011, fov: 50, pitch: 1.0, adsMul: 0.35 },
  shotgun:{ name: 'SG-12 산탄총',  auto: false, interval: 0.85, mag: 6,  reserve: 36,  reload: 2.6, spread: 0.065, move: 0.02,  air: 0.03, recoil: 0.045, fov: 62, pitch: 0.75, adsMul: 0.75, pellets: 8 },
  sniper: { name: 'SR-9 저격총',   auto: false, interval: 1.2,  mag: 5,  reserve: 25,  reload: 2.8, spread: 0.05,  move: 0.08,  air: 0.15, recoil: 0.05,  fov: 22, pitch: 0.7, adsMul: 0, scope: true },
  pistol: { name: 'P-9 권총',      auto: false, interval: 0.18, mag: 12, reserve: 60,  reload: 1.4, spread: 0.005, move: 0.02,  air: 0.05, recoil: 0.025, fov: 62, pitch: 1.35, adsMul: 0.35 },
  knife:  { name: '컴뱃 나이프',   melee: true, auto: false, interval: 0.5, mag: 0, reserve: 0, reload: 1, spread: 0, move: 0, air: 0, recoil: 0, fov: 75, pitch: 1, adsMul: 1 },
};
const BASE_FOV = 75, GRAV = 20, JUMP = 7.5;
const EYE = 1.6, EYE_C = 1.1, H = 1.75, H_C = 1.2, R = 0.3;
const SHORT_NAME = { rifle: 'AR-7', shotgun: 'SG-12', sniper: 'SR-9', pistol: 'P-9', knife: '칼', nade: '수류탄', zombie: '물어뜯기' };
const NADES_PER_LIFE = 2, NADE_FUSE = 2.5, NADE_RADIUS = 7;
const TEAM_NAME = { red: '레드팀', blue: '블루팀' };

let sens = parseFloat(store.get('fp7_sens') || '1');

// ================= 렌더러 =================
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(innerWidth, innerHeight);
renderer.autoClear = false;
document.body.prepend(renderer.domElement);
const canvas = renderer.domElement;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xa9c1d3);
scene.fog = new THREE.Fog(0xa9c1d3, 45, 150);
const camera = new THREE.PerspectiveCamera(BASE_FOV, innerWidth / innerHeight, 0.05, 300);
camera.rotation.order = 'YXZ';
scene.add(camera);

const hemi = new THREE.HemisphereLight(0xe6efff, 0x6a5f4c, 1.6);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff1d6, 2.0);
sun.position.set(30, 60, 20);
scene.add(sun);

// 1인칭 총 전용 장면 (벽에 안 박히게 따로 그림)
const vmScene = new THREE.Scene();
const vmCamera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.01, 10);
vmScene.add(new THREE.HemisphereLight(0xe6efff, 0x6a5f4c, 1.6));
const vmSun = new THREE.DirectionalLight(0xfff1d6, 1.6);
vmSun.position.set(1, 2, 1);
vmScene.add(vmSun);

addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = vmCamera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix(); vmCamera.updateProjectionMatrix();
});

// ================= 텍스처 (코드로 직접 그림, 외부 파일 없음) =================
function canvasTex(draw, size = 64) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  draw(g, size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function speckle(g, s, amt, n = s * s / 5) {
  for (let i = 0; i < n; i++) {
    const v = Math.random();
    g.fillStyle = v > 0.5 ? `rgba(255,255,255,${amt * Math.random()})` : `rgba(0,0,0,${amt * Math.random()})`;
    g.fillRect(Math.random() * s | 0, Math.random() * s | 0, 2, 2);
  }
}
const TEX = {
  concrete: canvasTex((g, s) => { g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, s, s); speckle(g, s, 0.12); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 0, s, 1); g.fillRect(0, 0, 1, s); }),
  metal: canvasTex((g, s) => {
    g.fillStyle = '#dcdcdc'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,.18)' : 'rgba(255,255,255,.12)'; g.fillRect(i * s / 8, 0, s / 8, s); }
    speckle(g, s, 0.1); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, 0, s, 3); g.fillRect(0, s - 3, s, 3);
  }),
  wood: canvasTex((g, s) => {
    g.fillStyle = '#d8d0c0'; g.fillRect(0, 0, s, s);
    g.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 1; i < 5; i++) g.fillRect(0, i * s / 5, s, 1);
    g.strokeStyle = 'rgba(60,35,10,.55)'; g.lineWidth = 5; g.strokeRect(2.5, 2.5, s - 5, s - 5);
    g.beginPath(); g.moveTo(4, 4); g.lineTo(s - 4, s - 4); g.stroke(); speckle(g, s, 0.08);
  }),
  sand: canvasTex((g, s) => {
    g.fillStyle = '#d6d0c0'; g.fillRect(0, 0, s, s);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) {
      g.fillStyle = 'rgba(0,0,0,.12)'; const off = r % 2 ? s / 4 : 0;
      g.fillRect((c * s / 2 + off) % s, r * s / 4, 2, s / 4); g.fillRect(0, r * s / 4, s, 2);
    }
    speckle(g, s, 0.12);
  }),
  plank: canvasTex((g, s) => {
    g.fillStyle = '#d8ccb8'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(0,0,0,${0.05 + (i % 3) * 0.04})`; g.fillRect(0, i * s / 6, s, s / 6); g.fillStyle = 'rgba(40,20,0,.35)'; g.fillRect(0, i * s / 6, s, 1); }
    speckle(g, s, 0.08);
  }),
  rock: canvasTex((g, s) => {
    g.fillStyle = '#d0d0d0'; g.fillRect(0, 0, s, s); speckle(g, s, 0.25, s * s);
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1;
    for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(Math.random() * s, Math.random() * s); g.lineTo(Math.random() * s, Math.random() * s); g.stroke(); }
  }),
  bark: canvasTex((g, s) => {
    g.fillStyle = '#c8b8a0'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 10; i++) { g.fillStyle = 'rgba(40,20,0,.3)'; g.fillRect(Math.random() * s, 0, 2, s); }
    speckle(g, s, 0.15);
  }),
  leaf: canvasTex((g, s) => {
    g.fillStyle = '#c8d8c0'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 300; i++) { g.fillStyle = Math.random() > 0.5 ? 'rgba(0,40,0,.25)' : 'rgba(255,255,200,.15)'; g.beginPath(); g.arc(Math.random() * s, Math.random() * s, 2 + Math.random() * 3, 0, 7); g.fill(); }
  }),
  building: canvasTex((g, s) => {
    g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, s, s); speckle(g, s, 0.08);
    g.fillStyle = '#3a4654'; g.fillRect(s * 0.2, s * 0.25, s * 0.6, s * 0.45);
    g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(s * 0.2, s * 0.25, s * 0.25, s * 0.45);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, s - 3, s, 3);
  }),
  car: canvasTex((g, s) => { g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, s, s); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(0, s * 0.45, s, 2); speckle(g, s, 0.05); }),
};
const TILE = { concrete: 2, metal: 2.6, wood: 1.2, sand: 1, plank: 2, rock: 1.5, building: 3, car: 4 };
const GROUND_TEX = {
  harbor: canvasTex((g, s) => {
    g.fillStyle = '#7a7a72'; g.fillRect(0, 0, s, s); speckle(g, s, 0.15, s * s / 2);
    g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, 0, s, 1); g.fillRect(0, 0, 1, s);
  }, 128),
  grass: canvasTex((g, s) => {
    g.fillStyle = '#5d7d3a'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 2500; i++) { g.fillStyle = Math.random() > 0.5 ? 'rgba(30,50,10,.35)' : 'rgba(160,190,90,.25)'; g.fillRect(Math.random() * s, Math.random() * s, 1, 3); }
    for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(110,85,50,.35)'; g.beginPath(); g.arc(Math.random() * s, Math.random() * s, 6 + Math.random() * 8, 0, 7); g.fill(); }
  }, 128),
  asphalt: canvasTex((g, s) => {
    g.fillStyle = '#4a4b4d'; g.fillRect(0, 0, s, s); speckle(g, s, 0.18, s * s / 2);
    g.fillStyle = 'rgba(230,230,230,.75)'; g.fillRect(0, s / 2 - 1, s * 0.4, 3);
  }, 128),
};
for (const t of Object.values(GROUND_TEX)) t.repeat.set(HALF_X / 3, HALF_Z / 3);

const matCache = {};
function mat(kind, color) {
  const k = kind + color;
  return matCache[k] || (matCache[k] = new THREE.MeshLambertMaterial({ map: TEX[kind], color }));
}
function boxGeo(w, h, d, tile) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) {
    const k = f * 4 + i;
    uv.setXY(k, uv.getX(k) * dims[f][0] / tile, uv.getY(k) * dims[f][1] / tile);
  }
  return g;
}

// ================= 맵 (3종, 경기 중 바뀜) =================
const solids = [];
const aabbs = [];
let curRamps = [];
let mapIndex = 0;
const rampHeight = (x, z, y) => rampHeightIn(curRamps, x, z, y);
const groundMat = new THREE.MeshLambertMaterial({ map: GROUND_TEX.harbor });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(HALF_X * 2, HALF_Z * 2), groundMat);
ground.rotation.x = -Math.PI / 2;
scene.add(ground);
// 스폰 구역 표시
for (const [x, c] of [[-50, 0xb83a32], [50, 0x3463b8]]) {
  const z = new THREE.Mesh(new THREE.PlaneGeometry(8, 48), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.18 }));
  z.rotation.x = -Math.PI / 2; z.position.set(x, 0.02, 0); scene.add(z);
}
const mapGroup = new THREE.Group();
scene.add(mapGroup);
const rampMat = new THREE.MeshLambertMaterial({ map: TEX.concrete, color: 0xa39d90 });
const grassRampMat = new THREE.MeshLambertMaterial({ map: GROUND_TEX.grass, color: 0xffffff });

function loadMap(i) {
  mapIndex = i;
  const M = MAPS[i];
  // 이전 맵 지우기
  mapGroup.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
  mapGroup.clear();
  solids.length = 0; aabbs.length = 0;
  solids.push(ground);
  ground.userData.kind = 'ground';
  curRamps = M.ramps;
  if ($('mapTxt')) $('mapTxt').textContent = M.name;
  scene.background = new THREE.Color(M.sky);
  scene.fog = new THREE.Fog(M.sky, M.fog[0], M.fog[1]);
  hemi.color.setHex(M.hemi[0]); hemi.groundColor.setHex(M.hemi[1]);
  groundMat.map = GROUND_TEX[M.ground]; groundMat.needsUpdate = true;
  for (const h of holes) scene.remove(h);
  holes.length = 0;
  for (const [, n] of nades) scene.remove(n.mesh);
  nades.clear();

  for (const [x, y, z, w, h, d, kind, color] of M.boxes) {
    let m;
    if (kind === 'barrel') {
      m = new THREE.Mesh(new THREE.CylinderGeometry(w / 2, w / 2, h, 12), mat('metal', color));
      m.position.set(x, y + h / 2, z);
    } else if (kind === 'log') {
      m = new THREE.Mesh(new THREE.CylinderGeometry(h / 2, h / 2, Math.max(w, d), 10), mat('bark', color));
      m.rotation[w > d ? 'z' : 'x'] = Math.PI / 2;
      m.position.set(x, y + h / 2, z);
    } else if (kind === 'tree') {
      m = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.35, w * 0.5, h * 0.55, 8), mat('bark', 0x7a5a3a));
      m.position.set(x, y + h * 0.275, z);
      // 잎 (보기용, 충돌 없음)
      const leaves = new THREE.Mesh(new THREE.ConeGeometry(2.2, h * 0.6, 8), mat('leaf', color));
      leaves.position.set(x, y + h * 0.62, z);
      const top = new THREE.Mesh(new THREE.ConeGeometry(1.5, h * 0.4, 8), mat('leaf', color));
      top.position.set(x, y + h * 0.88, z);
      mapGroup.add(leaves, top);
    } else if (kind === 'bush') {
      // 덤불: 숨을 수 있지만 총알과 이동은 통과
      const g = new THREE.Group();
      for (const [ox, oz, r] of [[0, 0, 0.9], [0.5, 0.3, 0.7], [-0.45, -0.25, 0.7], [0.1, -0.5, 0.6]]) {
        const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), mat('leaf', color));
        b.position.set(x + ox, y + r * 0.8, z + oz);
        g.add(b);
      }
      mapGroup.add(g);
      continue;
    } else {
      m = new THREE.Mesh(boxGeo(w, h, d, TILE[kind] || 2), mat(kind, color));
      m.position.set(x, y + h / 2, z);
    }
    mapGroup.add(m);
    if (!isSolid(kind)) continue;
    m.userData.kind = kind;
    solids.push(m);
    aabbs.push({ minX: x - w / 2, maxX: x + w / 2, minY: y, maxY: y + h, minZ: z - d / 2, maxZ: z + d / 2, kind });
  }
  // 경사로: 상자 모양에서 윗면 높이만 기울여서 만듦
  for (const r of curRamps) {
    const w = r.x1 - r.x0, d = r.z1 - r.z0;
    const g = boxGeo(w, 1, d, 2);
    const pos = g.attributes.position;
    for (let k = 0; k < pos.count; k++) {
      if (pos.getY(k) < 0) { pos.setY(k, r.base || 0); continue; }
      const t = r.axis === 'x' ? (pos.getX(k) + w / 2) / w : (pos.getZ(k) + d / 2) / d;
      pos.setY(k, Math.max((r.base || 0) + 0.02, r.h0 + (r.h1 - r.h0) * t));
    }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, M.ground === 'grass' ? grassRampMat : rampMat);
    m.position.set((r.x0 + r.x1) / 2, 0, (r.z0 + r.z1) / 2);
    m.userData.kind = M.ground === 'grass' ? 'ground' : 'concrete';
    mapGroup.add(m);
    solids.push(m);
  }
  startAmbient(i);
}

// ================= 1인칭 총 모델 =================
const vm = new THREE.Group();
vmScene.add(vm);
const mGun = new THREE.MeshLambertMaterial({ color: 0x2a2c2e });
const mGun2 = new THREE.MeshLambertMaterial({ color: 0x55593f });
function part(parent, w, h, d, x, y, z, m) {
  const p = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  p.position.set(x, y, z); parent.add(p); return p;
}
const gunRifle = new THREE.Group();
part(gunRifle, 0.07, 0.09, 0.5, 0, 0, -0.1, mGun);
part(gunRifle, 0.075, 0.07, 0.25, 0, -0.005, -0.42, mGun2);
part(gunRifle, 0.03, 0.03, 0.22, 0, 0.01, -0.64, mGun);
part(gunRifle, 0.05, 0.15, 0.08, 0, -0.11, -0.15, mGun);
part(gunRifle, 0.05, 0.12, 0.06, 0, -0.09, 0.06, mGun2);
part(gunRifle, 0.06, 0.09, 0.22, 0, -0.02, 0.26, mGun2);
part(gunRifle, 0.02, 0.04, 0.05, 0, 0.065, -0.05, mGun);
const muzzleRifle = new THREE.Object3D(); muzzleRifle.position.set(0, 0.01, -0.77); gunRifle.add(muzzleRifle);
vm.add(gunRifle);

const gunSniper = new THREE.Group();
part(gunSniper, 0.07, 0.09, 0.55, 0, 0, -0.08, mGun2);
part(gunSniper, 0.028, 0.028, 0.55, 0, 0.01, -0.6, mGun);
part(gunSniper, 0.06, 0.06, 0.3, 0, 0.09, -0.12, mGun);
part(gunSniper, 0.075, 0.075, 0.04, 0, 0.09, -0.28, mGun);
part(gunSniper, 0.075, 0.075, 0.04, 0, 0.09, 0.03, mGun);
part(gunSniper, 0.05, 0.1, 0.06, 0, -0.09, -0.12, mGun);
part(gunSniper, 0.065, 0.11, 0.26, 0, -0.03, 0.3, mGun2);
const muzzleSniper = new THREE.Object3D(); muzzleSniper.position.set(0, 0.01, -0.9); gunSniper.add(muzzleSniper);
vm.add(gunSniper);

const knifeVM = new THREE.Group();
const mBlade = new THREE.MeshLambertMaterial({ color: 0xc8ccd0 });
part(knifeVM, 0.035, 0.035, 0.13, 0, 0, 0.02, mGun);
part(knifeVM, 0.07, 0.05, 0.015, 0, 0, -0.05, mGun);
part(knifeVM, 0.012, 0.045, 0.22, 0, 0.005, -0.165, mBlade);
const muzzleKnife = new THREE.Object3D(); muzzleKnife.position.set(0, 0, -0.28); knifeVM.add(muzzleKnife);
vm.add(knifeVM);
let swingT = 0;

const gunShotgun = new THREE.Group();
part(gunShotgun, 0.075, 0.1, 0.4, 0, 0, -0.02, mGun);
part(gunShotgun, 0.045, 0.045, 0.5, 0, 0.025, -0.45, mGun);
part(gunShotgun, 0.04, 0.04, 0.42, 0, -0.025, -0.42, mGun);
part(gunShotgun, 0.065, 0.065, 0.16, 0, -0.03, -0.4, new THREE.MeshLambertMaterial({ color: 0x6b4a2e }));
part(gunShotgun, 0.06, 0.12, 0.28, 0, -0.05, 0.28, new THREE.MeshLambertMaterial({ color: 0x6b4a2e }));
const muzzleShotgun = new THREE.Object3D(); muzzleShotgun.position.set(0, 0.025, -0.72); gunShotgun.add(muzzleShotgun);
vm.add(gunShotgun);

const gunPistol = new THREE.Group();
part(gunPistol, 0.05, 0.06, 0.24, 0, 0, -0.06, mGun);
part(gunPistol, 0.045, 0.13, 0.06, 0, -0.08, 0.03, mGun2);
part(gunPistol, 0.015, 0.025, 0.02, 0, 0.04, -0.15, mGun);
const muzzlePistol = new THREE.Object3D(); muzzlePistol.position.set(0, 0.01, -0.2); gunPistol.add(muzzlePistol);
vm.add(gunPistol);

const flashMat = new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.95, depthWrite: false });
const flashMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.18), flashMat);
flashMesh.visible = false;
vmScene.add(flashMesh);
const flashLight = new THREE.PointLight(0xffc870, 0, 8);
scene.add(flashLight);

// ================= 원격 플레이어 모델 =================
const mDark = new THREE.MeshLambertMaterial({ color: 0x33372f });
const mSkin = new THREE.MeshLambertMaterial({ color: 0xd2a77d });
const teamMats = { red: new THREE.MeshLambertMaterial({ color: 0xb83a32 }), blue: new THREE.MeshLambertMaterial({ color: 0x3463b8 }) };

function nameSprite(text, color) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const g = c.getContext('2d');
  g.font = 'bold 32px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 6; g.strokeStyle = 'rgba(0,0,0,.8)'; g.strokeText(text, 128, 32);
  g.fillStyle = color; g.fillText(text, 128, 32);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true }));
  s.scale.set(1.4, 0.35, 1); s.renderOrder = 10;
  return s;
}

function makeSoldier(team) {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const parts = [];
  const add = (parent, w, h, d, x, y, z, m, partName, geoOffsetY = 0) => {
    const g = new THREE.BoxGeometry(w, h, d); if (geoOffsetY) g.translate(0, geoOffsetY, 0);
    const p = new THREE.Mesh(g, m); p.position.set(x, y, z); parent.add(p);
    if (partName) { p.userData.part = partName; parts.push(p); }
    return p;
  };
  const legL = add(body, 0.22, 0.8, 0.26, -0.13, 0.8, 0, mDark, 'body', -0.4);
  const legR = add(body, 0.22, 0.8, 0.26, 0.13, 0.8, 0, mDark, 'body', -0.4);
  add(body, 0.6, 0.72, 0.36, 0, 1.16, 0, teamMats[team], 'body');
  add(body, 0.62, 0.3, 0.4, 0, 1.25, 0, mDark);
  const head = new THREE.Group(); head.position.y = 1.52; body.add(head);
  add(head, 0.32, 0.32, 0.32, 0, 0.17, 0, mSkin, 'head');
  add(head, 0.38, 0.14, 0.38, 0, 0.36, 0, mDark, 'head');
  const arms = new THREE.Group(); arms.position.y = 1.35; body.add(arms);
  add(arms, 0.08, 0.1, 0.75, 0.15, -0.05, -0.35, mGun);
  add(arms, 0.12, 0.12, 0.45, 0.28, -0.05, -0.12, teamMats[team]);
  add(arms, 0.12, 0.12, 0.45, -0.1, -0.05, -0.25, teamMats[team]);
  return { root, body, parts, legL, legR, head, arms };
}

// ================= 상태 =================
let myId = null, myTeam = null, roomCode = null, inGame = false, roundOver = false, winScore = 30;
const roster = new Map();   // id -> {name, team, k, d}
const avatars = new Map();  // id -> 원격 플레이어
let scores = { red: 0, blue: 0 };

const me = {
  pos: new THREE.Vector3(-50, 0, 0), vel: new THREE.Vector3(), yaw: 0, pitch: 0,
  onGround: false, crouch: false, eye: EYE, hp: 100, alive: false,
  weapon: 'rifle', ammo: { rifle: 30, shotgun: 6, sniper: 5, pistol: 12 }, reserve: { rifle: 150, shotgun: 36, sniper: 25, pistol: 60 },
  maxHp: 100,
  primary: 'rifle', engaged: false, nades: NADES_PER_LIFE, nadeCool: 0,
  cool: 0, reloading: 0, ads: false, bloom: 0, deathT: 0,
};

// ================= 입력 =================
const keys = {};
let mouseDown = false, locked = false, chatting = false, kick = 0, bobT = 0, adsT = 0, switchT = 0;

addEventListener('keydown', (e) => {
  if (chatting || !inGame) return;
  keys[e.code] = true;
  if (e.code === 'Tab') { e.preventDefault(); $('scoreboard').style.display = 'block'; }
  if (e.code === 'KeyR') startReload();
  if (e.code === 'KeyG') throwNade();
  if (e.code === 'Digit1') switchWeapon(me.primary);
  if (e.code === 'Digit2') switchWeapon('pistol');
  if (e.code === 'Digit3') switchWeapon('knife');
  if (e.code === 'Enter') { e.preventDefault(); openChat(); }
  if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
});
addEventListener('keyup', (e) => {
  keys[e.code] = false;
  if (e.code === 'Tab') $('scoreboard').style.display = 'none';
});
addEventListener('blur', () => { for (const k in keys) keys[k] = false; mouseDown = false; });

canvas.addEventListener('mousedown', (e) => {
  if (!inGame) return;
  if (!locked) { requestLock(); return; }
  audio();
  if (e.button === 0) { mouseDown = true; if (!WEAP[me.weapon].auto) tryFire(); }
  if (e.button === 2) me.ads = true;
});
addEventListener('mouseup', (e) => {
  if (e.button === 0) mouseDown = false;
  if (e.button === 2) me.ads = false;
});
addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('mousemove', (e) => {
  if (!locked || !me.alive) return;
  const s = 0.0022 * sens * (me.ads ? WEAP[me.weapon].fov / BASE_FOV : 1);
  me.yaw -= e.movementX * s;
  me.pitch = clamp(me.pitch - e.movementY * s, -1.55, 1.55);
});
function requestLock() {
  const p = canvas.requestPointerLock({ unadjustedMovement: true });
  if (p && p.catch) p.catch(() => canvas.requestPointerLock());
}
document.addEventListener('pointerlockchange', () => {
  locked = document.pointerLockElement === canvas;
  if (!locked) { mouseDown = false; me.ads = false; for (const k in keys) keys[k] = false; }
  updatePause();
});
function updatePause() {
  $('pause').style.display = inGame && !locked && !chatting ? 'flex' : 'none';
}

// 채팅
const chatin = $('chatin');
function openChat() { chatting = true; chatin.style.display = 'block'; chatin.value = ''; chatin.focus(); for (const k in keys) keys[k] = false; mouseDown = false; }
function closeChat() { chatting = false; chatin.style.display = 'none'; chatin.blur(); updatePause(); }
chatin.addEventListener('keydown', (e) => {
  e.stopPropagation();
  if (e.code === 'Enter') { const msg = chatin.value.trim(); if (msg) send({ t: 'chat', msg }); closeChat(); }
  if (e.code === 'Escape') closeChat();
});
function addChat(html, cls) {
  const d = document.createElement('div');
  if (cls) d.className = cls;
  d.innerHTML = html;
  const log = $('chatlog');
  log.appendChild(d);
  while (log.children.length > 7) log.removeChild(log.firstChild);
  setTimeout(() => d.remove(), 12000);
}
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ================= 사운드 (전부 코드로 합성, 파일 없음) =================
let actx = null, noiseBuf = null, master = null, sfxBus = null, ambBus = null, reverbIn = null;
let volume = parseFloat(store.get('fp7_vol') || '0.8');
function audio() {
  try { return audioInit(); } catch (e) { console.warn('audio off', e); actx = null; return null; }
}
function audioInit() {
  if (!actx) {
    const a = actx = new (window.AudioContext || window.webkitAudioContext)();
    noiseBuf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    master = a.createGain(); master.gain.value = volume; master.connect(a.destination);
    sfxBus = a.createGain(); sfxBus.connect(master);
    ambBus = a.createGain(); ambBus.gain.value = 0.55; ambBus.connect(master);
    // 간단한 울림(리버브): 짧게 사라지는 잡음으로 만든 공간감
    try {
      const len = a.sampleRate * 1.3, ir = a.createBuffer(2, len, a.sampleRate);
      for (let c = 0; c < 2; c++) { const ch = ir.getChannelData(c); for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
      const conv = a.createConvolver(); conv.buffer = ir;
      const wet = a.createGain(); wet.gain.value = 0.3;
      conv.connect(wet).connect(master);
      reverbIn = conv;
    } catch { reverbIn = null; }
    startAmbient(mapIndex);
  }
  if (actx.state === 'suspended') actx.resume();
  return actx;
}
// 출력 노드: 좌우(pan) + 울림(wet) + 거리감(lowpass)
function outNode(pan = 0, wet = 0.1, lp = 20000) {
  const a = actx;
  const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp;
  let last = f;
  if (a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); f.connect(p); last = p; }
  last.connect(sfxBus);
  if (reverbIn && wet > 0) { const w = a.createGain(); w.gain.value = wet; last.connect(w).connect(reverbIn); }
  return f;
}
// 위치 → 볼륨/좌우/먹먹함
function spatial(pos) {
  const rel = new THREE.Vector3().subVectors(pos, camera.position);
  const d = rel.length();
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
  return { d, vol: 1 / (1 + d * 0.07), pan: d > 0.1 ? rel.dot(right) / d : 0, lp: clamp(18000 / (1 + d * 0.12), 700, 18000) };
}
function noiseHit({ vol = 0.3, dur = 0.1, type = 'bandpass', f0 = 1000, f1 = f0, q = 1, rate = 1, delay = 0, out }) {
  const a = actx, t = a.currentTime + delay;
  const src = a.createBufferSource(); src.buffer = noiseBuf; src.playbackRate.value = rate;
  const f = a.createBiquadFilter(); f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  const g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(out || sfxBus);
  src.start(t, Math.random() * 1.5); src.stop(t + dur + 0.02);
}
function tone({ vol = 0.2, dur = 0.1, f0 = 440, f1 = f0, type = 'sine', delay = 0, out }) {
  const a = actx, t = a.currentTime + delay;
  const o = a.createOscillator(); o.type = type;
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  const g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out || sfxBus); o.start(t); o.stop(t + dur + 0.02);
}

function sfxShot(vol = 1, pitch = 1, pan = 0, dist = 0) {
  if (!actx) return;
  const lp = clamp(16000 / (1 + dist * 0.1), 900, 16000);
  const out = outNode(pan, 0.15 + Math.min(0.5, dist * 0.012), lp);
  noiseHit({ vol: 0.5 * vol, dur: 0.22, type: 'lowpass', f0: 6000 * pitch, f1: 250, rate: pitch, out });
  tone({ vol: 0.55 * vol, dur: 0.15, f0: 150 * pitch, f1: 40, out });
  if (dist > 25) noiseHit({ vol: 0.12 * vol, dur: 0.5, type: 'lowpass', f0: 900, f1: 120, delay: 0.12, out }); // 멀리서 울리는 메아리
}
function beep(freq, dur, vol = 0.2, type = 'square', delay = 0) {
  if (!actx) return;
  tone({ vol, dur, f0: freq, type, delay });
}

// 바닥 재질
const SURF = { concrete: 'hard', building: 'hard', rock: 'hard', jersey: 'hard', metal: 'metal', car: 'metal', barrel: 'metal', wood: 'wood', plank: 'wood', log: 'wood', tree: 'wood', sand: 'soft' };
function surfaceAt(x, y, z) {
  if (y > 0.05) {
    for (const b of aabbs) if (Math.abs(b.maxY - y) < 0.06 && x > b.minX - R && x < b.maxX + R && z > b.minZ - R && z < b.maxZ + R) return SURF[b.kind] || 'hard';
  }
  return MAPS[mapIndex].ground === 'grass' ? 'grass' : 'hard';
}
function footstep(surf, vol, pan = 0, lp = 20000) {
  if (!actx || vol < 0.01) return;
  const out = outNode(pan, 0.05, lp);
  const r = 0.85 + Math.random() * 0.3;
  if (surf === 'grass') {
    noiseHit({ vol: 0.35 * vol, dur: 0.12, type: 'highpass', f0: 2500 * r, f1: 1500, out });
    noiseHit({ vol: 0.2 * vol, dur: 0.08, type: 'bandpass', f0: 900 * r, q: 0.7, delay: 0.03, out });
  } else if (surf === 'soft') {
    noiseHit({ vol: 0.35 * vol, dur: 0.14, type: 'lowpass', f0: 900 * r, f1: 300, out });
  } else if (surf === 'wood') {
    noiseHit({ vol: 0.3 * vol, dur: 0.07, type: 'bandpass', f0: 700 * r, q: 2, out });
    tone({ vol: 0.25 * vol, dur: 0.1, f0: 190 * r, f1: 120, type: 'triangle', out });
  } else if (surf === 'metal') {
    noiseHit({ vol: 0.25 * vol, dur: 0.06, type: 'bandpass', f0: 2500 * r, q: 3, out });
    tone({ vol: 0.12 * vol, dur: 0.3, f0: 820 * r, f1: 780, type: 'triangle', out });
    tone({ vol: 0.06 * vol, dur: 0.25, f0: 1370 * r, f1: 1300, out });
  } else {
    noiseHit({ vol: 0.4 * vol, dur: 0.05, type: 'bandpass', f0: 1700 * r, q: 1.2, out });
    tone({ vol: 0.3 * vol, dur: 0.06, f0: 110 * r, f1: 60, out });
  }
}
function sfxLand(surf, strength) {
  footstep(surf, Math.min(1.2, strength));
  if (actx) tone({ vol: 0.3 * Math.min(1, strength), dur: 0.12, f0: 90, f1: 45 });
}
function sfxImpact(kind, pos) {
  if (!actx) return;
  const sp = spatial(pos);
  if (sp.d > 40) return;
  const out = outNode(sp.pan, 0.1, sp.lp), v = sp.vol;
  const surf = kind === 'ground' ? (MAPS[mapIndex].ground === 'grass' ? 'grass' : 'hard') : SURF[kind] || 'hard';
  if (surf === 'metal') {
    tone({ vol: 0.18 * v, dur: 0.25, f0: 2600 + Math.random() * 800, f1: 900, out }); // 도탄음
    noiseHit({ vol: 0.2 * v, dur: 0.05, type: 'highpass', f0: 3000, out });
  } else if (surf === 'wood') {
    noiseHit({ vol: 0.35 * v, dur: 0.08, type: 'bandpass', f0: 600, q: 1.5, out });
  } else if (surf === 'grass' || surf === 'soft') {
    noiseHit({ vol: 0.3 * v, dur: 0.1, type: 'lowpass', f0: 1200, f1: 300, out });
  } else {
    noiseHit({ vol: 0.35 * v, dur: 0.06, type: 'bandpass', f0: 2200, q: 1, out });
    if (Math.random() < 0.25) tone({ vol: 0.08 * v, dur: 0.3, f0: 3200, f1: 1200, out });
  }
}
function sfxShell() {
  if (!actx) return;
  const grass = surfaceAt(me.pos.x, me.pos.y, me.pos.z) === 'grass';
  const n = grass ? 1 : 2 + (Math.random() * 2 | 0);
  for (let i = 0; i < n; i++) tone({ vol: grass ? 0.02 : 0.05, dur: 0.06, f0: 3500 + Math.random() * 1500, type: 'triangle', delay: 0.35 + i * 0.07 + Math.random() * 0.03 });
}
function sfxReload(time) {
  if (!actx) return;
  noiseHit({ vol: 0.25, dur: 0.06, type: 'bandpass', f0: 1500, q: 3 });                       // 탄창 빼기
  tone({ vol: 0.1, dur: 0.05, f0: 900, type: 'square', delay: 0.02 });
  noiseHit({ vol: 0.3, dur: 0.07, type: 'bandpass', f0: 900, q: 2, delay: time * 0.55 });      // 탄창 넣기
  tone({ vol: 0.15, dur: 0.06, f0: 300, type: 'square', delay: time * 0.55 });
  noiseHit({ vol: 0.25, dur: 0.12, type: 'bandpass', f0: 2500, f1: 1200, q: 2, delay: time * 0.85 }); // 노리쇠 당기기
  tone({ vol: 0.12, dur: 0.04, f0: 1200, type: 'square', delay: time * 0.92 });
}

// ---------- 맵별 주변 소리 ----------
let ambNodes = [], ambToken = 0;
function ambLoop(type, freq, q, vol, lfoRate = 0, lfoDepth = 0, freqLfo = 0) {
  const a = actx;
  const src = a.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
  const f = a.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = a.createGain(); g.gain.value = vol;
  src.connect(f).connect(g).connect(ambBus);
  src.start();
  ambNodes.push(src);
  if (lfoRate) {
    const l = a.createOscillator(); l.frequency.value = lfoRate;
    const lg = a.createGain(); lg.gain.value = lfoDepth;
    l.connect(lg).connect(g.gain); l.start(); ambNodes.push(l);
  }
  if (freqLfo) {
    const l = a.createOscillator(); l.frequency.value = freqLfo;
    const lg = a.createGain(); lg.gain.value = freq * 0.5;
    l.connect(lg).connect(f.frequency); l.start(); ambNodes.push(l);
  }
}
function ambEvery(token, min, max, fn) {
  setTimeout(() => {
    if (token !== ambToken || !actx) return;
    if (inGame || document.visibilityState === 'visible') try { fn(); } catch {}
    ambEvery(token, min, max, fn);
  }, (min + Math.random() * (max - min)) * 1000);
}
const ambOut = (pan, lp = 20000) => {
  const a = actx;
  const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp;
  let last = f;
  if (a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = pan; f.connect(p); last = p; }
  last.connect(ambBus);
  return f;
};
function startAmbient(i) {
  if (!actx) return;
  for (const n of ambNodes) { try { n.stop(); } catch {} }
  ambNodes = [];
  const token = ++ambToken;
  const rp = () => Math.random() * 1.6 - 0.8;
  if (i === 0) {
    // 항구: 파도 + 갈매기 + 뱃고동
    ambLoop('lowpass', 450, 0.5, 0.18, 0.09, 0.12);
    ambLoop('bandpass', 1200, 0.4, 0.03, 0.13, 0.02);
    ambEvery(token, 4, 10, () => {
      const out = ambOut(rp()), n = 2 + (Math.random() * 3 | 0);
      for (let k = 0; k < n; k++) tone({ vol: 0.05, dur: 0.22, f0: 1900 + Math.random() * 300, f1: 1150, type: 'sawtooth', delay: k * 0.28, out: ambOut(rp(), 3000) });
    });
    ambEvery(token, 25, 50, () => {
      const out = ambOut(rp(), 400);
      tone({ vol: 0.12, dur: 2.2, f0: 110, f1: 108, type: 'sawtooth', out });
      tone({ vol: 0.08, dur: 2.2, f0: 138, f1: 136, type: 'sawtooth', out });
    });
  } else if (i === 3) {
    // 좀비 레이드: 음산한 바람 + 낮은 웅웅거림 + 멀리서 들리는 좀비 울음
    ambLoop('bandpass', 350, 0.8, 0.14, 0.06, 0.1, 0.04);
    ambLoop('lowpass', 90, 0.7, 0.18);
    ambEvery(token, 4, 10, () => {
      const out = ambOut(rp(), 900), base = 70 + Math.random() * 50;
      tone({ vol: 0.06, dur: 1.6, f0: base * 1.3, f1: base, type: 'sawtooth', out });
    });
    ambEvery(token, 15, 35, () => { // 멀리서 유리 깨지는 소리
      const out = ambOut(rp(), 6000);
      for (let k = 0; k < 6; k++) tone({ vol: 0.025, dur: 0.15, f0: 3000 + Math.random() * 3000, type: 'triangle', delay: k * 0.04, out });
    });
  } else if (i === 1) {
    // 숲: 바람 + 나뭇잎 + 새소리
    ambLoop('bandpass', 500, 0.6, 0.12, 0.07, 0.08, 0.05);
    ambLoop('highpass', 4000, 0.5, 0.025, 0.11, 0.02);
    ambEvery(token, 1.5, 5, () => {
      const out = ambOut(rp()), base = 2800 + Math.random() * 2000, n = 2 + (Math.random() * 5 | 0);
      for (let k = 0; k < n; k++) tone({ vol: 0.04, dur: 0.08, f0: base * (1 + Math.random() * 0.3), f1: base * 0.8, delay: k * 0.11, out });
    });
    ambEvery(token, 10, 25, () => { // 뻐꾸기 같은 두 음
      const out = ambOut(rp(), 2500);
      tone({ vol: 0.05, dur: 0.3, f0: 760, f1: 740, out }); tone({ vol: 0.05, dur: 0.4, f0: 620, f1: 600, delay: 0.35, out });
    });
  } else {
    // 도시: 차 소리 웅웅 + 지나가는 차 + 경적 + 사이렌
    ambLoop('lowpass', 180, 0.7, 0.2, 0.05, 0.05);
    ambLoop('bandpass', 700, 0.5, 0.025);
    ambEvery(token, 5, 12, () => {
      const a = actx, t = a.currentTime, dur = 3 + Math.random() * 2;
      const src = a.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
      const f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.8;
      f.frequency.setValueAtTime(300, t); f.frequency.linearRampToValueAtTime(700, t + dur / 2); f.frequency.linearRampToValueAtTime(250, t + dur);
      const g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + dur / 2); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      let last = g;
      if (a.createStereoPanner) { const p = a.createStereoPanner(); const dir = Math.random() > 0.5 ? 1 : -1; p.pan.setValueAtTime(-dir * 0.9, t); p.pan.linearRampToValueAtTime(dir * 0.9, t + dur); g.connect(p); last = p; }
      src.connect(f).connect(g); last.connect(ambBus); src.start(t); src.stop(t + dur);
    });
    ambEvery(token, 12, 30, () => {
      const out = ambOut(rp(), 2000);
      tone({ vol: 0.05, dur: 0.35, f0: 420, type: 'square', out }); tone({ vol: 0.04, dur: 0.35, f0: 530, type: 'square', out });
      if (Math.random() > 0.5) { tone({ vol: 0.05, dur: 0.25, f0: 420, type: 'square', delay: 0.5, out }); tone({ vol: 0.04, dur: 0.25, f0: 530, type: 'square', delay: 0.5, out }); }
    });
    ambEvery(token, 40, 90, () => {
      const a = actx, t = a.currentTime, out = ambOut(rp(), 1800);
      const o = a.createOscillator(); o.type = 'sine';
      for (let k = 0; k < 6; k++) { o.frequency.setValueAtTime(700, t + k); o.frequency.linearRampToValueAtTime(1050, t + k + 0.5); o.frequency.linearRampToValueAtTime(700, t + k + 1); }
      const g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.035, t + 2); g.gain.exponentialRampToValueAtTime(0.0001, t + 6);
      o.connect(g).connect(out); o.start(t); o.stop(t + 6);
    });
  }
}

// ================= 이펙트 =================
const effects = [];
function addEffect(obj, life, update) { scene.add(obj); effects.push({ obj, life, max: life, update }); }
const tracerMat = new THREE.LineBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0.9 });
function tracer(a, b) {
  const g = new THREE.BufferGeometry().setFromPoints([a, b]);
  const line = new THREE.Line(g, tracerMat.clone());
  addEffect(line, 0.06, (e, k) => { e.obj.material.opacity = 0.9 * k; });
}
const holeGeo = new THREE.PlaneGeometry(0.08, 0.08);
const holeMat = new THREE.MeshBasicMaterial({ color: 0x111111, transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
const holes = [];
function bulletHole(point, normal) {
  const h = new THREE.Mesh(holeGeo, holeMat);
  h.position.copy(point).addScaledVector(normal, 0.01);
  h.lookAt(point.clone().add(normal));
  scene.add(h); holes.push(h);
  if (holes.length > 60) scene.remove(holes.shift());
  const puff = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), new THREE.MeshBasicMaterial({ color: 0xcfc6b0, transparent: true }));
  puff.position.copy(h.position);
  addEffect(puff, 0.25, (e, k) => { e.obj.scale.setScalar(1 + (1 - k) * 3); e.obj.material.opacity = k; });
}

// ================= 네트워크 =================
// P2P 방식: 방장 브라우저가 서버 역할(Room)을 하고, 참가자는 PeerJS로 방장에게 직접 연결
const PEER_PREFIX = 'fp7-room-';
// 테스트용: ?peerhost=호스트&peerport=포트 로 다른 중계 서버 지정 가능
const _qp = new URLSearchParams(location.search);
const PEER_OPTS = _qp.get('peerhost') ? { host: _qp.get('peerhost'), port: +(_qp.get('peerport') || 443), path: '/', secure: location.protocol === 'https:' } : {};
let peer = null, sendFn = () => {}, hostConn = null, connecting = false;
function send(obj) { sendFn(obj); }

function genCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let c = '';
  for (let i = 0; i < 6; i++) c += chars[Math.floor(Math.random() * chars.length)];
  return c;
}
function failConnect(msg) {
  connecting = false;
  $('err').textContent = msg;
  if (peer) { try { peer.destroy(); } catch {} peer = null; }
}
function lostConnection(msg) {
  if (!inGame) return;
  inGame = false;
  alert(msg);
  location.href = location.pathname;
}

function setNetStatus(text) {
  const el = $('netTxt');
  if (el) el.textContent = text ? ' · ' + text : '';
}

function createRoom(name, tries = 0, mode = chosenMode) {
  if (typeof Peer === 'undefined') return failConnect('네트워크 모듈을 불러오지 못했어요. 새로고침 해보세요.');
  connecting = true;
  $('err').textContent = '방 만드는 중...';
  const code = genCode();
  const myPeer = new Peer(PEER_PREFIX + code, PEER_OPTS);
  peer = myPeer;
  let room = null;
  const tryReconnect = () => {
    if (room && !myPeer.destroyed && myPeer.disconnected) { setNetStatus('초대 서버 재연결 중...'); try { myPeer.reconnect(); } catch {} }
  };
  myPeer.on('open', () => {
    setNetStatus('');
    if (room) return; // 재연결된 경우: 방은 그대로 유지
    room = new Room(code, mode);
    // 방장 자신은 네트워크 없이 바로 연결 (비동기로 처리해서 순서 꼬임 방지)
    const local = room.join({ send: (o) => queueMicrotask(() => handle(o)) }, name);
    sendFn = (o) => room.message(local, o);
    connecting = false;
    $('err').textContent = '';
    // 중개 서버와의 연결이 끊기면 새 참가자가 방을 못 찾으므로 계속 감시하며 재연결
    setInterval(tryReconnect, 3000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) tryReconnect(); });
  });
  myPeer.on('connection', (conn) => {
    if (!room) { conn.close(); return; }
    let player = null;
    conn.on('data', (m) => {
      if (!player) {
        if (m && m.t === 'join') player = room.join({ send: (o) => { if (conn.open) conn.send(o); } }, m.name);
        return;
      }
      room.message(player, m);
    });
    conn.on('close', () => room.leave(player));
    conn.on('error', () => room.leave(player));
  });
  myPeer.on('disconnected', () => { if (room) setTimeout(tryReconnect, 500); });
  myPeer.on('error', (err) => {
    if (room) { console.warn('peer error', err.type); return; } // 게임 중 오류는 감시 타이머가 복구
    if (err.type === 'unavailable-id' && tries < 3) { myPeer.destroy(); return createRoom(name, tries + 1, mode); }
    failConnect('연결 실패: ' + (err.type === 'network' || err.type === 'server-error' ? '중계 서버에 접속할 수 없어요. 인터넷을 확인하세요.' : err.message));
  });
}

function joinRoom(name, code) {
  if (typeof Peer === 'undefined') return failConnect('네트워크 모듈을 불러오지 못했어요. 새로고침 해보세요.');
  connecting = true;
  $('err').textContent = '방에 접속 중...';
  const myPeer = new Peer(PEER_OPTS);
  peer = myPeer;
  let attempt = 0, joined = false;
  const MAX_TRIES = 6;
  const timeout = setTimeout(() => {
    if (!joined) failConnect('접속 시간 초과. 초대코드를 확인하거나, 이 네트워크가 P2P 연결을 막고 있을 수 있어요.');
  }, 30000);
  const dial = () => {
    attempt++;
    const conn = myPeer.connect(PEER_PREFIX + code, { reliable: true, serialization: 'json' });
    conn.on('open', () => {
      hostConn = conn;
      sendFn = (o) => { if (conn.open) conn.send(o); };
      conn.send({ t: 'join', name });
    });
    conn.on('data', (m) => { if (m && m.t === 'welcome') { joined = true; clearTimeout(timeout); } handle(m); });
    conn.on('close', () => { if (joined) lostConnection('방장과 연결이 끊겼어요. (방장이 나갔거나 인터넷이 끊김)'); });
  };
  myPeer.on('open', dial);
  myPeer.on('error', (err) => {
    if (joined) { console.warn('peer error', err.type); return; }
    // 방장이 잠깐 중개 서버와 끊겼을 수 있으니 몇 번 더 찾아봄
    if (err.type === 'peer-unavailable' && attempt < MAX_TRIES) {
      $('err').textContent = `방장을 찾는 중... (${attempt}/${MAX_TRIES})`;
      setTimeout(dial, 2500);
      return;
    }
    clearTimeout(timeout);
    if (err.type === 'peer-unavailable') failConnect('방을 찾을 수 없어요. 초대코드를 확인하거나, 방장에게 게임 창을 다시 띄워 달라고 하세요.');
    else failConnect('연결 실패: ' + err.message);
  });
}

function handle(m) {
  switch (m.t) {
    case 'error':
      failConnect(m.msg);
      break;
    case 'welcome':
      myId = m.id; myTeam = m.team; roomCode = m.code; winScore = m.win || 30; inGame = true;
      if ((m.map || 0) !== mapIndex) loadMap(m.map || 0);
      gameMode = m.mode || 'tdm'; me.maxHp = m.maxHp || 100;
      if (gameMode === 'raid') {
        $('scorebar').innerHTML = '<span>좀비 처치 <b id="rKills" class="red">0</b></span><span>보스까지 <b id="rBoss">50</b></span><span>남은 좀비 <b id="rAlive">0</b></span>';
        $('teamTxt').innerHTML = '<span class="red">좀비 레이드</span>';
        $('sbRedTitle').textContent = '레이드 대원';
        $('sbBlueCol').style.display = 'none';
      }
      $('menu').style.display = 'none';
      $('hud').style.display = 'block';
      $('codeTxt').textContent = roomCode;
      $('pauseCode').textContent = roomCode;
      if (gameMode !== 'raid') $('goal').textContent = '목표 ' + winScore;
      if (gameMode !== 'raid') $('teamTxt').innerHTML = `<span class="${myTeam}">${TEAM_NAME[myTeam]}</span>`;
      history.replaceState(null, '', '?room=' + roomCode + (_qp.get('peerhost') ? '&peerhost=' + _qp.get('peerhost') + '&peerport=' + _qp.get('peerport') : ''));
      updatePause();
      break;
    case 'roster':
      scores = m.scores;
      roster.clear();
      for (const p of m.players) {
        roster.set(p.id, p);
        if (p.id === myId) { myTeam = p.team; continue; }
        let av = avatars.get(p.id);
        if (av && av.team !== p.team) { scene.remove(av.root); avatars.delete(p.id); av = null; }
        if (!av) {
          av = makeSoldier(p.team);
          Object.assign(av, { id: p.id, team: p.team, tx: 0, ty: 0, tz: 0, tyaw: 0, tpitch: 0, crouch: 0, alive: true, fresh: true, walk: 0 });
          for (const pt of av.parts) pt.userData.pid = p.id;
          if (p.team === myTeam) { const s = nameSprite(p.name, '#9fe39f'); s.position.y = 2.25; av.root.add(s); }
          scene.add(av.root);
          avatars.set(p.id, av);
        }
      }
      for (const [id, av] of avatars) if (!roster.has(id)) { scene.remove(av.root); avatars.delete(id); }
      updateScores();
      break;
    case 'snap':
      if (m.z) updateZombies(0, m.z);
      if (m.ri) {
        $('rKills').textContent = m.ri[0]; $('rBoss').textContent = m.ri[1]; $('rAlive').textContent = m.ri[2];
        const bb = $('bossbar');
        bb.style.display = bossHp >= 0 ? 'block' : 'none';
        if (bossHp >= 0) $('bossfill').style.width = bossHp + '%';
      }
      for (const [id, x, y, z, yaw, pitch, c, alive, hp] of m.p) {
        if (id === myId) {
          if (hp < me.hp && me.alive) hurtFlash();
          me.hp = hp;
          continue;
        }
        const av = avatars.get(id);
        if (!av) continue;
        av.tx = x; av.ty = y; av.tz = z; av.tyaw = yaw; av.tpitch = pitch; av.crouchT = c; av.alive = !!alive;
        if (av.fresh) { av.root.position.set(x, y, z); av.body.rotation.y = yaw; av.fresh = false; }
      }
      break;
    case 'spawn':
      me.pos.set(m.x, m.y, m.z); me.vel.set(0, 0, 0); me.yaw = m.yaw; me.pitch = 0;
      me.alive = true; me.hp = m.hp || 100; me.crouch = false; me.eye = EYE;
      me.primary = chosenPrimary; me.engaged = false; me.nades = m.n ?? NADES_PER_LIFE; me.maxHp = m.hp || me.maxHp;
      for (const k in WEAP) { me.ammo[k] = WEAP[k].mag; me.reserve[k] = WEAP[k].reserve; }
      me.reloading = 0; me.weapon = me.primary;
      $('dead').style.display = 'none';
      $('center-msg').innerHTML = '';
      break;
    case 'shot': {
      const o = new THREE.Vector3(...m.o), e = new THREE.Vector3(...m.e);
      tracer(o, e);
      const rel = o.clone().sub(camera.position);
      const d = rel.length();
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
      sfxShot(0.9 / (1 + d * 0.06), WEAP[m.w] ? WEAP[m.w].pitch : 1, d > 0.1 ? rel.dot(right) / d : 0, d);
      if (e.distanceTo(camera.position) < 15) sfxImpact('concrete', e);
      const av = avatars.get(m.id);
      if (av) { flashLight.position.copy(o); flashLight.intensity = 6; }
      break;
    }
    case 'map': {
      loadMap(m.i);
      const b = $('banner');
      b.innerHTML = `맵 변경: ${MAPS[m.i].name}<small>${m.i === 1 ? '10킬 달성! ' : m.i === 2 ? '20킬 달성! ' : ''}새 전장으로 이동합니다</small>`;
      if (!roundOver) { b.style.display = 'block'; setTimeout(() => { if (!roundOver) b.style.display = 'none'; }, 2500); }
      break;
    }
    case 'pk': addPickup(m); break;
    case 'pkrm': {
      removePickup(m.id);
      if (m.by === myId) beep(m.k === 'hp' ? 520 : 760, 0.08, 0.12, 'triangle');
      break;
    }
    case 'pkclear': clearPickups(); break;
    case 'heal': me.hp = m.hp; toast('체력 +50'); break;
    case 'ammo':
      for (const k in WEAP) me.reserve[k] = WEAP[k].reserve;
      toast('탄약 보충!');
      break;
    case 'nades':
      if (m.n > me.nades) toast('수류탄 +1');
      me.nades = m.n;
      break;
    case 'zdie': {
      const z = zombies.get(m.id);
      if (z) { z.dying = 0.001; sfxGroan(z, 0.6); }
      if (m.by === myId) { toast(m.boss ? '보스 좀비 처치!' : m.head ? '헤드샷!' : '좀비 처치'); beep(m.boss ? 660 : 880, 0.06, 0.1, 'square'); }
      if (m.boss) {
        const killer = roster.get(m.by);
        addChat(`${esc(killer ? killer.name : '?')} 님이 보스 좀비를 쓰러뜨렸어요!`, 'sys');
      }
      break;
    }
    case 'zatk': {
      const z = zombies.get(m.id);
      if (z && actx) {
        const sp = spatial(z.root.position), out = outNode(sp.pan, 0.1, sp.lp);
        noiseHit({ vol: 0.3 * sp.vol, dur: 0.15, type: 'bandpass', f0: 600, q: 1.5, out });
        tone({ vol: 0.12 * sp.vol, dur: 0.25, f0: z.boss ? 90 : 160, f1: z.boss ? 60 : 110, type: 'sawtooth', out });
      }
      if (z) z.arms.rotation.x = -0.6, setTimeout(() => z.arms && (z.arms.rotation.x = 0), 200);
      break;
    }
    case 'boss': {
      const b = $('banner');
      b.innerHTML = '<span class="red">보스 좀비 등장!</span><small>모두 힘을 합쳐 쓰러뜨리세요</small>';
      b.style.display = 'block';
      setTimeout(() => { if (!roundOver) b.style.display = 'none'; }, 3000);
      if (actx) { tone({ vol: 0.35, dur: 1.8, f0: 70, f1: 40, type: 'sawtooth' }); noiseHit({ vol: 0.25, dur: 1.5, type: 'lowpass', f0: 600, f1: 100 }); }
      shake = Math.max(shake, 0.4);
      break;
    }
    case 'raid': {
      const b = $('banner');
      if (m.state === 'fail') {
        roundOver = true; mouseDown = false;
        b.innerHTML = `<span class="red">레이드 실패</span><small>모두 쓰러졌어요 · 좀비 ${m.kills}마리 처치 · 7초 후 다시 시작</small>`;
        b.style.display = 'block'; $('scoreboard').style.display = 'block';
      } else {
        roundOver = false; b.style.display = 'none'; $('scoreboard').style.display = 'none';
        clearZombies(); toast('레이드 재시작!');
      }
      break;
    }
    case 'nade':
      spawnNade(m.id + '-' + m.n, m.o, m.v, false);
      break;
    case 'boom':
      explosion(m.p, (m.id === myId ? 'me' : m.id) + '-' + m.n);
      break;
    case 'hurt':
      me.engaged = true;
      hurtFlash();
      break;
    case 'kill': {
      const k = m.k === 'Z' ? { name: '좀비', team: 'red' } : m.k === 'B' ? { name: '보스 좀비', team: 'red' } : roster.get(m.k), v = roster.get(m.v);
      const wn = SHORT_NAME[m.w] || '?';
      const d = document.createElement('div');
      if (m.k === myId || m.v === myId) d.className = 'mine';
      d.innerHTML = `<span class="${k ? k.team : ''}">${esc(k ? k.name : '?')}</span> [${wn}${m.head ? ' · 헤드샷' : ''}] <span class="${v ? v.team : ''}">${esc(v ? v.name : '?')}</span>`;
      const kf = $('killfeed');
      kf.prepend(d);
      while (kf.children.length > 6) kf.removeChild(kf.lastChild);
      setTimeout(() => d.remove(), 6000);
      if (m.v === myId) {
        me.alive = false; me.deathT = 0; mouseDown = false; me.ads = false;
        $('dead').style.display = 'block';
        $('center-msg').innerHTML = `${esc(k ? k.name : '?')} 에게 사망<small>3초 후 부활합니다</small>`;
        beep(180, 0.4, 0.25, 'sawtooth');
      }
      if (m.k === myId) {
        toast(m.head ? '헤드샷 킬!' : '적 처치!');
        beep(880, 0.08, 0.15, 'square'); beep(1320, 0.12, 0.15, 'square', 0.08);
      }
      break;
    }
    case 'chat':
      if (m.sys) addChat(esc(m.msg), 'sys');
      else addChat(`<span class="${m.team}">${esc(m.name)}</span>: ${esc(m.msg)}`);
      break;
    case 'round': {
      const b = $('banner');
      if (m.state === 'end') {
        roundOver = true; mouseDown = false;
        const win = m.winner === myTeam;
        b.innerHTML = `<span class="${m.winner}">${TEAM_NAME[m.winner]} 승리!</span><small>${win ? '작전 성공' : '작전 실패'} · 8초 후 새 라운드</small>`;
        b.style.display = 'block';
        $('scoreboard').style.display = 'block';
      } else {
        roundOver = false; b.style.display = 'none'; $('scoreboard').style.display = 'none';
        toast('새 라운드 시작!');
      }
      break;
    }
  }
}

function updateScores() {
  const raid = gameMode === 'raid';
  if (!raid) {
    $('scRed').textContent = scores.red; $('scBlue').textContent = scores.blue;
    $('sbRed').textContent = scores.red; $('sbBlue').textContent = scores.blue;
  }
  const row = (p) => `<tr class="${p.id === myId ? 'me' : ''}"><td>${esc(p.name)}</td><td>${p.k}</td><td>${p.d}</td></tr>`;
  if (raid) {
    const list = [...roster.values()].sort((a, b) => b.k - a.k);
    $('sbRedBody').innerHTML = list.map(row).join('');
    $('sbRed').textContent = list.reduce((n, p) => n + p.k, 0) + '마리';
    return;
  }
  for (const team of ['red', 'blue']) {
    const list = [...roster.values()].filter((p) => p.team === team).sort((a, b) => b.k - a.k || a.d - b.d);
    $(team === 'red' ? 'sbRedBody' : 'sbBlueBody').innerHTML = list.map(row).join('');
  }
}

let toastTimer = 0;
function toast(text) { const t = $('toast'); t.textContent = text; t.style.opacity = 1; clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.style.opacity = 0), 1200); }
function hurtFlash() { const h = $('hurt'); h.style.opacity = 1; setTimeout(() => (h.style.opacity = 0), 120); beep(120, 0.1, 0.15, 'triangle'); }
let hitTimer = 0;
function hitMarker(head) {
  const h = $('hitmark'); h.className = head ? 'head' : ''; h.style.opacity = 1;
  clearTimeout(hitTimer); hitTimer = setTimeout(() => (h.style.opacity = 0), 120);
  beep(head ? 1800 : 1200, 0.05, 0.12, 'square');
}

// ================= 무기 =================
function switchWeapon(w) {
  if (me.weapon === w || !me.alive) return;
  me.weapon = w; me.reloading = 0; me.cool = 0.35; switchT = 1;
  beep(400, 0.04, 0.08);
}
function startReload() {
  const w = me.weapon, W = WEAP[w];
  if (!me.alive || me.reloading > 0 || me.ammo[w] >= W.mag || me.reserve[w] <= 0) return;
  me.reloading = W.reload;
  sfxReload(W.reload);
}
function finishReload() {
  const w = me.weapon, W = WEAP[w];
  const need = W.mag - me.ammo[w], take = Math.min(need, me.reserve[w]);
  me.ammo[w] += take; me.reserve[w] -= take;
}

const ray = new THREE.Raycaster();
function hitTargets() {
  const list = solids.slice();
  for (const av of avatars.values()) if (av.alive) list.push(...av.parts);
  for (const z of zombies.values()) if (!z.dying) list.push(...z.parts);
  return list;
}
function stab() {
  me.cool = WEAP.knife.interval; swingT = 1; me.engaged = true;
  const dir = new THREE.Vector3(); camera.getWorldDirection(dir);
  camera.updateMatrixWorld();
  ray.set(camera.position, dir); ray.far = 2.3;
  const hit = ray.intersectObjects(hitTargets(), false)[0];
  // 칼 휘두르는 소리
  if (actx) {
    const a = actx, t = a.currentTime;
    const src = a.createBufferSource(); src.buffer = noiseBuf; src.playbackRate.value = 1.6;
    const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(1800, t); f.frequency.exponentialRampToValueAtTime(5000, t + 0.15);
    const g = a.createGain(); g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    src.connect(f).connect(g).connect(sfxBus); src.start(t); src.stop(t + 0.2);
  }
  if (!hit) return;
  const ud = hit.object.userData;
  if (ud.pid) {
    const target = roster.get(ud.pid);
    if (target && target.team !== myTeam) { send({ t: 'stab', id: ud.pid, part: ud.part }); hitMarker(ud.part === 'head'); }
  } else if (ud.zid) {
    send({ t: 'stab', z: 1, id: ud.zid, part: ud.part }); hitMarker(ud.part === 'head'); zombieBlood(hit.point);
  } else beep(1500, 0.03, 0.06, 'square');
}
function tryFire() {
  if (!me.alive || !locked || me.cool > 0 || me.reloading > 0 || roundOver || chatting) return;
  const w = me.weapon;
  if (WEAP[w].melee) { stab(); return; }
  if (me.ammo[w] <= 0) { beep(900, 0.03, 0.08); me.cool = 0.25; startReload(); return; }
  fire();
}
function fire() {
  const w = me.weapon, W = WEAP[w];
  me.ammo[w]--; me.cool = W.interval;
  const hsp = Math.hypot(me.vel.x, me.vel.z);
  let spread = W.spread + (hsp > 1 ? W.move * Math.min(1, hsp / 5) : 0) + (me.onGround ? 0 : W.air);
  if (me.crouch) spread *= 0.6;
  spread *= 1 - adsT * (1 - W.adsMul); // 저격총은 완전히 조준해야 정확함
  me.engaged = true;
  spread += me.bloom;
  me.bloom = Math.min(me.bloom + W.recoil * 0.35, 0.04);

  camera.updateMatrixWorld();
  const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd);
  // 총구 위치 (월드 기준 근사값)
  const muzzle = camera.position.clone()
    .add(new THREE.Vector3(me.ads ? 0 : 0.18, me.ads ? -0.08 : -0.15, -0.6).applyQuaternion(camera.quaternion));
  const targets = hitTargets();
  const pellets = W.pellets || 1;
  const results = [];
  for (let i = 0; i < pellets; i++) {
    const dir = fwd.clone();
    dir.x += (Math.random() - 0.5) * 2 * spread;
    dir.y += (Math.random() - 0.5) * 2 * spread;
    dir.z += (Math.random() - 0.5) * 2 * spread;
    dir.normalize();
    ray.set(camera.position, dir); ray.far = 250;
    const hit = ray.intersectObjects(targets, false)[0];
    results.push({ hit, end: hit ? hit.point.clone() : camera.position.clone().addScaledVector(dir, 250) });
  }
  const end = results[0].end;
  send({ t: 'shot', o: [muzzle.x, muzzle.y, muzzle.z].map((v) => +v.toFixed(2)), e: [end.x, end.y, end.z].map((v) => +v.toFixed(2)), w });
  let hitAny = false, hitHead = false, holesLeft = 4;
  for (const { hit } of results) {
    if (!hit) continue;
    const ud = hit.object.userData;
    if (ud.pid) {
      const target = roster.get(ud.pid);
      if (target && target.team !== myTeam) { send({ t: 'hit', id: ud.pid, part: ud.part, w }); hitAny = true; hitHead ||= ud.part === 'head'; }
    } else if (ud.zid) {
      send({ t: 'zhit', id: ud.zid, part: ud.part, w }); hitAny = true; hitHead ||= ud.part === 'head';
      zombieBlood(hit.point);
    } else if (hit.face && holesLeft-- > 0) {
      bulletHole(hit.point, hit.face.normal.clone().transformDirection(hit.object.matrixWorld));
      sfxImpact(hit.object.userData.kind || 'ground', hit.point);
    }
  }
  if (hitAny) hitMarker(hitHead);
  for (let i = 0; i < Math.min(3, results.length); i++) tracer(muzzle, results[i].end);
  flashMesh.visible = true; flashMesh.rotation.z = Math.random() * Math.PI;
  flashLight.position.copy(muzzle); flashLight.intensity = 8;
  setTimeout(() => (flashMesh.visible = false), 40);
  sfxShot(W.pellets ? 1.3 : 1, W.pitch);
  if (W.pellets) noiseHit && actx && noiseHit({ vol: 0.2, dur: 0.15, type: 'bandpass', f0: 1200, q: 2, delay: 0.35 }); // 펌프 소리
  sfxShell();
  me.pitch = clamp(me.pitch + W.recoil * (0.8 + Math.random() * 0.4), -1.55, 1.55);
  me.yaw += (Math.random() - 0.5) * W.recoil * 0.6;
  kick = 1;
}

// ================= 좀비 =================
const zombies = new Map(); // id -> 좀비 모델
let gameMode = 'tdm', bossHp = -1;
const zSkin = new THREE.MeshLambertMaterial({ color: 0x7d9a6a });
const zPants = new THREE.MeshLambertMaterial({ color: 0x3b3f4a });
const zShirts = [0x6b5a4a, 0x4a5a6b, 0x7a4a4a, 0x5a6b4a].map((c) => new THREE.MeshLambertMaterial({ color: c }));
const zBossSkin = new THREE.MeshLambertMaterial({ color: 0x8a4a3a });
const zEye = new THREE.MeshBasicMaterial({ color: 0xff2a1a });
const zJumpSkin = new THREE.MeshLambertMaterial({ color: 0xa8b0a0 });
const zJumpEye = new THREE.MeshBasicMaterial({ color: 0xffd21a });
function makeZombie(id, type) {
  const boss = type === 1, jumper = type === 2;
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const parts = [];
  const add = (parent, w, h, d, x, y, z, m, part, off = 0) => {
    const g = new THREE.BoxGeometry(w, h, d); if (off) g.translate(0, off, 0);
    const p = new THREE.Mesh(g, m); p.position.set(x, y, z); parent.add(p);
    if (part) { p.userData.zid = id; p.userData.part = part; parts.push(p); }
    return p;
  };
  const skin = boss ? zBossSkin : jumper ? zJumpSkin : zSkin;
  const legL = add(body, 0.22, 0.8, 0.26, -0.13, 0.8, 0, zPants, 'body', -0.4);
  const legR = add(body, 0.22, 0.8, 0.26, 0.13, 0.8, 0, zPants, 'body', -0.4);
  add(body, 0.6, 0.72, 0.36, 0, 1.16, 0, boss ? zBossSkin : zShirts[id % 4], 'body');
  const head = add(body, 0.34, 0.34, 0.34, 0, 1.72, -0.05, skin, 'head');
  const arms = add(body, 0.74, 0.14, 0.7, 0, 1.38, -0.35, skin, 'body');
  if (boss) { add(head, 0.07, 0.05, 0.02, -0.08, 0.03, -0.18, zEye); add(head, 0.07, 0.05, 0.02, 0.08, 0.03, -0.18, zEye); }
  if (jumper) { add(head, 0.07, 0.05, 0.02, -0.08, 0.03, -0.18, zJumpEye); add(head, 0.07, 0.05, 0.02, 0.08, 0.03, -0.18, zJumpEye); body.rotation.x = 0.25; }
  if (boss) root.scale.setScalar(3);
  if (jumper) root.scale.set(0.62, 0.7, 0.62);
  scene.add(root);
  return { root, body, parts, legL, legR, arms, head, boss, jumper, tx: 0, ty: 0, tz: 0, tyaw: 0, walk: 0, speed: 0, fresh: true, dying: 0, groanT: 2 + Math.random() * 6 };
}
function removeZombie(id) {
  const z = zombies.get(id);
  if (!z) return;
  scene.remove(z.root);
  z.root.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
  zombies.delete(id);
}
function clearZombies() { for (const id of [...zombies.keys()]) removeZombie(id); }
function zombieBlood(p) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), new THREE.MeshBasicMaterial({ color: 0x5a0a0a, transparent: true }));
  m.position.copy(p);
  addEffect(m, 0.3, (e, k) => { e.obj.scale.setScalar(1 + (1 - k) * 3); e.obj.material.opacity = k; });
}
function sfxGroan(z, loud = 1) {
  if (!actx) return;
  const sp = spatial(z.root.position);
  if (sp.d > 30) return;
  const out = outNode(sp.pan, 0.25, sp.lp), v = sp.vol * loud, base = z.boss ? 45 : z.jumper ? 160 + Math.random() * 60 : 85 + Math.random() * 40;
  tone({ vol: 0.12 * v, dur: z.boss ? 1.4 : 0.9, f0: base * 1.3, f1: base, type: 'sawtooth', out });
  noiseHit({ vol: 0.08 * v, dur: z.boss ? 1.2 : 0.7, type: 'bandpass', f0: base * 6, f1: base * 3, q: 3, out });
}
function updateZombies(dt, list) {
  if (list) {
    const seen = new Set();
    let boss = -1;
    for (const [id, x, zz, yaw, type, hp, spd, y = 0] of list) {
      seen.add(id);
      let z = zombies.get(id);
      if (!z) { z = makeZombie(id, type); zombies.set(id, z); }
      z.tx = x; z.ty = y; z.tz = zz; z.tyaw = yaw; z.speed = spd;
      if (z.fresh) { z.root.position.set(x, y, zz); z.body.rotation.y = yaw; z.fresh = false; }
      if (type === 1) boss = Math.max(boss, hp);
    }
    for (const [id, z] of zombies) if (!seen.has(id) && !z.dying) removeZombie(id);
    bossHp = boss;
    return;
  }
  const k = 1 - Math.exp(-12 * dt);
  for (const [id, z] of zombies) {
    if (z.dying) {
      z.dying += dt;
      z.root.rotation.x += (Math.PI / 2 - z.root.rotation.x) * Math.min(1, dt * 5);
      z.root.position.y -= dt * 0.1;
      if (z.dying > 2) removeZombie(id);
      continue;
    }
    z.root.position.x += (z.tx - z.root.position.x) * k;
    z.root.position.z += (z.tz - z.root.position.z) * k;
    z.root.position.y += (z.ty - z.root.position.y) * k;
    let dy = z.tyaw - z.body.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    z.body.rotation.y += dy * k;
    z.walk += dt * z.speed * 2.5;
    const sw = z.speed > 0.3 ? Math.sin(z.walk) * 0.5 : 0;
    z.legL.rotation.x = sw; z.legR.rotation.x = -sw;
    z.arms.position.y = 1.38 + Math.sin(z.walk * 0.5) * 0.04;
    z.body.rotation.z = Math.sin(z.walk * 0.5) * 0.06;
    z.groanT -= dt;
    if (z.groanT <= 0) { z.groanT = 3 + Math.random() * 6; sfxGroan(z); }
  }
}

// ================= 파밍 아이템 (체력팩·수류탄·탄약) =================
const pickups = new Map();
const PK_BEAM = { hp: 0x40ff60, nade: 0xff9a30, ammo: 0xffe060 };
function addPickup(m) {
  if (pickups.has(m.id)) return;
  const g = new THREE.Group(), item = new THREE.Group();
  g.add(item);
  const mk = (geo, color, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.25 })); o.position.set(x, y, z); item.add(o); return o; };
  if (m.k === 'hp') {
    mk(new THREE.BoxGeometry(0.5, 0.32, 0.36), 0xe8e8e8);
    mk(new THREE.BoxGeometry(0.3, 0.08, 0.02), 0xd02020, 0, 0, 0.19); mk(new THREE.BoxGeometry(0.08, 0.24, 0.02), 0xd02020, 0, 0, 0.19);
  } else if (m.k === 'nade') {
    mk(new THREE.SphereGeometry(0.16, 10, 8), 0x4a6a2a); mk(new THREE.BoxGeometry(0.08, 0.12, 0.08), 0x888888, 0, 0.18, 0);
  } else {
    mk(new THREE.BoxGeometry(0.55, 0.3, 0.32), 0x4a5a3a); mk(new THREE.BoxGeometry(0.12, 0.2, 0.06), 0xc9a227, -0.1, 0.22, 0); mk(new THREE.BoxGeometry(0.12, 0.2, 0.06), 0xc9a227, 0.1, 0.22, 0);
  }
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.3, 2.2, 10, 1, true), new THREE.MeshBasicMaterial({ color: PK_BEAM[m.k], transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.y = 1.1; g.add(beam);
  g.position.set(m.x, m.y, m.z);
  scene.add(g);
  pickups.set(m.id, { g, item, t: Math.random() * 6 });
}
function removePickup(id) {
  const p = pickups.get(id);
  if (!p) return;
  scene.remove(p.g);
  p.g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  pickups.delete(id);
}
function clearPickups() { for (const id of [...pickups.keys()]) removePickup(id); }
function updatePickups(dt) {
  for (const p of pickups.values()) { p.t += dt; p.item.rotation.y = p.t * 1.8; p.item.position.y = 0.45 + Math.sin(p.t * 2.5) * 0.08; }
}

// ================= 수류탄 =================
const nades = new Map(); // id -> { mesh, pos, vel, t, mine }
const nadeGeo = new THREE.SphereGeometry(0.09, 8, 6);
const nadeMat = new THREE.MeshLambertMaterial({ color: 0x3d4a2a });
let nadeSeq = 0;
function spawnNade(id, o, v, mine) {
  const mesh = new THREE.Mesh(nadeGeo, nadeMat);
  mesh.position.set(o[0], o[1], o[2]);
  scene.add(mesh);
  nades.set(id, { mesh, pos: mesh.position, vel: new THREE.Vector3(v[0], v[1], v[2]), t: 0, mine, nid: id });
}
function throwNade() {
  if (!me.alive || me.nades <= 0 || me.nadeCool > 0 || roundOver || chatting || !locked) return;
  me.nades--; me.nadeCool = 0.8; me.engaged = true;
  const dir = new THREE.Vector3(); camera.getWorldDirection(dir);
  const o = camera.position.clone().addScaledVector(dir, 0.5);
  const v = dir.multiplyScalar(26).add(new THREE.Vector3(me.vel.x * 0.5, 4.5, me.vel.z * 0.5));
  const nid = ++nadeSeq;
  const oa = [o.x, o.y, o.z].map((n) => +n.toFixed(2)), va = [v.x, v.y, v.z].map((n) => +n.toFixed(2));
  send({ t: 'nade', n: nid, o: oa, v: va });
  spawnNade('me-' + nid, oa, va, true);
  beep(500, 0.05, 0.08, 'triangle');
}
function inBox(p) {
  for (const b of aabbs) if (p.x > b.minX && p.x < b.maxX && p.y > b.minY && p.y < b.maxY && p.z > b.minZ && p.z < b.maxZ) return true;
  return false;
}
function updateNades(dt) {
  for (const [id, n] of nades) {
    n.t += dt;
    n.vel.y -= 18 * dt;
    // 축별로 움직이며 벽/바닥/경사로에 튕김
    for (const ax of ['x', 'y', 'z']) {
      const old = n.pos[ax];
      n.pos[ax] += n.vel[ax] * dt;
      const floor = rampHeight(n.pos.x, n.pos.z, n.pos.y) + 0.09;
      let bounce = inBox(n.pos);
      if (!bounce && n.pos.y < floor) {
        if (ax === 'y' || floor - n.pos.y < 0.15) n.pos.y = floor; // 바닥에 닿거나 완만한 경사를 굴러 올라감
        else bounce = true; // 경사로 옆면에 부딪힘
        if (ax === 'y') bounce = 'floor';
      }
      if (bounce) {
        if (bounce !== 'floor') n.pos[ax] = old;
        if (ax === 'y' && n.vel.y < 0) { n.vel.x *= 0.6; n.vel.z *= 0.6; }
        if (Math.abs(n.vel[ax]) > 3) beep(260, 0.03, 0.04, 'triangle');
        n.vel[ax] *= -0.35;
      }
    }
    n.mesh.rotation.x += dt * 8;
    if (n.mine && n.t >= NADE_FUSE && !n.sent) {
      n.sent = true;
      send({ t: 'boom', n: +id.split('-')[1], p: [n.pos.x, n.pos.y, n.pos.z].map((v) => +v.toFixed(2)) });
    }
    if (n.t > NADE_FUSE + 3) { scene.remove(n.mesh); nades.delete(id); } // 혹시 boom이 안 오면 정리
  }
}
function explosion(p, id) {
  const n = nades.get(id);
  if (n) { scene.remove(n.mesh); nades.delete(id); }
  const pos = new THREE.Vector3(p[0], p[1], p[2]);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0.9, depthWrite: false }));
  ball.position.copy(pos);
  addEffect(ball, 0.45, (e, k) => { e.obj.scale.setScalar(0.5 + (1 - k) * 4.5); e.obj.material.opacity = 0.9 * k; e.obj.material.color.setHSL(0.08 * k, 1, 0.3 + 0.3 * k); });
  const smoke = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshLambertMaterial({ color: 0x555555, transparent: true, opacity: 0.6, depthWrite: false }));
  smoke.position.copy(pos);
  addEffect(smoke, 1.6, (e, k) => { e.obj.scale.setScalar(1.5 + (1 - k) * 3); e.obj.position.y = pos.y + (1 - k) * 2; e.obj.material.opacity = 0.6 * k; });
  flashLight.position.copy(pos); flashLight.intensity = 30;
  const d = pos.distanceTo(camera.position);
  if (actx) {
    const a = actx, t = a.currentTime, vol = Math.min(1, 6 / (d + 4));
    const src = a.createBufferSource(); src.buffer = noiseBuf; src.playbackRate.value = 0.5;
    const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(1500, t); f.frequency.exponentialRampToValueAtTime(80, t + 0.9);
    const g = a.createGain(); g.gain.setValueAtTime(0.9 * vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 1.0);
    src.connect(f).connect(g).connect(outNode(spatial(pos).pan, 0.6)); src.start(t); src.stop(t + 1.0);
  }
  if (d < NADE_RADIUS * 2) shake = Math.max(shake, (1 - d / (NADE_RADIUS * 2)) * 0.6);
}
let shake = 0;

// ================= 이동/충돌 =================
function overlaps(b, h) {
  const p = me.pos;
  return p.x + R > b.minX && p.x - R < b.maxX && p.z + R > b.minZ && p.z - R < b.maxZ && p.y + h > b.minY + 0.001 && p.y < b.maxY - 0.001;
}
const STEP = 0.45; // 이 높이 이하 턱은 자동으로 올라감
// 몸 크기(발 네 모서리 + 가운데) 기준 경사로 높이
function footH(x, z, y = me.pos.y) {
  const r = R * 0.9;
  return Math.max(rampHeight(x, z, y), rampHeight(x - r, z - r, y), rampHeight(x + r, z - r, y), rampHeight(x - r, z + r, y), rampHeight(x + r, z + r, y));
}
function moveAxis(axis, amt, h) {
  if (amt === 0) return;
  const before = me.pos[axis];
  me.pos[axis] += amt;
  for (const b of aabbs) {
    if (!overlaps(b, h)) continue;
    if (axis !== 'y' && me.onGround && b.maxY - me.pos.y <= STEP) {
      const oldY = me.pos.y;
      me.pos.y = b.maxY;
      if (!aabbs.some((o) => overlaps(o, h))) continue;
      me.pos.y = oldY;
    }
    if (axis === 'x') me.pos.x = amt > 0 ? b.minX - R - 0.001 : b.maxX + R + 0.001;
    else if (axis === 'z') me.pos.z = amt > 0 ? b.minZ - R - 0.001 : b.maxZ + R + 0.001;
    else {
      if (amt > 0) me.pos.y = b.minY - h;
      else { me.pos.y = b.maxY; me.onGround = true; }
      me.vel.y = 0;
    }
  }
  // 경사로 옆면(높은 쪽)으로는 못 걸어 들어감
  if (axis !== 'y' && rampBlocks(curRamps, me.pos.x, me.pos.z, me.pos.y, h, R * 0.9)) me.pos[axis] = before;
}
function canStand() { return !aabbs.some((b) => overlaps(b, H)); }

let stepDist = 0, fallSpeed = 0;
function updateMe(dt) {
  if (!me.alive) return;
  if (keys.KeyC) me.crouch = true;
  else if (me.crouch && canStand()) me.crouch = false;
  const h = me.crouch ? H_C : H;

  const f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
  const s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
  const sprint = keys.ShiftLeft && f > 0 && !me.ads && !me.crouch;
  const knife = me.weapon === 'knife';
  const speed = me.crouch ? 2.6 : sprint ? (knife ? 9 : 8.2) : me.ads && !knife ? 3.4 : knife ? 6.3 : 5.4;
  const sin = Math.sin(me.yaw), cos = Math.cos(me.yaw);
  let dx = -sin * f + cos * s, dz = -cos * f - sin * s;
  const len = Math.hypot(dx, dz);
  if (len > 0) { dx /= len; dz /= len; }
  const accel = me.onGround ? 12 : 2.5;
  me.vel.x += (dx * speed - me.vel.x) * Math.min(1, accel * dt);
  me.vel.z += (dz * speed - me.vel.z) * Math.min(1, accel * dt);
  if (keys.Space && me.onGround) { me.vel.y = JUMP; }
  me.vel.y -= GRAV * dt;
  moveAxis('x', me.vel.x * dt, h);
  moveAxis('z', me.vel.z * dt, h);
  const wasGround = me.onGround;
  if (me.vel.y < fallSpeed) fallSpeed = me.vel.y;
  me.onGround = false;
  moveAxis('y', me.vel.y * dt, h);
  // 경사로/바닥 높이 처리
  const g = footH(me.pos.x, me.pos.z);
  if (me.pos.y <= g) { me.pos.y = g; me.vel.y = 0; me.onGround = true; }
  else if (!me.onGround && wasGround && me.vel.y <= 0 && me.pos.y - g < 0.35 && !aabbs.some((b) => b.maxY <= me.pos.y + 0.01 && b.maxY > g && me.pos.x + R > b.minX && me.pos.x - R < b.maxX && me.pos.z + R > b.minZ && me.pos.z - R < b.maxZ)) {
    me.pos.y = g; me.vel.y = 0; me.onGround = true; // 내리막에서 붕 뜨지 않게 붙여줌
  }
  me.pos.x = clamp(me.pos.x, -HALF_X + R, HALF_X - R);
  me.pos.z = clamp(me.pos.z, -HALF_Z + R, HALF_Z - R);
  // 발소리 (앉아서 걸으면 소리 없음)
  const surf = () => surfaceAt(me.pos.x, me.pos.y, me.pos.z);
  if (me.onGround && !wasGround && fallSpeed < -5) sfxLand(surf(), -fallSpeed / 12);
  fallSpeed = me.vel.y < 0 ? Math.min(fallSpeed, me.vel.y) : 0;
  if (me.onGround) fallSpeed = 0;
  const sp = hsp();
  if (me.onGround && sp > 1.5 && !me.crouch) {
    stepDist += sp * dt;
    if (stepDist > (sprint ? 2.7 : 2.1)) { stepDist = 0; footstep(surf(), sprint ? 0.55 : 0.32); }
  } else if (!me.onGround) stepDist = 1.5;
  me.eye += ((me.crouch ? EYE_C : EYE) - me.eye) * Math.min(1, dt * 12);
}
const hsp = () => Math.hypot(me.vel.x, me.vel.z);

// ================= 원격 플레이어 보간 =================
function updateAvatars(dt) {
  const k = 1 - Math.exp(-14 * dt);
  for (const av of avatars.values()) {
    const prev = av.root.position.clone();
    av.root.position.x += (av.tx - av.root.position.x) * k;
    av.root.position.y += (av.ty - av.root.position.y) * k;
    av.root.position.z += (av.tz - av.root.position.z) * k;
    let dy = av.tyaw - av.body.rotation.y;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    av.body.rotation.y += dy * k;
    av.arms.rotation.x += (av.tpitch - av.arms.rotation.x) * k;
    av.head.rotation.x += (av.tpitch * 0.6 - av.head.rotation.x) * k;
    av.crouch += ((av.crouchT ? 1 : 0) - av.crouch) * k;
    av.body.scale.y = 1 - av.crouch * 0.3;
    // 걷기 애니메이션
    const moved = Math.hypot(av.root.position.x - prev.x, av.root.position.z - prev.z) / Math.max(dt, 1e-3);
    av.walk += dt * moved * 2.2;
    // 다른 플레이어 발소리 (앉아서 걸으면 안 들림)
    if (av.alive && !av.crouchT && moved > 1.5 && moved < 15 && Math.abs(av.ty - av.root.position.y) < 0.3) {
      av.step = (av.step || 0) + moved * dt;
      if (av.step > (moved > 6.5 ? 2.7 : 2.1)) {
        av.step = 0;
        const sp = spatial(av.root.position);
        if (sp.d < 35) footstep(surfaceAt(av.root.position.x, av.root.position.y, av.root.position.z), (moved > 6.5 ? 0.75 : 0.45) * sp.vol, sp.pan, sp.lp);
      }
    }
    const swing = moved > 0.5 ? Math.sin(av.walk) * 0.6 : 0;
    av.legL.rotation.x += (swing - av.legL.rotation.x) * k;
    av.legR.rotation.x += (-swing - av.legR.rotation.x) * k;
    // 사망 시 쓰러짐
    const fallTarget = av.alive ? 0 : -Math.PI / 2;
    av.root.rotation.x += (fallTarget - av.root.rotation.x) * Math.min(1, dt * 6);
  }
}

// ================= 메인 루프 =================
loadMap(0);
const clock = new THREE.Clock();
let sendT = 0;
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05);

  if (inGame) {
    updateMe(dt);

    // 카메라
    if (me.alive) {
      camera.position.set(me.pos.x, me.pos.y + me.eye, me.pos.z);
      camera.rotation.set(me.pitch, me.yaw, 0);
      if (shake > 0) { camera.rotation.x += (Math.random() - 0.5) * shake * 0.1; camera.rotation.y += (Math.random() - 0.5) * shake * 0.1; shake = Math.max(0, shake - dt * 1.5); }
    } else {
      me.deathT += dt;
      const t = Math.min(1, me.deathT * 1.5);
      camera.position.set(me.pos.x, me.pos.y + me.eye * (1 - t) + 0.25 * t, me.pos.z);
      camera.rotation.set(me.pitch * (1 - t) - 0.3 * t, me.yaw, 0.8 * t);
    }
    const W = WEAP[me.weapon];
    adsT += ((me.ads && !W.melee && me.alive && me.reloading <= 0 ? 1 : 0) - adsT) * Math.min(1, dt * 14);
    const fov = BASE_FOV + (W.fov - BASE_FOV) * adsT;
    if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }

    // 무기
    me.cool -= dt;
    me.bloom = Math.max(0, me.bloom - dt * 0.08);
    if (me.reloading > 0) { me.reloading -= dt; if (me.reloading <= 0) { me.reloading = 0; finishReload(); } }
    if (mouseDown && W.auto) tryFire();

    // 1인칭 총 모델 위치
    gunRifle.visible = me.weapon === 'rifle' && me.alive;
    gunSniper.visible = me.weapon === 'sniper' && me.alive;
    gunPistol.visible = me.weapon === 'pistol' && me.alive;
    knifeVM.visible = me.weapon === 'knife' && me.alive;
    gunShotgun.visible = me.weapon === 'shotgun' && me.alive;
    const scoped = !!W.scope && adsT > 0.85 && me.alive;
    $('scope').style.display = scoped ? 'block' : 'none';
    const speed = hsp();
    if (me.onGround && speed > 0.5) bobT += dt * speed * 1.6;
    const bob = me.onGround ? Math.min(speed / 5, 1) * (1 - adsT * 0.85) : 0;
    kick = Math.max(0, kick - dt * 12);
    switchT = Math.max(0, switchT - dt * 3);
    const hip = { shotgun: [0.2, -0.2, -0.36], rifle: [0.2, -0.2, -0.35], sniper: [0.2, -0.2, -0.38], pistol: [0.18, -0.17, -0.38], knife: [0.2, -0.2, -0.32] }[me.weapon];
    // 조준 시 총을 화면 중앙 아래로 내려서 적이 가려지지 않게 함
    const aim = { shotgun: [0.03, -0.15, -0.34], rifle: [0.03, -0.15, -0.34], sniper: [0, -0.1, -0.3], pistol: [0.02, -0.12, -0.34], knife: [0.2, -0.2, -0.32] }[me.weapon];
    vm.position.set(
      hip[0] + (aim[0] - hip[0]) * adsT + Math.sin(bobT) * 0.012 * bob,
      hip[1] + (aim[1] - hip[1]) * adsT + Math.abs(Math.cos(bobT)) * 0.012 * bob - switchT * 0.25,
      hip[2] + (aim[2] - hip[2]) * adsT + kick * 0.04,
    );
    const rel = me.reloading > 0 ? Math.sin(Math.PI * (1 - me.reloading / W.reload)) : 0;
    vm.rotation.set(kick * 0.06 - rel * 0.7, 0, rel * 0.4);
    if (me.weapon === 'knife') {
      // 칼 휘두르기: 오른쪽 위에서 왼쪽 아래로 베기
      swingT = Math.max(0, swingT - dt * 4);
      const sw = Math.sin(swingT * Math.PI);
      vm.rotation.set(-0.3 - sw * 0.6, 0.4 + sw * 0.9, -0.5 + sw * 1.2);
      vm.position.x -= sw * 0.15; vm.position.z -= sw * 0.12;
    }
    const mz = { shotgun: muzzleShotgun, rifle: muzzleRifle, sniper: muzzleSniper, pistol: muzzlePistol, knife: muzzleKnife }[me.weapon];
    vm.updateMatrixWorld();
    mz.getWorldPosition(flashMesh.position);
    flashLight.intensity = Math.max(0, flashLight.intensity - dt * 150);

    updateAvatars(dt);
    updateZombies(dt);
    updatePickups(dt);
    updateNades(dt);
    me.nadeCool -= dt;

    // 네트워크 전송 (20Hz)
    sendT += dt;
    if (sendT >= 0.05 && me.alive) {
      sendT = 0;
      send({ t: 's', p: [+me.pos.x.toFixed(2), +me.pos.y.toFixed(2), +me.pos.z.toFixed(2)], y: +me.yaw.toFixed(3), a: +me.pitch.toFixed(3), c: me.crouch ? 1 : 0 });
    }

    // HUD
    $('hpTxt').textContent = me.hp;
    const hpf = $('hpfill');
    const hpPct = Math.max(0, me.hp / me.maxHp * 100);
    hpf.style.width = hpPct + '%';
    hpf.style.background = hpPct > 50 ? '#6be36b' : hpPct > 25 ? '#f2c14e' : '#ff5c5c';
    $('ammoTxt').textContent = W.melee ? '∞' : me.ammo[me.weapon];
    $('resTxt').textContent = W.melee ? '-' : me.reserve[me.weapon];
    $('wname').textContent = W.name;
    $('nadeTxt').textContent = me.nades;
    $('reloadmsg').style.display = me.reloading > 0 ? 'block' : 'none';
    $('crosshair').className = scoped ? 'hide' : adsT > 0.5 ? 'ads' : '';
  } else {
    // 메뉴 화면: 맵 위를 천천히 도는 카메라
    const t = performance.now() / 12000;
    camera.position.set(Math.cos(t) * 45, 22, Math.sin(t) * 30);
    camera.lookAt(0, 0, 0);
  }

  // 이펙트
  for (let i = effects.length - 1; i >= 0; i--) {
    const e = effects[i];
    e.life -= dt;
    if (e.life <= 0) { scene.remove(e.obj); e.obj.geometry.dispose(); effects.splice(i, 1); continue; }
    e.update && e.update(e, e.life / e.max);
  }

  renderer.clear();
  renderer.render(scene, camera);
  if (inGame && me.alive && !(WEAP[me.weapon].scope && adsT > 0.85)) { renderer.clearDepth(); renderer.render(vmScene, vmCamera); }
}
loop();

// ================= 메뉴 =================
const nameIn = $('name'), codeIn = $('code');
nameIn.value = store.get('fp7_name') || '';
const params = new URLSearchParams(location.search);
if (params.get('room')) { codeIn.value = params.get('room').toUpperCase(); setTimeout(() => (nameIn.value ? $('btnJoin') : nameIn).focus(), 50); }
function getName() {
  const n = nameIn.value.trim();
  if (!n) { $('err').textContent = '닉네임을 입력하세요.'; nameIn.focus(); return null; }
  store.set('fp7_name', n);
  return n;
}
$('btnCreate').onclick = () => { const name = getName(); if (name) { audio(); if (!connecting) createRoom(name); } };
$('btnJoin').onclick = () => {
  const name = getName(); if (!name) return;
  const code = cleanCode(codeIn.value); codeIn.value = code;
  if (code.length !== 6) { $('err').textContent = '6자리 초대코드를 입력하세요.'; codeIn.focus(); return; }
  audio(); if (!connecting) joinRoom(name, code);
};
// 한글 입력 상태로 코드를 쳐도 영문으로 바꿔줌 (ㅁ→A, 마→AK ...)
const KO = { 'ㅁ':'A','ㅠ':'B','ㅊ':'C','ㅇ':'D','ㄷ':'E','ㄹ':'F','ㅎ':'G','ㅗ':'H','ㅑ':'I','ㅓ':'J','ㅏ':'K','ㅣ':'L','ㅡ':'M','ㅜ':'N','ㅐ':'O','ㅔ':'P','ㅂ':'Q','ㄱ':'R','ㄴ':'S','ㅅ':'T','ㅕ':'U','ㅍ':'V','ㅈ':'W','ㅌ':'X','ㅛ':'Y','ㅋ':'Z',
  'ㅒ':'O','ㅖ':'P','ㅃ':'Q','ㄲ':'R','ㄸ':'E','ㅆ':'T','ㅉ':'W',
  'ㅘ':'HK','ㅙ':'HO','ㅚ':'HL','ㅝ':'NJ','ㅞ':'NP','ㅟ':'NL','ㅢ':'ML',
  'ㄳ':'RT','ㄵ':'SW','ㄶ':'SG','ㄺ':'FR','ㄻ':'FA','ㄼ':'FQ','ㄽ':'FT','ㄾ':'FX','ㄿ':'FV','ㅀ':'FG','ㅄ':'QT' };
const KO_L = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', KO_V = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
const KO_T = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
function cleanCode(v) {
  let out = '';
  for (const ch of String(v)) {
    const c = ch.charCodeAt(0);
    if (c >= 0xac00 && c <= 0xd7a3) {
      const i = c - 0xac00;
      out += [KO_L[Math.floor(i / 588)], KO_V[Math.floor((i % 588) / 28)], KO_T[i % 28]].map((j) => (j ? KO[j] : '')).join('');
    } else out += KO[ch] || ch;
  }
  return out.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
}
codeIn.addEventListener('compositionend', () => setTimeout(() => (codeIn.value = cleanCode(codeIn.value))));
codeIn.addEventListener('blur', () => (codeIn.value = cleanCode(codeIn.value)));
codeIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') $('btnJoin').click(); });
nameIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') (codeIn.value ? $('btnJoin') : $('btnCreate')).click(); });

// 주무기 선택 (소총 / 저격총)
let chosenPrimary = ['sniper', 'shotgun'].includes(store.get('fp7_primary')) ? store.get('fp7_primary') : 'rifle';
me.primary = me.weapon = chosenPrimary;
function setPrimary(p) {
  chosenPrimary = p;
  store.set('fp7_primary', p);
  $('pickRifle').className = p === 'rifle' ? 'pick on' : 'pick';
  $('pickSniper').className = p === 'sniper' ? 'pick on' : 'pick';
  $('pickShotgun').className = p === 'shotgun' ? 'pick on' : 'pick';
  if (!inGame) return;
  if (me.alive && !me.engaged) {
    // 아직 싸우기 전이면 바로 교체
    me.primary = p; me.weapon = p; me.reloading = 0; switchT = 1;
    me.ammo[p] = WEAP[p].mag; me.reserve[p] = WEAP[p].reserve;
  } else if (me.primary !== p) toast('다음 부활 때 ' + WEAP[p].name + '(으)로 바뀌어요');
}
$('pickRifle').onclick = () => setPrimary('rifle');
$('pickSniper').onclick = () => setPrimary('sniper');
$('pickShotgun').onclick = () => setPrimary('shotgun');
// 모드 선택 (방 만들 때)
let chosenMode = store.get('fp7_mode') === 'raid' ? 'raid' : 'tdm';
function setMode(md) {
  chosenMode = md; store.set('fp7_mode', md);
  $('modeTdm').className = md === 'tdm' ? 'pick on' : 'pick';
  $('modeRaid').className = md === 'raid' ? 'pick on' : 'pick';
}
$('modeTdm').onclick = () => setMode('tdm');
$('modeRaid').onclick = () => setMode('raid');
setMode(chosenMode);
setPrimary(chosenPrimary);
$('btnResume').onclick = () => { audio(); requestLock(); };
$('btnLeave').onclick = () => { location.href = location.pathname; };
$('btnCopy').onclick = async () => {
  const link = `${location.origin}${location.pathname}?room=${roomCode}`;
  try { await navigator.clipboard.writeText(link); $('btnCopy').textContent = '복사됨! 친구에게 붙여넣기 하세요'; }
  catch { prompt('이 링크를 복사하세요', link); }
  setTimeout(() => ($('btnCopy').textContent = '초대 링크 복사'), 2000);
};
const sensIn = $('sens');
sensIn.value = sens; $('sensTxt').textContent = sens.toFixed(1);
const volIn = $('vol');
volIn.value = volume; $('volTxt').textContent = Math.round(volume * 100) + '%';
volIn.oninput = () => {
  volume = parseFloat(volIn.value); $('volTxt').textContent = Math.round(volume * 100) + '%'; store.set('fp7_vol', volume);
  if (master) master.gain.value = volume;
};
sensIn.oninput = () => { sens = parseFloat(sensIn.value); $('sensTxt').textContent = sens.toFixed(1); store.set('fp7_sens', sens); };
