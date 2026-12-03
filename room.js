// 방장 브라우저에서 돌아가는 게임 서버 로직 (설치 필요 없음)
import { MAPS, isSolid } from './map.js?v=9';
const MAX_PLAYERS = 12;
const WIN_SCORE = 30;
const RESPAWN_MS = 3000;
const SPAWN_PROTECT_MS = 1500;

const WEAP = {
  rifle: { body: 25, head: 90, interval: 100 },
  sniper: { body: 85, head: 200, interval: 1200 },
  pistol: { body: 20, head: 60, interval: 180 },
};

const NADES_PER_LIFE = 2, NADE_RADIUS = 7, NADE_MAX_DMG = 120;

// 벽 뒤에 숨으면 수류탄 피해를 안 받도록 시야 검사용 상자 목록
const SOLIDS = MAPS.map((M) => M.boxes.filter((b) => isSolid(b[6])).map(([x, y, z, w, h, d]) => [x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2]));
const KILLS_PER_MAP = 10;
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

const num = (v, lo, hi) => (typeof v === 'number' && isFinite(v) ? Math.max(lo, Math.min(hi, v)) : 0);
const vec = (a) => (Array.isArray(a) && a.length === 3 ? a.map((v) => num(v, -500, 500)) : null);
const r2 = (v) => Math.round(v * 100) / 100;

export class Room {
  constructor(code) {
    this.code = code;
    this.players = new Map();
    this.scores = { red: 0, blue: 0 };
    this.ended = false;
    this.mapIndex = 0;
    this.nextId = 1;
    this.timer = setInterval(() => this.snapshot(), 50);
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
      hp: 100, alive: false, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, c: 0,
      lastShot: 0, pending: 0, spawnAt: 0, nadesLeft: NADES_PER_LIFE, nades: new Map(),
    };
    this.players.set(me.id, me);
    link.send({ t: 'welcome', id: me.id, code: this.code, team: me.team, win: WIN_SCORE, map: this.mapIndex });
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
        me.lastShot = now; me.pending = 1;
        const o = vec(m.o), e = vec(m.e);
        if (o && e) this.broadcast({ t: 'shot', id: me.id, o, e, w: m.w }, me);
        break;
      }
      case 'hit': {
        const now = Date.now();
        if (!me.alive || this.ended) break;
        if (me.pending <= 0 || now - me.lastShot > 600) break;
        me.pending--;
        const v = this.players.get(String(m.id));
        const W = WEAP[m.w];
        if (!v || !W || !v.alive || v.team === me.team) break;
        if (now - v.spawnAt < SPAWN_PROTECT_MS) break;
        const head = m.part === 'head';
        v.hp -= head ? W.head : W.body;
        v.link.send({ t: 'hurt' });
        if (v.hp <= 0) this.kill(me, v, m.w, head);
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
        const now = Date.now();
        for (const v of this.players.values()) {
          if (!v.alive || (v !== me && v.team === me.team)) continue;
          if (now - v.spawnAt < SPAWN_PROTECT_MS) continue;
          const chest = [v.x, v.y + 1.0, v.z], head = [v.x, v.y + 1.6, v.z];
          const d = Math.hypot(chest[0] - p[0], chest[1] - p[1], chest[2] - p[2]);
          if (d >= NADE_RADIUS) continue;
          const lift = [p[0], p[1] + 0.15, p[2]];
          if (blocked(lift, chest, SOLIDS[this.mapIndex]) && blocked(lift, head, SOLIDS[this.mapIndex])) continue;
          v.hp -= Math.round(NADE_MAX_DMG * (1 - d / NADE_RADIUS));
          v.link.send({ t: 'hurt' });
          if (v.hp <= 0) this.kill(me, v, 'nade', false);
        }
        break;
      }
      case 'stab': {
        const now = Date.now();
        if (!me.alive || this.ended || now - (me.lastStab || 0) < 400) break;
        me.lastStab = now;
        const v = this.players.get(String(m.id));
        if (!v || !v.alive || v.team === me.team || now - v.spawnAt < SPAWN_PROTECT_MS) break;
        const dx = me.x - v.x, dz = me.z - v.z;
        if (Math.hypot(dx, me.y - v.y, dz) > 3.2) break; // 너무 멀면 무효
        // 등 뒤에서 찌르면 한 방
        const back = (-Math.sin(v.yaw) * dx + -Math.cos(v.yaw) * dz) / (Math.hypot(dx, dz) || 1) < -0.3;
        const head = m.part === 'head';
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
    let r = 0, b = 0;
    for (const p of this.players.values()) p.team === 'red' ? r++ : b++;
    return r <= b ? 'red' : 'blue';
  }
  respawn(p) {
    const s = {
      x: p.team === 'red' ? -50 : 50, y: 0, z: Math.random() * 44 - 22,
      yaw: p.team === 'red' ? -Math.PI / 2 : Math.PI / 2,
    };
    Object.assign(p, { x: s.x, y: 0, z: s.z, yaw: s.yaw, pitch: 0, hp: 100, alive: true, spawnAt: Date.now(), nadesLeft: NADES_PER_LIFE });
    p.link.send({ t: 'spawn', ...s });
  }
  kill(k, v, w, head) {
    v.hp = 0; v.alive = false; v.d++;
    if (k !== v) { k.k++; this.scores[k.team]++; } // 자기 수류탄에 죽으면 점수 없음
    this.broadcast({ t: 'kill', k: k.id, v: v.id, w, head });
    this.roster();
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
      const next = Math.min(MAPS.length - 1, Math.floor(Math.max(this.scores.red, this.scores.blue) / KILLS_PER_MAP));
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
  snapshot() {
    const p = [];
    for (const q of this.players.values())
      p.push([q.id, r2(q.x), r2(q.y), r2(q.z), r2(q.yaw), r2(q.pitch), q.c, q.alive ? 1 : 0, Math.max(0, q.hp)]);
    this.broadcast({ t: 'snap', p });
  }
}
