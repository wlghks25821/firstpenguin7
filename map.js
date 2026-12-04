// 맵 3종 (모두 점대칭이라 양 팀이 공평함)
// [x, 바닥y, z, 너비, 높이, 깊이, 재질, 색]
export const HALF_X = 56, HALF_Z = 36;

// ======================= 1. 항구 =======================

const WALL = 0x8d9196, CONC = 0xb0aa9e, DARK = 0x77736b;
const RUST = 0xa5532f, BLUE = 0x2f6f93, GREEN = 0x5d7a3c;
const CRATE = 0xb08550, SAND = 0xc2ae7e;
const BAR1 = 0x2f5f8a, BAR2 = 0x8a3a2f, BAR3 = 0x5a6b2f, JERSEY = 0xc9c4b8;

const walls = [
  [0, 0, -HALF_Z - 0.5, HALF_X * 2 + 2, 6, 1, 'concrete', WALL],
  [0, 0, HALF_Z + 0.5, HALF_X * 2 + 2, 6, 1, 'concrete', WALL],
  [-HALF_X - 0.5, 0, 0, 1, 6, HALF_Z * 2, 'concrete', WALL],
  [HALF_X + 0.5, 0, 0, 1, 6, HALF_Z * 2, 'concrete', WALL],
];

const center = [
  [0, 0, 0, 12, 5, 8, 'concrete', CONC],
  [0, 5, 0, 12.4, 0.4, 8.4, 'concrete', DARK],
];

// 레드팀 쪽 절반 (블루 쪽은 자동으로 대칭 생성)
const half = [
  // 컨테이너 + 올라가는 상자 계단
  [-18, 0, -10, 6, 2.6, 2.5, 'metal', RUST],
  [-14.4, 0, -10, 1.2, 1.2, 1.2, 'wood', CRATE],
  [-14.4, 1.2, -10, 1.2, 1.2, 1.2, 'wood', CRATE],
  [-13.2, 0, -10, 1.2, 1.2, 1.2, 'wood', CRATE],
  // 2단 컨테이너
  [-18, 0, 10, 6, 2.6, 2.5, 'metal', BLUE],
  [-18, 2.6, 10, 6, 2.6, 2.5, 'metal', GREEN],
  [-8, 0, -25, 2.5, 2.6, 6, 'metal', GREEN],
  [-31, 0, -24, 6, 2.6, 2.5, 'metal', BLUE],
  [-31, 0, 24, 2.5, 2.6, 6, 'metal', RUST],
  [-28, 0, 0, 2.5, 2.6, 7, 'metal', RUST],
  // 모래주머니 (앉으면 숨을 수 있음)
  [-40, 0, -9, 0.9, 1.0, 4, 'sand', SAND],
  [-40, 0, 9, 0.9, 1.0, 4, 'sand', SAND],
  [-7, 0, -12, 3, 1.0, 0.9, 'sand', SAND],
  // 상자들
  [-23, 0, -8, 1.2, 1.2, 1.2, 'wood', CRATE],
  [-36, 0, 18, 1.2, 1.2, 1.2, 'wood', CRATE],
  [-36, 1.2, 18, 1.2, 1.2, 1.2, 'wood', CRATE],
  [-34.8, 0, 18, 1.2, 1.2, 1.2, 'wood', CRATE],
  [-10, 0, 16, 1.2, 1.2, 1.2, 'wood', CRATE],
  [-20, 0, -30, 1.2, 1.2, 1.2, 'wood', CRATE],
  // 콘크리트 기둥/벽
  [-9, 0, 7, 1, 4, 1, 'concrete', CONC],
  [0, 0, -16, 2, 3, 6, 'concrete', CONC],
  [-46, 0, -30, 8, 3, 0.6, 'concrete', CONC],

  // ---- 추가 엄폐물 ----
  // 스폰 앞 엄폐 블록과 모래주머니
  [-44, 0, -16, 1.2, 1.4, 2.4, 'concrete', JERSEY],
  [-44, 0, 16, 1.2, 1.4, 2.4, 'concrete', JERSEY],
  [-40, 0, -22, 0.9, 1.0, 4, 'sand', SAND],
  [-40, 0, 22, 0.9, 1.0, 4, 'sand', SAND],
  [-34, 0, 0, 0.9, 1.0, 3, 'sand', SAND],
  // 콘크리트 방벽 (서서 몸 숨기기)
  [-35, 0, -14, 0.6, 1.1, 3, 'concrete', JERSEY],
  [-35, 0, 6, 0.6, 1.1, 3, 'concrete', JERSEY],
  [-20, 0, -20, 0.5, 1.7, 4, 'concrete', CONC],
  // 앉으면 숨는 낮은 벽
  [-14, 0, -19, 4, 1.0, 0.5, 'concrete', CONC],
  [-12, 0, 24, 0.5, 1.0, 4, 'concrete', CONC],
  // 부서진 건물 벽 (ㄱ자)
  [-24, 0, 15, 5, 1.8, 0.5, 'concrete', DARK],
  [-26.25, 0, 17.5, 0.5, 1.8, 5, 'concrete', DARK],
  // 컨테이너 위 저격 자리 모래주머니
  [-18, 2.6, -9.1, 4, 0.6, 0.35, 'sand', SAND],
  // 중앙 근처 상자 더미
  [-3, 0, -9, 1.2, 1.2, 1.2, 'wood', CRATE],
  [-4.2, 0, -9, 1.2, 1.2, 1.2, 'wood', CRATE],
  [-3, 1.2, -9, 1.2, 1.2, 1.2, 'wood', CRATE],
  // 기둥
  [-15, 0, -4, 1, 4, 1, 'concrete', CONC],
  // 드럼통
  [-25, 0, -14, 0.9, 1.2, 0.9, 'barrel', BAR1],
  [-24, 0, -14.7, 0.9, 1.2, 0.9, 'barrel', BAR2],
  [-14, 0, -2, 0.9, 1.2, 0.9, 'barrel', BAR3],
  [-38, 0, -26, 0.9, 1.2, 0.9, 'barrel', BAR2],
  [-37, 0, -26.4, 0.9, 1.2, 0.9, 'barrel', BAR1],
  [-20, 0, 20, 0.9, 1.2, 0.9, 'barrel', BAR3],

  // 경사로로 올라가는 전망대 (모래주머니로 엄폐)
  [-20, 0, 31, 6, 2, 5, 'concrete', CONC],
  [-20, 2, 28.7, 6, 0.6, 0.35, 'sand', SAND],
  // 중앙 건물 옥상 엄폐 상자
  [-2, 5.4, 2, 1.2, 1.2, 1.2, 'wood', CRATE],
];

const mirror = ([x, y, z, ...rest]) => [-x, y, -z, ...rest];
const mirrorRamp = (r) => ({ x0: -r.x1, x1: -r.x0, z0: -r.z1, z1: -r.z0, h0: r.h1, h1: r.h0, axis: r.axis, base: r.base || 0 });
const sym = (centerList, halfList) => [...centerList, ...halfList, ...halfList.map(mirror)];
const symR = (halfRamps) => [...halfRamps, ...halfRamps.map(mirrorRamp)];
const perimeter = (kind, color, h = 6) => [
  [0, 0, -HALF_Z - 0.5, HALF_X * 2 + 2, h, 1, kind, color],
  [0, 0, HALF_Z + 0.5, HALF_X * 2 + 2, h, 1, kind, color],
  [-HALF_X - 0.5, 0, 0, 1, h, HALF_Z * 2, kind, color],
  [HALF_X + 0.5, 0, 0, 1, h, HALF_Z * 2, kind, color],
];

const harborRamps = [
  // 중앙 건물 옥상으로 올라가는 긴 경사로
  { x0: -16.2, x1: -6.2, z0: -1, z1: 1, h0: 0, h1: 5.4, axis: 'x' },
  // 전망대로 올라가는 경사로
  { x0: -17, x1: -11, z0: 29.5, z1: 32.5, h0: 2, h1: 0, axis: 'x' },
  // 스폰 옆 언덕
  { x0: -43, x1: -38.5, z0: 27, z1: 33, h0: 0, h1: 1.3, axis: 'x' },
  { x0: -38.5, x1: -34, z0: 27, z1: 33, h0: 1.3, h1: 0, axis: 'x' },
  // 컨테이너 사이 작은 언덕
  { x0: -24, x1: -20, z0: -6, z1: -2, h0: 0, h1: 0.9, axis: 'z' },
  { x0: -24, x1: -20, z0: -2, z1: 2, h0: 0.9, h1: 0, axis: 'z' },
];

// ======================= 2. 숲 =======================
const LEAF1 = 0x3f6b2f, LEAF2 = 0x557d34, LEAF3 = 0x2f5a2a, ROCK = 0x8a8780, LOG = 0x6b4a2e, PLANK = 0x9a7046, BUSH = 0x4c7a33;
const forestCenter = [
  // 숲속 오두막 (양쪽 문, 앞뒤 창문)
  [-5, 0, -2.6, 0.4, 3, 2.8, 'plank', PLANK], [-5, 0, 2.6, 0.4, 3, 2.8, 'plank', PLANK],
  [5, 0, -2.6, 0.4, 3, 2.8, 'plank', PLANK], [5, 0, 2.6, 0.4, 3, 2.8, 'plank', PLANK],
  [-3.4, 0, -4, 3.6, 3, 0.4, 'plank', PLANK], [3.4, 0, -4, 3.6, 3, 0.4, 'plank', PLANK],
  [0, 0, -4, 3.2, 1.0, 0.4, 'plank', PLANK], [0, 2.2, -4, 3.2, 0.8, 0.4, 'plank', PLANK],
  [-3.4, 0, 4, 3.6, 3, 0.4, 'plank', PLANK], [3.4, 0, 4, 3.6, 3, 0.4, 'plank', PLANK],
  [0, 0, 4, 3.2, 1.0, 0.4, 'plank', PLANK], [0, 2.2, 4, 3.2, 0.8, 0.4, 'plank', PLANK],
  [0, 3, 0, 11, 0.3, 9, 'plank', 0x6e5034],
  [0, 0, 0, 1.6, 0.9, 1.0, 'wood', 0xb08550],
];
const forestHalf = [
  // 나무 (줄기만 막히고 잎은 통과)
  ...[[-42, -28, 8], [-38, -17, 9], [-41, -4, 7.5], [-37, 13, 8.5], [-42, 27, 8], [-33, -31, 9], [-30, -11, 7], [-31, 19, 8],
    [-25, -25, 9], [-25, 7, 8], [-22, 31, 7.5], [-19, -15, 8.5], [-17, 14, 9], [-13, -31, 8], [-12, -6, 7.5], [-9, 25, 8.5],
    [-7, -19, 8], [-4, 13, 7], [-27, -2, 8], [-15, 24, 7]]
    .map(([x, z, h], i) => [x, 0, z, 0.7, h, 0.7, 'tree', [LEAF1, LEAF2, LEAF3][i % 3]]),
  // 바위
  [-34, 0, -3, 3, 1.6, 2.4, 'rock', ROCK],
  [-20, 0, -6, 2.4, 1.2, 3, 'rock', ROCK],
  [-28, 0, 28, 4, 2.2, 3, 'rock', 0x7d7a72],
  [-10, 0, -13, 3, 1.4, 2, 'rock', ROCK],
  [-16, 0, 4, 2, 1.0, 2, 'rock', 0x7d7a72],
  [-38, 0, -25, 2.5, 1.3, 2, 'rock', ROCK],
  [-44, 0, -12, 1.6, 1.2, 2.6, 'rock', ROCK],
  [-44, 0, 12, 1.6, 1.2, 2.6, 'rock', 0x7d7a72],
  // 쓰러진 통나무 (앉으면 숨을 수 있음)
  [-24, 0, -17, 5, 0.8, 0.8, 'log', LOG],
  [-12, 0, 18, 0.8, 0.8, 5, 'log', LOG],
  [-30, 0, 4, 0.8, 0.8, 4, 'log', LOG],
  [-36, 0, 22, 4, 0.8, 0.8, 'log', LOG],
  // 덤불 (몸은 숨겨지지만 총알은 통과)
  ...[[-36, -9], [-23, -8], [-22, 18], [-8, -9], [-33, 26], [-18, -28], [-6, 30], [-40, 2], [-21, 10], [-11, 9], [-29, -19], [-15, -22]]
    .map(([x, z]) => [x, 0, z, 2, 1.4, 2, 'bush', BUSH]),
];
const forestRamps = [
  // 언덕
  { x0: -37, x1: -31, z0: -24, z1: -18, h0: 0, h1: 1.6, axis: 'x' },
  { x0: -31, x1: -25, z0: -24, z1: -18, h0: 1.6, h1: 0, axis: 'x' },
  { x0: -20, x1: -14, z0: 26, z1: 30, h0: 0, h1: 1.4, axis: 'x' },
  { x0: -14, x1: -9, z0: 26, z1: 30, h0: 1.4, h1: 0, axis: 'x' },
  // 큰 바위 위로 올라가는 비탈
  { x0: -26, x1: -21, z0: 27, z1: 29, h0: 2.2, h1: 0, axis: 'x' },
];

// ======================= 3. 도시 =======================
const BLD1 = 0x9a8f86, BLD2 = 0x7e8a96, BLD3 = 0xa58c74, GLASS = 0x2a3440, STONE = 0xb5b0a6;
const car = (x, z, color, alongZ = false) => alongZ
  ? [[x, 0, z, 1.9, 1.0, 4, 'car', color], [x, 1.0, z + 0.2, 1.7, 0.7, 2.2, 'car', GLASS]]
  : [[x, 0, z, 4, 1.0, 1.9, 'car', color], [x - 0.2, 1.0, z, 2.2, 0.7, 1.7, 'car', GLASS]];
const cityCenter = [
  // 중앙 분수 광장
  [0, 0, 0, 6, 0.7, 6, 'barrel', STONE],
  [0, 0.7, 0, 1.2, 2.2, 1.2, 'concrete', 0xd0ccc2],
];
const cityHalf = [
  // 건물
  [-36, 0, -27, 12, 10, 10, 'building', BLD1],
  [-34, 0, 25, 8, 14, 10, 'building', BLD2],
  [-18, 0, -29, 8, 8, 8, 'building', BLD3],
  [-16, 0, 27, 10, 12, 8, 'building', BLD1],
  // 주차장 2층 (경사로로 올라감) + 난간
  [-24, 0, 8, 8, 3, 6, 'concrete', 0x8f8c86],
  [-24, 3, 5.2, 8, 0.9, 0.3, 'concrete', 0x8f8c86],
  // 자동차와 버스
  ...car(-40, -12, 0xb03030),
  ...car(-12, -14, 0x3060a0),
  ...car(-30, 14, 0xd0d0d0, true),
  ...car(-6, 14, 0x2f7a4a),
  [-22, 0, -16, 9, 2.8, 2.4, 'car', 0xe0b030],
  // 바리케이드
  [-40, 0, -3, 0.6, 1.1, 3, 'concrete', 0xc9c4b8],
  [-40, 0, 4.5, 0.6, 1.1, 3, 'concrete', 0xc9c4b8],
  [-28, 0, -4, 3, 1.1, 0.6, 'concrete', 0xc9c4b8],
  [-44, 0, -18, 1, 1.2, 4, 'concrete', 0xc9c4b8],
  [-44, 0, 18, 1, 1.2, 4, 'concrete', 0xc9c4b8],
  // 가판대, 화단, 쓰레기통, 가로등
  [-12, 0, -3, 2, 2.4, 2, 'metal', 0x2f6f93],
  [-6, 0, -9, 3, 0.8, 1, 'concrete', 0x8a9a6a],
  [-16, 0, 18, 1, 0.8, 3, 'concrete', 0x8a9a6a],
  [-34, 0, -10, 0.8, 1, 0.8, 'barrel', 0x2f5a3a],
  [-8, 0, 20, 0.8, 1, 0.8, 'barrel', 0x2f5a3a],
  [-26, 0, -8, 0.25, 4.5, 0.25, 'metal', 0x444444],
  [-10, 0, 8, 0.25, 4.5, 0.25, 'metal', 0x444444],
  [-38, 0, 8, 0.25, 4.5, 0.25, 'metal', 0x444444],
];
const cityRamps = [
  { x0: -20, x1: -13, z0: 6, z1: 10, h0: 3, h1: 0, axis: 'x' },
];

// ======================= 4. 좀비 레이드: 폐허 도시 =======================
// 2층 + 옥상까지 올라갈 수 있는 건물. 안쪽 경사로(계단)로 1층→2층→옥상
export const F2 = 3.7, RF = 7.4; // 2층 바닥, 옥상 바닥 높이
function house2(cx, cz, w, d, color, doors = {}) {
  const t = 0.4, boxes = [], ramps = [];
  const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2;
  const seg = (axis, fixed, a, b, y0, y1, c = color) => {
    if (b - a < 0.05 || y1 - y0 < 0.05) return;
    if (axis === 'x') boxes.push([(a + b) / 2, y0, fixed, b - a, y1 - y0, t, 'concrete', c]);
    else boxes.push([fixed, y0, (a + b) / 2, t, y1 - y0, b - a, 'concrete', c]);
  };
  const wall = (side, axis, fixed, a0, a1, base, top, useDoors) => {
    const mid = (a0 + a1) / 2, ops = [];
    if (useDoors) for (const off of doors[side] || []) ops.push({ c: mid + off, w: 2.2, door: true });
    for (let c = a0 + 2.6; c < a1 - 2; c += 4.6) if (!ops.some((o) => Math.abs(o.c - c) < 2.8)) ops.push({ c, w: 1.6, door: false });
    ops.sort((p, q) => p.c - q.c);
    let cur = a0;
    for (const o of ops) {
      const s0 = o.c - o.w / 2, s1 = o.c + o.w / 2;
      seg(axis, fixed, cur, s0, base, top);
      if (o.door) seg(axis, fixed, s0, s1, base + 2.4, top);
      else { seg(axis, fixed, s0, s1, base, base + 1.0); seg(axis, fixed, s0, s1, base + 2.0, top); }
      cur = s1;
    }
    seg(axis, fixed, cur, a1, base, top);
  };
  const walls = (base, top, useDoors) => {
    wall('n', 'x', z0, x0 - t / 2, x1 + t / 2, base, top, useDoors);
    wall('s', 'x', z1, x0 - t / 2, x1 + t / 2, base, top, useDoors);
    wall('w', 'z', x0, z0 + t / 2, z1 - t / 2, base, top, useDoors);
    wall('e', 'z', x1, z0 + t / 2, z1 - t / 2, base, top, useDoors);
  };
  walls(0, F2 - 0.3, true);
  walls(F2, RF - 0.3, false);
  // 바닥판 (구멍 하나 뚫린 판을 최대 4조각으로)
  const slab = (y, hx0, hx1, hz0, hz1, c) => {
    const X0 = x0 - t / 2, X1 = x1 + t / 2, Z0 = z0 - t / 2, Z1 = z1 + t / 2;
    const add = (a0, a1, b0, b1) => { if (a1 - a0 > 0.05 && b1 - b0 > 0.05) boxes.push([(a0 + a1) / 2, y - 0.3, (b0 + b1) / 2, a1 - a0, 0.3, b1 - b0, 'concrete', c]); };
    add(X0, X1, Z0, hz0); add(X0, X1, hz1, Z1); add(X0, hx0, hz0, hz1); add(hx1, X1, hz0, hz1);
  };
  const alongX = w >= d, len = alongX ? w : d, L = Math.min(7, len - 3.4);
  const mk = (a0, a1, b0, b1, h0, h1, base) => alongX
    ? { x0: a0, x1: a1, z0: b0, z1: b1, h0, h1, axis: 'x', base }
    : { x0: b0, x1: b1, z0: a0, z1: a1, h0, h1, axis: 'z', base };
  const A0 = alongX ? x0 : z0, A1 = alongX ? x1 : z1, B0 = alongX ? z0 : x0, B1 = alongX ? z1 : x1;
  const r1 = mk(A0 + 1.7, A0 + 1.7 + L, B0 + 0.25, B0 + 2.25, 0, F2, 0);
  const r2 = mk(A1 - 1.7 - L, A1 - 1.7, B1 - 2.25, B1 - 0.25, RF, F2, F2);
  ramps.push(r1, r2);
  const hole = (a0, a1, b0, b1) => alongX ? [a0, a1, b0, b1] : [b0, b1, a0, a1];
  slab(F2, ...hole(A0 + 0.2, A0 + 1.7 + L, B0 + 0.2, B0 + 2.25), 0x5c5a56);
  slab(RF, ...hole(A1 - 1.7 - L, A1 - 0.2, B1 - 2.25, B1 - 0.2), 0x55524e);
  // 옥상 난간
  const P = 0.9, pt = 0.3;
  boxes.push([cx, RF, z0 - t / 2 + pt / 2, w + t, P, pt, 'concrete', color], [cx, RF, z1 + t / 2 - pt / 2, w + t, P, pt, 'concrete', color]);
  boxes.push([x0 - t / 2 + pt / 2, RF, cz, pt, P, d + t - 2 * pt, 'concrete', color], [x1 + t / 2 - pt / 2, RF, cz, pt, P, d + t - 2 * pt, 'concrete', color]);
  // 가구 (경사로 띠는 피해서 가운데에)
  const pos = (a, b) => alongX ? [a, b] : [b, a];
  const ca = alongX ? cx : cz, cb = alongX ? cz : cx, q = len / 4;
  const [tx, tz] = pos(ca - q, cb), [kx, kz] = pos(ca + q, cb);
  boxes.push([tx, 0, tz, alongX ? 2 : 1.2, 0.9, alongX ? 1.2 : 2, 'wood', 0x8a6a45]);
  boxes.push([kx, F2, kz, 1.2, 1.2, 1.2, 'wood', 0xb08550]);
  boxes.push([kx, RF, kz, 1.2, 1.0, 1.2, 'wood', 0xb08550]);
  const [p1x, p1z] = pos(ca - q, cb), [p2x, p2z] = pos(ca - q * 0.3, cb);
  return {
    boxes, ramps,
    spawns: [[cx, cz, F2], [cx, cz, RF]],
    pickups: [[p1x, p1z, F2], [p2x, p2z, RF], [...pos(ca + q * 0.2, cb), 0]],
  };
}
const R1 = 0x8c8478, R2 = 0x75808a, R3 = 0x93806b, WOOD = 0x8a6a45, JB = 0xb9b4a8;
const raidCenter = [
  [0, 0, 0, 1.4, 1.0, 1.4, 'wood', 0x7a5a30], // 보급 상자
];
const raidHouses = [
  house2(-44.5, -22, 15, 14, R1, { e: [0], w: [2] }),
  house2(-30, -27, 10, 8, R2, { e: [0], w: [0] }),
  house2(-42, 20, 18, 12, R3, { e: [0], w: [0] }),
  house2(-27.5, 28, 7, 10, R1, { n: [0], s: [0] }),
  house2(-10.5, -20, 12, 16, R2, { n: [0], s: [2] }),
  house2(-10.5, 21, 12, 12, R3, { e: [0], w: [0] }),
];
const raidHalf = [
  ...raidHouses.flatMap((h) => h.boxes),
  // 버려진 차량
  ...car(-40, -8, 0x6a2a2a), ...car(-12, -7, 0x3a4a5a), ...car(-21, -14, 0x555555, true), ...car(-21, 17, 0x4a5a3a, true), ...car(-33, 8, 0x8a8a8a),
  [-38, 0, -1.5, 9, 2.8, 2.4, 'car', 0xb08a30],
  // 바리케이드, 쓰레기통, 잔해
  [-27, 0, 2, 3, 1.1, 0.6, 'concrete', JB], [-14, 0, 6, 0.6, 1.1, 3, 'concrete', JB], [-48, 0, 6, 3, 1.1, 0.6, 'concrete', JB],
  [-34, 0, -12.5, 2, 1.4, 1.2, 'metal', 0x2f5a3a], [-38, 0, 11.5, 2, 1.4, 1.2, 'metal', 0x2f5a3a], [-16, 0, 12, 2, 1.4, 1.2, 'metal', 0x5a3a2a],
  [-26, 0, -17, 1.2, 1.2, 1.2, 'wood', 0xb08550], [-15, 0, 9, 1.2, 1.2, 1.2, 'wood', 0xb08550], [-50, 0, -9, 1.2, 1.2, 1.2, 'wood', 0xb08550],
  [-26, 0, -6, 0.9, 1.2, 0.9, 'barrel', 0x8a3a2f], [-7, 0, 9, 0.9, 1.2, 0.9, 'barrel', 0x2f5f8a],
  // 광장 방어선 (모래주머니)
  [-6, 0, -2.5, 0.9, 1.0, 3, 'sand', 0xc2ae7e], [-6, 0, 2.5, 0.9, 1.0, 3, 'sand', 0xc2ae7e],
  [-2.5, 0, -6, 3, 1.0, 0.9, 'sand', 0xc2ae7e], [2.5, 0, -6, 3, 1.0, 0.9, 'sand', 0xc2ae7e],
  // 가로등
  [-21, 0, -5, 0.25, 4.5, 0.25, 'metal', 0x444444], [-34, 0, 5, 0.25, 4.5, 0.25, 'metal', 0x444444], [-8, 0, -5, 0.25, 4.5, 0.25, 'metal', 0x444444],
];
const raidRampsHalf = raidHouses.flatMap((h) => h.ramps);
// 좀비가 나오는 곳 [x, z, y] (골목, 맵 가장자리, 건물 2층·옥상)
const zHalf = [[-53, -33, 0], [-53, 0, 0], [-53, 33, 0], [-21, -34, 0], [-21, 34, 0], [-30, -10, 0], [-30, 11, 0], [-54, -15, 0], [-54, 15, 0],
  [-44.5, -12, 0], [-22.5, -27, 0], ...raidHouses.flatMap((h) => h.spawns)];
const mirror3 = ([x, z, y]) => [-x, -z, y];
export const ZOMBIE_SPAWNS = [...zHalf, ...zHalf.map(mirror3)];
// 아이템(체력팩·수류탄·탄약)이 생기는 곳 [x, z, y]
const pHalf = [[-40, -12, 0], [-27, -2, 0], [-18, 4, 0], [-50, 3, 0], [-30, 16, 0], [-18, -30, 0], [-46, 31, 0], [-4, 12, 0],
  ...raidHouses.flatMap((h) => h.pickups)];
export const PICKUP_POINTS = [[0, -3.5, 0], ...pHalf, ...pHalf.map(mirror3)];

// ======================= 맵 목록 =======================
export const MAPS = [
  {
    name: '항구', sky: 0xa9c1d3, fog: [45, 150], hemi: [0xe6efff, 0x6a5f4c], ground: 'harbor',
    boxes: [...walls, ...sym(center, half)], ramps: symR(harborRamps),
  },
  {
    name: '숲', sky: 0x9fb39a, fog: [25, 100], hemi: [0xe2f0d8, 0x4d5a36], ground: 'grass',
    boxes: [...perimeter('rock', 0x6f6c66, 5), ...sym(forestCenter, forestHalf)], ramps: symR(forestRamps),
  },
  {
    name: '도시', sky: 0xb7bcc4, fog: [40, 140], hemi: [0xeef0f5, 0x5a5a5a], ground: 'asphalt',
    boxes: [...perimeter('building', 0x8d8a86, 9), ...sym(cityCenter, cityHalf)], ramps: symR(cityRamps),
  },
  {
    name: '폐허 도시', raid: true, sky: 0x4d535c, fog: [18, 75], hemi: [0xb8c0cc, 0x3a3630], ground: 'asphalt',
    boxes: [...perimeter('building', 0x6d6a66, 10), ...sym(raidCenter, raidHalf)], ramps: symR(raidRampsHalf),
  },
];
export const TDM_MAPS = 3; // 팀 데스매치에서 돌아가는 맵 개수 (항구, 숲, 도시)

// 덤불은 통과 가능 (총알·이동 모두)
export const isSolid = (kind) => kind !== 'bush';

// (x, z) 위치의 경사로 높이 (경사로 밖이면 0). y를 주면 그 높이에서 밟을 수 있는 경사로만
export function rampHeightIn(ramps, x, z, y = Infinity) {
  let best = 0;
  for (const r of ramps) {
    if (x < r.x0 || x > r.x1 || z < r.z0 || z > r.z1) continue;
    const t = r.axis === 'x' ? (x - r.x0) / (r.x1 - r.x0) : (z - r.z0) / (r.z1 - r.z0);
    const h = r.h0 + (r.h1 - r.h0) * t;
    if (h > y + 0.6) continue;
    if (h > best) best = h;
  }
  return best;
}
// 높이 y, 키 h인 몸이 (x,z)에서 경사로 옆면에 막히는지
export function rampBlocks(ramps, x, z, y, h, rad = 0.27) {
  for (const r of ramps) {
    if ((r.base || 0) >= y + h || Math.max(r.h0, r.h1) <= y + 0.6) continue;
    for (const [px, pz] of [[x, z], [x - rad, z - rad], [x + rad, z - rad], [x - rad, z + rad], [x + rad, z + rad]]) {
      if (px < r.x0 || px > r.x1 || pz < r.z0 || pz > r.z1) continue;
      const t = r.axis === 'x' ? (px - r.x0) / (r.x1 - r.x0) : (pz - r.z0) / (r.z1 - r.z0);
      if (r.h0 + (r.h1 - r.h0) * t > y + 0.6) return true;
    }
  }
  return false;
}
