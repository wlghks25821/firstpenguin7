// 항구 창고 맵 (점대칭이라 양 팀이 공평함)
export const HALF_X = 56, HALF_Z = 36;

const WALL = 0x8d9196, CONC = 0xb0aa9e, DARK = 0x77736b;
const RUST = 0xa5532f, BLUE = 0x2f6f93, GREEN = 0x5d7a3c;
const CRATE = 0xb08550, SAND = 0xc2ae7e;
const BAR1 = 0x2f5f8a, BAR2 = 0x8a3a2f, BAR3 = 0x5a6b2f, JERSEY = 0xc9c4b8;

// [x, 바닥y, z, 너비, 높이, 깊이, 재질, 색]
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

export const BOXES = [...walls, ...center, ...half, ...half.map(mirror)];

// ---------- 경사로 (오르막/내리막) ----------
// { x0, x1, z0, z1, h0, h1, axis } : axis 방향으로 h0(작은 쪽) → h1(큰 쪽) 높이로 기울어짐
const rampsHalf = [
  // 중앙 건물 옥상으로 올라가는 긴 경사로
  { x0: -16.2, x1: -6.2, z0: -1, z1: 1, h0: 0, h1: 5.4, axis: 'x' },
  // 전망대로 올라가는 경사로
  { x0: -17, x1: -11, z0: 29.5, z1: 32.5, h0: 2, h1: 0, axis: 'x' },
  // 스폰 옆 언덕 (올라갔다 내려가는 둔덕)
  { x0: -43, x1: -38.5, z0: 27, z1: 33, h0: 0, h1: 1.3, axis: 'x' },
  { x0: -38.5, x1: -34, z0: 27, z1: 33, h0: 1.3, h1: 0, axis: 'x' },
  // 컨테이너 사이 작은 언덕
  { x0: -24, x1: -20, z0: -6, z1: -2, h0: 0, h1: 0.9, axis: 'z' },
  { x0: -24, x1: -20, z0: -2, z1: 2, h0: 0.9, h1: 0, axis: 'z' },
];
const mirrorRamp = (r) => ({ x0: -r.x1, x1: -r.x0, z0: -r.z1, z1: -r.z0, h0: r.h1, h1: r.h0, axis: r.axis });
export const RAMPS = [...rampsHalf, ...rampsHalf.map(mirrorRamp)];

// (x, z) 위치의 경사로 높이 (경사로 밖이면 0)
export function rampHeight(x, z) {
  let best = 0;
  for (const r of RAMPS) {
    if (x < r.x0 || x > r.x1 || z < r.z0 || z > r.z1) continue;
    const t = r.axis === 'x' ? (x - r.x0) / (r.x1 - r.x0) : (z - r.z0) / (r.z1 - r.z0);
    const h = r.h0 + (r.h1 - r.h0) * t;
    if (h > best) best = h;
  }
  return best;
}
