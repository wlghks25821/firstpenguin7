// 방장 브라우저에서 돌아가는 게임 서버 로직 (설치 필요 없음)
// 모드: 'tdm' 팀 데스매치 / 'raid' 좀비 레이드(협동)
import { MAPS, isSolid, TDM_MAPS, ZOMBIE_SPAWNS, PICKUP_POINTS, HALF_X, HALF_Z, F2, RF, rampHeightIn, rampBlocks } from './map.js?v=12';
const LEVELS = [0, F2, RF];
const MAX_PLAYERS = 12;
const WIN_SCORE = 30;
const RESPAWN_MS = 3000;
const RAID_RESPAWN_MS = 8000;
const SPAWN_PROTECT_MS = 1500;
const RAID_MAP = MAPS.findIndex((m) => m.raid);

const WEAP = {
  rifle:   { body: 25, head: 90,  interval: 100 },
  shotgun: { body: 14, head: 28,  interval: 850, pellets: 8, falloff: true },
  sniper:  { body: 150, head: 350, interval: 1200 },
  pistol:  { body: 20, head: 60,  interval: 180 },
};

const NADES_PER_LIFE = 2, NADE_RADIUS = 7, NADE_MAX_DMG = 120, NADE_ZOMBIE_DMG = 300, NADE_REGEN = 20;
const KILLS_PER_MAP = 10;

// 좀비 설정
// type: 0 일반, 1 보스(2층 창문 높이 거인), 2 점프 좀비(작고 날렵함)
const Z_NORMAL = { type: 0, hp: 100, r: 0.35, reach: 1.5, dmg: 12, cool: 1.0, scale: 1 };
const Z_BOSS = { type: 1, hp: 3000, r: 1.0, reach: 3.8, dmg: 40, cool: 1.6, speed: 2.4, scale: 3 };
const Z_JUMP = { type: 2, hp: 60, r: 0.25, reach: 1.2, dmg: 8, cool: 0.6, speed: 6.2, scale: 0.7 };
const BOSS_EVERY = 50;
const PICKUP_EVERY = 5, PICKUP_MAX = 14, HEAL = 50;

// 벽 뒤에 숨으면 수류탄 피해를 안 받도록 시야 검사용 상자 목록
const SOLIDS = MAPS.map((M) => M.boxes.filter((b) => isSolid(b[6])).map(([x, y, z, w, h, d]) => [x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2]));
function blocked(a, b, solid) {
  for (const box of solid) {
    let t0 = 0, t1 = 1, hit = true;
    for (let i = 0; i < 3; i++) {
      const d = b[i] - a[i];
      if (Math.abs(d) < 1e-9) { if (a[i] < box[i] || a[i] > box[i + 3]) { hit = false; break; } continue; }
      let ta = (box[i] - a[i]) / d, tb = (box[i + 3] - a[i]) / d;
      if (ta > tb) [ta, tb] = [tb, ta];
      t0 = Math.max(t0, ta); t1 = Math.min(t1, tb);
      if (t0 > t1) { hit = false; break; }
    }
    if (hit && t1 > 0.001 && t0 < 0.999) return true;
  }
  return false;
}

// 층(지면·2층·옥상)마다 0.5m 격자 + 경사로 연결 → 플레이어까지 거리 지도(BFS)
const CS = 0.5;
export class Nav3 {
  constructor(solid, ramps, { levels = LEVELS, inflate = 0.4, climb = 0.35, jump = 0 } = {}) {
    this.levels = levels;
    this.W = HALF_X * 2 / CS; this.H = HALF_Z * 2 / CS;
    const N = this.W * this.H;
    this.N = N;
    this.blocked = new Uint8Array(N * levels.length);
    levels.forEach((y, k) => {
      const obs = solid.filter((b) => b[1] < y + 1.2 && b[4] > y + climb);
      const near = jump ? solid.filter((b) => b[1] < y + jump + 1.6 && b[4] > y + climb) : null;
      const inC = (b, x, z) => x > b[0] - inflate && x < b[3] + inflate && z > b[2] - inflate && z < b[5] + inflate;
      // 점프 좀비: 낮은 장애물(위에 머리 공간이 충분할 때만)은 뛰어넘을 수 있음 → 창문(위가 막힘)은 안 됨
      const jumpable = (x, z) => {
        let top = 0;
        const col = near.filter((b) => inC(b, x, z));
        for (const b of col) if (b[1] < y + 1.2) top = Math.max(top, b[4]);
        if (top > y + jump) return false;
        return !col.some((b) => b[1] >= top - 0.01 && b[1] < top + 1.6);
      };
      const sup = y > 0 ? solid.filter((b) => Math.abs(b[4] - y) < 0.05) : null;
      const rps = ramps.filter((r) => Math.min(r.h0, r.h1) <= y + 0.3 && Math.max(r.h0, r.h1) > y + 0.3);
      for (let j = 0; j < this.H; j++) for (let i = 0; i < this.W; i++) {
        const x = -HALF_X + (i + 0.5) * CS, z = -HALF_Z + (j + 0.5) * CS;
        let bl = x < -HALF_X + 0.4 || x > HALF_X - 0.4 || z < -HALF_Z + 0.4 || z > HALF_Z - 0.4;
        if (!bl && sup) bl = !sup.some((b) => x > b[0] - 0.05 && x < b[3] + 0.05 && z > b[2] - 0.05 && z < b[5] + 0.05);
        if (!bl) bl = obs.some((b) => inC(b, x, z)) && !(jump && jumpable(x, z));
        if (!bl) bl = rps.some((r) => x > r.x0 - 0.1 && x < r.x1 + 0.1 && z > r.z0 - 0.1 && z < r.z1 + 0.1);
        if (bl) this.blocked[k * N + j * this.W + i] = 1;
      }
    });
    // 경사로: 아래쪽 입구 칸 ↔ 사슬 노드들 ↔ 위쪽 입구 칸
    this.ramps = [];
    let id = N * levels.length;
    for (const r of ramps) {
      const lowAt0 = r.h0 < r.h1, ax = r.axis;
      const lo = lowAt0 ? (ax === 'x' ? r.x0 : r.z0) : (ax === 'x' ? r.x1 : r.z1);
      const hi = lowAt0 ? (ax === 'x' ? r.x1 : r.z1) : (ax === 'x' ? r.x0 : r.z0);
      const dir = Math.sign(hi - lo), mid = ax === 'x' ? (r.z0 + r.z1) / 2 : (r.x0 + r.x1) / 2;
      const pt = (a) => (ax === 'x' ? [a, mid] : [mid, a]);
      const lowP = pt(lo - dir * 0.7), highP = pt(hi + dir * 0.7);
      const kl = this.levelIdx(Math.min(r.h0, r.h1)), kh = this.levelIdx(Math.max(r.h0, r.h1));
      if (kl < 0 || kh < 0) continue;
      const n = Math.max(2, Math.round(Math.abs(hi - lo) / CS));
      const R = { r, lo, hi, dir, lowP, highP, lowC: this.cellK(kl, ...lowP), highC: this.cellK(kh, ...highP), n, id0: id };
      id += n;
      this.ramps.push(R);
    }
    this.total = id;
    this.dist = new Int32Array(id);
    this.adj = new Map(); // 입구 칸 → 경사로 노드
    for (const R of this.ramps) {
      if (R.lowC >= 0) this.adj.set(R.lowC, [...(this.adj.get(R.lowC) || []), R.id0]);
      if (R.highC >= 0) this.adj.set(R.highC, [...(this.adj.get(R.highC) || []), R.id0 + R.n - 1]);
    }
    this.q = new Int32Array(id);
  }
  levelIdx(y) { return this.levels.findIndex((l) => Math.abs(l - y) < 0.3); }
  cellK(k, x, z) {
    const i = Math.floor((x + HALF_X) / CS), j = Math.floor((z + HALF_Z) / CS);
    if (i < 0 || j < 0 || i >= this.W || j >= this.H) return -1;
    return k * this.N + j * this.W + i;
  }
  // 경사로 위인가? → [R, 노드 번호]
  onRamp(x, y, z) {
    for (const R of this.ramps) {
      const r = R.r;
      const ex = r.axis === 'x' ? 1.1 : 0, ez = r.axis === 'z' ? 1.1 : 0; // 양 끝 1.1m 앞까지 경사로로 취급
      const lx = 0.2, lz = 0.2; // 옆 가장자리 0.2m는 제외 (바닥 끝에 선 좀비)
      if (x < r.x0 - ex || x > r.x1 + ex || z < r.z0 - ez || z > r.z1 + ez) continue;
      if (r.axis === 'x' ? (z < r.z0 + lz || z > r.z1 - lz) : (x < r.x0 + lx || x > r.x1 - lx)) continue;
      const a = r.axis === 'x' ? x : z, t = Math.max(0, Math.min(1, (a - R.lo) / (R.hi - R.lo)));
      const h = Math.min(r.h0, r.h1) + Math.abs(r.h1 - r.h0) * t;
      const raw = (a - R.lo) / (R.hi - R.lo);
      if (Math.abs(h - y) < 0.15) return [R, Math.max(0, Math.min(R.n - 1, Math.round(t * (R.n - 1)))), raw < 0 ? 'lo' : raw > 1 ? 'hi' : ''];
    }
    return null;
  }
  // 몸이 있는 층 (가장 가까운 아래층)
  node(x, y, z) {
    const rp = this.onRamp(x, y, z);
    if (rp) return rp[0].id0 + rp[1];
    return this.gridCell(x, y, z);
  }
  gridCell(x, y, z) {
    let k = 0;
    for (let i = 0; i < this.levels.length; i++) if (this.levels[i] <= y + 0.6) k = i;
    return this.cellK(k, x, z);
  }
  compute(sources, radius = 0) {
    const { W, N, dist, blocked, q } = this, L = this.levels.length * N;
    dist.fill(-1);
    let head = 0, tail = 0;
    const seed = (c) => { if (c >= 0 && dist[c] < 0) { dist[c] = 0; q[tail++] = c; } };
    for (const [x, y, z] of sources) {
      if (radius > 0) {
        for (let dz = -radius; dz <= radius; dz += CS) for (let dx = -radius; dx <= radius; dx += CS)
          if (dx * dx + dz * dz <= radius * radius) { const c = this.cellK(0, x + dx, z + dz); if (c >= 0 && !blocked[c]) seed(c); }
      } else seed(this.node(x, y, z));
    }
    const push = (n, nd) => { if (dist[n] < 0 && (n >= L || !blocked[n])) { dist[n] = nd; q[tail++] = n; } };
    while (head < tail) {
      const c = q[head++], nd = dist[c] + 1;
      if (c < L) {
        const k = (c / N) | 0, cc = c - k * N, i = cc % W, j = (cc / W) | 0;
        if (i > 0) push(c - 1, nd);
        if (i < W - 1) push(c + 1, nd);
        if (j > 0) push(c - W, nd);
        if (j < this.H - 1) push(c + W, nd);
        const a = this.adj.get(c);
        if (a) for (const n of a) push(n, nd);
      } else {
        const R = this.rampOf(c), t = c - R.id0;
        if (t > 0) push(c - 1, nd);
        if (t < R.n - 1) push(c + 1, nd);
        if (t === 0 && R.lowC >= 0) push(R.lowC, nd);
        if (t === R.n - 1 && R.highC >= 0) push(R.highC, nd);
      }
    }
  }
  rampOf(c) { for (const R of this.ramps) if (c >= R.id0 && c < R.id0 + R.n) return R; return null; }
  distAt(x, y, z) { const c = this.node(x, y, z); return c >= 0 ? this.dist[c] : -1; }
  // 다음으로 걸어갈 지점 [x, z] (없으면 null)
  next(x, y, z) {
    const { W, N, dist, blocked } = this;
    const rp = this.onRamp(x, y, z);
    if (rp) {
      const [R, t, beyond] = rp, c = R.id0 + t;
      const up = t < R.n - 1 ? dist[c + 1] : dist[R.highC], down = t > 0 ? dist[c - 1] : dist[R.lowC];
      const goUp = up >= 0 && (down < 0 || up < down);
      if (!(goUp && beyond === 'hi') && !(!goUp && beyond === 'lo')) return goUp ? R.highP : R.lowP;
    }
    const c = this.gridCell(x, y, z);
    if (c < 0) return null;
    const k = (c / N) | 0, cc = c - k * N, i = cc % W, j = (cc / W) | 0;
    let best = dist[c] >= 0 ? dist[c] : 1e9, bx = null;
    const a = this.adj.get(c);
    if (a) for (const n of a) if (dist[n] >= 0 && dist[n] < best) {
      best = dist[n];
      const R = this.rampOf(n);
      bx = n === R.id0 ? R.highP : R.lowP; // 경사로를 타고 반대쪽 끝까지
    }
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue;
      const ni = i + di, nj = j + dj;
      if (ni < 0 || nj < 0 || ni >= W || nj >= this.H) continue;
      const n = k * N + nj * W + ni;
      if (blocked[n] || dist[n] < 0) continue;
      if (di && dj && (blocked[k * N + j * W + ni] || blocked[k * N + nj * W + i])) continue;
      const dd = dist[n] + (di && dj ? 0.4 : 0);
      if (dd < best) { best = dd; bx = [-HALF_X + (ni + 0.5) * CS, -HALF_Z + (nj + 0.5) * CS]; }
    }
    return bx;
  }
}

const num = (v, lo, hi) => (typeof v === 'number' && isFinite(v) ? Math.max(lo, Math.min(hi, v)) : 0);
const vec = (a) => (Array.isArray(a) && a.length === 3 ? a.map((v) => num(v, -500, 500)) : null);
const r2 = (v) => Math.round(v * 100) / 100;
const r1 = (v) => Math.round(v * 10) / 10;

export class Room {
  constructor(code, mode = 'tdm') {
    this.code = code;
    this.mode = mode === 'raid' ? 'raid' : 'tdm';
    this.raid = this.mode === 'raid';
    this.maxHp = this.raid ? 125 : 100;
    this.players = new Map();
    this.scores = { red: 0, blue: 0 };
    this.ended = false;
    this.mapIndex = this.raid ? RAID_MAP : 0;
    this.nextId = 1;
    if (this.raid) {
      const S = SOLIDS[RAID_MAP], ramps = MAPS[RAID_MAP].ramps;
      this.ramps = ramps;
      this.nav = new Nav3(S, ramps, { inflate: 0.4 });
      this.navJ = new Nav3(S, ramps, { inflate: 0.3, jump: 1.6 });
      this.navB = new Nav3(S, ramps, { levels: [0], inflate: 1.0 });
      this.zSolid = S;
      this.resetRaid();
    }
    this.timer = setInterval(() => this.tick(0.05), 50);
  }

  // link: { send(obj) } — 플레이어에게 메시지를 보내는 방법
  join(link, rawName) {
    if (this.players.size >= MAX_PLAYERS) {
      link.send({ t: 'error', msg: '방이 꽉 찼어요 (최대 12명).' });
      return null;
    }
    const name = String(rawName || '').trim().slice(0, 12) || '병사';
    const me = {
      id: String(this.nextId++), link, name, team: this.pickTeam(), k: 0, d: 0,
      hp: this.maxHp, alive: false, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, c: 0,
      lastShot: 0, pending: 0, shotW: '', spawnAt: 0, nadesLeft: NADES_PER_LIFE, nadeT: 0, nades: new Map(),
    };
    this.players.set(me.id, me);
    link.send({ t: 'welcome', id: me.id, code: this.code, team: me.team, win: WIN_SCORE, map: this.mapIndex, mode: this.mode, maxHp: this.maxHp });
    this.respawn(me);
    this.roster();
    this.broadcast({ t: 'chat', sys: true, msg: `${name} 님이 입장했어요` });
    if (this.raid) for (const k of this.pickups.values()) link.send({ t: 'pk', ...k });
    return me;
  }

  leave(me) {
    if (!me || !this.players.has(me.id)) return;
    this.players.delete(me.id);
    this.roster();
    this.broadcast({ t: 'chat', sys: true, msg: `${me.name} 님이 나갔어요` });
  }

  message(me, m) {
    if (!me || !m || typeof m !== 'object' || !this.players.has(me.id)) return;
    switch (m.t) {
      case 's': {
        if (!me.alive) break;
        const p = vec(m.p);
        if (!p) break;
        me.x = num(p[0], -60, 60); me.y = num(p[1], -1, 20); me.z = num(p[2], -40, 40);
        me.yaw = num(m.y, -1e4, 1e4); me.pitch = num(m.a, -2, 2); me.c = m.c ? 1 : 0;
        break;
      }
      case 'shot': {
        const W = WEAP[m.w];
        if (!W || !me.alive || this.ended) break;
        const now = Date.now();
        if (now - me.lastShot < W.interval * 0.7) break;
        me.lastShot = now; me.pending = W.pellets || 1; me.shotW = m.w;
        const o = vec(m.o), e = vec(m.e);
        if (o && e) this.broadcast({ t: 'shot', id: me.id, o, e, w: m.w }, me);
        break;
      }
      case 'hit': {
        const v = this.players.get(String(m.id));
        const dmg = this.useHit(me, m, v);
        if (!dmg || !v || !v.alive || v.team === me.team) break;
        if (Date.now() - v.spawnAt < SPAWN_PROTECT_MS) break;
        v.hp -= dmg;
        v.link.send({ t: 'hurt' });
        if (v.hp <= 0) this.kill(me, v, me.shotW, m.part === 'head');
        break;
      }
      case 'zhit': {
        if (!this.raid) break;
        const z = this.zombies.get(Math.floor(num(m.id, 0, 1e9)));
        const dmg = this.useHit(me, m, z);
        if (dmg && z) this.hurtZombie(z, dmg, me, m.part === 'head');
        break;
      }
      case 'nade': {
        if (!me.alive || this.ended || me.nadesLeft <= 0) break;
        const o = vec(m.o), v = vec(m.v), n = Math.floor(num(m.n, 0, 1e9));
        if (!o || !v || me.nades.has(n)) break;
        me.nadesLeft--;
        me.nades.set(n, { t: Date.now(), o });
        this.broadcast({ t: 'nade', id: me.id, n, o, v }, me);
        break;
      }
      case 'boom': {
        const n = Math.floor(num(m.n, 0, 1e9)), info = me.nades.get(n), p = vec(m.p);
        if (!info || !p) break;
        me.nades.delete(n);
        const age = Date.now() - info.t;
        if (age < 1800 || age > 8000) break;
        if (Math.hypot(p[0] - info.o[0], p[1] - info.o[1], p[2] - info.o[2]) > 90) break;
        this.broadcast({ t: 'boom', id: me.id, n, p });
        if (this.ended) break;
        const now = Date.now(), solid = SOLIDS[this.mapIndex], lift = [p[0], p[1] + 0.15, p[2]];
        for (const v of this.players.values()) {
          if (!v.alive || (v !== me && v.team === me.team)) continue;
          if (now - v.spawnAt < SPAWN_PROTECT_MS) continue;
          const chest = [v.x, v.y + 1.0, v.z], head = [v.x, v.y + 1.6, v.z];
          const d = Math.hypot(chest[0] - p[0], chest[1] - p[1], chest[2] - p[2]);
          if (d >= NADE_RADIUS) continue;
          if (blocked(lift, chest, solid) && blocked(lift, head, solid)) continue;
          v.hp -= Math.round(NADE_MAX_DMG * (1 - d / NADE_RADIUS));
          v.link.send({ t: 'hurt' });
          if (v.hp <= 0) this.kill(me, v, 'nade', false);
        }
        if (this.raid) {
          for (const z of [...this.zombies.values()]) {
            const chest = [z.x, z.y + 1.0 * z.scale, z.z];
            const d = Math.hypot(chest[0] - p[0], chest[1] - p[1], chest[2] - p[2]);
            if (d >= NADE_RADIUS + z.r || blocked(lift, chest, solid)) continue;
            this.hurtZombie(z, Math.round(NADE_ZOMBIE_DMG * (1 - Math.min(1, d / (NADE_RADIUS + z.r)))), me, false);
          }
        }
        break;
      }
      case 'stab': {
        const now = Date.now();
        if (!me.alive || this.ended || now - (me.lastStab || 0) < 400) break;
        me.lastStab = now;
        const head = m.part === 'head';
        if (m.z) {
          const z = this.raid && this.zombies.get(Math.floor(num(m.id, 0, 1e9)));
          if (z && Math.hypot(me.x - z.x, me.z - z.z) < 3.2 + z.r && me.y - z.y < 2.5 * z.scale && z.y - me.y < 2.5) this.hurtZombie(z, head ? 75 : 55, me, head);
          break;
        }
        const v = this.players.get(String(m.id));
        if (!v || !v.alive || v.team === me.team || now - v.spawnAt < SPAWN_PROTECT_MS) break;
        const dx = me.x - v.x, dz = me.z - v.z;
        if (Math.hypot(dx, me.y - v.y, dz) > 3.2) break; // 너무 멀면 무효
        // 등 뒤에서 찌르면 한 방
        const back = (-Math.sin(v.yaw) * dx + -Math.cos(v.yaw) * dz) / (Math.hypot(dx, dz) || 1) < -0.3;
        v.hp -= back ? 100 : head ? 75 : 55;
        v.link.send({ t: 'hurt' });
        if (v.hp <= 0) this.kill(me, v, 'knife', head || back);
        break;
      }
      case 'chat': {
        const msg = String(m.msg || '').trim().slice(0, 100);
        if (msg) this.broadcast({ t: 'chat', name: me.name, team: me.team, msg });
        break;
      }
    }
  }

  // 총알 한 발(산탄은 한 알)의 데미지 계산. 쏜 직후에만 유효
  useHit(me, m, target) {
    const now = Date.now();
    if (!me.alive || this.ended || me.pending <= 0 || now - me.lastShot > 600) return 0;
    me.pending--;
    const W = WEAP[me.shotW];
    if (!W || !target) return 0;
    let dmg = m.part === 'head' ? W.head : W.body;
    if (W.falloff) { // 산탄총은 멀수록 약해짐
      const d = Math.hypot(me.x - target.x, me.z - target.z);
      dmg *= Math.max(0.2, Math.min(1, 1 - (d - 8) / 20));
    }
    return Math.round(dmg);
  }

  // ---------- 내부 ----------
  broadcast(obj, except) {
    for (const p of this.players.values()) if (p !== except) p.link.send(obj);
  }
  roster() {
    this.broadcast({
      t: 'roster',
      players: [...this.players.values()].map((p) => ({ id: p.id, name: p.name, team: p.team, k: p.k, d: p.d })),
      scores: this.scores,
    });
  }
  pickTeam() {
    if (this.raid) return 'blue';
    let r = 0, b = 0;
    for (const p of this.players.values()) p.team === 'red' ? r++ : b++;
    return r <= b ? 'red' : 'blue';
  }
  respawn(p) {
    let s;
    if (this.raid) {
      const a = Math.random() * Math.PI * 2, r = 2.5 + Math.random() * 1.5;
      s = { x: Math.cos(a) * r, y: 0, z: Math.sin(a) * r, yaw: Math.random() * Math.PI * 2 };
    } else {
      s = { x: p.team === 'red' ? -50 : 50, y: 0, z: Math.random() * 44 - 22, yaw: p.team === 'red' ? -Math.PI / 2 : Math.PI / 2 };
    }
    Object.assign(p, { x: s.x, y: 0, z: s.z, yaw: s.yaw, pitch: 0, hp: this.maxHp, alive: true, spawnAt: Date.now(), nadesLeft: NADES_PER_LIFE, nadeT: 0 });
    p.link.send({ t: 'spawn', ...s, hp: this.maxHp, n: NADES_PER_LIFE });
  }
  kill(k, v, w, head) {
    v.hp = 0; v.alive = false; v.d++;
    if (k !== v) { k.k++; this.scores[k.team]++; } // 자기 수류탄에 죽으면 점수 없음
    this.broadcast({ t: 'kill', k: k.id, v: v.id, w, head });
    this.roster();
    if (this.raid) { this.afterRaidDeath(v); return; }
    if (k !== v && this.scores[k.team] >= WIN_SCORE && !this.ended) {
      this.ended = true;
      this.broadcast({ t: 'round', state: 'end', winner: k.team });
      setTimeout(() => {
        this.scores = { red: 0, blue: 0 };
        this.ended = false;
        this.mapIndex = 0;
        this.broadcast({ t: 'map', i: 0 });
        for (const p of this.players.values()) { p.k = 0; p.d = 0; p.nades.clear(); this.respawn(p); }
        this.roster();
        this.broadcast({ t: 'round', state: 'start' });
      }, 8000);
    } else {
      // 앞선 팀이 10킬, 20킬에 도달하면 다음 맵으로
      const next = Math.min(TDM_MAPS - 1, Math.floor(Math.max(this.scores.red, this.scores.blue) / KILLS_PER_MAP));
      if (next !== this.mapIndex) { this.setMap(next); return; }
      setTimeout(() => {
        if (this.players.get(v.id) === v && !v.alive && !this.ended) this.respawn(v);
      }, RESPAWN_MS);
    }
  }
  setMap(i) {
    this.mapIndex = i;
    this.broadcast({ t: 'map', i });
    for (const p of this.players.values()) { p.nades.clear(); this.respawn(p); }
  }

  // ================= 좀비 레이드 =================
  resetRaid() {
    this.zombies = new Map();
    this.zid = 1;
    this.zkills = 0;
    this.bossCounter = 0;
    this.spawnT = 3;
    this.navT = 0;
    this.time = 0;
    this.pickups = new Map();
    this.pkid = 1;
    this.pkT = 2;
  }
  afterRaidDeath(v) {
    const anyAlive = [...this.players.values()].some((p) => p.alive);
    if (!anyAlive && !this.ended) {
      // 전멸: 레이드 실패 → 잠시 후 처음부터
      this.ended = true;
      this.broadcast({ t: 'raid', state: 'fail', kills: this.zkills });
      setTimeout(() => {
        this.resetRaid();
        this.ended = false;
        this.broadcast({ t: 'pkclear' });
        for (const p of this.players.values()) { p.k = 0; p.d = 0; p.nades.clear(); this.respawn(p); }
        this.roster();
        this.broadcast({ t: 'raid', state: 'start' });
      }, 7000);
      return;
    }
    setTimeout(() => {
      if (this.players.get(v.id) === v && !v.alive && !this.ended) this.respawn(v);
    }, RAID_RESPAWN_MS);
  }
  spawnZombie(boss = false) {
    const alive = [...this.players.values()].filter((p) => p.alive);
    const all = boss ? ZOMBIE_SPAWNS.filter((s) => s[2] === 0) : ZOMBIE_SPAWNS;
    let pick = !boss && alive.length && Math.random() < 0.75 ? this.nearSpawn(alive) : null;
    if (!pick) {
      // 고정 스폰 지점 중 플레이어와 가까운 쪽(14m 이상)을 우선
      let pts = all.filter(([x, z, y]) => alive.every((p) => Math.hypot(p.x - x, p.z - z, (p.y - y) * 2) > 14));
      if (!pts.length) pts = all;
      const dmin = ([x, z]) => Math.min(...alive.map((p) => Math.hypot(p.x - x, p.z - z)), 1e9);
      pts.sort((a, b) => dmin(a) - dmin(b));
      pts = pts.slice(0, Math.max(3, Math.ceil(pts.length / 3)));
      pick = pts[Math.floor(Math.random() * pts.length)];
    }
    const [sx, sz, sy] = pick;
    const n = this.players.size;
    const jumper = !boss && this.zkills >= 5 && Math.random() < 0.25;
    const runner = !boss && !jumper && this.zkills > 30 && Math.random() < Math.min(0.3, this.zkills / 400);
    const T = boss ? Z_BOSS : jumper ? Z_JUMP : Z_NORMAL;
    const hp = boss ? T.hp + 800 * n : T.hp;
    const z = {
      id: this.zid++, boss, type: T.type, x: sx + (Math.random() - 0.5), y: sy, z: sz + (Math.random() - 0.5), yaw: 0, vx: 0, vy: 0, vz: 0,
      hp, maxHp: hp, r: T.r, scale: T.scale,
      speed: T.speed || (runner ? 5.0 : 2.8 + Math.random() * 1.0), cool: 1, T, jumpT: 0, chkT: 3, chkX: sx, chkZ: sz, chkY: sy, stuck: 0,
    };
    this.zombies.set(z.id, z);
    if (boss) this.broadcast({ t: 'boss', id: z.id });
  }
  hurtZombie(z, dmg, by, head) {
    if (!this.zombies.has(z.id) || this.ended) return;
    z.hp -= dmg * (head ? 1.5 : 1);
    if (z.hp > 0) return;
    this.zombies.delete(z.id);
    by.k++;
    this.zkills++;
    if (!z.boss && ++this.bossCounter >= BOSS_EVERY) { this.bossCounter = 0; this.spawnZombie(true); }
    this.broadcast({ t: 'zdie', id: z.id, by: by.id, head, boss: z.boss });
    this.roster();
  }
  // 장애물 위로 뛰어올랐을 때 머리 위가 비어 있는가 (창문 구멍이면 false)
  headroom(z, top, ux, uz, tall) {
    const ax = z.x + ux * (z.r + 0.35), az = z.z + uz * (z.r + 0.35);
    return !this.zSolid.some((b) => b[1] >= top - 0.01 && b[1] < top + tall + 0.2 && ax > b[0] - z.r && ax < b[3] + z.r && az > b[2] - z.r && az < b[5] + z.r);
  }
  // 플레이어 주변(길로 10~28m, 가능하면 안 보이는 곳)에 좀비가 나올 자리 고르기
  nearSpawn(alive) {
    const nav = this.nav, L = nav.levels.length * nav.N;
    let fallback = null;
    for (let tries = 0; tries < 400; tries++) {
      const c = Math.floor(Math.random() * L), d = nav.dist[c];
      if (d < 16 || d > 44 || nav.blocked[c]) continue;
      const k = (c / nav.N) | 0, cc = c - k * nav.N;
      const x = -HALF_X + ((cc % nav.W) + 0.5) * CS, z = -HALF_Z + (((cc / nav.W) | 0) + 0.5) * CS, y = nav.levels[k];
      if (alive.some((p) => Math.hypot(p.x - x, p.z - z) < 8)) continue;
      const seen = alive.some((p) => !blocked([p.x, p.y + 1.6, p.z], [x, y + 1.2, z], this.zSolid));
      if (!seen) return [x, z, y];
      if (!fallback && d > 26) fallback = [x, z, y];
    }
    return fallback;
  }
  // 좀비가 (x,z)에서 설 수 있는 바닥 높이 (y 근처)
  floorAt(x, z, y, r = 0) {
    let f = Math.max(0, rampHeightIn(this.ramps, x, z, y));
    for (const b of this.zSolid) {
      if (b[4] > y + 0.6 || b[4] <= f || b[3] - b[0] < 0.45 || b[5] - b[2] < 0.45) continue; // 얇은 벽·창틀 위엔 못 섬
      if (x > b[0] - r && x < b[3] + r && z > b[2] - r && z < b[5] + r) f = b[4];
    }
    return f;
  }
  // 5초마다 아이템 생성 / 플레이어가 밟으면 획득
  updatePickups(dt, alive) {
    this.pkT -= dt;
    if (this.pkT <= 0) {
      this.pkT = PICKUP_EVERY;
      if (this.pickups.size < PICKUP_MAX) {
        const used = [...this.pickups.values()];
        const free = PICKUP_POINTS.filter(([x, z, y]) => !used.some((u) => u.x === x && u.z === z && u.y === y));
        if (free.length) {
          const [x, z, y] = free[Math.floor(Math.random() * free.length)];
          const r = Math.random(), k = r < 0.4 ? 'hp' : r < 0.75 ? 'ammo' : 'nade';
          const pk = { id: this.pkid++, k, x, y, z };
          this.pickups.set(pk.id, pk);
          this.broadcast({ t: 'pk', ...pk });
        }
      }
    }
    for (const pk of [...this.pickups.values()]) {
      for (const p of alive) {
        if (Math.hypot(p.x - pk.x, p.z - pk.z) > 1.2 || Math.abs(p.y - pk.y) > 1.5) continue;
        if (pk.k === 'hp') {
          if (p.hp >= this.maxHp) continue;
          p.hp = Math.min(this.maxHp, p.hp + HEAL);
          p.link.send({ t: 'heal', hp: p.hp });
        } else if (pk.k === 'nade') {
          if (p.nadesLeft >= NADES_PER_LIFE) continue;
          p.nadesLeft++; p.nadeT = 0;
          p.link.send({ t: 'nades', n: p.nadesLeft });
        } else p.link.send({ t: 'ammo' });
        this.pickups.delete(pk.id);
        this.broadcast({ t: 'pkrm', id: pk.id, by: p.id, k: pk.k });
        break;
      }
    }
  }
  updateRaid(dt) {
    if (this.ended) return;
    this.time += dt;
    const players = [...this.players.values()];
    const alive = players.filter((p) => p.alive);
    // 수류탄 20초마다 1개 충전 (최대 2개)
    for (const p of players) {
      if (!p.alive || p.nadesLeft >= NADES_PER_LIFE) { p.nadeT = 0; continue; }
      p.nadeT += dt;
      if (p.nadeT >= NADE_REGEN) { p.nadeT = 0; p.nadesLeft++; p.link.send({ t: 'nades', n: p.nadesLeft }); }
    }
    this.updatePickups(dt, alive);
    // 좀비 생성 (시간과 처치 수에 따라 점점 많아지고 빨라짐)
    const cap = Math.min(35, 8 + players.length * 5 + Math.floor(this.zkills / 15));
    this.spawnT -= dt;
    if (this.spawnT <= 0 && alive.length) {
      if (this.zombies.size < cap) this.spawnZombie();
      this.spawnT = Math.max(0.35, 1.6 - this.zkills * 0.012);
    }
    if (!alive.length) return;
    // 길찾기 지도 갱신
    this.navT -= dt;
    if (this.navT <= 0) {
      this.navT = 0.25;
      const src = alive.map((p) => [p.x, p.y, p.z]);
      this.nav.compute(src); this.navJ.compute(src); this.navB.compute(src, 5);
    }
    const solid = this.zSolid;
    const zs = [...this.zombies.values()];
    for (const z of zs) {
      const T = z.T, tall = 1.8 * z.scale;
      let target = null, best = Infinity;
      for (const p of alive) {
        const d = Math.hypot(p.x - z.x, p.z - z.z) + Math.abs(p.y - z.y) * 3;
        if (d < best) { best = d; target = p; }
      }
      const hd = Math.hypot(target.x - z.x, target.z - z.z), dy = target.y - z.y;
      let dx = target.x - z.x, dz = target.z - z.z;
      const near = z.boss ? hd < 3 : hd < 2.5 && Math.abs(dy) < 1.0;
      if (!near) {
        const nav = z.boss ? this.navB : z.type === 2 ? this.navJ : this.nav;
        const nx = nav.next(z.x, z.y, z.z);
        if (nx) { dx = nx[0] - z.x; dz = nx[1] - z.z; }
      }
      const len = Math.hypot(dx, dz) || 1;
      const onGround = z.vy === 0;
      const k = Math.min(1, dt * (onGround ? 8 : 2));
      z.vx += ((dx / len) * z.speed - z.vx) * k;
      z.vz += ((dz / len) * z.speed - z.vz) * k;
      if (hd < z.r + 0.5 && Math.abs(dy) < 1) { z.vx *= 0.3; z.vz *= 0.3; } // 붙으면 멈춰서 공격
      // 서로 밀어내기 (같은 층끼리만)
      for (const o of zs) {
        if (o === z || Math.abs(o.y - z.y) > 1.5) continue;
        const ox = z.x - o.x, oz = z.z - o.z, od = Math.hypot(ox, oz), min = z.r + o.r;
        if (od > 0.001 && od < min) { const push = (min - od) / od * 0.5; z.x += ox * push; z.z += oz * push; }
      }
      const px = z.x, pz = z.z;
      z.x += z.vx * dt; z.z += z.vz * dt;
      // 벽 충돌 (몸 높이와 겹치는 상자만)
      let bump = null;
      for (const b of solid) {
        if (b[4] <= z.y + 0.5 || b[1] >= z.y + tall) continue;
        const cx = Math.max(b[0], Math.min(z.x, b[3])), cz = Math.max(b[2], Math.min(z.z, b[5]));
        const ex = z.x - cx, ez = z.z - cz, ed = Math.hypot(ex, ez);
        if (ed < z.r) {
          if (ed > 1e-4) { z.x = cx + ex / ed * z.r; z.z = cz + ez / ed * z.r; }
          else { z.x = px; z.z = pz; }
          if (!bump || b[4] > bump[4]) bump = b;
        }
      }
      if (rampBlocks(this.ramps, z.x, z.z, z.y, tall, z.r * 0.9)) { z.x = px; z.z = pz; }
      z.x = Math.max(-HALF_X + z.r, Math.min(HALF_X - z.r, z.x));
      z.z = Math.max(-HALF_Z + z.r, Math.min(HALF_Z - z.r, z.z));
      // 점프 좀비: 낮은 장애물이나 높은 곳의 플레이어로 뛰어오름
      z.jumpT -= dt;
      if (z.type === 2 && onGround && z.jumpT <= 0 && ((bump && bump[4] - z.y <= 1.7 && this.headroom(z, bump[4], dx / len, dz / len, tall)) || (dy > 0.6 && dy < 2 && hd < 2.5))) {
        z.vy = 8; z.jumpT = 0.8;
      }
      // 중력과 바닥
      const fl = this.floorAt(z.x, z.z, z.y, z.r * 0.5);
      if (z.vy > 0 || z.y > fl + 0.01) {
        z.vy -= 20 * dt;
        z.y += z.vy * dt;
        if (z.y <= fl) { z.y = fl; z.vy = 0; }
      } else { z.y = fl; z.vy = 0; }
      // 끼임 감지: 3초 동안 거의 못 움직였으면 경고, 두 번 연속이면 플레이어 근처 다른 곳으로 옮김
      z.chkT -= dt;
      if (z.chkT <= 0) {
        z.chkT = 3;
        const moved = Math.hypot(z.x - z.chkX, z.z - z.chkZ, z.y - z.chkY);
        const busy = hd < T.reach + 1 && Math.abs(dy) < 2;
        z.stuck = !busy && moved < 1.2 ? z.stuck + 1 : 0;
        if (z.stuck >= 2 && !z.boss) {
          const np = this.nearSpawn(alive);
          if (np) { z.x = np[0]; z.z = np[1]; z.y = np[2]; z.vx = z.vz = z.vy = 0; }
          z.stuck = 0;
        }
        z.chkX = z.x; z.chkZ = z.z; z.chkY = z.y;
      }
      if (Math.hypot(z.vx, z.vz) > 0.2) z.yaw = Math.atan2(-z.vx, -z.vz);
      else z.yaw = Math.atan2(-(target.x - z.x), -(target.z - z.z));
      // 공격 (보스는 2층 창문 너머까지 닿음)
      z.cool -= dt;
      let can = hd < T.reach + 0.3 && dy > -1 && dy < 1.6 * z.scale;
      if (can && z.boss) can = !blocked([z.x, z.y + 4.8, z.z], [target.x, target.y + 1.2, target.z], solid);
      if (z.cool <= 0 && can) {
        z.cool = T.cool;
        if (Date.now() - target.spawnAt < SPAWN_PROTECT_MS) continue;
        target.hp -= T.dmg;
        target.link.send({ t: 'hurt' });
        this.broadcast({ t: 'zatk', id: z.id });
        if (target.hp <= 0) {
          target.hp = 0; target.alive = false; target.d++;
          this.broadcast({ t: 'kill', k: z.boss ? 'B' : 'Z', v: target.id, w: 'zombie' });
          this.roster();
          this.afterRaidDeath(target);
          if (this.ended) return;
          const i = alive.indexOf(target); if (i >= 0) alive.splice(i, 1);
          if (!alive.length) return;
        }
      }
    }
  }

  tick(dt) {
    if (this.raid) this.updateRaid(dt);
    const p = [];
    for (const q of this.players.values())
      p.push([q.id, r2(q.x), r2(q.y), r2(q.z), r2(q.yaw), r2(q.pitch), q.c, q.alive ? 1 : 0, Math.max(0, Math.round(q.hp))]);
    const snap = { t: 'snap', p };
    if (this.raid) {
      snap.z = [...this.zombies.values()].map((z) => [z.id, r1(z.x), r1(z.z), r2(z.yaw), z.type, Math.max(0, Math.round(z.hp / z.maxHp * 100)), Math.round(Math.hypot(z.vx, z.vz) * 10) / 10, r2(z.y)]);
      snap.ri = [this.zkills, BOSS_EVERY - this.bossCounter, this.zombies.size];
    }
    this.broadcast(snap);
  }
}
