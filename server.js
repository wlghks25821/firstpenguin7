// FIRST PENGUIN 7 - 게임 서버 (정적 파일 + 실시간 멀티플레이)
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;
const MAX_PLAYERS = 12;
const WIN_SCORE = 30;
const RESPAWN_MS = 3000;
const SPAWN_PROTECT_MS = 1500;

// 무기 데미지 (서버가 최종 판정)
const WEAP = {
  rifle: { body: 25, head: 90, interval: 100 },
  pistol: { body: 20, head: 60, interval: 180 },
};

// ---------- 정적 파일 ----------
const PUBLIC = path.join(__dirname, 'public');
const VENDOR = path.join(__dirname, 'node_modules', 'three', 'build');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

const server = http.createServer((req, res) => {
  let url;
  try { url = decodeURIComponent(req.url.split('?')[0]); } catch { url = '/'; }
  if (url === '/') url = '/index.html';
  let base, rel;
  if (url.startsWith('/vendor/')) { base = VENDOR; rel = url.slice(8); }
  else { base = PUBLIC; rel = url.slice(1); }
  const file = path.normalize(path.join(base, rel));
  if (!file.startsWith(base)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
});

// ---------- 방 관리 ----------
const rooms = new Map();
let nextId = 1;

function genCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code;
  do {
    code = '';
    for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  } while (rooms.has(code));
  return code;
}

const send = (ws, obj) => { if (ws.readyState === 1) ws.send(JSON.stringify(obj)); };
function broadcast(room, obj, except) {
  const s = JSON.stringify(obj);
  for (const p of room.players.values()) if (p !== except && p.ws.readyState === 1) p.ws.send(s);
}
function roster(room) {
  broadcast(room, {
    t: 'roster',
    players: [...room.players.values()].map(p => ({ id: p.id, name: p.name, team: p.team, k: p.k, d: p.d })),
    scores: room.scores,
  });
}
function pickTeam(room) {
  let r = 0, b = 0;
  for (const p of room.players.values()) p.team === 'red' ? r++ : b++;
  return r <= b ? 'red' : 'blue';
}
function spawnPoint(team) {
  return {
    x: team === 'red' ? -50 : 50,
    y: 0,
    z: Math.random() * 44 - 22,
    yaw: team === 'red' ? -Math.PI / 2 : Math.PI / 2,
  };
}
function respawn(room, p) {
  const s = spawnPoint(p.team);
  Object.assign(p, { x: s.x, y: 0, z: s.z, yaw: s.yaw, pitch: 0, hp: 100, alive: true, spawnAt: Date.now() });
  send(p.ws, { t: 'spawn', ...s });
}
function kill(room, k, v, w, head) {
  v.hp = 0; v.alive = false; v.d++; k.k++;
  room.scores[k.team]++;
  broadcast(room, { t: 'kill', k: k.id, v: v.id, w, head });
  roster(room);
  if (room.scores[k.team] >= WIN_SCORE && !room.ended) {
    room.ended = true;
    broadcast(room, { t: 'round', state: 'end', winner: k.team });
    setTimeout(() => {
      if (!rooms.has(room.code)) return;
      room.scores = { red: 0, blue: 0 };
      room.ended = false;
      for (const p of room.players.values()) { p.k = 0; p.d = 0; respawn(room, p); }
      roster(room);
      broadcast(room, { t: 'round', state: 'start' });
    }, 8000);
  } else {
    setTimeout(() => {
      if (room.players.get(v.id) === v && !v.alive && !room.ended) respawn(room, v);
    }, RESPAWN_MS);
  }
}

const num = (v, lo, hi) => (typeof v === 'number' && isFinite(v) ? Math.max(lo, Math.min(hi, v)) : 0);
const vec = (a) => (Array.isArray(a) && a.length === 3 ? a.map(v => num(v, -500, 500)) : null);

// ---------- 웹소켓 ----------
const wss = new WebSocketServer({ server, maxPayload: 4096 });

wss.on('connection', (ws) => {
  let me = null, room = null;
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });

  ws.on('message', (raw) => {
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;

    if (!me) {
      if (m.t !== 'create' && m.t !== 'join') return;
      const name = String(m.name || '').trim().slice(0, 12) || '병사';
      if (m.t === 'create') {
        const code = genCode();
        room = { code, players: new Map(), scores: { red: 0, blue: 0 }, ended: false };
        rooms.set(code, room);
      } else {
        room = rooms.get(String(m.code || '').toUpperCase().trim());
        if (!room) { room = null; return send(ws, { t: 'error', msg: '방을 찾을 수 없어요. 초대코드를 확인하세요.' }); }
        if (room.players.size >= MAX_PLAYERS) { room = null; return send(ws, { t: 'error', msg: '방이 꽉 찼어요 (최대 12명).' }); }
      }
      me = {
        id: String(nextId++), ws, name, team: pickTeam(room), k: 0, d: 0,
        hp: 100, alive: false, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, c: 0,
        lastShot: 0, pending: 0, spawnAt: 0,
      };
      room.players.set(me.id, me);
      send(ws, { t: 'welcome', id: me.id, code: room.code, team: me.team, win: WIN_SCORE });
      respawn(room, me);
      roster(room);
      broadcast(room, { t: 'chat', sys: true, msg: `${name} 님이 입장했어요` });
      return;
    }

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
        if (!W || !me.alive || room.ended) break;
        const now = Date.now();
        if (now - me.lastShot < W.interval * 0.7) break;
        me.lastShot = now; me.pending = 1;
        const o = vec(m.o), e = vec(m.e);
        if (o && e) broadcast(room, { t: 'shot', id: me.id, o, e, w: m.w }, me);
        break;
      }
      case 'hit': {
        const now = Date.now();
        if (!me.alive || room.ended) break;
        if (me.pending <= 0 || now - me.lastShot > 600) break;
        me.pending--;
        const v = room.players.get(String(m.id));
        const W = WEAP[m.w];
        if (!v || !W || !v.alive || v.team === me.team) break;
        if (now - v.spawnAt < SPAWN_PROTECT_MS) break;
        const head = m.part === 'head';
        v.hp -= head ? W.head : W.body;
        send(v.ws, { t: 'hurt', from: [me.x, me.z] });
        if (v.hp <= 0) kill(room, me, v, m.w, head);
        break;
      }
      case 'chat': {
        const msg = String(m.msg || '').trim().slice(0, 100);
        if (msg) broadcast(room, { t: 'chat', name: me.name, team: me.team, msg });
        break;
      }
    }
  });

  ws.on('close', () => {
    if (!me || !room) return;
    room.players.delete(me.id);
    if (room.players.size === 0) rooms.delete(room.code);
    else {
      roster(room);
      broadcast(room, { t: 'chat', sys: true, msg: `${me.name} 님이 나갔어요` });
    }
  });
});

// 20Hz 위치 동기화
const r2 = (v) => Math.round(v * 100) / 100;
setInterval(() => {
  for (const room of rooms.values()) {
    const p = [];
    for (const q of room.players.values())
      p.push([q.id, r2(q.x), r2(q.y), r2(q.z), r2(q.yaw), r2(q.pitch), q.c, q.alive ? 1 : 0, Math.max(0, q.hp)]);
    broadcast(room, { t: 'snap', p });
  }
}, 50);

// 끊긴 연결 정리
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.isAlive) { ws.terminate(); continue; }
    ws.isAlive = false;
    ws.ping();
  }
}, 30000);

server.listen(PORT, () => console.log(`FIRST PENGUIN 7 서버 실행 중: http://localhost:${PORT}`));
