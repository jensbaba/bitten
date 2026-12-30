/* src/96-v15-wild-rules.js: v15, the rest of the wild pack: 12 curses, 8 downgrades, 8 wild rooms (fight modifiers), 10 run rules for
   Custom Run and the Game Maker, 7 daily twists and 6 achievements. The powerups are in src/95-v15-wild.js.
   Everything registers at its source (CURSES, DOWNS, MOD_NAMES, cust10.PG, DAILY_TWISTS, ACHS), so Admin, the Map Maker, the guide
   and the texts file pick it up. Simulation code uses only Math.random (the seeded stream) and game time. */
(function () {
  'use strict';
  const safe = (fn, fb) => { try { return fn(); } catch (e) { errNote14(e, 'wild96'); return fb; } };
  const B = window.__bitten, W = B.WILD15, { every, nth, foe, say, near } = W;
  const nick = (P) => { if (P.hp <= 1 || P.dying > 0) return false; P.hp--; P.bites.push({ a: BITE_ANGLES[P.bites.length % BITE_ANGLES.length], t: G.t }); G.hurtFlash = 0.3; Sfx.crunch(); return true; };

  /* ------------------------------------------------------------------ curses and downgrades: [name, text, short text, mod] */
  const CU = {
    meter: ['Parking Meter', 'Seeds hit 60% harder. Every 25th shot costs a coin. No coins: you cannot shoot for a second. Exact change only.', 'Stronger seeds, shooting costs coins.', { dmg: 1.6 }],
    reverse: ['Reverse Gear', 'You walk 25% faster and shoot 12% faster. Every 11 seconds in a fight your feet go the wrong way for a moment. Beep. Beep. Beep.', 'Faster, but your feet reverse.', { speed: 1.25, rate: 0.89 }],
    recoil: ['Heavy Recoil', 'Seeds hit 50% harder. Every shot kicks you backwards. Mind the wall. And the snake behind you.', 'Stronger seeds that kick you back.', { dmg: 1.5 }],
    fanclub: ['Fan Club', '2 extra snakes in every fight. They all want an autograph. Every kill drops a coin.', 'More snakes, every kill pays.'],
    deadline: ['Deadline', 'Seeds hit 45% harder. A fight that takes longer than 30 seconds costs half an apple, and again every 10 seconds. Never the last one.', 'Stronger, but be quick.', { dmg: 1.45 }],
    backfire: ['Backfire', 'Seeds hit 55% harder. Every 14th shot comes back at you as a slow ball of spit. It knows where you live.', 'Stronger, some shots come back.', { dmg: 1.55 }],
    veggie: ['Apple Eats Apple', 'Slices no longer heal you. Each one you eat makes your seeds 4% stronger for good, up to 60%. Do not think about it.', 'Slices give damage, not health.'],
    hatch: ['Russian Snakes', 'Seeds hit 40% harder. 1 in 5 snakes you kill has a smaller one inside.', 'Stronger, dead snakes hatch grubs.', { dmg: 1.4 }],
    weather: ['Mood Swings', 'Every fight rolls your damage again: anywhere from 0.7x to 2.1x. The number is over your head. So is the point.', 'Random damage every fight.'],
    lava: ['The Floor Is Lava', 'You walk 15% faster and seeds hit 35% harder. Stand still for 2.5 seconds in a fight and you lose half an apple. You know the rules.', 'Stronger, never stand still.', { speed: 1.15, dmg: 1.35 }],
    stage: ['Stage Fright', 'You shoot 45% faster. The first 2 seconds of every fight you forget what to do and cannot shoot.', 'Faster shots after a slow start.', { rate: 0.69 }],
    overdraft: ['Overdraft', '40 coins, right now. Everything in shops costs 60% more from here on. The bank smiled when you signed.', '40 coins now, shops cost more.'],
  };
  const DO = {
    hiccup: ['Hiccups', 'Every 9 seconds in a fight you hiccup and hop off to one side. Drink water upside down.', 'Now and then you hop aside.'],
    buffering: ['Buffering', 'Every 13 seconds in a fight your seeds stop loading for a moment. Please wait.', 'Now and then you cannot shoot.'],
    wetsocks: ['Wet Sock', 'You walk 6% slower and seeds fly 4% less far. Just the left one.', 'Slower walking, shorter range.', { speed: 0.94, range: 0.96 }],
    crosseyed: ['Cross Eyed', 'Your aim wobbles a little and drifts to the left. You see two snakes. Shoot the middle one.', 'Aim drifts and wobbles.', { crooked: 0.04, wobble: 0.05 }],
    papercut: ['Paper Cut', 'Seeds hit 6% softer and bites push you 15% farther. It is tiny. It is terrible.', 'Weaker seeds, more knockback.', { dmg: 0.94, kb: 1.15 }],
    statichair: ['Static Hair', 'Seeds are 8% smaller and fly 6% slower. They cling.', 'Smaller, slower seeds.', { size: 0.92, shot: 0.94 }],
    adhesive: ['Gum Under Your Shoe', 'You walk 5% slower and shoot 4% slower. Somebody chewed this.', 'Slightly slower everything.', { speed: 0.95, rate: 1.04 }],
    dizzy: ['Dizzy', 'Your aim sways gently from side to side. Stop spinning.', 'Aim sways.', { sway: 0.08 }],
  };
  const TX = { c: {}, d: {} }, NC = {}, ND = {};
  for (const [src, dst, tx, key] of [[CU, NC, TX.c, 'curse'], [DO, ND, TX.d, 'down']]) for (const k in src) {
    const [name, desc, clear, mod] = src[k], id = k + '15';
    dst[id] = { [key]: true, name, desc, flag: id }; if (mod) dst[id].mod = mod;
    tx[id] = clear;
  }
  for (const id in NC) { CURSES[id] = NC[id]; CURSE_IDS.push(id); }
  for (const id in ND) { DOWNS[id] = ND[id]; DOWN_IDS.push(id); }
  {
    const di0 = drawItemIcon;
    drawItemIcon = function (c, id, S, t = 0) {
      if (!NC[id] && !ND[id]) return di0.apply(this, arguments);
      const R = S / 2; c.save(); safe(() => { if (NC[id]) curseDisc(c, R, t); W.icon15(c, id, R * (NC[id] ? 0.72 : 0.9)); if (ND[id]) downBadge(c, R); }); c.restore();
    };
  }
  const F = (P, k) => !!(P && P.flags && P.flags[k + '15']);

  /* ------------------------------------------------------------------ run rules: Custom Run, the Game Maker, and the daily twists use the same ones */
  const RULES = [
    ['wild15', 'Wild rooms', [[0, 'Never'], [1, 'Normal'], [2, 'Often'], [3, 'Every fight']], 1],
    ['more15', 'Extra snakes', [[-1, 'One less'], [0, 'None'], [1, '+1'], [2, '+2'], [4, '+4']], 0],
    ['size15', 'Snake size', [[0.75, 'Small'], [1, 'Normal'], [1.3, 'Big']], 1],
    ['spit15', 'Spit speed', [[0.65, '65%'], [1, '100%'], [1.3, '130%']], 1],
    ['seed15', 'Seed size', [[0.7, 'Tiny'], [1, 'Normal'], [1.5, 'Big'], [2.2, 'Silly']], 1],
    ['price15', 'Shop prices', [[0, 'Free'], [0.5, 'Half'], [1, 'Normal'], [1.5, 'Rude']], 1],
    ['gift15', 'Random powerups at the start', [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [5, '5']], 0],
    ['hex15', 'Curses at the start', [[0, '0'], [1, '1'], [2, '2'], [3, '3']], 0],
    ['prize15', 'Powerup after a fight', [[0, 'Normal'], [0.25, 'Sometimes'], [1, 'Always']], 0],
    ['pool15', 'Wild powerups', [[0, 'Off'], [1, 'In the mix'], [2, 'Only those']], 1],
  ];
  const TWISTS = {
    wildday: ['Theme Park', 'Every fight room is a wild one: bouncy, tilting, frying, dancing.', { wild15: 3 }],
    headstart: ['Head Start', 'You begin with 3 random powerups. So does everybody else today.', { gift15: 3 }],
    hexday: ['Bad Deal', 'You begin with 2 curses and 2 powerups.', { hex15: 2, gift15: 2 }],
    bigday: ['Go Big', 'Huge seeds, big snakes.', { seed15: 1.5, size15: 1.3 }],
    crowd: ['Sold Out', '2 extra snakes in every fight, everything in shops half price.', { more15: 2, price15: 0.5 }],
    calm: ['Slow News Day', 'Spit flies a third slower. The snakes are small and there is one more of them.', { spit15: 0.65, size15: 0.75, more15: 1 }],
    wildonly: ['Wild Card', 'Every powerup is a wild one, and a quarter of the fights drop one.', { pool15: 2, prize15: 0.25 }],
  };
  for (const id in TWISTS) DAILY_TWISTS.push({ id, name: TWISTS[id][0], desc: TWISTS[id][1] });
  const DEF = {}; for (const [k, , , d] of RULES) DEF[k] = d;
  safe(() => {
    const C = B.cust10; C.PG.push(['Wild', RULES.map((r) => r.slice(0, 3))]);
    Object.assign(C.PD, DEF);
    if (B.custUI10 && B.custUI10.buildRules) B.custUI10.buildRules();
  });
  /* the Game Maker's rules for this run are copied when it starts, before the first floor is built */
  let GM = null;
  const R = (k) => {
    const run = G.run; if (!run) return DEF[k];
    if (G.mode === 'custom') { const v = safe(() => B.cust10.RP(k)); return v == null ? DEF[k] : v; }
    if (G.mode === 'story' || G.mode === 'map') return DEF[k];
    const tw = run.twist && TWISTS[run.twist.id]; if (tw && k in tw[2]) return tw[2][k];
    return GM && GM[k] != null ? GM[k] : DEF[k];
  };
  Hooks.layer('Game.startRun', 'v15 wild rules', function (next) {
    const q = B.coop14 && B.coop14.pending;
    GM = q && q.length >= 2 ? safe(() => Object.assign({}, B.gm14.cfg().p), null) : null;
    const r = next.apply(this, [].slice.call(arguments, 1));
    safe(() => {
      if (!G.run || G.mode === 'story') return;
      for (const P of players14()) withPlayer(P, () => {
        // straight onto the apple, no banner storm: the run has not started yet
        for (let i = 0; i < R('gift15'); i++) { const id = nextItemId(0.08); if (id === 'golden' || P.items.includes(id)) continue; ITEMS[id].apply(P); P.items.push(id); }
        for (let i = 0; i < R('hex15'); i++) giveCurse(pickCurse());
      });
    });
    return r;
  });

  /* ------------------------------------------------------------------ numbers */
  {
    const dk0 = dmgK9;
    dmgK9 = function (P) { let k = dk0(P); if (P && P.flags) { if (P.veg15 && F(P, 'veggie')) k *= 1 + 0.04 * P.veg15; if (P.wea15 && F(P, 'weather')) k *= P.wea15; } return k; };
    const rk0 = rateK9;
    rateK9 = function (P) { return rk0(P) * (P && P.dance15 > 0 ? 0.75 : 1); };
    const sk0 = speedK9;
    speedK9 = function (P, room) { return sk0(P, room) * (P.rev15 > 0 ? -1 : 1) * (room && room.mod === 'moon15' && room.locked ? 1.12 : 1); };
    const pc0 = priceOf;
    priceOf = function (p) { const c = pc0(p), k = R('price15'); if (k === 0) return 0; const m = k * (F(G.player, 'overdraft') ? 1.6 : 1); return m === 1 ? c : Math.max(1, Math.ceil(c * m)); };
    const gc0 = giveCurse;
    giveCurse = function (id) { const P = G.player, n = P ? P.curses.length : 0, r = gc0.apply(this, arguments); if (P && P.curses.length > n && P.curses[P.curses.length - 1] === 'overdraft15' && G.run) { G.run.coins = (G.run.coins || 0) + 40; Sfx.register(); } return r; };
    const sd0 = Game.scaleDef;
    Game.scaleDef = function () { const d = sd0.apply(this, arguments), k = R('spit15'); if (k !== 1) d.venomSpeed *= k; return d; };
    const io0 = itemOk9;
    itemOk9 = function (id, P) { const p = R('pool15'); return (p === 1 || !W.ITEMS[id] === (p === 0)) && io0(id, P); };
    const sn0 = seed9;
    seed9 = function (P, s, o) { sn0(P, s, o); const k = R('seed15'); if (k !== 1) s.size *= k; };
    const ho0 = heartOk9;
    heartOk9 = function (p, P, room) {
      if (!ho0(p, P, room)) return false;
      if (!F(P, 'veggie')) return true;
      const i = room.pickups.indexOf(p); if (i >= 0) room.pickups.splice(i, 1);
      P.veg15 = Math.min(15, (P.veg15 || 0) + p.amount); say(P, `+${Math.round(P.veg15 * 4)}%`, '#ff9a5a', true); Sfx.chomp();
      return false;
    };
  }
  {
    const fr0 = fire9;
    fire9 = function (P, base) {
      fr0(P, base);
      if (!P.curses || !P.curses.length) return;
      if (F(P, 'recoil')) { P.kbx -= Math.cos(base) * 85; P.kby -= Math.sin(base) * 85; }
      if (F(P, 'meter') && nth(P, 'meter', 25)) { if (G.run.coins > 0) { G.run.coins--; say(P, '-1', '#ffd84a'); Sfx.coin(); } else { P.wait96 = 1; say(P, 'EXPIRED', '#ff6a6a', true); Sfx.thud(); } }
      if (F(P, 'backfire') && nth(P, 'back', 14)) { const x = clamp(P.x + Math.cos(base) * 130, 10, RW - 10), y = clamp(P.y + Math.sin(base) * 130, 10, RH - 10), v = spawnVenom(x, y, Math.atan2(P.y - y, P.x - x), 125, '#ff8a3a'); v.r = 8; say({ x, y: y + 10 }, 'OOPS', '#ff8a3a'); }
    };
    const up0 = updatePlayer9;
    updatePlayer9 = function (P, dt, room, sp) {
      up0(P, dt, room, sp);
      if (P.rev15 > 0) P.rev15 -= dt;
      if (P.dance15 > 0) P.dance15 -= dt;
      if (P.wait96 > 0) { P.wait96 -= dt; P.cool = Math.max(P.cool, 0.05); }
      if (P.dying > 0 || !fighting10(room) || !(P.curses.length || P.downs.length)) return;
      safe(() => {
        if (F(P, 'reverse') && every(P, 'rev', 11, dt, 6)) { P.rev15 = 1.3; say(P, 'BEEP BEEP', '#ff5a5a', true); Sfx.buzz(); }
        if (F(P, 'deadline') && P.fightT > 30 && every(P, 'dead', 10, dt, 0) && nick(P)) say(P, 'TOO LATE', '#ff6a6a', true);
        if (F(P, 'lava') && P.stillT > 2.5) { P.stillT = 0; if (nick(P)) { say(P, 'LAVA!', '#ff6a1a', true); burst(P.x, P.y + 8, 12, '#ff8a2a', { min: 30, max: 120, lmin: 0.3, lmax: 0.6, glow: true }); } }
        if (F(P, 'stage') && P.fightT < 2) P.cool = Math.max(P.cool, 0.05);
        if (F(P, 'hiccup') && every(P, 'hic', 9, dt)) { const a = Math.random() * TAU; P.kbx = Math.cos(a) * 210; P.kby = Math.sin(a) * 210; P.squash = 1; say(P, 'HIC', '#9fd8ff'); Sfx.pop10(); }
        if (F(P, 'buffering') && every(P, 'buf', 13, dt)) { P.wait96 = 0.8; say(P, 'BUFFERING', '#d8d8e0'); }
      });
    };
    const ok0 = onKill9;
    onKill9 = function (sn, room, P) {
      ok0.apply(this, arguments);
      if (!P || !room || !sn) return;
      safe(() => {
        if (F(P, 'fanclub')) dropCoins(room, sn.x, sn.y, 1);
        if (F(P, 'hatch') && room.locked && sn.kind !== 'grub' && Math.random() < 0.2) hatchGrub(room, sn.x, sn.y);
        if (room.mod === 'gold15' && room.locked) { const n = G.t - (room.gold15 == null ? -9 : room.gold15) < 5 ? 2 : 1; room.gold15 = G.t; dropCoins(room, sn.x, sn.y, n); if (n > 1) say(sn, 'STREAK', '#ffd84a'); }
      });
    };
  }

  /* ------------------------------------------------------------------ wild rooms: eight fight modifiers */
  const MODS = {
    bounce15: ['A bouncy castle', 'BOUNCY CASTLE', '#ff8ad8'], moon15: ['Low gravity', 'LOW GRAVITY', '#b8c8ff'], gold15: ['Gold fever', 'GOLD FEVER', '#ffd84a'], dance15: ['Everybody dance now', 'DANCE FLOOR', '#ff7af0'],
    tilt15: ['The room is tilting', 'TILT', '#ffb43a'], pan15: ['A frying pan', 'FRYING PAN', '#ff6a2a'], mirror15: ['A hall of mirrors', 'HALL OF MIRRORS', '#9fe8ff'], tiny15: ['Tiny terrors', 'TINY TERRORS', '#8fe07a'],
  };
  for (const k in MODS) { MOD_NAMES[k] = MODS[k][0]; CHAOS_MODS9.push(k); }
  safe(() => { const rc0 = roomChip; roomChip = function (room) { const m = room && !room.cleared && room.type === 'fight' && MODS[room.mod]; return m ? [m[1], m[2]] : rc0.apply(this, arguments); }; });
  /* which fight rooms get one: a generator of its own from the run seed, so nothing else in the run shifts */
  Hooks.layer('Game.loadLevel', 'v15 wild rooms', function (next, i) {
    const cs0 = Game.enterRoom; let done = false;
    // the first room is entered inside loadLevel: hand the modifiers out just before that
    Game.enterRoom = function () {
      if (!done) { done = true; Game.enterRoom = cs0; safe(() => deal(i)); }
      return cs0.apply(this, arguments);
    };
    try { return next.apply(this, [].slice.call(arguments, 1)); } finally { Game.enterRoom = cs0; }
  });
  function deal(i) {
    if (!G.map || !G.run || !['arcade', 'daily', 'endless', 'custom'].includes(G.mode)) return;
    const w = R('wild15'), odds = [0, 0.13, 0.45, 1][w]; if (!odds || (w === 1 && !(i > 0))) return;
    const rng = mulberry32(((G.run.seed >>> 0) ^ (0x57494c44 + i * 7907)) >>> 0), ids = Object.keys(MODS);
    for (const r of G.map.rooms) { const a = rng(), b = rng(); if (r.type === 'fight' && !r.cleared && (w === 3 || !r.mod) && a < odds) r.mod = ids[Math.floor(b * ids.length)]; }
  }
  function shrink(sn, k, hp, sp) {
    if (sn.isBoss || sn.sz96) return;
    sn.sz96 = true; const K = sn.K = Object.assign({}, sn.K); K.headR *= k; K.r0 *= k; K.r1 *= k; if (K.speed) K.speed *= sp;
    sn.headR *= k; sn.spacing *= k; sn.maxHp *= hp; sn.hp = Math.min(sn.hp * hp, sn.maxHp); sn.computeBody();
  }
  {
    const cb0 = combat9;
    combat9 = function (room) {
      cb0(room);
      safe(() => {
        const P = G.player, pool = EXTRA_POOL[G.levelDef.set] || EXTRA_POOL.cellar, tiny = room.mod === 'tiny15';
        const n = R('more15') + (teamFlag14('fanclub15') ? 2 : 0) + (tiny ? 2 : 0);
        for (let i = 0; i < n; i++) { const c = Game.farCell(room, P, new Set()); room.snakes.push(new Snake(pick(pool), c.x, c.y, { delay: 0.8 + i * 0.25, ang: Math.atan2(P.y - c.y, P.x - c.x) })); }
        if (n < 0 && room.snakes.length > 1) room.snakes.pop();
        const k = R('size15'); if (k !== 1) for (const sn of room.snakes) shrink(sn, k, k < 1 ? 0.8 : 1.25, k < 1 ? 1.1 : 0.92);
        if (tiny) for (const sn of room.snakes) { sn.sz96 = false; shrink(sn, 0.68, 0.6, 1.22); }
        for (const Q of players14()) if (F(Q, 'weather')) { Q.wea15 = 0.7 + Math.random() * 1.4; say(Q, 'x' + Q.wea15.toFixed(1), Q.wea15 > 1.2 ? '#8fe07a' : Q.wea15 < 0.95 ? '#ff7a6a' : '#ece2d4', true); }
      });
    };
    const ht0 = hit9;
    hit9 = function (room, s, sn, dmg) {
      ht0(room, s, sn, dmg);
      if (room && room.mod === 'bounce15' && sn && sn.alive && !sn.isBoss && !sn.burrowed && s) { const v = Math.hypot(s.vx, s.vy) || 1; for (let i = 0; i < 4; i++) { const x = sn.x + s.vx / v * 4, y = sn.y + s.vy / v * 4; if (!freeAt(room, x, y, sn.headR * 0.7)) break; sn.moveTo(x, y); } }
    };
    const ur0 = updateRoom9;
    updateRoom9 = function (dt, room, frozen) {
      ur0(dt, room, frozen);
      if (dt > 0 && !frozen && room && MODS[room.mod] && fighting10(room)) safe(() => stepMod(dt, room));
    };
  }
  function stepMod(dt, room) {
    const m = room.mod, t = room.mt15 = (room.mt15 || 0) + dt;
    if (m === 'bounce15') { for (const s of G.seeds) if (!s.md15) { s.md15 = true; s.bounce = (s.bounce || 0) + 2; } }
    else if (m === 'moon15') {
      for (const s of G.seeds) if (!s.md15) { s.md15 = true; s.vx *= 0.6; s.vy *= 0.6; s.life *= 2.2; }
      for (const v of G.venom) if (!v.md15) { v.md15 = true; v.vx *= 0.62; v.vy *= 0.62; v.life *= 1.6; }
    } else if (m === 'mirror15') {
      for (const v of G.venom) { if (v.md15 || v.kind === 'tag') continue; const x = v.x + v.vx * dt, y = v.y + v.vy * dt; if (x < 3 || x > RW - 3) { v.vx = -v.vx; v.md15 = true; } if (y < 3 || y > RH - 3) { v.vy = -v.vy; v.md15 = true; } if (v.md15) { v.t = 0; Sfx.ping(); } }
      for (const s of G.seeds) if (!s.md15) { s.md15 = true; s.bounce = (s.bounce || 0) + 1; }
    } else if (m === 'dance15') {
      if (t >= 6) { room.mt15 = 0; for (const sn of room.snakes) if (foe(sn)) { sn.danceT = 1.4; sn.daze = Math.max(sn.daze || 0, 1.4); } for (const P of livePlayers14()) P.dance15 = 1.4; say({ x: RW / 2, y: RH / 2 }, 'DANCE!', '#ff7af0', true); Sfx.bassWave(); }
    } else if (m === 'tilt15') {
      if (room.ta15 == null || t >= 5) { room.mt15 = 0; const a = room.ta15 == null ? Math.floor(Math.random() * 4) : (room.ta15 + 1 + Math.floor(Math.random() * 3)) % 4; room.ta15 = a; Sfx.thud(); }
      if (room.mt15 > 0.9) { const [dx, dy] = DIR4[room.ta15], k = 46 * dt; for (const P of livePlayers14()) if (!(P.dashT > 0) && !P.heavy) { const [x, y] = resolveTiles(room, clamp(P.x + dx * k, P.r, RW - P.r), clamp(P.y + dy * k, P.r, RH - P.r), P.r); P.x = x; P.y = y; } for (const p of room.pickups) if (p.kind === 'coin' || (p.kind === 'heart' && !p.cost)) { p.vx += dx * 160 * dt; p.vy += dy * 160 * dt; } }
    } else if (m === 'pan15') {
      const f = room.pan15;
      if (!f) { if (t > 3) room.pan15 = { row: Math.random() < 0.5, i: Math.floor(Math.random() * 8), t: 0, hot: false }; return; }
      f.t += dt;
      if (f.t > 1.2 && !f.hot) { f.hot = true; Sfx.puff(); G.shake = Math.max(G.shake, 3); }
      if (f.hot) {
        const lo = f.i * T, hi = lo + 2 * T, on = (o) => (f.row ? o.y > lo && o.y < hi : o.x > lo && o.x < hi);
        for (const P of livePlayers14()) if (on(P)) withPlayer(P, () => P.hurt(1, f.row ? P.x : (lo + hi) / 2, f.row ? (lo + hi) / 2 : P.y));
        if (!f.bit) { f.bit = true; for (const sn of room.snakes.slice()) if (foe(sn) && on(sn)) { sn.burn = Math.max(sn.burn || 0, 2.4); sn.hurt(sn.isBoss ? 2 : 3, sn.x, sn.y); } }
      }
      if (f.t > 1.75) { room.pan15 = null; room.mt15 = 0; }
    }
  }
  Hooks.layer('Game.clearRoom', 'v15 wild rooms', function (next, room) {
    const was = room && room.cleared, r = next.call(this, room);
    if (!was && room && room.type === 'fight') safe(() => {
      room.pan15 = null;
      if (MODS[room.mod]) Meta.add('wildRooms15');
      const k = R('prize15'); if (k > 0 && Math.random() < k) { const c = nearestFreeCell(room, RW / 2, RH / 2 - 34); spawnItem(room, c.x, c.y, 0.06); }
    });
    return r;
  });
  /* drawing: painted on the floor, under the snakes */
  {
    const df0 = drawFloorThings, CO = ['#ff3a8a', '#3ad8ff', '#ffd23a', '#8aff5a'];
    drawFloorThings = function (c, room, t) {
      const r = df0.apply(this, arguments);
      if (room && !room.cleared && MODS[room.mod]) safe(() => {
        const m = room.mod;
        if (m === 'dance15' || m === 'bounce15') { const b = Math.floor(t * (m === 'dance15' ? 2.4 : 0.6)); for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { if (room.solid(x, y)) continue; c.fillStyle = rgba(m === 'dance15' ? CO[(x * 3 + y * 5 + b) % 4] : (x + y) % 2 ? '#ff8ad8' : '#8ad8ff', m === 'dance15' ? 0.15 + 0.07 * Math.sin(t * 5 + x + y) : 0.09); c.fillRect(x * T + 2, y * T + 2, T - 4, T - 4); } }
        else if (m === 'moon15') { for (let i = 0; i < 7; i++) { const x = 40 + (i * 137) % (RW - 80), y = 36 + (i * 89) % (RH - 72), q = 12 + (i * 5) % 13; c.fillStyle = 'rgba(200,214,255,0.07)'; ell(c, x, y, q, q * 0.7); c.fill(); c.strokeStyle = 'rgba(220,230,255,0.13)'; c.lineWidth = 1.5; c.stroke(); } }
        else if (m === 'gold15') { for (let i = 0; i < 16; i++) { const a = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7); c.fillStyle = `rgba(255,216,74,${(0.1 + 0.3 * a).toFixed(3)})`; circle(c, 18 + (i * 97) % (RW - 36), 16 + (i * 61) % (RH - 32), 1 + a); } }
        else if (m === 'mirror15') { c.strokeStyle = `rgba(159,232,255,${0.35 + 0.12 * Math.sin(t * 2)})`; c.lineWidth = 4; c.strokeRect(2, 2, RW - 4, RH - 4); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1; for (let i = 0; i < 8; i++) { const x = ((i * 70 + t * 26) % (RW + 30)) - 15; c.beginPath(); c.moveTo(x, 1); c.lineTo(x + 12, 6); c.moveTo(RW - x, RH - 1); c.lineTo(RW - x - 12, RH - 6); c.stroke(); } }
        else if (m === 'tilt15' && room.ta15 != null) {
          const [dx, dy] = DIR4[room.ta15], warn = (room.mt15 || 0) < 0.9, o = warn ? 0 : (t * 46) % 60; c.strokeStyle = warn ? `rgba(255,180,58,${0.25 + 0.35 * Math.abs(Math.sin(t * 12))})` : 'rgba(255,180,58,0.24)'; c.lineWidth = 4;
          c.save(); c.beginPath(); c.rect(0, 0, RW, RH); c.clip();
          for (let x = -60; x < RW + 60; x += 60) for (let y = -60; y < RH + 60; y += 60) { const px = x + dx * o + 30, py = y + dy * o + 30; c.beginPath(); c.moveTo(px - dx * 6 - dy * 8, py - dy * 6 - dx * 8); c.lineTo(px + dx * 6, py + dy * 6); c.lineTo(px - dx * 6 + dy * 8, py - dy * 6 + dx * 8); c.stroke(); }
          c.restore();
        } else if (m === 'pan15' && room.pan15) {
          const f = room.pan15, lo = f.i * T, B4 = f.row ? [0, lo, RW, 2 * T] : [lo, 0, 2 * T, RH], u = Math.min(1, f.t / 1.2);
          c.fillStyle = f.hot ? 'rgba(255,120,40,0.62)' : `rgba(255,90,30,${(0.08 + 0.26 * u).toFixed(3)})`; c.fillRect(...B4);
          c.strokeStyle = `rgba(255,200,120,${f.hot ? 0.9 : 0.3 + 0.5 * Math.abs(Math.sin(f.t * 10))})`; c.lineWidth = 2; c.strokeRect(B4[0] + 1, B4[1] + 1, B4[2] - 2, B4[3] - 2);
          if (f.hot) { c.fillStyle = '#fff0b0'; for (let i = 0; i < 26; i++) circle(c, B4[0] + (i * 83 + t * 300) % B4[2], B4[1] + (i * 47 + t * 170) % B4[3], 1.6); }
        }
      });
      return r;
    };
  }

  /* ------------------------------------------------------------------ achievements */
  ACHS.push(
    { id: 'wildcard', reward: 'copier_w', name: 'Wild Card', desc: 'Pick up 15 wild powerups.', stat: 'wildItems15', goal: 15 },
    { id: 'wildrooms', reward: 'button_w', name: 'Theme Park', desc: 'Clear 10 wild rooms: bouncy, tilting, frying, dancing.', stat: 'wildRooms15', goal: 10 },
    { id: 'dancefloor', reward: 'mob_w', name: 'Hop Till You Drop', desc: 'Step on 25 lit tiles with Hopscotch.', stat: 'hops15', goal: 25 },
    { id: 'rodeo', reward: 'cart15', name: 'Rodeo', desc: 'Rope in 10 snakes with the Lasso.', stat: 'roped15', goal: 10 },
    { id: 'strike', reward: 'pinata_w', name: 'Strike', desc: 'Hit three snakes with one bowling ball.', stat: 'strikes15', goal: 1 },
    { id: 'hexed5', reward: 'karma_w', name: 'Read The Label', desc: 'Carry 5 curses at once.', stat: 'mostCurses', goal: 5 },
  );
  STAT_DEFS.splice(STAT_DEFS.length - 2, 0, ['wildRooms15', 'Wild rooms cleared'], ['wildItems15', 'Wild powerups taken'], ['roped15', 'Snakes roped in'], ['strikes15', 'Strikes bowled']);

  /* ------------------------------------------------------------------ texts and the guide */
  for (const s of ['EXPIRED', 'OOPS', 'BEEP BEEP', 'TOO LATE', 'LAVA!', 'HIC', 'BUFFERING', 'DANCE!', 'STREAK']) if (!TEXT_LIT9.popups.includes(s)) TEXT_LIT9.popups.push(s);
  safe(() => { const V = B.V12, L = V.CLEAR12; Object.assign(L.curses, TX.c); Object.assign(L.downs, TX.d); V.install(NC, L.curses); V.install(ND, L.downs); });
  safe(() => {
    const rules = document.querySelector('#tab-rooms ul.rules'); if (!rules) return;
    const li = document.createElement('li');
    li.textContent = 'From the second floor on some fights are wild rooms. Bouncy castle: seeds bounce, hits throw snakes back. Low gravity: everything flies slow and far. Gold fever: kills pay, fast kills pay double. Dance floor: every 6 seconds the snakes dance and you shoot faster. Tilt: you slide the way the arrows point. Frying pan: leave the strip that lights up. Hall of mirrors: spit bounces off the wall once, so do your seeds. Tiny terrors: more of them, smaller, faster.';
    rules.appendChild(li);
  });
  safe(() => UI.buildItemCards()); safe(() => { if (UI.filterItems9) UI.filterItems9(); }); safe(() => Meta.check());
  Object.assign(B.WILD15, { CURSES: NC, DOWNS: ND, MODS, RULES, TWISTS, rule: R, deal });
})();
