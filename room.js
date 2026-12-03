// 방장 브라우저에서 돌아가는 게임 서버 로직 (설치 필요 없음)
// 모드: 'tdm' 팀 데스매치 / 'raid' 좀비 레이드(협동)
import { MAPS, isSolid, TDM_MAPS, ZOMBIE_SPAWNS, HALF_X, HALF_Z } from './map.js?v=10';
const MAX_PLAYERS = 12;
const WIN_SCORE = 30;
const RESPAWN_MS = 3000;
const RAID_RESPAWN_MS = 8000;
const SPAWN_PROTECT_MS = 1500;
const RAID_MAP = MAPS.findIndex((m) => m.raid);

const WEAP = {
  rifle:   { body: 25, head: 90,  interval: 100 },
  shotgun: { body: 14, head: 28,  interval: 850, pellets: 8, falloff: true },
  sniper:  { body: 85, head: 200, interval: 1200 },
  pistol:  { body: 20, head: 60,  interval: 180 },
};

const NADES_PER_LIFE = 2, NADE_RADIUS = 7, NADE_MAX_DMG = 120, NADE_ZOMBIE_DMG = 300, NADE_REGEN = 20;
const KILLS_PER_MAP = 10;

// 좀비 설정
const Z_NORMAL = { hp: 100, r: 0.35, reach: 1.5, dmg: 12, cool: 1.0 };
const Z_BOSS = { hp: 1200, r: 0.6, reach: 2.3, dmg: 35, cool: 1.5, speed: 2.7 };
const BOSS_EVERY = 20;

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

// ---------- 좀비 길찾기: 1m 격자 + 플레이어로부터 거리 지도(BFS) ----------
class Nav {
  constructor(solid) {
    this.W = HALF_X * 2; this.H = HALF_Z * 2;
    this.blocked = new Uint8Array(this.W * this.H);
    this.dist = new Int32Array(this.W * this.H);
    this.obs = solid.filter((b) => b[1] < 1.2 && b[4] > 0.35); // 발 높이에 걸리는 장애물
    for (let j = 0; j < this.H; j++) for (let i = 0; i < this.W; i++) {
      const x = -HALF_X + i + 0.5, z = -HALF_Z + j + 0.5;
      for (const b of this.obs) if (x > b[0] - 0.4 && x < b[3] + 0.4 && z > b[2] - 0.4 && z < b[5] + 0.4) { this.blocked[j * this.W + i] = 1; break; }
    }
  }
  cell(x, z) {
    const i = Math.floor(x + HALF_X), j = Math.floor(z + HALF_Z);
    if (i < 0 || j < 0 || i >= this.W || j >= this.H) return -1;
    return j * this.W + i;
  }
  compute(sources) {
    const { W, H, dist, blocked } = this;
    dist.fill(-1);
    const q = new Int32Array(W * H);
    let head = 0, tail = 0;
    for (const [x, z] of sources) {
      const c = this.cell(x, z);
      if (c >= 0 && dist[c] < 0) { dist[c] = 0; q[tail++] = c; }
    }
    while (head < tail) {
      const c = q[head++], i = c % W, j = (c / W) | 0, nd = dist[c] + 1;
      if (i > 0 && !blocked[c - 1] && dist[c - 1] < 0) { dist[c - 1] = nd; q[tail++] = c - 1; }
      if (i < W - 1 && !blocked[c + 1] && dist[c + 1] < 0) { dist[c + 1] = nd; q[tail++] = c + 1; }
      if (j > 0 && !blocked[c - W] && dist[c - W] < 0) { dist[c - W] = nd; q[tail++] = c - W; }
      if (j < H - 1 && !blocked[c + W] && dist[c + W] < 0) { dist[c + W] = nd; q[tail++] = c + W; }
    }
  }
  // 플레이어 쪽으로 가는 다음 칸의 중심 좌표
  next(x, z) {
    const { W, dist, blocked } = this;
    const c = this.cell(x, z);
    if (c < 0 || dist[c] < 0) return null;
    const i = c % W, j = (c / W) | 0;
    let best = dist[c], bi = i, bj = j;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue;
      const ni = i + di, nj = j + dj;
      if (ni < 0 || nj < 0 || ni >= W || nj >= this.H) continue;
      const n = nj * W + ni;
      if (blocked[n] || dist[n] < 0) continue;
      if (di && dj && (blocked[j * W + ni] || blocked[nj * W + i])) continue; // 모서리 끼임 방지
      const dd = dist[n] + (di && dj ? 0.4 : 0);
      if (dd < best) { best = dd; bi = ni; bj = nj; }
    }
    return [-HALF_X + bi + 0.5, -HALF_Z + bj + 0.5];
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
      this.nav = new Nav(SOLIDS[RAID_MAP]);
      this.zSolid = SOLIDS[RAID_MAP].filter((b) => b[1] < 1.8 && b[4] > 0.3);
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
            const chest = [z.x, 1.0 * z.scale, z.z];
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
          if (z && Math.hypot(me.x - z.x, me.z - z.z) < 3.2 + z.r) this.hurtZombie(z, head ? 75 : 55, me, head);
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
    let pts = ZOMBIE_SPAWNS.filter(([x, z]) => alive.every((p) => Math.hypot(p.x - x, p.z - z) > 14));
    if (!pts.length) pts = ZOMBIE_SPAWNS;
    const [sx, sz] = pts[Math.floor(Math.random() * pts.length)];
    const n = this.players.size;
    const runner = !boss && this.zkills > 30 && Math.random() < Math.min(0.3, this.zkills / 400);
    const T = boss ? Z_BOSS : Z_NORMAL;
    const z = {
      id: this.zid++, boss, x: sx + (Math.random() - 0.5), z: sz + (Math.random() - 0.5), yaw: 0, vx: 0, vz: 0,
      hp: boss ? T.hp + 400 * n : T.hp, maxHp: boss ? T.hp + 400 * n : T.hp, r: T.r, scale: boss ? 1.8 : 1,
      speed: boss ? T.speed : runner ? 5.0 : 2.8 + Math.random() * 1.0, cool: 1, T,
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
    if (this.navT <= 0) { this.navT = 0.4; this.nav.compute(alive.map((p) => [p.x, p.z])); }

    const zs = [...this.zombies.values()];
    for (const z of zs) {
      let target = null, best = Infinity;
      for (const p of alive) { const d = Math.hypot(p.x - z.x, p.z - z.z); if (d < best) { best = d; target = p; } }
      let dx = target.x - z.x, dz = target.z - z.z;
      if (best > 2.5) {
        const nx = this.nav.next(z.x, z.z);
        if (nx) { dx = nx[0] - z.x; dz = nx[1] - z.z; }
      }
      const len = Math.hypot(dx, dz) || 1;
      const k = Math.min(1, dt * 8);
      z.vx += ((dx / len) * z.speed - z.vx) * k;
      z.vz += ((dz / len) * z.speed - z.vz) * k;
      if (best < z.r + 0.5) { z.vx *= 0.3; z.vz *= 0.3; } // 붙으면 멈춰서 공격
      // 서로 밀어내기
      for (const o of zs) {
        if (o === z) continue;
        const ox = z.x - o.x, oz = z.z - o.z, od = Math.hypot(ox, oz), min = z.r + o.r;
        if (od > 0.001 && od < min) { const push = (min - od) / od * 0.5; z.x += ox * push; z.z += oz * push; }
      }
      z.x += z.vx * dt; z.z += z.vz * dt;
      // 벽 충돌
      for (const b of this.zSolid) {
        const cx = Math.max(b[0], Math.min(z.x, b[3])), cz = Math.max(b[2], Math.min(z.z, b[5]));
        const ex = z.x - cx, ez = z.z - cz, ed = Math.hypot(ex, ez);
        if (ed < z.r) {
          if (ed > 1e-4) { z.x = cx + ex / ed * z.r; z.z = cz + ez / ed * z.r; }
          else { z.x += z.vx > 0 ? -z.r : z.r; }
        }
      }
      z.x = Math.max(-HALF_X + z.r, Math.min(HALF_X - z.r, z.x));
      z.z = Math.max(-HALF_Z + z.r, Math.min(HALF_Z - z.r, z.z));
      if (Math.hypot(z.vx, z.vz) > 0.2) z.yaw = Math.atan2(-z.vx, -z.vz);
      else z.yaw = Math.atan2(-(target.x - z.x), -(target.z - z.z));
      // 공격
      z.cool -= dt;
      const hd = Math.hypot(target.x - z.x, target.z - z.z);
      if (z.cool <= 0 && hd < z.T.reach && target.y < 1.6 * z.scale) {
        z.cool = z.T.cool;
        if (Date.now() - target.spawnAt < SPAWN_PROTECT_MS) continue;
        target.hp -= z.T.dmg;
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
      snap.z = [...this.zombies.values()].map((z) => [z.id, r1(z.x), r1(z.z), r2(z.yaw), z.boss ? 1 : 0, Math.max(0, Math.round(z.hp / z.maxHp * 100)), Math.round(Math.hypot(z.vx, z.vz) * 10) / 10]);
      snap.ri = [this.zkills, BOSS_EVERY - this.bossCounter, this.zombies.size];
    }
    this.broadcast(snap);
  }
}
