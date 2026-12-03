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
  [-23, 0, -3, 1.2, 1.2, 1.2, 'wood', CRATE],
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
];

const mirror = ([x, y, z, ...rest]) => [-x, y, -z, ...rest];

export const BOXES = [...walls, ...center, ...half, ...half.map(mirror)];
