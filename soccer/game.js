// PIXEL KICK - 6v6 pixel soccer. Host-authoritative online play over PeerJS.
'use strict';
(() => {
const $ = (id) => document.getElementById(id);
const VERSION = 'v3';                          // shown on the menu; bump on every release
const VW = 400, VH = 225;                       // internal pixel resolution
const FW = 1100, FH = 700;                      // field size (world units)
const GH = 96, GD = 24, CB = 26;                // goal mouth width, depth, crossbar height
const Y1 = FH / 2 - GH / 2, Y2 = FH / 2 + GH / 2;
const PBD = 150, PBW = 330, SBD = 50, SBW = 160;
const GRAV = 400, FRIC = 1.1;
const N = 11;                                   // players per team
const DT = 1 / 60;

const TEAMS = [
  { ab: 'TGR', c1: '#f2c230', c2: '#1d1d1d', sh: '#1d1d1d', sock: '#f2c230', gk: '#38b6e0', ind: '#4fe3ff',
    names: ['HAN', 'LEE', 'SEO', 'PARK', 'CHOI', 'JUNG', 'KANG', 'YOON', 'LIM', 'JIN', 'MIN'] },
  { ab: 'RVR', c1: '#e03a3a', c2: '#f4f4f4', sh: '#f4f4f4', sock: '#e03a3a', gk: '#7d4be0', ind: '#ff5a5a',
    names: ['OMAR', 'ALEX', 'IVAN', 'BEN', 'NICO', 'DAVID', 'MARCO', 'TOMAS', 'HUGO', 'LEO', 'LUCA'] },
];
const ROLES = ['gk', 'df', 'df', 'df', 'df', 'mf', 'mf', 'mf', 'mf', 'fw', 'fw'];
const BASE = [[.035, .5], [.2, .14], [.16, .38], [.16, .62], [.2, .86], [.34, .14], [.31, .4], [.31, .6], [.34, .86], [.45, .4], [.45, .6]];
const NUMS = [1, 3, 4, 5, 2, 11, 8, 6, 7, 9, 10];
const KO = 10, KO2 = 9;                         // kickoff taker and his partner
const SKIN = ['#f1c27d', '#c68642', '#e0ac69', '#8d5524', '#f1c27d', '#ffdbac'];
const HAIR = ['#2b1a0e', '#111', '#5a3a1a', '#111', '#c9a14a', '#3b2412'];
const DIFF = {
  easy: { tk: .7, save: .55, spd: .88, react: .5, err: 1.6 },
  normal: { tk: 1.4, save: .76, spd: 1, react: .32, err: 1 },
  hard: { tk: 2.3, save: .86, spd: 1.07, react: .2, err: .6 },
};
const B = { U: 1, D: 2, L: 4, R: 8, SHOOT: 16, PASS: 32, LOB: 64, THRU: 128, SPR: 256, SKL: 512, C: 1024, FIN: 2048 };
const KEYMAP = { ArrowUp: B.U, ArrowDown: B.D, ArrowLeft: B.L, ArrowRight: B.R, KeyD: B.SHOOT, KeyS: B.PASS, KeyA: B.LOB,
  KeyW: B.THRU, KeyE: B.SPR, KeyQ: B.SKL, KeyC: B.C, KeyZ: B.FIN };

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rnd = Math.random;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
const atkDir = (t) => t === 0 ? 1 : -1;
const segDist = (o, a, b) => {
  const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy || 1;
  const u = clamp(((o.x - a.x) * dx + (o.y - a.y) * dy) / l, 0, 1);
  return Math.hypot(a.x + dx * u - o.x, a.y + dy * u - o.y);
};
const inBox = (o, t) => (t === 0 ? o.x < PBD : o.x > FW - PBD) && Math.abs(o.y - FH / 2) < PBW / 2;

// ---------------------------------------------------------------- state
let G = null;          // authoritative game (solo / host / demo)
let V = null;          // guest view model
let role = 'demo';     // demo | solo | host | guest
let paused = false;
let keys = 0, latch = 0;      // latch: keys pressed since the last step (so quick taps are never lost)
let cfg = { min: 5, diff: 'normal' };
const cam = { x: FW / 2 - VW / 2, y: FH / 2 - VH / 2 };
let parts = [];

function newGame(mode, opts) {
  const g = {
    mode, min: opts.min, dur: opts.min * 60, diff: opts.diff, players: [],
    ball: { x: FW / 2, y: FH / 2, z: 0, vx: 0, vy: 0, vz: 0, curve: 0, owner: null, lastTeam: 0, lastKicker: null, receiver: null },
    score: [0, 0], time: 0, state: 'kickoff', sp: null, goalT: 0, concede: 0,
    ctrl: mode === 'solo' ? [KO, -1] : mode === 'host' ? [KO, KO] : [-1, -1],
    bits: [0, 0], prev: [0, 0], chg: [0, 0], chgKey: [0, 0], buf: [null, null], aim: [-1, -1], stam: [1, 1], req: [null, null],
    help: [false, false], gkRush: [false, false], chaser: [null, null], autoSw: [0, 0], ev: [],
  };
  for (let t = 0; t < 2; t++) for (let i = 0; i < N; i++) {
    g.players.push({ team: t, idx: i, role: ROLES[i], name: TEAMS[t].names[i], num: NUMS[i], skin: SKIN[(i + t * 3) % 6], hair: HAIR[(i * 2 + t) % 6],
      x: 0, y: 0, vx: 0, vy: 0, dvx: 0, dvy: 0, f: t === 0 ? 0 : Math.PI, kickCd: 0, tackleCd: 0, stun: 0, slide: 0, sd: 0, slideHit: false,
      skill: 0, skillCd: 0, dive: 0, hold: 0, trap: 0, aiT: rnd() * .3, tk: 0, saveRoll: false, anim: 0, spd: 0 });
  }
  G = g;
  kickoff(0);
  return g;
}
const P = (t, i) => G.players[t * N + i];
const diffFor = (t) => (G.mode === 'solo' && t === 1) ? DIFF[G.diff] : DIFF.normal;
const humanOf = (t) => G.ctrl[t] >= 0 ? P(t, G.ctrl[t]) : null;

function emit(type, arg) {
  const e = arg === undefined ? [type] : [type, arg];
  G.ev.push(e);
  handleEv(e);
}

function formPos(p, attacking) {
  const t = p.team, b = BASE[p.idx], ball = G.ball;
  const bx0 = t === 0 ? ball.x : FW - ball.x;
  let x = b[0] * FW + (attacking ? FW * .17 : 0) + (bx0 - FW * .5) * .45;
  if (attacking && p.role === 'fw') x = Math.max(x, Math.min(FW * .84, bx0 + 90));
  if (!attacking && p.role !== 'fw') x = Math.min(x, bx0 - 20);
  x = clamp(x, 40, FW - 60);
  let y = b[1] * FH + (ball.y - FH / 2) * .35;
  y = clamp(y, 25, FH - 25);
  return [t === 0 ? x : FW - x, y];
}

function placeFormation(kickTeam) {
  for (const p of G.players) {
    const b = BASE[p.idx];
    let x = b[0] * FW, y = b[1] * FH;
    if (p.role === 'fw' && p.team !== kickTeam) x = FW * .4;
    if (p.team === kickTeam && p.idx === KO) { x = FW / 2 - 8; y = FH / 2; }
    if (p.team === kickTeam && p.idx === KO2) { x = FW / 2 - 30; y = FH / 2 - 45; }
    p.x = p.team === 0 ? x : FW - x; p.y = y;
    p.vx = p.vy = p.dvx = p.dvy = 0; p.stun = p.slide = p.dive = 0;
    p.f = p.team === 0 ? 0 : Math.PI;
  }
}

function kickoff(team) {
  placeFormation(team);
  setPiece(team, 'kickoff', FW / 2, FH / 2);
}

function setPiece(team, kind, x, y) {
  const g = G, ball = g.ball;
  g.state = 'setpiece';
  ball.owner = null; ball.receiver = null;
  ball.x = x; ball.y = y; ball.z = 0; ball.vx = ball.vy = ball.vz = 0; ball.curve = 0;
  let taker;
  if (kind === 'gk') taker = P(team, 0);
  else if (kind === 'kickoff') taker = P(team, KO);
  else {
    let bd = 1e9;
    for (let i = 1; i < N; i++) { const p = P(team, i), d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; taker = p; } }
  }
  const ang = Math.atan2(FH / 2 - y, (kind === 'kickoff' ? FW / 2 + atkDir(team) * 100 : FW / 2) - x);
  taker.f = kind === 'gk' ? (team === 0 ? 0 : Math.PI) : ang;
  taker.x = x - Math.cos(taker.f) * 7; taker.y = y - Math.sin(taker.f) * 7 * .8;
  taker.vx = taker.vy = 0; taker.stun = 0; taker.slide = 0;
  setOwner(taker);
  g.sp = { team, kind, taker, t: 0 };
  const label = { kickoff: 'KICK OFF', throw: '스로인', corner: '코너킥', gk: '골킥' }[kind];
  if (kind !== 'kickoff' || g.time > 0 || g.score[0] + g.score[1] > 0 || g.mode !== 'demo') emit('b', label);
  emit('w');
}

function setOwner(p) {
  const ball = G.ball;
  const inSpd = Math.hypot(ball.vx, ball.vy);
  if (G.state === 'play' && inSpd > 70 && p.role !== 'gk') {   // first touch: cushion the ball in
    p.trap = .2; p.f = Math.atan2(ball.y - p.y, ball.x - p.x);
    p.vx *= .4; p.vy *= .4;
    emit('tr', [Math.round(ball.x), Math.round(ball.y), inSpd > 260 ? 1 : 0]);
  }
  ball.owner = p; ball.receiver = null; ball.lastTeam = p.team; ball.lastKicker = p;
  ball.vz = 0; ball.z = 0; ball.curve = 0; p.hold = 0;
  if (p.role !== 'gk' && G.ctrl[p.team] >= 0 && G.ctrl[p.team] !== p.idx) setCtrl(p.team, p.idx);
}

function setCtrl(t, idx) {
  if (G.ctrl[t] === idx) return;
  G.ctrl[t] = idx; G.chg[t] = 0; G.chgKey[t] = 0;
}

// ---------------------------------------------------------------- kicking
function kick(p, vx, vy, vz, curve = 0) {
  const g = G, ball = g.ball;
  ball.owner = null;
  ball.vx = vx; ball.vy = vy; ball.vz = vz; ball.curve = curve;
  if (vz > 0) ball.z = Math.max(ball.z, 1);
  ball.lastTeam = p.team; ball.lastKicker = p;
  p.kickCd = .3;
  if (g.state === 'setpiece') { g.state = 'play'; g.sp = null; }
  const s = Math.hypot(vx, vy);
  emit('k', s > 380 ? 2 : 1);
  dust(ball.x, ball.y, s > 380 ? 8 : 4);
}

function kickTo(p, tx, ty, kind, err = 1, mul = 1) {
  const ball = G.ball;
  let dx = tx - ball.x, dy = ty - ball.y, d = Math.hypot(dx, dy) || 1;
  const e = gauss() * d * .025 * err;
  tx += -dy / d * e; ty += dx / d * e;
  dx = tx - ball.x; dy = ty - ball.y; d = Math.hypot(dx, dy) || 1;
  if (kind === 'lob') {
    const T = .5 + d / 700;
    kick(p, dx / T * .82, dy / T * .82, GRAV * T / 2);
  } else {
    const s = clamp((d * FRIC + 60) * mul, 110, 480);
    kick(p, dx / d * s, dy / d * s, 0);
  }
}

function pickMate(p, dx, dy, want = 0) {
  if (!dx && !dy) { dx = Math.cos(p.f); dy = Math.sin(p.f); }
  let best = null, bs = -1e9;
  for (let i = 1; i < N; i++) {
    const m = P(p.team, i); if (m === p) continue;
    const vx = m.x - p.x, vy = m.y - p.y, d = Math.hypot(vx, vy); if (d < 15) continue;
    const c = (vx * dx + vy * dy) / d;
    const s = c * 3 - (want ? Math.abs(d - want) / 220 : d / 300);
    if (s > bs) { bs = s; best = m; }
  }
  return best;
}

function passTo(p, m, kind, err = 1, pw = .45) {
  const g = G;
  let tx = m.x + m.vx * .35, ty = m.y + m.vy * .35;
  if (kind === 'through') { const lead = 40 + pw * 110; tx = m.x + atkDir(p.team) * lead + m.vx * .4; ty = m.y + m.vy * .5; }
  tx = clamp(tx, 8, FW - 8); ty = clamp(ty, 10, FH - 10);
  const mul = .8 + pw * .45;                       // weak tap = soft pass, full gauge = driven pass
  if (kind === 'lob') kickTo(p, tx, ty, 'lob', err); else kickTo(p, tx, ty, 'ground', err, mul);
  g.ball.receiver = m;
  if (g.ctrl[p.team] === p.idx && m.role !== 'gk') setCtrl(p.team, m.idx);
}

function pass(p, dx, dy, kind, pw = .45, aim = -1) {
  const m = aim > 0 ? P(p.team, aim) : pickMate(p, dx, dy, 50 + pw * 380);
  if (!m) { const a = dx || dy ? Math.atan2(dy, dx) : p.f; const s = 160 + pw * 260; kick(p, Math.cos(a) * s, Math.sin(a) * s, 0); return; }
  passTo(p, m, kind, .6, pw);
}

function lobPass(p, dx, dy, pw, aim = -1) {
  if (aim > 0) { passTo(p, P(p.team, aim), 'lob', .8); return; }
  const m = pickMate(p, dx, dy, 120 + pw * 380);
  const a = dx || dy ? Math.atan2(dy, dx) : p.f;
  if (m && (pw < .85 || Math.abs(Math.atan2(m.y - p.y, m.x - p.x) - a) < 1)) { passTo(p, m, 'lob', .8); return; }
  const d = 140 + pw * 280;
  kickTo(p, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, 'lob', .5);
}

function clearBall(p) {
  const a = atkDir(p.team);
  kickTo(p, clamp(p.x + a * 320, 30, FW - 30), FH / 2 + gauss() * 160, 'lob', 1.5);
}

function shoot(p, power, aimY, finesse, err = 1) {
  const ball = G.ball, dir = atkDir(p.team);
  const gx = p.team === 0 ? FW + 4 : -4;
  const d = Math.hypot(gx - ball.x, FH / 2 - ball.y);
  let ty = aimY ? FH / 2 + aimY * GH * .36 : FH / 2 + (ball.y < FH / 2 ? 1 : -1) * GH * .26;
  const e = (d / 500) * (finesse ? 15 : 28) * (power > .9 ? power * 1.6 : .7) * err;
  ty += gauss() * e;
  const spd = finesse ? 300 + power * 130 : 330 + power * 270;
  const T = d / spd;
  let vz = finesse ? 40 + power * 70 : 25 + power * 120;
  if (power > .93) vz += rnd() * 110;
  let curve = 0, aimYW = ty;
  if (finesse) { curve = (ty < FH / 2 ? 1 : -1) * 120 * dir; aimYW = ty - curve * .5 * T * T * dir; }
  const dx = gx - ball.x, dy = aimYW - ball.y, l = Math.hypot(dx, dy) || 1;
  kick(p, dx / l * spd, dy / l * spd, vz, curve);
  ball.receiver = null;
}

function knock(p, dx, dy) {
  const ball = G.ball;
  ball.owner = null;
  ball.vx = dx * 230 + p.vx * .3; ball.vy = dy * 230 + p.vy * .3; ball.vz = 0;
  ball.receiver = p; p.kickCd = .18; p.f = Math.atan2(dy, dx);
  emit('k', 0);
}

function standTackle(p) {
  const ball = G.ball;
  if (p.tackleCd > 0 || p.stun > 0 || p.slide > 0) return;
  p.tackleCd = .8; p.tk = .25;
  const o = ball.owner, tgt = o || ball;
  const ang = Math.atan2(tgt.y - p.y, tgt.x - p.x);
  p.f = ang; p.vx += Math.cos(ang) * 90; p.vy += Math.sin(ang) * 90;
  if (!o) { if (dist(p, ball) < 16 && ball.z < 10) setOwner(p); return; }
  if (o.team === p.team || o.role === 'gk') return;
  if (dist(p, o) > 17) { p.stun = .2; return; }
  const behind = Math.cos(o.f) * (p.x - o.x) + Math.sin(o.f) * (p.y - o.y) < 0;
  const ch = .62 - (o.skill > 0 ? .55 : 0) - (behind ? .22 : 0);
  if (rnd() < ch) {
    ball.owner = null;
    const a = ang + gauss() * .8;
    ball.vx = Math.cos(a) * 110; ball.vy = Math.sin(a) * 110;
    o.stun = .45; o.kickCd = .5; p.kickCd = 0; ball.lastTeam = p.team;
    emit('t'); dust(ball.x, ball.y, 6);
  } else p.stun = .3;
}

function slide(p) {
  if (p.slide > 0 || p.stun > 0 || p.tackleCd > 0) return;
  p.slide = .45; p.sd = p.f; p.slideHit = false; p.tackleCd = 1;
  emit('t'); dust(p.x, p.y, 5);
}

function poke(p) {
  const ball = G.ball, o = ball.owner; if (!o) return;
  ball.owner = null; o.kickCd = .4; o.stun = .2;
  const a = Math.atan2(p.y - o.y, p.x - o.x) + gauss();
  ball.vx = Math.cos(a) * 80; ball.vy = Math.sin(a) * 80; ball.lastTeam = p.team;
  emit('t');
}

// ---------------------------------------------------------------- human control
function human(t, dt) {
  const g = G, ball = g.ball, b = g.bits[t], pb = g.prev[t];
  const pr = (x) => (b & x) && !(pb & x), rl = (x) => !(b & x) && (pb & x), hd = (x) => b & x;
  let p = P(t, g.ctrl[t]);
  let dx = (hd(B.R) ? 1 : 0) - (hd(B.L) ? 1 : 0), dy = (hd(B.D) ? 1 : 0) - (hd(B.U) ? 1 : 0);
  const dl = Math.hypot(dx, dy); if (dl) { dx /= dl; dy /= dl; }
  const own = ball.owner, mine = own === p, teamHas = own && own.team === t, oppHas = own && own.team !== t;
  const sp = g.state === 'setpiece' && g.sp && g.sp.taker === p;
  g.help[t] = !teamHas && !!hd(B.SKL);
  g.gkRush[t] = !teamHas && !!hd(B.THRU);
  if (g.state === 'goal' || g.state === 'end') { p.dvx = p.dvy = 0; return; }

  // a kick released while the pass was still travelling fires on the first touch (one-touch play)
  if (g.buf[t]) { g.buf[t].t -= dt; if (g.buf[t].t <= 0 || (own && !mine)) g.buf[t] = null; }
  if (mine && g.buf[t]) { const bf = g.buf[t]; g.buf[t] = null; g.aim[t] = -1; doKick(p, bf.k, bf.pw, bf.dx, bf.dy, sp, bf.aim); return; }
  const near = !own && dist(p, ball) < 20 && ball.z < 26 && p.kickCd <= 0;
  const incoming = !own && ball.receiver === p;
  const canCharge = mine || near || incoming;
  if (canCharge) for (const k of KICKS) if (pr(k)) { g.chg[t] = 0; g.chgKey[t] = k; }
  const ck = g.chgKey[t];
  if (ck && !canCharge && !hd(ck)) { g.chgKey[t] = 0; g.chg[t] = 0; }
  if (ck && hd(ck)) g.chg[t] = Math.min(1, g.chg[t] + dt * 1.8);
  const isPass = ck === B.PASS || ck === B.THRU || ck === B.LOB;
  if (isPass && canCharge && (hd(ck) || rl(ck))) {
    // cursor follows the arrow keys while held; the released frame keeps the last target unless a direction is still pressed
    const a = aimFor(p, ck, Math.max(.12, g.chg[t]), dx, dy);
    if (hd(ck) || dl || g.aim[t] < 0) g.aim[t] = a;
  } else if (!g.buf[t]) g.aim[t] = -1;
  if (ck && rl(ck)) {
    const pw = Math.max(.12, g.chg[t]), aim = isPass ? g.aim[t] : -1; g.chgKey[t] = 0; g.chg[t] = 0;
    if (mine || near) { g.aim[t] = -1; doKick(p, ck, pw, dx, dy, sp, aim); return; }
    if (incoming) g.buf[t] = { k: ck, pw, dx, dy, aim, t: 1.5 };
  }
  if (mine) {
    if (!sp && pr(B.SKL) && p.skillCd <= 0) { p.skill = .4; p.skillCd = 1.6; emit('s'); }
    if (!sp && pr(B.C) && dl) { knock(p, dx, dy); return; }
  } else if (!near && !incoming && !g.chgKey[t]) {
    if (pr(B.SHOOT) && !teamHas) standTackle(p);
    if (pr(B.LOB) && !teamHas) slide(p);
    if (pr(B.PASS)) {
      if (teamHas) g.req[t] = { k: 'short', t: .7 };
      else { switchPlayer(t); p = P(t, g.ctrl[t]); g.autoSw[t] = 1.2; }
    }
    if (pr(B.THRU) && teamHas) g.req[t] = { k: 'through', t: .7 };
    // auto switch when the controlled defender is far away from play
    g.autoSw[t] -= dt;
    if (!teamHas && g.autoSw[t] <= 0 && dist(p, ball) > 230 && !dl) { switchPlayer(t); p = P(t, g.ctrl[t]); g.autoSw[t] = 1.5; }
  }

  if (p.stun > 0 || p.slide > 0) return;
  if (sp && g.sp.kind === 'kickoff' && dl && g.sp.t > .4) { g.state = 'play'; g.sp = null; }
  else if (sp) { p.dvx = p.dvy = 0; if (dl) { p.f = Math.atan2(dy, dx); } return; }
  const jockey = oppHas && hd(B.C);
  let spd = 88;
  if (hd(B.SPR) && dl && !jockey && g.stam[t] > .03) { spd = 88 + 40 * Math.min(1, .35 + g.stam[t] * 1.5); g.stam[t] = Math.max(0, g.stam[t] - dt * .11); }
  else g.stam[t] = Math.min(1, g.stam[t] + dt * .07);
  if (mine) spd *= p.trap > 0 ? .45 : .92;
  if (p.skill > 0) spd *= 1.35;
  if (jockey) {
    spd = 72;
    if (!dl) { const tx = own.x - atkDir(t) * 12, ty = own.y; const vx = tx - p.x, vy = ty - p.y, l = Math.hypot(vx, vy); if (l > 3) { dx = vx / l; dy = vy / l; } }
    if (dist(p, own) < 12 && own.skill <= 0 && own.role !== 'gk' && rnd() < .9 * dt) poke(p);
  }
  if (dx || dy) { p.dvx = dx * spd; p.dvy = dy * spd; p.f = Math.atan2(dy, dx); }
  else if (ball.receiver === p && !own) receive(p, 110);
  else { p.dvx = p.dvy = 0; }
  if (jockey) p.f = Math.atan2(own.y - p.y, own.x - p.x);
}

const KICKS = [B.SHOOT, B.FIN, B.LOB, B.PASS, B.THRU];
// teammate the pass cursor points at while a pass key is held (-1 = none / open space)
function aimFor(p, k, pw, dx, dy) {
  if (k === B.PASS || k === B.THRU) { const m = pickMate(p, dx, dy, 50 + pw * 380); return m ? m.idx : -1; }
  if (k === B.LOB) {
    const m = pickMate(p, dx, dy, 120 + pw * 380); if (!m) return -1;
    const a = dx || dy ? Math.atan2(dy, dx) : p.f;
    let da = Math.abs(Math.atan2(m.y - p.y, m.x - p.x) - a); if (da > Math.PI) da = Math.PI * 2 - da;
    return pw < .85 || da < 1 ? m.idx : -1;
  }
  return -1;
}
function doKick(p, k, pw, dx, dy, sp, aim = -1) {
  const throwIn = sp && G.sp && G.sp.kind === 'throw';
  if (k === B.PASS) pass(p, dx, dy, 'short', pw, aim);
  else if (k === B.THRU) pass(p, dx, dy, 'through', pw, aim);
  else if (k === B.LOB || throwIn) lobPass(p, dx, dy, pw, aim);
  else shoot(p, pw, dy, k === B.FIN, G.ball.owner === p ? .8 : 1.1);
}

function switchPlayer(t) {
  const ball = G.ball, cur = G.ctrl[t];
  let best = -1, bd = 1e9;
  for (let i = 1; i < N; i++) {
    if (i === cur) continue;
    const p = P(t, i);
    const d = dist(p, ball) + ((p.x - ball.x) * atkDir(t) > 0 ? 40 : 0); // prefer goal-side defenders
    if (d < bd) { bd = d; best = i; }
  }
  if (best > 0) { setCtrl(t, best); emit('sw'); }
}

// ---------------------------------------------------------------- AI
function predictBall(t) {
  const b = G.ball;
  if (b.owner) return { x: b.owner.x + b.owner.vx * t, y: b.owner.y + b.owner.vy * t };
  const k = (1 - Math.exp(-FRIC * t)) / FRIC;
  return { x: clamp(b.x + b.vx * k, -10, FW + 10), y: clamp(b.y + b.vy * k, -10, FH + 10) };
}

function intercept(p, spd) {
  const b = G.ball;
  for (let t = 0; t <= 1.6; t += .05) {
    const q = predictBall(t);
    if (Math.hypot(q.x - p.x, q.y - p.y) <= spd * t + 5) return q;
  }
  return predictBall(1.6);
}
function receive(p, spd) {
  const b = G.ball, q = intercept(p, spd);
  moveTo(p, q.x, q.y, spd);
  const bs = Math.hypot(b.vx, b.vy);
  if (dist(p, b) < 70 && bs > 40) p.f = Math.atan2(b.y - p.y, b.x - p.x);   // open up to the incoming ball
}

function moveTo(p, tx, ty, spd) {
  const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy);
  if (d < 3) { p.dvx = p.dvy = 0; return; }
  const s = Math.min(spd, d * 4);
  p.dvx = dx / d * s; p.dvy = dy / d * s;
  if (d > 6) p.f = Math.atan2(dy, dx);
}

function computeChasers() {
  const g = G, ball = g.ball, tgt = predictBall(.25);
  for (let t = 0; t < 2; t++) {
    const h = humanOf(t);
    let best = null, bd = 1e9;
    for (let i = 1; i < N; i++) {
      const p = P(t, i); if (p === h || p.stun > 0) continue;
      const d = Math.hypot(p.x - tgt.x, p.y - tgt.y);
      if (d < bd) { bd = d; best = p; }
    }
    if (h && dist(h, ball) < bd + 20 && !g.help[t]) best = null;
    g.chaser[t] = best;
  }
}

function ai(p, dt) {
  const g = G, ball = g.ball, t = p.team, D = diffFor(t), own = ball.owner;
  if (p.stun > 0 || p.slide > 0) return;
  if (g.state === 'setpiece' && g.sp && g.sp.taker === p) {
    p.dvx = p.dvy = 0;
    if (g.sp.t > (g.sp.kind === 'kickoff' ? .9 : 1.1)) aiDistribute(p, g.sp.kind);
    return;
  }
  if (p.role === 'gk') return gk(p, dt, D);
  if (g.state === 'goal' || g.state === 'end') {
    const [fx, fy] = formPos(p, false);
    moveTo(p, fx, fy, 50); return;
  }
  if (own === p) return aiCarry(p, dt, D);
  if (ball.receiver === p && !own) { receive(p, 120 * D.spd); return; }
  const teamHas = own && own.team === t;
  let tx, ty, spd = 85 * D.spd;
  if (teamHas) {
    [tx, ty] = formPos(p, true); spd = 95 * D.spd;
  } else if (g.chaser[t] === p && !(own && own.role === 'gk')) {
    const q = own ? { x: own.x - atkDir(t) * 6, y: own.y } : predictBall(.3);
    tx = q.x; ty = q.y; spd = 118 * D.spd;
    if (own && dist(p, own) < 15 && p.tackleCd <= 0 && rnd() < D.tk * dt) standTackle(p);
    else if (own && dist(p, own) < 28 && p.tackleCd <= 0 && rnd() < D.tk * .08 * dt) { p.f = Math.atan2(own.y - p.y, own.x - p.x); slide(p); }
  } else {
    [tx, ty] = formPos(p, false);
    if (own && own.team !== t && p.role !== 'fw') { // mark the nearest attacker to my zone
      let mk = null, md = 110;
      for (let i = 1; i < N; i++) { const o = P(1 - t, i); if (o === own) continue; const d = Math.hypot(o.x - tx, o.y - ty); if (d < md) { md = d; mk = o; } }
      if (mk) { tx = mk.x - atkDir(t) * 18; ty = mk.y + (FH / 2 - mk.y) * .1; }
    }
  }
  moveTo(p, tx, ty, spd);
}

function bestPass(p) {
  const t = p.team, a = atkDir(t);
  let best = null;
  for (let i = 1; i < N; i++) {
    const m = P(t, i); if (m === p) continue;
    const d = dist(p, m); if (d < 45 || d > 380) continue;
    let open = 1e9;
    for (let j = 0; j < N; j++) { const o = P(1 - t, j); open = Math.min(open, segDist(o, p, m), dist(o, m) * 1.2); }
    if (open < 12) continue;
    const gain = (m.x - p.x) * a;
    const s = gain / 150 + Math.min(open, 80) / 40 - d / 400;
    const k = open < 26 ? 'lob' : (gain > 70 && rnd() < .4 ? 'through' : 'short');
    if (!best || s > best.s) best = { m, s, k };
  }
  return best;
}

function aiCarry(p, dt, D) {
  const g = G, t = p.team, a = atkDir(t), gx = t === 0 ? FW : 0;
  const toG = Math.hypot(gx - p.x, FH / 2 - p.y);
  let press = 1e9, presser = null;
  for (let j = 0; j < N; j++) { const o = P(1 - t, j), d = dist(o, p); if (d < press) { press = d; presser = o; } }
  const rq = g.req[t], h = humanOf(t);
  if (rq && h && h !== p) { g.req[t] = null; passTo(p, h, rq.k, .6); return; }
  p.aiT -= dt;
  if (p.aiT <= 0) {
    p.aiT = D.react + rnd() * .35;
    if (toG < 250 && Math.abs(FH / 2 - p.y) < 200 && rnd() < (toG < 160 ? .7 : .3)) {
      shoot(p, .5 + rnd() * .42, [-1, 0, 1][Math.floor(rnd() * 3)], rnd() < .3, D.err * 1.25); return;
    }
    const opt = bestPass(p);
    if (opt && ((press < 36 && opt.s > -.6) || (opt.s > 1.3 && rnd() < .35) || rnd() < .07)) { passTo(p, opt.m, opt.k, D.err); return; }
  }
  let dx = gx - p.x, dy = (FH / 2 - p.y) * .6;
  const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
  if (presser && press < 45) {
    const ox = presser.x - p.x, oy = presser.y - p.y;
    if (ox * dx + oy * dy > 0) { const side = (ox * dy - oy * dx) > 0 ? 1 : -1; dx += -dy * side * 1.2; dy += dx * side * 1.2; }
  }
  if (p.y < 30) dy = Math.abs(dy) + .3; if (p.y > FH - 30) dy = -Math.abs(dy) - .3;
  const m = Math.hypot(dx, dy) || 1;
  const spd = (press > 70 ? 112 : 88) * D.spd;
  p.dvx = dx / m * spd; p.dvy = dy / m * spd; p.f = Math.atan2(p.dvy, p.dvx);
}

function aiDistribute(p, kind) {
  const t = p.team;
  if (kind === 'corner') {
    let best = null, bd = 1e9; const gx = t === 0 ? FW : 0;
    for (let i = 1; i < N; i++) { const m = P(t, i); if (m === p) continue; const d = Math.hypot(m.x - gx, m.y - FH / 2); if (d < bd) { bd = d; best = m; } }
    if (best) { kickTo(p, gx - atkDir(t) * 70, FH / 2 + gauss() * 40, 'lob', 1.2); G.ball.receiver = best; return; }
  }
  const opt = bestPass(p);
  if (opt) { passTo(p, opt.m, kind === 'gk' && dist(p, opt.m) > 200 ? 'lob' : opt.k, .8); return; }
  let best = null, bd = 1e9;
  for (let i = 1; i < N; i++) { const m = P(t, i); if (m === p) continue; const d = dist(p, m); if (d < bd) { bd = d; best = m; } }
  if (best) passTo(p, best, kind === 'gk' ? 'lob' : 'short', 1); else clearBall(p);
}

function gk(p, dt, D) {
  const g = G, ball = g.ball, t = p.team, gx = t === 0 ? 0 : FW, out = t === 0 ? 1 : -1;
  if (ball.owner === p) {
    p.dvx = p.dvy = 0; p.hold += dt;
    if (p.hold > 1.1 && g.state === 'play') aiDistribute(p, 'gk');
    return;
  }
  p.hold = 0;
  const bd = dist(p, ball);
  if (bd > 40) p.saveRoll = false;
  if (g.state !== 'play' && g.state !== 'setpiece') { moveTo(p, gx + out * 14, FH / 2, 60); return; }
  if (!ball.owner && ball.vx * out < -120) {
    const tt = (gx + out * 10 - ball.x) / ball.vx;
    if (tt > 0 && tt < 1.2) {
      const py = ball.y + ball.vy * tt;
      if (py > Y1 - 30 && py < Y2 + 30) { p.dive = .3; moveTo(p, gx + out * 10, clamp(py, Y1 - 8, Y2 + 8), 230 * D.spd); return; }
    }
  }
  if (!ball.owner && inBox(ball, t)) {
    let od = 1e9; for (let j = 1; j < N; j++) od = Math.min(od, dist(P(1 - t, j), ball));
    if (bd < od - 10 || g.gkRush[t]) { moveTo(p, ball.x, ball.y, 130); return; }
  }
  if (ball.owner && ball.owner.team !== t && g.gkRush[t]) { moveTo(p, ball.owner.x, ball.owner.y, 125); return; }
  const dG = Math.hypot(ball.x - gx, ball.y - FH / 2);
  const outD = 14 + Math.max(0, 260 - dG) * .07;
  const ty = clamp(FH / 2 + (ball.y - FH / 2) * .25, Y1 + 6, Y2 - 6);
  moveTo(p, gx + out * outD, ty, 110);
}

// ---------------------------------------------------------------- simulation
function step(dt) {
  const g = G, ball = g.ball;
  if (g.state === 'goal') { g.goalT -= dt; if (g.goalT <= 0) kickoff(g.concede); }
  else if (g.state === 'play' || g.state === 'setpiece') {
    g.time += dt;
    if (g.time >= g.dur && g.mode !== 'demo') endMatch();
  }
  if (g.state === 'setpiece' && g.sp) {
    g.sp.t += dt;
    if (g.sp.t > 7 && g.sp.taker && ball.owner === g.sp.taker) aiDistribute(g.sp.taker, g.sp.kind);
  }
  for (let t = 0; t < 2; t++) {
    if (g.req[t]) { g.req[t].t -= dt; if (g.req[t].t <= 0) g.req[t] = null; }
  }
  for (let t = 0; t < 2; t++) if (g.ctrl[t] >= 0) human(t, dt);
  computeChasers();
  for (const p of g.players) if (g.ctrl[p.team] !== p.idx) ai(p, dt);
  integrate(dt);
  ballStep(dt);
  g.prev[0] = g.bits[0]; g.prev[1] = g.bits[1];
}

function integrate(dt) {
  const g = G, ball = g.ball, ps = g.players;
  for (const p of ps) {
    if (p.slide > 0) {
      p.slide -= dt;
      const s = 175 * (.35 + p.slide / .45);
      p.vx = Math.cos(p.sd) * s; p.vy = Math.sin(p.sd) * s;
      if (!p.slideHit && dist(p, ball) < 12 && ball.z < 8 && (!ball.owner || (ball.owner.team !== p.team && ball.owner.role !== 'gk'))) {
        const o = ball.owner; if (o) { o.stun = .6; o.kickCd = .6; }
        ball.owner = null; p.slideHit = true; p.kickCd = .2;
        const a = p.sd + gauss() * .4;
        ball.vx = Math.cos(a) * 170; ball.vy = Math.sin(a) * 170; ball.lastTeam = p.team;
        emit('t'); dust(ball.x, ball.y, 6);
      }
      if (p.slide <= 0) p.stun = .4;
    } else if (p.stun > 0) {
      p.stun -= dt; p.vx *= .86; p.vy *= .86;
    } else {
      const k = Math.min(1, dt * 9);
      p.vx += (p.dvx - p.vx) * k; p.vy += (p.dvy - p.vy) * k;
    }
    p.x = clamp(p.x + p.vx * dt, -30, FW + 30);
    p.y = clamp(p.y + p.vy * dt, -24, FH + 24);
    p.kickCd -= dt; p.tackleCd -= dt; p.trap -= dt; p.skill -= dt; p.skillCd -= dt; p.dive -= dt; p.tk -= dt;
    p.spd = Math.hypot(p.vx, p.vy);
  }
  for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
    const a = ps[i], b = ps[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    if (d > 0 && d < 9) { const push = (9 - d) / 2, nx = dx / d, ny = dy / d; a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push; }
  }
  if (g.state === 'setpiece' && g.sp) {
    for (const p of ps) {
      if (p.team === g.sp.team) continue;
      const dx = p.x - ball.x, dy = p.y - ball.y, d = Math.hypot(dx, dy) || 1;
      if (d < 50) { p.x = ball.x + dx / d * 50; p.y = ball.y + dy / d * 50; }
    }
  }
}

function ballStep(dt) {
  const g = G, ball = g.ball;
  const px = ball.x;
  if (ball.owner) {
    const o = ball.owner, r = o.spd > 20 ? 8 : 6;
    const fx = o.x + Math.cos(o.f) * r, fy = o.y + Math.sin(o.f) * r * .8;
    if (o.trap > 0) { const k = Math.min(1, dt * 22); ball.x += (fx - ball.x) * k; ball.y += (fy - ball.y) * k; ball.z *= .7; }
    else { ball.x = fx; ball.y = fy; ball.z = 0; }
    ball.vx = o.vx; ball.vy = o.vy; ball.vz = 0;
  } else {
    ball.x += ball.vx * dt; ball.y += ball.vy * dt;
    if (ball.z > 0 || ball.vz !== 0) {
      ball.vz -= GRAV * dt; ball.z += ball.vz * dt;
      if (ball.z <= 0) {
        ball.z = 0;
        if (ball.vz < -60) { ball.vz = -ball.vz * .45; ball.vx *= .8; ball.vy *= .8; } else ball.vz = 0;
      }
    }
    if (ball.z <= 0) { const f = Math.exp(-FRIC * dt); ball.vx *= f; ball.vy *= f; }
    if (ball.curve) {
      const s = Math.hypot(ball.vx, ball.vy) || 1;
      ball.vx += -ball.vy / s * ball.curve * dt; ball.vy += ball.vx / s * ball.curve * dt;
      if (ball.z <= 0) ball.curve *= Math.exp(-3 * dt);
    }
    if (Math.hypot(ball.vx, ball.vy) < 3) { ball.vx = ball.vy = 0; }
    pickup();
  }
  if (g.state === 'goal') {
    // keep the ball inside the net
    if (ball.x < -GD + 3) { ball.x = -GD + 3; ball.vx = 0; }
    if (ball.x > FW + GD - 3) { ball.x = FW + GD - 3; ball.vx = 0; }
    if (ball.x < 0 || ball.x > FW) { ball.y = clamp(ball.y, Y1 + 2, Y2 - 2); ball.z = Math.min(ball.z, CB - 2); }
    return;
  }
  if (g.state !== 'play') return;
  // posts
  for (const [lx, side] of [[0, 0], [FW, 1]]) {
    const crossed = side === 0 ? (px >= 0 && ball.x < 0) : (px <= FW && ball.x > FW);
    if (crossed && ball.z < CB + 2 && (Math.abs(ball.y - Y1) < 4 || Math.abs(ball.y - Y2) < 4)) {
      ball.vx = -ball.vx * .6; ball.vy += gauss() * 60; ball.x = lx + (side === 0 ? 1 : -1); ball.owner = null;
      emit('post');
    }
  }
  if (ball.x < 0 || ball.x > FW) {
    const side = ball.x < 0 ? 0 : 1;           // team defending this goal
    if (ball.y > Y1 && ball.y < Y2 && ball.z < CB) { goal(1 - side); return; }
    if (ball.x < -4 || ball.x > FW + 4) {
      const gx = side === 0 ? 0 : FW;
      if (ball.lastTeam === side) setPiece(1 - side, 'corner', side === 0 ? 2 : FW - 2, ball.y < FH / 2 ? 2 : FH - 2);
      else setPiece(side, 'gk', gx + (side === 0 ? SBD : -SBD), FH / 2);
      return;
    }
  }
  if (ball.y < -4 || ball.y > FH + 4) setPiece(1 - ball.lastTeam, 'throw', clamp(ball.x, 10, FW - 10), ball.y < 0 ? 1 : FH - 1);
}

function pickup() {
  const g = G, ball = g.ball;
  if (ball.z > CB + 8) return;
  let best = null, bd = 1e9;
  for (const p of g.players) {
    if (p.kickCd > 0 || p.stun > 0 || p.slide > 0) continue;
    const isGk = p.role === 'gk' && inBox(p, p.team);
    const r = isGk ? (p.dive > 0 ? 22 : 15) : (ball.receiver === p ? 15 : 9);
    if (ball.z > (isGk ? CB + 8 : ball.receiver === p ? 24 : 14)) continue;
    const d = dist(p, ball);
    if (d < r && d < bd) { bd = d; best = p; }
  }
  if (!best) return;
  const sp = Math.hypot(ball.vx, ball.vy);
  if (best.role === 'gk' && inBox(best, best.team) && sp > 220 && ball.lastTeam !== best.team) {
    if (best.saveRoll) return;
    best.saveRoll = true;
    const ch = diffFor(best.team).save - (sp - 380) / 900 - (ball.curve ? .08 : 0);
    if (rnd() < ch) { setOwner(best); emit('save'); }
    else if (rnd() < .65) {
      ball.vx = -ball.vx * .35 + gauss() * 40; ball.vy = gauss() * 200; ball.vz = 90; ball.z = Math.max(ball.z, 2);
      ball.lastTeam = best.team; best.kickCd = .4; ball.curve = 0; emit('k', 1); emit('b', 'SAVE!');
    }
    return;
  }
  if (best.role !== 'gk' && sp > 300 && best !== ball.receiver && rnd() < .5) {
    ball.vx = -ball.vx * .25 + gauss() * 80; ball.vy = ball.vy * .3 + gauss() * 80; ball.curve = 0;
    best.kickCd = .3; ball.lastTeam = best.team; emit('k', 0);
    return;
  }
  setOwner(best);
}

function goal(team) {
  const g = G, ball = g.ball;
  g.score[team]++;
  g.state = 'goal'; g.goalT = 3; g.concede = 1 - team; ball.owner = null; g.sp = null;
  const k = ball.lastKicker;
  const who = k && k.team === team ? `${k.num}. ${k.name}` : 'OWN GOAL';
  emit('g'); emit('b', 'GOAL!|' + who);
}

function endMatch() {
  const g = G;
  g.state = 'end'; g.ball.owner = null;
  emit('W'); emit('b', 'FULL TIME');
  emit('end');
}

// ---------------------------------------------------------------- particles
function dust(x, y, n) {
  for (let i = 0; i < n; i++) parts.push({ x, y, z: 1, vx: gauss() * 50, vy: gauss() * 50, vz: 40 + rnd() * 60, life: .4 + rnd() * .3, c: rnd() < .5 ? '#2f6b26' : '#9bd27a' });
}
function confetti(x, y) {
  const cs = ['#ffe14a', '#ff5a5a', '#4fe3ff', '#fff', '#9ef08a'];
  for (let i = 0; i < 60; i++) parts.push({ x: x + gauss() * 80, y: y + gauss() * 60, z: 60 + rnd() * 40, vx: gauss() * 30, vy: gauss() * 30, vz: rnd() * 60, life: 1.5 + rnd(), c: cs[i % 5] });
}
function ring(x, y) { parts.push({ ring: true, x, y, z: 0, vx: 0, vy: 0, vz: 0, r: 3, life: .28, c: '#fff' }); dust(x, y, 3); }
function stepParts(dt) {
  for (const p of parts) { if (p.ring) p.r += dt * 45; p.x += p.vx * dt; p.y += p.vy * dt; p.vz -= 220 * dt; p.z = Math.max(0, p.z + p.vz * dt); p.life -= dt; }
  parts = parts.filter((p) => p.life > 0);
}

// ---------------------------------------------------------------- events (sound + banner), shared by host & guest
let bannerTimer = 0;
function handleEv(e) {
  const [type, arg] = e;
  if (role === 'demo') return;
  const view = role === 'guest' ? V : G;
  switch (type) {
    case 'k': sfxKick(arg); break;
    case 't': sfxThud(); break;
    case 's': sfxSwish(); break;
    case 'sw': break;
    case 'post': sfxPost(); break;
    case 'tr': sfxTrap(arg[2]); ring(arg[0], arg[1]); break;
    case 'save': sfxThud(); break;
    case 'w': sfxWhistle(.25); break;
    case 'W': sfxWhistle(.3); setTimeout(() => sfxWhistle(.3), 400); setTimeout(() => sfxWhistle(.9), 800); break;
    case 'g': sfxGoal(); if (view) confetti(view.ball.x, view.ball.y); break;
    case 'b': showBanner(arg); break;
    case 'end': setTimeout(showResult, 1800); break;
  }
}
function showBanner(text) {
  const el = $('banner');
  const [a, b] = String(text).split('|');
  el.textContent = a;
  if (b) { const s = document.createElement('small'); s.textContent = b; el.appendChild(s); }
  el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => el.classList.remove('on'), a === 'GOAL!' ? 2600 : 1300);
}

// ---------------------------------------------------------------- audio (all synthesized)
let AC = null, master = null, noise = null;
function audioInit() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    master = AC.createGain(); master.gain.value = .5; master.connect(AC.destination);
    noise = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1;
    const src = AC.createBufferSource(); src.buffer = noise; src.loop = true;
    const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 450; bp.Q.value = .6;
    const gn = AC.createGain(); gn.gain.value = .045;
    src.connect(bp); bp.connect(gn); gn.connect(master); src.start();
  } catch (e) { AC = null; }
}
function env(node, t0, a, peak, dec) {
  const g = AC.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(peak, t0 + a); g.gain.exponentialRampToValueAtTime(.001, t0 + a + dec);
  node.connect(g); g.connect(master); return g;
}
function noiseHit(freq, type, peak, dec) {
  if (!AC) return; const t = AC.currentTime;
  const s = AC.createBufferSource(); s.buffer = noise; const f = AC.createBiquadFilter(); f.type = type; f.frequency.value = freq;
  s.connect(f); env(f, t, .005, peak, dec); s.start(t, rnd()); s.stop(t + dec + .05);
}
function sfxKick(power = 1) {
  if (!AC) return; const t = AC.currentTime;
  const o = AC.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(150 + power * 30, t); o.frequency.exponentialRampToValueAtTime(50, t + .09);
  env(o, t, .003, .35 + power * .15, .1); o.start(t); o.stop(t + .15);
  noiseHit(2500, 'highpass', .08 + power * .05, .04);
}
function sfxTrap(hard) {
  if (!AC) return; const t = AC.currentTime;
  const o = AC.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(hard ? 120 : 95, t); o.frequency.exponentialRampToValueAtTime(45, t + .08);
  env(o, t, .002, hard ? .55 : .4, .09); o.start(t); o.stop(t + .14);
  noiseHit(500, 'lowpass', .25, .06);
}
function sfxThud() { noiseHit(300, 'lowpass', .4, .12); }
function sfxSwish() { noiseHit(1800, 'bandpass', .15, .18); }
function sfxPost() {
  if (!AC) return; const t = AC.currentTime;
  for (const fq of [880, 1320]) { const o = AC.createOscillator(); o.type = 'square'; o.frequency.value = fq; env(o, t, .002, .08, .35); o.start(t); o.stop(t + .4); }
}
function sfxWhistle(len) {
  if (!AC) return; const t = AC.currentTime;
  const o = AC.createOscillator(); o.frequency.value = 2900;
  const lfo = AC.createOscillator(); lfo.frequency.value = 28; const lg = AC.createGain(); lg.gain.value = 140; lfo.connect(lg); lg.connect(o.frequency);
  const g = AC.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .02); g.gain.setValueAtTime(.12, t + len); g.gain.linearRampToValueAtTime(0, t + len + .05);
  o.connect(g); g.connect(master); o.start(t); lfo.start(t); o.stop(t + len + .1); lfo.stop(t + len + .1);
}
function sfxGoal() {
  if (!AC) return; const t = AC.currentTime;
  const s = AC.createBufferSource(); s.buffer = noise; s.loop = true; const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = .5;
  const g = AC.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.55, t + .35); g.gain.linearRampToValueAtTime(.3, t + 1.2); g.gain.linearRampToValueAtTime(0, t + 3);
  s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + 3.1);
}

// ---------------------------------------------------------------- rendering
const cv = $('c'), ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;
let grassTex = null;
function buildGrass() {
  // pre-render the full pitch (incl. margins) once; it never changes
  const M = 110, c = document.createElement('canvas'); c.width = FW + M * 2; c.height = FH + M * 2;
  const x = c.getContext('2d');
  for (let i = 0; i * 50 < c.width; i++) { x.fillStyle = i % 2 ? '#4f9a3a' : '#57a641'; x.fillRect(i * 50, 0, 50, c.height); }
  let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2600; i++) { x.fillStyle = r() < .5 ? 'rgba(0,40,0,.18)' : 'rgba(200,255,160,.12)'; x.fillRect(Math.floor(r() * c.width), Math.floor(r() * c.height), 1, 1 + (r() < .3 ? 1 : 0)); }
  x.fillStyle = '#f4f4f4';
  const L = (a, b, w, h) => x.fillRect(Math.round(a + M), Math.round(b + M), w, h);
  L(0, 0, FW, 2); L(0, FH - 2, FW, 2); L(0, 0, 2, FH); L(FW - 2, 0, 2, FH); L(FW / 2 - 1, 0, 2, FH);
  for (const s of [0, 1]) {
    const bx = s ? FW - PBD : 0, sx = s ? FW - SBD : 0;
    L(bx, FH / 2 - PBW / 2, PBD, 2); L(bx, FH / 2 + PBW / 2 - 2, PBD, 2); L(s ? bx : PBD - 2, FH / 2 - PBW / 2, 2, PBW);
    L(sx, FH / 2 - SBW / 2, SBD, 2); L(sx, FH / 2 + SBW / 2 - 2, SBD, 2); L(s ? sx : SBD - 2, FH / 2 - SBW / 2, 2, SBW);
    const ps = s ? FW - 110 : 110; L(ps - 1, FH / 2 - 1, 3, 3);
    for (let a = 0; a < Math.PI * 2; a += 1 / 60) { const px = ps + Math.cos(a) * 60; if (s ? px < FW - PBD - 1 : px > PBD + 1) L(px - 1, FH / 2 + Math.sin(a) * 60 - 1, 2, 2); }
  }
  for (let a = 0; a < Math.PI * 2; a += 1 / 80) L(FW / 2 + Math.cos(a) * 70 - 1, FH / 2 + Math.sin(a) * 70 - 1, 2, 2);
  L(FW / 2 - 2, FH / 2 - 2, 4, 4);
  for (const [cx, cy] of [[0, 0], [FW, 0], [0, FH], [FW, FH]]) for (let a = 0; a < Math.PI * 2; a += .1) { const px = cx + Math.cos(a) * 9, py = cy + Math.sin(a) * 9; if (px >= 0 && px <= FW && py >= 0 && py <= FH) L(px - 1, py - 1, 2, 2); }
  grassTex = { c, M };
}

function proj(x, y, z, back) { return [x - cam.x + z * .45 * back, y - cam.y - z * .85]; }
function line(a, b) { ctx.moveTo(Math.round(a[0]) + .5, Math.round(a[1]) + .5); ctx.lineTo(Math.round(b[0]) + .5, Math.round(b[1]) + .5); }
function drawGoalBack(side) {
  const gx = side ? FW : 0, back = side ? 1 : -1, bx = gx + back * GD;
  ctx.fillStyle = 'rgba(0,0,0,.18)';
  const f0 = proj(gx, Y1, 0, back); ctx.fillRect(Math.min(f0[0], f0[0] + back * GD), f0[1], GD, GH);
  ctx.beginPath(); ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1;
  for (let z = 0; z <= CB; z += 4) line(proj(bx, Y1, z, back), proj(bx, Y2, z, back));
  for (let y = Y1; y <= Y2; y += 6) { line(proj(bx, y, 0, back), proj(bx, y, CB, back)); line(proj(gx, y, CB, back), proj(bx, y, CB, back)); }
  for (const y of [Y1, Y2]) for (let z = 0; z <= CB; z += 5) line(proj(gx, y, z, back), proj(bx, y, z, back));
  ctx.stroke();
}
function drawGoalFront(side) {
  const gx = side ? FW : 0, back = side ? 1 : -1;
  ctx.beginPath(); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 3;
  line(proj(gx, Y1, 0, back), proj(gx, Y1, CB, back)); line(proj(gx, Y2, 0, back), proj(gx, Y2, CB, back)); line(proj(gx, Y1, CB, back), proj(gx, Y2, CB, back));
  ctx.stroke();
  ctx.beginPath(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  line(proj(gx, Y1, 0, back), proj(gx, Y1, CB, back)); line(proj(gx, Y2, 0, back), proj(gx, Y2, CB, back)); line(proj(gx, Y1, CB, back), proj(gx, Y2, CB, back));
  ctx.stroke();
}

function R(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }
function drawPlayer(p, sx, sy) {
  const T = TEAMS[p.team], gkp = p.role === 'gk';
  const shirt = gkp ? T.gk : T.c1;
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(sx + .5, sy, 5, 2, 0, 0, 7); ctx.fill();
  const right = Math.cos(p.f) >= 0, fs = Math.sin(p.f);
  if (p.slide > 0) {
    const d = Math.cos(p.sd) >= 0 ? 1 : -1, x0 = sx - 7;
    R(x0, sy - 5, 14, 3, shirt); R(d > 0 ? sx + 2 : sx - 7, sy - 3, 5, 2, T.sock);
    R(d > 0 ? sx - 9 : sx + 5, sy - 8, 5, 5, p.skin); R(d > 0 ? sx - 9 : sx + 5, sy - 9, 5, 2, p.hair);
    return;
  }
  const moving = p.spd > 15, ph = Math.sin(p.anim), stp = moving ? (ph > 0 ? 1 : -1) : 0;
  const lunge = p.tk > 0 ? (right ? 2 : -2) : 0;
  if (p.trap > 0) {
    const d = right ? 1 : -1;
    R(sx - 3, sy - 5, 2, 4, T.sock); R(sx + (d > 0 ? 1 : -1), sy - 6, 2, 3, T.sock); R(sx + d * 3, sy - 4, 2, 1, '#222');
  } else {
  // legs
  R(sx - 3, sy - 5 - (stp > 0 ? 1 : 0), 2, 4, T.sock); R(sx + 1, sy - 5 - (stp < 0 ? 1 : 0), 2, 4, T.sock);
  R(sx - 3 + (stp > 0 ? -1 : 0), sy - 1 - (stp > 0 ? 1 : 0), 2, 1, '#222'); R(sx + 1 + lunge + (stp < 0 ? 1 : 0), sy - 1 - (stp < 0 ? 1 : 0), 2, 1, '#222');
  }
  // shorts & shirt
  R(sx - 4, sy - 8, 8, 3, gkp ? '#222' : T.sh);
  R(sx - 4, sy - 13, 8, 5, shirt);
  if (!gkp) { R(sx - 2, sy - 13, 1, 5, T.c2); R(sx + 1, sy - 13, 1, 5, T.c2); }
  // arms
  const sw = moving ? stp : 0;
  R(sx - 5, sy - 13 + (sw > 0 ? 1 : 0), 1, 4, p.skin); R(sx + 4, sy - 13 + (sw < 0 ? 1 : 0), 1, 4, p.skin);
  if (p.dive > 0 && gkp) { R(sx - 7, sy - 15, 2, 3, p.skin); R(sx + 5, sy - 15, 2, 3, p.skin); }
  // head
  R(sx - 3, sy - 18, 6, 5, p.skin);
  R(sx - 3, sy - 19, 6, 2, p.hair);
  if (fs < -.6) R(sx - 3, sy - 18, 6, 4, p.hair);
  else if (fs > .6) { R(sx - 2, sy - 16, 1, 1, '#222'); R(sx + 1, sy - 16, 1, 1, '#222'); }
  else { R(right ? sx - 3 : sx + 2, sy - 18, 1, 3, p.hair); R(right ? sx + 1 : sx - 2, sy - 16, 1, 1, '#222'); }
  if (p.skill > 0) { ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(sx - 6 - (right ? 3 : -9), sy - 12, 3, 1); ctx.fillRect(sx - 6 - (right ? 5 : -11), sy - 9, 3, 1); }
  if (p.stun > 0 && p.slide <= 0 && p.stun > .25) { R(sx - 4, sy - 22, 1, 1, '#ffe14a'); R(sx + 3, sy - 23, 1, 1, '#ffe14a'); }
}

function drawBall(b) {
  const sx = Math.round(b.x - cam.x), sy = Math.round(b.y - cam.y), sz = Math.round(b.z * .85);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(sx, sy + 1, 3 - Math.min(1.5, b.z / 40), 1.4, 0, 0, 7); ctx.fill();
  const y = sy - sz - 3;
  R(sx - 2, y - 1, 4, 5, '#fff'); R(sx - 3, y, 6, 3, '#fff');
  const r = Math.floor(b.roll || 0) % 2;
  R(sx - 1 + r, y + 1, 2, 1, '#222'); R(sx - 2 + r * 3, y + 3, 1, 1, '#444'); R(sx + 1 - r * 3, y - 1, 1, 1, '#444');
}

function render(view, dt) {
  const ball = view.ball;
  // camera
  const tx = clamp(ball.x - VW / 2, -95, FW + 95 - VW), ty = clamp(ball.y - ball.z * .4 - VH / 2, -60, FH + 60 - VH);
  const k = Math.min(1, dt * 5);
  cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
  ctx.fillStyle = '#4f9a3a'; ctx.fillRect(0, 0, VW, VH);
  if (!grassTex) buildGrass();
  ctx.drawImage(grassTex.c, Math.round(cam.x) + grassTex.M, Math.round(cam.y) + grassTex.M, VW, VH, 0, 0, VW, VH);
  const saved = { x: cam.x, y: cam.y }; cam.x = Math.round(cam.x); cam.y = Math.round(cam.y);
  drawGoalBack(0); drawGoalBack(1);
  ball.roll = (ball.roll || 0) + Math.hypot(ball.vx || 0, ball.vy || 0) * dt * .15;
  const ents = view.players.map((p) => ({ y: p.y, p }));
  ents.push({ y: ball.y + .5, b: true });
  ents.sort((a, b) => a.y - b.y);
  for (const e of ents) {
    if (e.b) { drawBall(ball); continue; }
    const p = e.p, sx = Math.round(p.x - cam.x), sy = Math.round(p.y - cam.y);
    if (sx < -20 || sx > VW + 20 || sy < -10 || sy > VH + 30) continue;
    p.anim += p.spd * dt * .14;
    const isCtrl = view.ctrl[p.team] === p.idx;
    if (isCtrl) { ctx.strokeStyle = TEAMS[p.team].ind; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(sx + .5, sy, 7, 3, 0, 0, 7); ctx.stroke(); }
    drawPlayer(p, sx, sy);
  }
  for (const q of parts) {
    if (q.ring) { ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, q.life / .28).toFixed(2)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(Math.round(q.x - cam.x), Math.round(q.y - cam.y), q.r, q.r * .45, 0, 0, 7); ctx.stroke(); }
    else R(Math.round(q.x - cam.x), Math.round(q.y - cam.y - q.z), 1, 1, q.c);
  }
  drawGoalFront(0); drawGoalFront(1);
  // controlled-player markers
  for (let t = 0; t < 2; t++) {
    if (view.ctrl[t] < 0) continue;
    const p = view.players[t * N + view.ctrl[t]], c = TEAMS[t].ind;
    let sx = Math.round(p.x - cam.x), sy = Math.round(p.y - cam.y) - 26 + Math.round(Math.sin(performance.now() / 150));
    const off = sx < 4 || sx > VW - 4 || sy < 4 || sy > VH - 4;
    sx = clamp(sx, 5, VW - 5); sy = clamp(sy, 5, VH - 5);
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.moveTo(sx - 5, sy - 1); ctx.lineTo(sx + 5, sy - 1); ctx.lineTo(sx, sy + 5); ctx.fill();
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(sx - 4, sy); ctx.lineTo(sx + 4, sy); ctx.lineTo(sx, sy + 4); ctx.fill();
    if (off) { R(sx - 1, sy - 4, 2, 2, c); }
  }
  // pass cursor (while a pass key is held) and the locked receiver (while the pass travels)
  const blink = Math.floor(performance.now() / 120) % 2;
  for (let t = 0; t < 2; t++) {
    if (view.ctrl[t] < 0) continue;
    const c = TEAMS[t].ind, aim = view.aim ? view.aim[t] : -1;
    if (aim > 0) {
      const q = view.players[t * N + aim], from = view.players[t * N + view.ctrl[t]];
      const qx = Math.round(q.x - cam.x), qy = Math.round(q.y - cam.y);
      if (from !== q) {
        const fx = from.x - cam.x, fy = from.y - cam.y, d = Math.hypot(qx - fx, qy - fy), n = Math.floor(d / 6);
        for (let i = 1; i < n; i++) if ((i + blink) % 2) { const x = Math.round(fx + (qx - fx) * i / n), y = Math.round(fy + (qy - fy) * i / n); R(x - 1, y, 3, 2, '#000'); R(x, y, 2, 1, c); }
      }
      if (qx < 8 || qx > VW - 8 || qy < 14 || qy > VH - 4) {   // target off screen: pointer at the edge
        const ex = clamp(qx, 8, VW - 8), ey = clamp(qy - 8, 8, Math.abs(clamp(qx, 8, VW - 8) - VW / 2) < 40 ? VH - 52 : VH - 8), a = Math.atan2(qy - 8 - ey, qx - ex) || Math.atan2(qy - from.y + cam.y, qx - from.x + cam.x);
        const pt = (r, da) => [ex + Math.cos(a + da) * r, ey + Math.sin(a + da) * r];
        ctx.fillStyle = '#000'; ctx.beginPath(); ctx.moveTo(...pt(7, 0)); ctx.lineTo(...pt(6, 2.4)); ctx.lineTo(...pt(6, -2.4)); ctx.fill();
        ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(...pt(5 + blink, 0)); ctx.lineTo(...pt(4, 2.4)); ctx.lineTo(...pt(4, -2.4)); ctx.fill();
      }
      const o = 9 + blink;                                  // corner brackets around the target
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const cx = qx + sx * o, cy = qy - 8 + sy * (o + 2);
        R(cx - (sx > 0 ? 2 : 0), cy, 3, 1, '#000'); R(cx, cy - (sy > 0 ? 2 : 0), 1, 3, '#000');
        R(cx - (sx > 0 ? 2 : 0), cy - sy, 3, 1, c); R(cx - sx, cy - (sy > 0 ? 2 : 0), 1, 3, c);
      }
    }
  }
  if (view.rc >= 0 || (view.ball.receiver && view.ctrl[view.ball.receiver.team] >= 0)) {
    const q = view.rc >= 0 ? view.players[view.rc] : view.ball.receiver;
    if (q && view.ctrl[q.team] >= 0) {
      const r = 7 + (Math.floor(performance.now() / 90) % 3);
      ctx.strokeStyle = TEAMS[q.team].ind; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(Math.round(q.x - cam.x) + .5, Math.round(q.y - cam.y), r, r * .45, 0, 0, 7); ctx.stroke();
    }
  }
  // power gauge under the player while a kick key is held
  const GC = { [B.SHOOT]: '#ff6a3d', [B.FIN]: '#c58bff', [B.PASS]: '#7cf07a', [B.THRU]: '#4fe3ff', [B.LOB]: '#ffe14a' };
  for (let t = 0; t < 2; t++) {
    const ck = view.ck ? view.ck[t] : view.chgKey[t];
    if (view.ctrl[t] < 0 || !ck) continue;
    const p = view.players[t * N + view.ctrl[t]], sx = Math.round(p.x - cam.x) - 9, sy = Math.round(p.y - cam.y) + 4;
    R(sx - 1, sy - 1, 20, 5, '#000'); R(sx, sy, 18, 3, '#333'); R(sx, sy, Math.round(18 * view.chg[t]), 3, GC[ck] || '#fff');
  }
  // minimap
  const mw = 66, mh = 42, mx = VW / 2 - mw / 2, my = VH - mh - 4;
  ctx.fillStyle = 'rgba(0,30,0,.55)'; ctx.fillRect(mx, my, mw, mh);
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1; ctx.strokeRect(mx + .5, my + .5, mw - 1, mh - 1);
  R(mx + mw / 2, my, 1, mh, 'rgba(255,255,255,.35)');
  for (const p of view.players) R(Math.round(mx + p.x / FW * (mw - 2)), Math.round(my + p.y / FH * (mh - 2)), 2, 2, p.role === 'gk' ? TEAMS[p.team].gk : TEAMS[p.team].c1);
  R(Math.round(mx + ball.x / FW * (mw - 2)), Math.round(my + ball.y / FH * (mh - 2)), 2, 2, '#fff');
  cam.x = saved.x; cam.y = saved.y;
}

// ---------------------------------------------------------------- HUD
const hudCache = {};
function setText(id, v) { if (hudCache[id] !== v) { hudCache[id] = v; $(id).textContent = v; } }
function setW(id, v) { v = Math.round(v * 100); if (hudCache[id] !== v) { hudCache[id] = v; $(id).style.width = v + '%'; } }
function updateHud(view) {
  setText('score', `${view.score[0]} - ${view.score[1]}`);
  const m = Math.min(90, Math.floor(view.time / view.dur * 90));
  setText('clock', view.state === 'end' ? 'FT' : `${m}'`);
  for (let t = 0; t < 2; t++) {
    const s = t ? 'B' : 'A', box = $('pl' + s);
    if (view.ctrl[t] < 0) { box.style.visibility = 'hidden'; continue; }
    box.style.visibility = 'visible';
    const p = view.players[t * N + view.ctrl[t]];
    setText('nm' + s, `${p.num}. ${p.name} .${p.role.toUpperCase()}`);
    const mineSide = (role === 'guest' ? 1 : 0) === t;
    setText('who' + s, role === 'solo' ? (t === 0 ? '1P' : 'CPU') : (mineSide ? 'YOU' : 'FRIEND'));
    setW('pw' + s, view.chg[t]); setW('st' + s, view.stam[t]);
  }
}

// ---------------------------------------------------------------- input
addEventListener('keydown', (e) => {
  if (e.target && e.target.tagName === 'INPUT') { if (e.key === 'Enter' && e.target.id === 'joinCode') $('bJoinGo').click(); return; }
  const b = KEYMAP[e.code];
  if (b) { keys |= b; latch |= b; e.preventDefault(); }
  if (e.code === 'Escape' && role === 'solo' && G && G.state !== 'end') togglePause();
  audioInit();
});
addEventListener('keyup', (e) => { const b = KEYMAP[e.code]; if (b) { keys &= ~b; e.preventDefault(); } });
addEventListener('blur', () => { keys = 0; latch = 0; });
addEventListener('pointerdown', audioInit);

// ---------------------------------------------------------------- networking (PeerJS, host-authoritative)
const PEER_PREFIX = 'pxkick-room-';
const _qp = new URLSearchParams(location.search);
const PEER_OPTS = _qp.get('peerhost') ? { host: _qp.get('peerhost'), port: +(_qp.get('peerport') || 443), path: '/', secure: location.protocol === 'https:' } : {};
let lastRx = 0, peer = null, conn = null, inQ = [], lastSent = -1, sendT = 0, snapT = 0, joinTimer = 0;

function genCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = '';
  for (let i = 0; i < 6; i++) s += A[Math.floor(rnd() * A.length)];
  return s;
}
function netSend(o) { if (conn && conn.open) { try { conn.send(o); } catch (e) {} } }
function closeNet() {
  clearTimeout(joinTimer);
  const p = peer; peer = null; const c = conn; conn = null;
  try { c && c.close(); } catch (e) {}
  try { p && p.destroy(); } catch (e) {}
  $('net').style.display = 'none';
}

function hostRoom(tries = 0) {
  if (typeof Peer === 'undefined') return panelMsg('네트워크 모듈을 불러오지 못했어요. 새로고침 해보세요.');
  closeNet();
  showPanel('pHost');
  $('hostCode').textContent = '······'; status('hostStatus', '초대 서버에 연결 중...');
  const code = genCode();
  const me = new Peer(PEER_PREFIX + code, PEER_OPTS);
  peer = me;
  me.on('open', () => { if (peer !== me) return; $('hostCode').textContent = code; status('hostStatus', '친구가 코드를 입력하길 기다리는 중...'); });
  me.on('connection', (c) => {
    if (conn || peer !== me) { c.close(); return; }
    conn = c;
    c.on('open', () => { wireConn(c); startOnlineHost(); });
  });
  me.on('disconnected', () => { if (peer === me && !me.destroyed) setTimeout(() => { try { me.reconnect(); } catch (e) {} }, 800); });
  me.on('error', (err) => {
    if (peer !== me) return;
    if (err.type === 'unavailable-id' && tries < 3) { me.destroy(); peer = null; return hostRoom(tries + 1); }
    if (role === 'host') { console.warn('peer error', err.type); return; }
    status('hostStatus', '연결 실패: ' + (err.type === 'network' || err.type === 'server-error' ? '중계 서버에 접속할 수 없어요. 인터넷을 확인하세요.' : err.type), true);
  });
}

function joinRoom(code) {
  if (typeof Peer === 'undefined') return status('joinStatus', '네트워크 모듈을 불러오지 못했어요.', true);
  if (!/^[A-Z0-9]{6}$/.test(code)) return status('joinStatus', '6자리 코드를 입력하세요.', true);
  closeNet();
  status('joinStatus', '방에 접속 중...');
  const me = new Peer(PEER_OPTS);
  peer = me;
  let attempt = 0, joined = false;
  joinTimer = setTimeout(() => { if (!joined && peer === me) { closeNet(); status('joinStatus', '접속 시간 초과. 코드를 확인하거나, 이 네트워크가 P2P 연결을 막고 있을 수 있어요.', true); } }, 30000);
  const dial = () => {
    attempt++;
    const c = me.connect(PEER_PREFIX + code, { reliable: true, serialization: 'json' });
    c.on('open', () => {
      if (peer !== me) return;
      conn = c; joined = true; clearTimeout(joinTimer);
      wireConn(c);
      status('joinStatus', '연결됨! 경기 시작을 기다리는 중...');
      c.send({ t: 'join' });
    });
  };
  me.on('open', dial);
  me.on('error', (err) => {
    if (peer !== me || joined) { console.warn('peer error', err.type); return; }
    if (err.type === 'peer-unavailable') {
      if (attempt < 4) { setTimeout(() => { if (peer === me && !joined) dial(); }, 1200); return; }
      clearTimeout(joinTimer); closeNet(); return status('joinStatus', '그 코드의 방을 찾을 수 없어요.', true);
    }
    clearTimeout(joinTimer); closeNet();
    status('joinStatus', '연결 실패: ' + (err.type === 'network' || err.type === 'server-error' ? '중계 서버에 접속할 수 없어요.' : err.type), true);
  });
}

function wireConn(c) {
  c.on('data', onNet);
  c.on('close', () => { if (conn === c) lostConnection(); });
  c.on('error', () => { if (conn === c) lostConnection(); });
}

function lostConnection() {
  const was = role;
  closeNet();
  if (was === 'host' || was === 'guest') { toDemo(); panelMsg(was === 'host' ? '친구와 연결이 끊겼어요.' : '방장과 연결이 끊겼어요. (방장이 나갔거나 인터넷이 끊김)'); }
}

function onNet(m) {
  if (!m || typeof m !== 'object') return;
  lastRx = performance.now();
  if (role === 'host') {
    if (m.t === 'in') inQ.push(m.k | 0);
    return;
  }
  // guest side
  if (m.t === 'start') startOnlineGuest(m);
  else if (m.t === 's' && V) applySnap(m);
}

function startOnlineHost() {
  role = 'host'; paused = false; inQ = []; lastRx = performance.now();
  newGame('host', { min: cfg.min, diff: 'normal' });
  netSend({ t: 'start', min: cfg.min, v: VERSION });
  hideMenu(); showHud(); $('net').style.display = 'block'; $('net').textContent = '온라인 · 방장 · ' + VERSION;
}

function startOnlineGuest(m) {
  role = 'guest'; paused = false; lastRx = performance.now();
  V = makeView(m.min);
  hideMenu(); showHud(); $('net').style.display = 'block'; $('net').textContent = '온라인 · 참가자 · ' + VERSION;
  if (m.v !== VERSION) showBanner('버전이 달라요|방장 ' + (m.v || 'v1') + ' / 나 ' + VERSION + ' · 둘 다 Ctrl+F5 새로고침');
  lastSent = -1;
}

function makeView(min) {
  const players = [];
  for (let t = 0; t < 2; t++) for (let i = 0; i < N; i++) players.push({ team: t, idx: i, role: ROLES[i], name: TEAMS[t].names[i], num: NUMS[i],
    skin: SKIN[(i + t * 3) % 6], hair: HAIR[(i * 2 + t) % 6], x: FW / 2, y: FH / 2, tx: FW / 2, ty: FH / 2, f: 0, slide: 0, sd: 0, stun: 0, skill: 0, dive: 0, tk: 0, trap: 0, anim: 0, spd: 0 });
  return { players, ball: { x: FW / 2, y: FH / 2, z: 0, tx: FW / 2, ty: FH / 2, tz: 0, vx: 0, vy: 0 }, score: [0, 0], time: 0, dur: min * 60, ctrl: [KO, KO], chg: [0, 0], ck: [0, 0], aim: [-1, -1], rc: -1, stam: [1, 1], state: 'kickoff', got: false };
}

const r1 = (v) => Math.round(v * 10) / 10;
function snapshot() {
  const g = G, p = [];
  for (const q of g.players) p.push(r1(q.x), r1(q.y), Math.round(q.f * 100) / 100,
    (q.slide > 0 ? 1 : 0) | (q.stun > .25 ? 2 : 0) | (q.skill > 0 ? 4 : 0) | (q.dive > 0 ? 8 : 0) | (q.tk > 0 ? 16 : 0) | (q.trap > 0 ? 32 : 0));
  const b = g.ball;
  const s = { t: 's', p, b: [r1(b.x), r1(b.y), r1(b.z), Math.round(b.vx), Math.round(b.vy)], sc: g.score, tm: Math.round(g.time * 10) / 10,
    st: g.state, c: g.ctrl, ch: [Math.round(g.chg[0] * 100) / 100, Math.round(g.chg[1] * 100) / 100], ck: g.chgKey, aim: g.aim, rc: g.ball.receiver ? g.ball.receiver.team * N + g.ball.receiver.idx : -1, sm: [Math.round(g.stam[0] * 100) / 100, Math.round(g.stam[1] * 100) / 100], ev: g.ev };
  g.ev = [];
  return s;
}

function applySnap(s) {
  const v = V;
  for (let i = 0; i < v.players.length; i++) {
    const q = v.players[i], o = i * 4;
    q.tx = s.p[o]; q.ty = s.p[o + 1]; q.f = s.p[o + 2];
    const fl = s.p[o + 3];
    q.slide = fl & 1 ? 1 : 0; q.stun = fl & 2 ? 1 : 0; q.skill = fl & 4 ? 1 : 0; q.dive = fl & 8 ? 1 : 0; q.tk = fl & 16 ? 1 : 0; q.trap = fl & 32 ? 1 : 0;
    if (q.slide) q.sd = q.f;
    if (!v.got) { q.x = q.tx; q.y = q.ty; }
  }
  const b = v.ball; b.tx = s.b[0]; b.ty = s.b[1]; b.tz = s.b[2]; b.vx = s.b[3]; b.vy = s.b[4];
  if (!v.got) { b.x = b.tx; b.y = b.ty; b.z = b.tz; }
  v.got = true;
  v.score = s.sc; v.time = s.tm; v.state = s.st; v.ctrl = s.c; v.chg = s.ch; v.ck = s.ck || [0, 0]; v.aim = s.aim || [-1, -1]; v.rc = s.rc === undefined ? -1 : s.rc; v.stam = s.sm;
  for (const e of s.ev || []) handleEv(e);
}

function guestStep(dt) {
  const v = V, k = Math.min(1, dt * 14);
  for (const q of v.players) {
    const ox = q.x, oy = q.y;
    if (Math.abs(q.tx - q.x) > 80 || Math.abs(q.ty - q.y) > 80) { q.x = q.tx; q.y = q.ty; }
    else { q.x += (q.tx - q.x) * k; q.y += (q.ty - q.y) * k; }
    q.spd = Math.hypot(q.x - ox, q.y - oy) / Math.max(dt, .001);
  }
  const b = v.ball, kb = Math.min(1, dt * 18);
  if (Math.abs(b.tx - b.x) > 80 || Math.abs(b.ty - b.y) > 80) { b.x = b.tx; b.y = b.ty; }
  else { b.x += (b.tx - b.x) * kb; b.y += (b.ty - b.y) * kb; }
  b.z += (b.tz - b.z) * kb;
  // send my input (on change, plus a heartbeat)
  sendT -= dt;
  const kk = keys | latch; latch = 0;
  if (kk !== lastSent || sendT <= 0) { netSend({ t: 'in', k: kk }); lastSent = kk; sendT = .25; }
  if (kk !== keys) { netSend({ t: 'in', k: keys }); lastSent = keys; }
}

// ---------------------------------------------------------------- menus
function showPanel(id) {
  $('menu').classList.remove('hide');
  for (const el of document.querySelectorAll('.panel')) el.classList.toggle('on', el.id === id);
  const f = $(id).querySelector('input, .btn'); if (f) setTimeout(() => f.focus(), 30);
}
function hideMenu() { $('menu').classList.add('hide'); }
function showHud() { $('hud').classList.remove('hide'); }
function hideHud() { $('hud').classList.add('hide'); }
function status(id, text, err) { const el = $(id); el.textContent = text; el.classList.toggle('err', !!err); }
let msgBack = 'pMain';
function panelMsg(text, back = 'pMain') { $('msgText').textContent = text; msgBack = back; showPanel('pMsg'); }

function toDemo() {
  role = 'demo'; paused = false; V = null;
  newGame('demo', { min: 999, diff: 'normal' });
  hideHud(); showPanel('pMain');
}
function startSolo() {
  closeNet();
  role = 'solo'; paused = false;
  newGame('solo', { min: cfg.min, diff: cfg.diff });
  hideMenu(); showHud();
}
function togglePause() {
  paused = !paused;
  if (paused) showPanel('pPause'); else hideMenu();
}
function showResult() {
  const view = role === 'guest' ? V : G;
  if (!view || (role !== 'solo' && role !== 'host' && role !== 'guest')) return;
  const [a, b] = view.score;
  $('resScore').textContent = `${a} - ${b}`;
  const me = role === 'guest' ? 1 : 0, my = view.score[me], th = view.score[1 - me];
  $('resText').textContent = my > th ? '승리했어요!' : my < th ? '아쉽게 졌어요.' : '무승부!';
  $('bAgain').style.display = role === 'guest' ? 'none' : 'block';
  status('resStatus', role === 'guest' ? '방장이 다시 하기를 누르면 바로 시작돼요.' : '');
  showPanel('pResult');
}

function seg(id, key) {
  for (const b of $(id).querySelectorAll('button')) b.addEventListener('click', () => {
    for (const x of $(id).querySelectorAll('button')) x.classList.toggle('on', x === b);
    cfg[key] = key === 'min' ? +b.dataset.v : b.dataset.v;
    try { localStorage.setItem('pxkick-cfg', JSON.stringify(cfg)); } catch (e) {}
  });
}
try { const s = JSON.parse(localStorage.getItem('pxkick-cfg') || 'null'); if (s && [3, 5, 8].includes(s.min) && DIFF[s.diff]) cfg = s; } catch (e) {}
for (const b of $('segTime').querySelectorAll('button')) b.classList.toggle('on', +b.dataset.v === cfg.min);
for (const b of $('segDiff').querySelectorAll('button')) b.classList.toggle('on', b.dataset.v === cfg.diff);
seg('segTime', 'min'); seg('segDiff', 'diff');

let helpBack = 'pMain';
$('bSolo').onclick = () => { audioInit(); startSolo(); };
$('bHost').onclick = () => { audioInit(); hostRoom(); };
$('bJoin').onclick = () => { audioInit(); status('joinStatus', ''); showPanel('pJoin'); };
$('bHelp').onclick = () => { helpBack = 'pMain'; showPanel('pHelp'); };
$('bHelp2').onclick = () => { helpBack = 'pPause'; showPanel('pHelp'); };
$('bHelpBack').onclick = () => showPanel(helpBack);
$('bHostBack').onclick = () => { closeNet(); showPanel('pMain'); };
$('bJoinBack').onclick = () => { closeNet(); showPanel('pMain'); };
$('bJoinGo').onclick = () => { audioInit(); joinRoom($('joinCode').value.trim().toUpperCase()); };
$('joinCode').addEventListener('input', (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); });
$('bCopy').onclick = () => {
  const code = $('hostCode').textContent;
  if (!/^[A-Z0-9]{6}$/.test(code)) return;
  (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject()).then(() => status('hostStatus', '복사했어요! 친구에게 보내세요.'), () => status('hostStatus', '복사가 막혔어요. 코드를 직접 알려주세요: ' + code));
};
$('bResume').onclick = () => togglePause();
$('bQuit').onclick = () => toDemo();
$('bResQuit').onclick = () => { closeNet(); toDemo(); };
$('bMsgOk').onclick = () => showPanel(msgBack);
$('bAgain').onclick = () => {
  if (role === 'solo') startSolo();
  else if (role === 'host' && conn && conn.open) startOnlineHost();
  else toDemo();
};

// ---------------------------------------------------------------- layout + main loop
function fit() {
  const s = Math.min(innerWidth / VW, innerHeight / VH);
  const st = $('stage');
  st.style.width = Math.floor(VW * s) + 'px'; st.style.height = Math.floor(VH * s) + 'px';
  st.style.setProperty('--u', (s * .9).toFixed(3) + 'px');
}
addEventListener('resize', fit); fit();

let last = performance.now(), acc = 0, tick = 0;
function frame(now) {
  const dt = Math.min(.1, (now - last) / 1000); last = now;
  if ((role === 'host' || role === 'guest') && now - lastRx > 7000) lostConnection();
  if (role === 'guest' && V) {
    guestStep(dt); stepParts(dt);
    render(V, dt); updateHud(V);
  } else if (G) {
    if (!paused) {
      acc += dt;
      let n = 0;
      while (acc >= DT && n < 6) {
        if (role === 'host') { if (inQ.length) { G.bits[1] = inQ.shift(); while (inQ.length > 3) G.bits[1] = inQ.shift(); } }
        G.bits[0] = role === 'solo' || role === 'host' ? (keys | latch) : 0;
        latch = 0;
        step(DT); acc -= DT; n++;
        if (role === 'host' && ++tick % 2 === 0) netSend(snapshot());
      }
      if (n === 6) acc = 0;
      if (role !== 'host') G.ev = [];
      stepParts(dt);
    }
    render(G, dt);
    if (role !== 'demo') updateHud(G);
  }
  requestAnimationFrame(frame);
}
$('ver').textContent = VERSION;
toDemo();
requestAnimationFrame(frame);

// test hook (used by automated checks only)
window.__pk = { sim: (n) => { const e = []; for (let i = 0; i < n; i++) { step(DT); e.push(...G.ev); G.ev = []; } return e; }, get G() { return G; }, get V() { return V; }, get role() { return role; }, setKeys: (k) => { keys = k; } };
})();
