/* src/95-v15-wild.js: v15 wild powerups. 60 powerups, each with a rule of its own (rope snakes in, walk through walls, juggle
   venom, rocks that shoot along). One table row per powerup: [name, full text, short text, clash tags, options].
   How it works:
   * has(P, id) reads P.items through a small cached set, so a powerup needs no flag on the apple and selling just works.
   * timers and counters are flat numbers on the apple (t_id, n_id): online repairs copy them like every other number.
   * things in the room (mug, cart, tornado, landmine) live in room.fx15 and run in one engine (FX), drawn from their icon.
   Simulation code only uses Math.random (the seeded stream) and game time; drawing uses neither.
   src/96-v15-wild-rules.js holds the curses, downgrades, wild rooms, run rules, daily twists and achievements. */
(function () {
  'use strict';
  const safe = (fn, fb) => { try { return fn(); } catch (e) { errNote14(e, 'wild95'); return fb; } };
  const B = window.__bitten;
  const live = (P) => players14().includes(P);
  const O = '#1a1210';

  /* ------------------------------------------------------------------ the table
     The icons are in the lazy chunk src/97-v15-wild-art.js. */
  const D = {
    mug: ['Flying Mug', 'Every 8th shot you also throw your coffee mug. It bounces round the room for 4 seconds and bonks snakes for 80% damage.', 'Sometimes throws a bouncing mug.', 'counted'],
    echo: ['Echo', 'Every 4th shot is repeated half a second later, from the spot where you fired it.', 'Shots repeat themselves.', 'counted'],
    crossfire: ['Crossfire', 'Every 6th shot, a seed also comes from each corner of the room, aimed at the snake closest to you. 60% damage each.', 'Seeds from all four corners.', 'counted'],
    pocket: ['Pocket Wormhole', 'Every 5th shot also sends a seed through your pocket. It comes out behind the nearest snake for 150% damage.', 'A seed pops out behind a snake.', 'counted'],
    bowling: ['Bowling Night', 'Every 12th shot is a bowling ball: big, 160% damage, rolls through everything. Hit three snakes with one ball and it is a STRIKE: the whole room is stunned.', 'A bowling ball. Three hits: strike.', 'counted pierceshot'],
    money: ['Money Talks', 'Every 10th shot costs a coin and hits for 4x damage, straight through everything. No coins, no speech.', 'Pays a coin for a huge shot.', 'counted pierceshot'],
    breath: ['Held Breath', 'Do not shoot for 1.5 seconds and you hold your breath. The next shot lets it out: a fan of 7 extra seeds at 60% damage.', 'Pause, then fire a big fan.', 'charge'],
    juggler: ['Juggler', 'Spit that would hit you is caught and circles you, 4 at most. Your next shot throws it all back at the snakes. Then the hands need 5 seconds.', 'Catches spit and throws it back.', 'dodge'],
    snowball: ['Snowball', 'Seeds roll into snowballs: the longer they fly, the bigger they get. Up to twice the size and 50% more damage.', 'Seeds grow while they fly.', ''],
    mines: ['Seed Mines', 'Seeds that hit nothing stay on the floor as landmines for 7 seconds, 10 at most. A snake that crawls over one takes 120% damage.', 'Missed seeds become mines.', 'trick'],
    second: ['Second Opinion', 'A seed that runs out of breath thinks again: it turns to the closest snake and gets one more try.', 'Missed seeds turn round once.', 'homing'],
    moonwalk: ['Moonwalk', 'Walk away from where you shoot: seeds hit 30% harder and you glide 12% faster.', 'Stronger while backing off.', 'shoes'],
    voodoo: ['Voodoo Doll', 'The first snake you hit in a fight becomes the doll. Everything it takes, all the others feel for 25%.', 'Hurt one, hurt them all.', 'mark'],
    karma: ['Karma', 'Every bite you take comes back: your next 3 hits do three times the damage.', 'Bitten? Three huge hits.', 'biteback'],
    glitch: ['Glitch', '1 in 12 hits crashes the snake: it freezes for a second and the hit counts twice. Have you tried turning it off.', 'Some hits crash a snake.', 'trick'],
    socks: ['Carpet Socks', 'Shuffle around to charge up. After a good walk your next hit throws lightning at the 3 closest snakes.', 'Walk to charge a lightning hit.', 'charge'],
    butterfly: ['Butterfly Effect', 'Every kill makes one number 1% better for good: damage, fire rate, speed or range. You never know which. 60 times at most.', 'Kills slowly improve everything.', 'growth'],
    domino: ['Domino', 'When a snake dies it falls onto the next one: the closest snake loses 15% of its length, bosses 2%.', 'Deaths hurt the next snake.', 'deathblast'],
    pinata: ['Piñata', 'Every 5th kill bursts like a piñata: 8 candy seeds in a ring and a coin.', 'Every 5th kill bursts into candy.', 'counter rings'],
    dejavu: ['Déjà Vu', '1 in 4 kills happens twice: everything that counts kills or pays for one goes off again.', 'Some kills count twice.', 'counter'],
    finale: ['Grand Finale', 'The last snake of every fight goes out with fireworks: two coins, and 1 in 3 times an apple slice.', 'The last kill pays extra.', ''],
    boots: ['Snakeskin Boots', 'Every different kind of snake you kill this run makes your seeds hit 1.5% harder, up to 30%. Collect them all.', 'New snake kinds, more damage.', 'growth shoes'],
    lasso: ['Lasso', 'You drag a rope behind you. Walk a closed loop and it snaps tight: every snake inside takes 3x damage and is stunned.', 'Circle a snake to rope it in.', 'trail'],
    pacman: ['Open Borders', 'In a fight, walk into a wall and you come out on the other side of the room. Again after 2.5 seconds.', 'Walk through walls.', ''],
    potato: ['Hot Potato', 'Every 7 seconds in a fight the closest snake gets a hot potato. It goes off after 2 seconds. If that snake dies first, the potato jumps on.', 'A potato that explodes on a snake.', ''],
    rod: ['Lightning Rod', 'Every 8 seconds in a fight lightning strikes you. You are fine: snakes near you take 180% damage, and you run 25% faster for 3 seconds.', 'Lightning hits you, hurts them.', 'blast'],
    tornado: ['Tornado In A Jar', 'Every 13 seconds in a fight you open the jar. A small tornado wanders the room for 5 seconds, spins snakes round and eats spit.', 'Lets a tornado loose.', 'wind'],
    anvil: ['Falling Anvil', 'Every 8 seconds in a fight an anvil drops on the snake with the most health: 3x damage and a short stun. Watch the shadow.', 'An anvil lands on the biggest snake.', 'sky peck'],
    hopscotch: ['Hopscotch', 'In a fight one tile lights up. Step on it: 40% more damage for 4 seconds, and the next tile lights up somewhere else.', 'Hop on lit tiles for damage.', 'timed'],
    rocks: ['Rock Concert', 'The rocks are on your side. Every 3 seconds in a fight, up to 6 rocks in the room each shoot a seed at a snake. 45% damage.', 'Rocks shoot along with you.', 'loud'],
    cement: ['Concrete Shoes', 'Every 9 seconds in a fight the closest snake gets its feet poured in concrete. It lies still for 2 seconds. Snakes have no feet. It works anyway.', 'Pins the closest snake down.', ''],
    charmer: ['Snake Charmer', 'Every 12 seconds in a fight you play a tune. The closest snake stops biting for 5 seconds and hurts every other snake next to it instead.', 'One snake fights for you.', 'party'],
    duck: ['Rubber Duck', 'A rubber duck waddles after you. Every 5 seconds it quacks: spit near you pops and snakes close by flinch.', 'A duck that quacks spit away.', 'helper'],
    cart15: ['Runaway Cart', 'Every 10 seconds in a fight a shopping cart races across the room at your height. 220% damage to every snake in the aisle.', 'A shopping cart races by.', ''],
    lamp: ['Lava Lamp', 'Every 4 seconds in a fight a blob of lava floats off you. It drifts for 6 seconds and burns snakes that touch it.', 'Leaves drifting lava blobs.', 'fire'],
    speedrun: ['Any Percent', 'The clock runs: 35% more damage in the first 8 seconds of every fight.', 'Stronger at the start of a fight.', 'timed'],
    overtime: ['Overtime', 'Fights longer than 18 seconds pay double time: 35% more damage and 15% faster shots until the room is clear.', 'Stronger in long fights.', 'timed'],
    corner: ['Corner Office', 'Stand in a corner of the room: 40% more damage. The view is terrible, the pay is great.', 'Stronger in corners.', 'place'],
    centre: ['Centre Of Attention', 'Stand in the middle of the room: 30% faster shots. Everybody is looking.', 'Faster shots in the middle.', 'place'],
    group: ['Group Discount', '5% more damage for every snake in the room, up to 40%. Bring friends.', 'More snakes, more damage.', 'crowd'],
    lone: ['Last One Standing', 'When only one snake is left it takes 45% more damage. Works on bosses that fight alone.', 'More damage to the last snake.', 'crowd'],
    crystal: ['Crystal Ball', 'You saw this coming: 30% more damage while a boss is alive.', 'More damage in boss fights.', ''],
    paper: ['Paper Crown', '22% more damage until somebody bites you. A new floor brings a new crown.', 'Strong until the first bite.', 'crown fullhp'],
    roulette: ['Roulette', 'Every fight spins the wheel. Red: 30% more damage. Black: 25% faster shots. Green: both, and half an apple back.', 'A random boost every fight.', 'swing'],
    insure: ['Bite Insurance', 'Every bite you take pays out 3 coins. The premium is the bite.', 'Bites pay coins.', ''],
    loan: ['Loan Shark', '30 coins now. After that every cleared room costs 2 coins. Cannot pay? He takes half an apple, never the last one.', '30 coins now, pay back per room.', ''],
    interest: ['Interest', 'Every cleared room pays 1 coin for each 8 coins you hold, 4 at most.', 'Coins make more coins.', ''],
    cleaning: ['Spring Cleaning', 'Clear a room and every pot and gold vein in it breaks by itself. Whatever was in there is yours.', 'Cleared rooms smash their pots.', ''],
    fortune: ['Fortune Cookie', 'Every cleared room cracks a cookie: coins, half an apple, 2% more damage for good, or just advice.', 'A small surprise per room.', 'rest'],
    refund: ['Tax Refund', 'Every new floor: 8 coins and one apple back. It took them a year.', 'Coins and healing per floor.', ''],
    friday: ['Black Friday', 'Walk into a shop and everything costs 40% less for the first 12 seconds. Run.', 'Shops are cheap if you hurry.', 'discount'],
    change: ['Loose Change', 'Every coin you pick up shoots itself at the closest snake for 150% damage. You keep the coin.', 'Coins attack snakes.', ''],
    heavyair: ['Heavy Air', 'The air in your rooms is thick: all spit flies 22% slower.', 'Slower spit.', 'slow'],
    // legendaries
    eye: ['Third Eye', 'An eye opens on your forehead. It shoots by itself at the closest snake, twice a second, for 40% damage.', 'Shoots on its own.', 'gunners', { rare: true }],
    mob: ['Flash Mob', 'Every 20 seconds in a fight, 4 tiny apples run in, circle you for 7 seconds and shoot at everything. Then they leave as if nothing happened.', 'Four apples join the fight.', 'gunners', { rare: true, lock: 'dancefloor' }],
    button: ['Big Red Button', 'Every 25 seconds in a fight you push it: every snake takes 5x your damage, bosses 2.5x. Then you cannot shoot for 1.5 seconds. Worth it.', 'Huge blast, short pause.', 'blast party', { rare: true, lock: 'wildrooms' }],
    sender: ['Return To Sender', 'Every 10 seconds in a fight all spit in the air stops, turns round and flies back to the snakes. Not at this address.', 'Sends all spit back.', '', { rare: true }],
    landlord: ['Landlord', 'Snakes that stay in your room longer than 10 seconds pay rent: 6% of their health a second. Bosses pay 1%.', 'Snakes lose health over time.', '', { rare: true }],
    copier: ['Photocopier', 'Every 4th powerup you pick up from now on comes out twice: a second one, picked at random, drops next to you.', 'Every 4th powerup brings another.', 'free', { rare: true, lock: 'wildcard' }],
    alien: ['Beam Me Up', 'Every 16 seconds in a fight a saucer parks above the smallest snake and takes it. Gone. Bosses only get singed for 6x damage.', 'A saucer removes a snake.', 'sky', { rare: true }],
  };
  const NEW = {}, CLEAR = {};
  /* the few that change something the moment you take them */
  const APPLY = { loan(p) { if (live(p) && G.run) G.run.coins = (G.run.coins || 0) + 30; } };
  for (const k in D) {
    const [name, desc, clear, tags, o] = D[k], id = k.endsWith('15') ? k : k + '_w';
    NEW[id] = Object.assign({ name, desc, w: 0.9, apply: APPLY[k] || function () {} }, o || {});
    CLEAR[id] = clear;
    ITEMS[id] = NEW[id]; ITEM_IDS.push(id); SELL[id] = NEW[id].rare ? 12 : 5; ITEM_THREAT[id] = NEW[id].rare ? 4.5 : 3;
    tagClash13(id, tags);
  }
  const IDS = Object.keys(NEW);
  CLASH_LIMIT13.place = { max: 1, name: 'Best spot', why: 'You can only stand in one favourite spot.' };
  CLASH_LIMIT13.crowd = { max: 1, name: 'Crowds', why: 'You like them together or alone. Not both.' };
  for (const k of ['src15', 'n15', 'f15']) SELL_SKIP.add(k);

  /* ------------------------------------------------------------------ helpers */
  function has(P, k) {
    if (P.src15 !== P.items || P.n15 !== P.items.length) {
      const f = {}; for (const id of P.items) if (NEW[id]) f[id] = 1;
      P.src15 = P.items; P.n15 = P.items.length; P.f15 = f;
    }
    return P.f15[k] === 1 || P.f15[k + '_w'] === 1;
  }
  const every = (P, k, s, dt, first) => { const q = 't_' + k; P[q] = (P[q] == null ? (first == null ? s * 0.5 : first) : P[q]) - dt; if (P[q] > 0) return false; P[q] = s; return true; };
  const nth = (P, k, n) => { const q = 'n_' + k; P[q] = (P[q] || 0) + 1; return P[q] % n === 0; };
  const foe = (sn) => sn.canBeHit() && !sn.burrowed;
  const near = (room, x, y, r) => { let b = null, bd = r * r; for (const sn of room.snakes) { if (!foe(sn)) continue; const d = dist2(sn.x, sn.y, x, y); if (d < bd) { bd = d; b = sn; } } return b; };
  const stun = (sn, s) => { sn.stun = Math.max(sn.stun || 0, sn.isBoss ? Math.min(0.3, s * 0.3) : s); };
  const say = (P, s, col, big) => floatText(P.x, P.y - 32, s, col || '#ffd27a', big);
  const ring = (x, y, r, col) => addP({ kind: 'ring', x, y, vx: 0, vy: 0, r, life: 0.4, col, drag: 0, glow: true });
  function aoe(room, x, y, r, d, s) { let n = 0; for (const sn of room.snakes.slice()) if (foe(sn) && sn.hitTest(x, y, r)) { n++; if (s) stun(sn, s); sn.hurt(d, x, y); } return n; }
  const seedAt = (P, x, y, sn, mult, size) => makeSeed(P, x, y, Math.atan2(sn.y - y, sn.x - x), { mult, size: size || 0.8, noCan: true });
  const mine = (s, P) => !MP14.on || s.owner14 === P;

  /* ------------------------------------------------------------------ the engine for things in the room
     fields: x y r t life, P owner, icon and R (drawn), vx vy, bounce, dmg contact damage (each snake again after 0.6 s),
     dps damage a second, slow, eat venom, on(sn) snake it sits on, end() when time is up, tick(dt) */
  const fxOf = (room) => room.fx15 || (room.fx15 = []);
  function put(room, o) { const L = fxOf(room); o.t = 0; o.a = 0; if (L.length >= 48) L.shift(); L.push(o); return o; }
  function stepFx(room, dt) {
    const L = room.fx15;
    for (const f of L.slice()) {
      f.t += dt;
      if (f.vx) { f.x += f.vx * dt; if (f.bounce && (f.x < f.r || f.x > RW - f.r)) { f.vx = -f.vx; f.x = clamp(f.x, f.r, RW - f.r); } }
      if (f.vy) { f.y += f.vy * dt; if (f.bounce && (f.y < f.r || f.y > RH - f.r)) { f.vy = -f.vy; f.y = clamp(f.y, f.r, RH - f.r); } }
      f.a += (f.spin || 0) * dt;
      withPlayer(f.P, () => {
        if (f.on) { if (f.on.alive) { f.x = f.on.x; f.y = f.on.y; } else if (f.lost) f.lost(); }
        if (f.tick) f.tick(dt);
        if (f.dmg || f.dps || f.slow) {
          f.q = (f.q || 0) - dt;
          const pulse = f.q <= 0; if (pulse) f.q = 0.25;
          for (const sn of room.snakes.slice()) {
            if (!foe(sn) || (!f.dmg && !pulse) || !sn.hitTest(f.x, f.y, f.r)) continue;
            if (f.slow) sn.slow = Math.max(sn.slow, 0.5);
            if (f.twist && !sn.isBoss) sn.ang += 1.1;
            if (f.dps && pulse) sn.hurt(f.dps * 0.25, f.x, f.y);
            if (f.dmg) { const m = f.hit || (f.hit = new Map()); if (f.t - (m.has(sn) ? m.get(sn) : -9) > 0.6) { m.set(sn, f.t); sn.hurt(f.dmg, f.x, f.y); Sfx.clank(); if (f.bonk) f.bonk(sn); if (f.once) f.t = f.life; } }
          }
        }
        if (f.eat) for (let i = G.venom.length - 1; i >= 0; i--) { const v = G.venom[i]; if (!v.friendly && dist2(v.x, v.y, f.x, f.y) < (f.r + v.r) * (f.r + v.r)) { burst(v.x, v.y, 3, v.col, { min: 20, max: 60, lmin: 0.2, lmax: 0.4 }); G.venom.splice(i, 1); } }
        if (f.t >= f.life) { const i = L.indexOf(f); if (i >= 0) L.splice(i, 1); if (f.end) f.end(); }
      });
    }
  }
  {
    const ur0 = updateRoom9;
    updateRoom9 = function (dt, room, frozen) {
      ur0(dt, room, frozen);
      if (dt > 0 && room && room.fx15 && room.fx15.length) safe(() => { if (!room.locked) for (const f of room.fx15) if (f.fight) f.t = Math.max(f.t, f.life); stepFx(room, dt); });
    };
    Hooks.layer('Game.enterRoom', 'v15 wild', function (next, room) {
      const old = G.room; if (old) old.fx15 = null;
      const r = next.apply(this, [].slice.call(arguments, 1));
      safe(() => { for (const P of players14()) { P.rope15 = null; P.caught15 = 0; P.shop15 = 0; P.spin15 = 0; P.tile15 = -1; P.wait15 = 0;
        if (has(P, 'roulette') && room && room.locked) withPlayer(P, () => { const q = Math.random(); P.spin15 = q < 0.45 ? 1 : q < 0.9 ? 2 : 3; if (P.spin15 === 3) P.heal(1); say(P, ['RED', 'BLACK', 'GREEN'][P.spin15 - 1], ['#ff5a6a', '#b8b0c0', '#6ae08a'][P.spin15 - 1], true); }); } });
      return r;
    });
    Hooks.layer('Game.loadLevel', 'v15 wild', function (next, i) {
      const r = next.apply(this, [].slice.call(arguments, 1));
      safe(() => { for (const P of players14()) { P.crown15 = 1; if (i > 0 && has(P, 'refund')) withPlayer(P, () => { G.run.coins += 8; P.heal(2); say(P, 'REFUND', '#ffd84a', true); }); } });
      return r;
    });
  }

  /* ------------------------------------------------------------------ numbers */
  const inFight = () => !!(G.room && G.room.locked);
  {
    const dk0 = dmgK9;
    dmgK9 = function (P) {
      let k = dk0(P);
      if (!P || !P.items) return k;
      const room = G.room, fight = inFight();
      if (P.hop15 > 0) k *= 1.4;
      if (P.kinds15 && has(P, 'boots')) k *= 1 + Math.min(0.3, 0.015 * (P.kinds15.split('|').length - 1));
      if (P.crown15 && has(P, 'paper')) k *= 1.22;
      if (P.spin15 & 1) k *= 1.3;
      if (!fight) return k;
      if (P.fightT < 8 && has(P, 'speedrun')) k *= 1.35;
      if (P.fightT > 18 && has(P, 'overtime')) k *= 1.35;
      if (has(P, 'corner') && Math.min(P.x, RW - P.x) < 68 && Math.min(P.y, RH - P.y) < 68) k *= 1.4;
      if (has(P, 'crystal') && room.snakes.some((s) => s.isBoss && s.alive)) k *= 1.3;
      if (has(P, 'group') || has(P, 'lone')) {
        let n = 0; for (const s of room.snakes) if (s.alive && s.state === 'active') n++;
        if (has(P, 'group')) k *= 1 + Math.min(0.4, 0.05 * n);
        if (n === 1 && has(P, 'lone')) k *= 1.45;
      }
      return k;
    };
    const rk0 = rateK9;
    rateK9 = function (P) {
      let k = rk0(P);
      if (!P || !P.items) return k;
      if (P.spin15 & 2) k *= 0.8;
      if (inFight()) {
        if (P.fightT > 18 && has(P, 'overtime')) k *= 0.87;
        if (has(P, 'centre') && dist2(P.x, P.y, RW / 2, RH / 2) < 62 * 62) k *= 0.77;
      }
      return k;
    };
    const sk0 = speedK9;
    speedK9 = function (P, room) {
      let k = sk0(P, room);
      if (P.rod15 > 0) k *= 1.25;
      if (P.moon15 > 0) k *= 1.12;
      return k;
    };
    const pc0 = priceOf;
    priceOf = function (p) { const c = pc0(p), P = G.player; return P && G.room && G.room.type === 'shop' && (P.shop15 || 0) < 12 && has(P, 'friday') ? Math.max(1, Math.ceil(c * 0.6)) : c; };
  }

  /* ------------------------------------------------------------------ shooting */
  {
    const fr0 = fire9;
    fire9 = function (P, base) {
      fr0(P, base);
      const room = G.room; if (!room) return;
      safe(() => {
        const x = P.x, y = P.y, cx = Math.cos(base), cy = Math.sin(base);
        const shot = (a, o) => makeSeed(P, x + Math.cos(a) * 12, y + Math.sin(a) * 12 - 2, a, o);
        if (has(P, 'mug') && nth(P, 'mug', 8)) put(room, { P, icon: 'mug_w', R: 11, x: x + cx * 14, y: y + cy * 14, r: 10, vx: cx * 210, vy: cy * 210, bounce: 1, spin: 9, life: 4, dmg: seedDmg(P) * 0.8 });
        if (has(P, 'echo') && nth(P, 'echo', 4)) put(room, { P, x, y, r: 6, life: 0.5, ghost: base, end() { const s = makeSeed(P, x + cx * 10, y + cy * 10 - 2, base, { mult: 1 }); s.look9 = ['#4a3a6a', '#d8c8ff', '#b8a0ff']; } });
        if (has(P, 'crossfire') && nth(P, 'cross', 6)) { const sn = near(room, x, y, 500); if (sn) for (const [qx, qy] of [[14, 14], [RW - 14, 14], [14, RH - 14], [RW - 14, RH - 14]]) { const s = seedAt(P, qx, qy, sn, 0.6); s.life *= 2; ring(qx, qy, 4, '#e83a50'); } }
        if (has(P, 'pocket') && nth(P, 'pocket', 5)) {
          const sn = near(room, x, y, 500);
          if (sn) { const a = sn.ang + Math.PI, d = sn.headR + 16, qx = clamp(sn.x + Math.cos(a) * d, 8, RW - 8), qy = clamp(sn.y + Math.sin(a) * d, 8, RH - 8); ring(qx, qy, 3, '#9a5aff'); ring(x, y, 3, '#5ad8ff'); seedAt(P, qx, qy, sn, 1.5, 1); }
        }
        if (has(P, 'bowling') && nth(P, 'bowl', 12)) { const s = shot(base, { mult: 1.6, size: 2.4 }); s.pierce = s.cannon = true; s.bowl15 = 0; s.vx *= 0.8; s.vy *= 0.8; s.life *= 1.6; s.look9 = ['#2a3a8a', '#8aa0ff', '#5a7aff']; }
        if (has(P, 'money') && nth(P, 'money', 10) && G.run.coins > 0) { G.run.coins--; const s = shot(base, { mult: 4, size: 1.6 }); s.pierce = true; s.look9 = ['#3a8a4a', '#e8ffe8', '#8ad88a']; Sfx.register(); say(P, '-1', '#ffd84a'); }
        if (has(P, 'breath') && P.wait15 > 1.5) { for (let i = -3; i <= 3; i++) shot(base + i * 0.15 + 0.03, { mult: 0.6, size: 0.85 }); burst(x + cx * 14, y + cy * 14, 10, '#dff4ff', { ang: base, spread: 0.6, min: 60, max: 180, lmin: 0.2, lmax: 0.5 }); Sfx.puff(); }
        P.wait15 = 0;
        if (P.caught15 > 0) {
          for (let i = 0; i < P.caught15; i++) { const v = spawnVenom(x + cx * 16, y + cy * 16, base + (i - (P.caught15 - 1) / 2) * 0.22, 300, '#ffd27a'); v.friendly = true; v.life = 2; }
          P.caught15 = 0; P.t_juggle = 5; say(P, 'CATCH', '#ffd27a'); Sfx.spit();
        }
      });
    };
    const sd0 = seed9;
    seed9 = function (P, s, o) {
      sd0(P, s, o);
      if (!P.items) return;
      if (has(P, 'snowball')) { s.snow15 = true; if (!s.look9) s.look9 = ['#a8c8e8', '#ffffff', '#dff0ff']; }
      if (!s.boom && has(P, 'mines')) s.mine15 = true;
      if (!s.boom && has(P, 'second')) s.again15 = true;
      if (P.moon15 > 0 && o.inherit) s.dmg *= 1.3;
    };
    const ht0 = hit9;
    hit9 = function (room, s, sn, dmg) {
      ht0(room, s, sn, dmg);
      const P = (s && s.owner14) || G.player; if (!P || !sn || !P.items || !s) return;
      safe(() => {
        if (s.bowl15 != null && ++s.bowl15 === 3) { for (const q of room.snakes) if (foe(q)) stun(q, 1); say(sn, 'STRIKE!', '#8aa0ff', true); Meta.add('strikes15'); Sfx.boom(); G.shake = Math.max(G.shake, 6); }
        if (has(P, 'voodoo') && room.locked) {
          if (!room.snakes.some((q) => q.doll15 && q.alive)) { sn.doll15 = true; say(sn, 'DOLL', '#e83a50'); }
          if (sn.doll15) { let n = 0; for (const q of room.snakes.slice()) if (q !== sn && foe(q) && n++ < 6) q.hurt(dmg * 0.25, q.x, q.y); }
        }
        if (P.karma15 > 0) { P.karma15--; if (sn.canBeHit()) sn.hurt(dmg * 2, s.x, s.y); say(sn, 'KARMA', '#f2ecd8'); }
        if (has(P, 'glitch') && Math.random() < 1 / 12 && sn.canBeHit()) { stun(sn, 1); sn.hurt(dmg, s.x, s.y); put(room, { P, x: sn.x, y: sn.y, r: sn.headR, life: 0.5, glitch: 1 }); say(sn, '404', '#3affd8'); }
        if (P.walk15 >= 260 && has(P, 'socks')) {
          P.walk15 = 0; const L = room.snakes.filter((q) => q !== sn && foe(q)).sort((a, b) => dist2(a.x, a.y, sn.x, sn.y) - dist2(b.x, b.y, sn.x, sn.y)).slice(0, 3);
          for (const q of [sn].concat(L)) { if (q !== sn) addP({ kind: 'zap', x: sn.x, y: sn.y, x2: q.x, y2: q.y, vx: 0, vy: 0, r: 1, life: 0.25, col: '#ffe85a', glow: true, drag: 0, seed: q.x }); if (q.canBeHit()) q.hurt(seedDmg(P) * 1.5, q.x, q.y); }
          Sfx.zap(); flashLight(sn.x, sn.y, 80, 0.7, 0.25);
        }
      });
    };
    const vh0 = venomHit9;
    venomHit9 = function (v, P) {
      const r = vh0(v, P);
      if (r || P.inv > 0 || P.dashT > 0 || P.dying > 0 || P.escaping > 0) return r;
      if (has(P, 'juggler') && !(P.t_juggle > 0) && (P.caught15 || 0) < 4) { P.caught15 = (P.caught15 || 0) + 1; Sfx.blip(); return 1; }
      return r;
    };
  }

  /* ------------------------------------------------------------------ bites, kills, rooms, pickups */
  Hooks.layer('Player.hurt', 'v15 wild', function (next, n, sx, sy, src) {
    const hp0 = this.hp, r = next.call(this, n, sx, sy, src), P = this;
    if (r && P.hp < hp0) safe(() => {
      if (P.crown15 && has(P, 'paper')) say(P, 'RIP', '#ffd84a');
      P.crown15 = 0;
      if (has(P, 'karma')) P.karma15 = 3;
      if (has(P, 'insure') && G.run) { G.run.coins += 3; say(P, '+3', '#ffd84a'); Sfx.register(); }
    });
    return r;
  });
  {
    let again = false;
    const ok0 = onKill9;
    onKill9 = function (sn, room, P) {
      ok0.apply(this, arguments);
      if (!P || !room || !sn || !P.items) return;
      safe(() => {
        if (has(P, 'butterfly') && (P.n_wings || 0) < 60) {
          P.n_wings = (P.n_wings || 0) + 1; const q = Math.floor(Math.random() * 4);
          if (q === 0) P.dmg *= 1.01; else if (q === 1) P.fireDelay *= 0.99; else if (q === 2) P.speed *= 1.01; else P.range *= 1.01;
        }
        if (has(P, 'boots')) { const k = '|' + sn.kind; if (!((P.kinds15 || '') + '|').includes(k + '|')) P.kinds15 = (P.kinds15 || '') + k; }
        if (has(P, 'domino')) { const q = room.snakes.filter((o) => o !== sn && foe(o)).sort((a, b) => dist2(a.x, a.y, sn.x, sn.y) - dist2(b.x, b.y, sn.x, sn.y))[0]; if (q) { q.hurt(q.maxHp * (q.isBoss ? 0.02 : 0.15), q.x, q.y); addP({ kind: 'zap', x: sn.x, y: sn.y, x2: q.x, y2: q.y, vx: 0, vy: 0, r: 1, life: 0.2, col: '#f2ecd8', drag: 0, seed: q.y }); } }
        if (has(P, 'pinata') && nth(P, 'pinata', 5)) { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, s = makeSeed(P, sn.x + Math.cos(a) * 8, sn.y + Math.sin(a) * 8, a, { mult: 0.6, size: 0.9, noCan: true }); s.sprinkle = HAGEL_COLS[i % HAGEL_COLS.length]; } dropCoins(room, sn.x, sn.y, 1); say(sn, 'PIÑATA', '#ff5ab4', true); Sfx.popcorn(); }
        if (has(P, 'finale') && room.locked && !room.snakes.some((o) => o !== sn && o.alive)) { dropCoins(room, sn.x, sn.y, 2); if (Math.random() < 1 / 3) dropHeart(room, sn.x, sn.y, 1); for (const c of ['#ffd84a', '#ff5a8a', '#5ad8ff']) burst(sn.x, sn.y, 12, c, { min: 60, max: 220, lmin: 0.4, lmax: 0.9, glow: true }); Sfx.boom(); }
        if (!again && has(P, 'dejavu') && Math.random() < 0.25) { again = true; try { onKill9(sn, room, P); say(sn, 'DÉJÀ VU', '#b8a0ff'); } finally { again = false; } }
      });
    };
    const c0 = collect9;
    collect9 = function (id, P) {
      c0(id, P);
      if (!P || !P.items) return;
      if (NEW[id] && G.state === 'play') Meta.add('wildItems15');
      if (id !== 'copier_w' && has(P, 'copier') && nth(P, 'copier', 4)) { const room = G.room; setTimeout(() => { if (G.room === room && G.state === 'play') withPlayer(P, () => { const f = nearestFreeCell(room, clamp(P.x + 44, 30, RW - 30), P.y); spawnItem(room, f.x, f.y, 0.1); floatText(f.x, f.y - 30, 'COPY', '#3ad8ff', true); }); }, 500); }
    };
  }
  const COOKIE = ['LUCKY NUMBER: 7', 'BEWARE OF SNAKES', 'YOU WILL BE BITTEN', 'TRUST NO ROPE', 'EAT MORE FRUIT', 'NOT TODAY'];
  Hooks.layer('Game.clearRoom', 'v15 wild', function (next, room) {
    const was = room && room.cleared, r = next.call(this, room);
    if (!was && room && G.run) safe(() => {
      for (const P of players14()) {
        if (P.dying > 0 || P.ghost14) continue;
        withPlayer(P, () => {
          if (has(P, 'interest')) { const n = Math.min(4, Math.floor(G.run.coins / 8)); if (n) { G.run.coins += n; say(P, '+' + n, '#8fe07a'); } }
          if (has(P, 'loan')) {
            if (G.run.coins >= 2) { G.run.coins -= 2; say(P, '-2', '#ffd84a'); }
            else if (P.hp > 1) { P.hp--; P.bites.push({ a: BITE_ANGLES[P.bites.length % BITE_ANGLES.length], t: G.t }); say(P, 'LATE FEE', '#ff6a6a', true); Sfx.crunch(); }
          }
          if (has(P, 'fortune')) {
            const q = Math.random();
            if (q < 0.3) { dropCoins(room, P.x, P.y - 20, 2); say(P, 'WEALTH', '#ffd84a'); }
            else if (q < 0.52) { P.heal(1); say(P, 'HEALTH', '#ff8a8a'); }
            else if (q < 0.74) { P.dmg *= 1.02; say(P, 'POWER', '#ff9a3a'); }
            else say(P, COOKIE[Math.floor(Math.random() * COOKIE.length)], '#f2e6d0');
          }
          if (has(P, 'cleaning')) for (const o of room.obs.slice()) if (o.breakable && !o.broken && (o.type === 'urn' || o.type === 'gold')) breakObstacle(room, o);
        });
      }
    });
    return r;
  });

  /* ------------------------------------------------------------------ every step, per apple */
  {
    const up0 = updatePlayer9;
    updatePlayer9 = function (P, dt, room, sp) { up0(P, dt, room, sp); if (P.items.length) safe(() => { has(P, ''); if (P.f15) tick(P, dt, room, sp); }); };
  }
  function tick(P, dt, room, sp) {
    P.shop15 = (P.shop15 || 0) + dt; P.wait15 = (P.wait15 || 0) + dt;
    if (P.hop15 > 0) P.hop15 -= dt;
    if (P.rod15 > 0) P.rod15 -= dt;
    if (P.moon15 > 0) P.moon15 -= dt;
    if (P.t_juggle > 0) P.t_juggle -= dt;
    if (P.dying > 0) return;
    const fight = fighting10(room), dd = seedDmg(P);
    // seeds in the air
    if (has(P, 'snowball') || has(P, 'mines') || has(P, 'second')) for (const s of G.seeds) {
      if (!mine(s, P)) continue;
      if (s.snow15 && !s.back) { if (s.sz15 == null) { s.sz15 = s.size || 1; s.dm15 = s.dmg; } const u = Math.min(1, s.t / s.life); s.size = s.sz15 * (1 + u); s.dmg = s.dm15 * (1 + 0.5 * u); }
      if (s.t + dt * 1.01 < s.life || s.hits || s.x < 4 || s.y < 4 || s.x > RW - 4 || s.y > RH - 4) continue;
      if (s.again15) { s.again15 = false; const q = near(room, s.x, s.y, 210); if (q) { const v = Math.hypot(s.vx, s.vy), a = Math.atan2(q.y - s.y, q.x - s.x); s.vx = Math.cos(a) * v; s.vy = Math.sin(a) * v; s.rot = a; s.t = s.life * 0.25; burst(s.x, s.y, 4, '#ffd27a', { min: 20, max: 60, lmin: 0.2, lmax: 0.4, glow: true }); continue; } }
      if (s.mine15 && fight) { s.mine15 = false; const M = fxOf(room).filter((f) => f.mine && f.P === P); if (M.length >= 10) M[0].t = M[0].life; put(room, { P, icon: 'mines_w', R: 7, x: s.x, y: s.y, r: 7, life: 7, dmg: dd * 1.2, once: 1, mine: 1, fight: 1, bonk() { burst(this.x, this.y, 10, '#ff8a3a', { min: 40, max: 130, lmin: 0.2, lmax: 0.5, glow: true }); Sfx.boom(); } }); }
    }
    if (has(P, 'moonwalk') && P.aimHold > 0 && sp > 40 && (P.vx * P.aimX + P.vy * P.aimY) / sp < -0.5) P.moon15 = 0.15;
    if (has(P, 'socks') && (P.walk15 || 0) < 260) { P.walk15 = (P.walk15 || 0) + sp * dt; if (P.walk15 >= 260) { say(P, 'ZZT', '#ffe85a'); Sfx.zap(); } }
    if (has(P, 'heavyair')) for (const v of G.venom) if (!v.air15 && !v.friendly) { v.air15 = true; v.vx *= 0.78; v.vy *= 0.78; v.life *= 1.15; }
    // coins that shoot
    if (has(P, 'change')) { const n = G.run.coinsGot || 0; if (P.coin15 != null && n > P.coin15 && fight) for (let i = 0; i < Math.min(4, n - P.coin15); i++) { const q = near(room, P.x, P.y, 420); if (q) { const s = seedAt(P, P.x, P.y - 4, q, 1.5, 1.1); s.look9 = ['#a87a08', '#fff2b0', '#ffd84a']; s.home = true; } } P.coin15 = n; }
    // the rope
    if (has(P, 'lasso')) lasso(P, dt, room, dd, sp);
    if (!fight) return;
    if (has(P, 'pacman')) {
      P.t_wall = (P.t_wall || 0) - dt;
      if (P.t_wall <= 0 && !(P.rootT > 0)) {
        const e = P.r + 1.5; let x = P.x, y = P.y;
        if (P.x <= e && P.vx < -60) x = RW - P.r - 3; else if (P.x >= RW - e && P.vx > 60) x = P.r + 3;
        else if (P.y <= e && P.vy < -60) y = RH - P.r - 3; else if (P.y >= RH - e && P.vy > 60) y = P.r + 3;
        if ((x !== P.x || y !== P.y) && freeAt(room, x, y, P.r)) { ring(P.x, P.y, 8, '#ffd84a'); P.x = x; P.y = y; P.t_wall = 2.5; P.inv = Math.max(P.inv, 0.45); ring(x, y, 8, '#ffd84a'); Sfx.warp(); }
      }
    }
    if (has(P, 'hopscotch')) {
      const c = Math.floor(P.x / T), r = Math.floor(P.y / T);
      if (P.tile15 === r * COLS + c) { P.hop15 = 4; P.tile15 = -1; say(P, 'HOP!', '#b4ff3a', true); Sfx.ping(); Meta.add('hops15'); }
      if (!(P.tile15 >= 0)) for (let i = 0; i < 30; i++) { const cc = Math.floor(Math.random() * COLS), rr = Math.floor(Math.random() * ROWS); if (!room.solid(cc, rr) && Math.abs(cc - c) + Math.abs(rr - r) >= 3 && room.distMap(P.x, P.y)[rr * COLS + cc] >= 0) { P.tile15 = rr * COLS + cc; break; } }
    }
    if (has(P, 'potato') && every(P, 'potato', 7, dt, 3)) {
      const sn = near(room, P.x, P.y, 420);
      if (sn) put(room, { P, icon: 'potato_w', R: 9, up: 16, x: sn.x, y: sn.y, r: 10, life: 2, on: sn, fight: 1, lost() { const q = near(room, this.x, this.y, 260); if (q) { this.on = q; this.life = this.t + 1.2; } else this.on = null; },
        end() { aoe(room, this.x, this.y, 46, dd * 2.2); burst(this.x, this.y, 20, '#ff8a3a', { min: 60, max: 200, lmin: 0.3, lmax: 0.7, glow: true }); ring(this.x, this.y, 16, '#ffb43a'); Sfx.boom(); G.shake = Math.max(G.shake, 4); } });
    }
    if (has(P, 'rod') && every(P, 'rod', 8, dt, 4)) {
      addP({ kind: 'zap', x: P.x + 10, y: -20, x2: P.x, y2: P.y - 10, vx: 0, vy: 0, r: 1, life: 0.3, col: '#ffe85a', glow: true, drag: 0, seed: P.x });
      aoe(room, P.x, P.y, 92, dd * 1.8, 0.3); P.rod15 = 3; ring(P.x, P.y, 60, '#ffe85a'); flashLight(P.x, P.y, 180, 1, 0.3); Sfx.zap(); Sfx.boom(); G.shake = Math.max(G.shake, 5);
    }
    if (has(P, 'tornado') && every(P, 'tornado', 13, dt, 4)) { const a = Math.random() * TAU; put(room, { P, x: P.x, y: P.y, r: 30, vx: Math.cos(a) * 70, vy: Math.sin(a) * 70, bounce: 1, life: 5, dps: dd * 1.2, slow: 1, twist: 1, eat: 1, storm: 1, fight: 1 }); Sfx.whoosh10(); }
    if (has(P, 'anvil') && every(P, 'anvil', 8, dt, 3.5)) {
      let q = null; for (const sn of room.snakes) if (foe(sn) && (!q || sn.hp > q.hp)) q = sn;
      if (q) put(room, { P, icon: 'anvil_w', R: 15, fall: 1, x: q.x, y: q.y, r: 22, life: 0.85, on: q, end() { aoe(room, this.x, this.y, 24, dd * 3, 0.7); burst(this.x, this.y, 14, '#9aa0ac', { kind: 'shard', min: 50, max: 170, lmin: 0.3, lmax: 0.6 }); addDecal(room, 'crack', this.x, this.y, 18, '#000000'); say(this, 'CLANG', '#c8d0d8', true); Sfx.gavel(); G.shake = Math.max(G.shake, 6); } });
    }
    if (has(P, 'rocks') && every(P, 'rocks', 3, dt)) {
      let n = 0; for (const o of room.obs) { if (o.type !== 'rock' || n >= 6) continue; const q = near(room, o.x, o.y, 260); if (!q) continue; n++; const a = Math.atan2(q.y - o.y, q.x - o.x); o.shake = 0.3; seedAt(P, o.x + Math.cos(a) * 30, o.y + Math.sin(a) * 30, q, 0.45); }
      if (n) Sfx.bassWave();
    }
    if (has(P, 'cement') && every(P, 'cement', 9, dt, 4)) { const q = near(room, P.x, P.y, 420); if (q) { stun(q, 2); put(room, { P, x: q.x, y: q.y, r: q.headR + 5, life: q.isBoss ? 0.5 : 2, on: q, slab: 1 }); say(q, 'SPLOSH', '#b8b8be'); Sfx.thud(); } }
    if (has(P, 'charmer') && every(P, 'charmer', 12, dt, 4)) {
      let q = null, bd = 1e9; for (const sn of room.snakes) { const d = dist2(sn.x, sn.y, P.x, P.y); if (foe(sn) && !sn.isBoss && d < bd) { bd = d; q = sn; } }
      if (q) { q.daze = Math.max(q.daze || 0, 5); say(q, '♪ ♫', '#ff7af0', true); Sfx.ping(); put(room, { P, x: q.x, y: q.y, r: 40, life: 5, on: q, love: 1, fight: 1, tick(h) { this.k = (this.k || 0) - h; if (this.k > 0) return; this.k = 0.4; for (const o of room.snakes.slice()) if (o !== this.on && foe(o) && o.hitTest(this.x, this.y, 40)) o.hurt(dd, this.x, this.y); } }); }
    }
    if (has(P, 'duck') && every(P, 'duck', 5, dt)) {
      for (let i = G.venom.length - 1; i >= 0; i--) { const v = G.venom[i]; if (!v.friendly && dist2(v.x, v.y, P.x, P.y) < 88 * 88) { burst(v.x, v.y, 4, v.col, { min: 20, max: 60, lmin: 0.2, lmax: 0.4 }); G.venom.splice(i, 1); } }
      for (const sn of room.snakes) if (foe(sn) && dist2(sn.x, sn.y, P.x, P.y) < 88 * 88) sn.stagger = Math.max(sn.stagger, 0.5);
      floatText(P.x - 18, P.y - 14, 'QUACK', '#ffd23a'); Sfx.squeak();
    }
    if (has(P, 'cart15') && every(P, 'cart', 10, dt, 4)) { const d = Math.random() < 0.5 ? 1 : -1; put(room, { P, icon: 'cart15', R: 18, flip: d < 0, x: d > 0 ? -20 : RW + 20, y: P.y, r: 18, vx: d * 330, life: (RW + 40) / 330, dmg: dd * 2.2 }); Sfx.dingdong(); }
    if (has(P, 'lamp') && every(P, 'lamp', 4, dt)) { const a = Math.random() * TAU; put(room, { P, x: P.x, y: P.y, r: 15, vx: Math.cos(a) * 24, vy: Math.sin(a) * 24, bounce: 1, life: 6, dps: dd * 1.1, blob: 1, fight: 1 }); }
    if (has(P, 'eye') && every(P, 'eye', 0.5, dt)) { const q = near(room, P.x, P.y, 270); if (q) { const s = seedAt(P, P.x, P.y - 16, q, 0.4, 0.7); s.look9 = ['#5a1a5a', '#ffd8ff', '#ff3ad8']; } }
    if (has(P, 'mob') && every(P, 'mob', 20, dt, 5)) {
      say(P, 'FLASH MOB', '#ffd27a', true); Sfx.horn();
      for (let i = 0; i < 4; i++) put(room, { P, x: P.x, y: P.y, r: 6, life: 7, mob: i, fight: 1, cd: 0.3 + i * 0.12, tick(h) {
        const a = this.t * 1.8 + i * TAU / 4, k = Math.min(1, h * 9); this.x += (clamp(P.x + Math.cos(a) * 42, 8, RW - 8) - this.x) * k; this.y += (clamp(P.y + Math.sin(a) * 34, 8, RH - 8) - this.y) * k;
        this.cd -= h; if (this.cd <= 0) { const q = near(room, this.x, this.y, 260); this.cd = q ? 0.5 : 0.2; if (q) seedAt(P, this.x, this.y - 3, q, 0.35, 0.6); } } });
    }
    if (has(P, 'button') && every(P, 'button', 25, dt, 8)) {
      say(P, '*CLICK*', '#ff5a5a', true); for (const sn of room.snakes.slice()) if (foe(sn)) sn.hurt(dd * (sn.isBoss ? 2.5 : 5), sn.x, sn.y);
      P.cool = Math.max(P.cool, 1.5); G.shake = Math.max(G.shake, 12); G.whiteout = Math.max(G.whiteout, 0.35); for (const r of [20, 60, 110]) ring(P.x, P.y, r, '#ff5a3a'); Sfx.boom(true);
    }
    if (G.whiteout > 0 && !(P.escaping > 0) && has(P, 'button')) G.whiteout = Math.max(0, G.whiteout - dt);
    if (has(P, 'sender') && every(P, 'sender', 10, dt, 5)) {
      let n = 0; for (const v of G.venom) { if (v.friendly) continue; const q = near(room, v.x, v.y, 600); if (!q) break; const a = Math.atan2(q.y - v.y, q.x - v.x), sp0 = Math.max(200, Math.hypot(v.vx, v.vy) * 1.3); v.vx = Math.cos(a) * sp0; v.vy = Math.sin(a) * sp0; v.friendly = true; v.kind = null; v.home = null; v.t = 0; v.life = 2.4; v.col = '#ffd27a'; n++; }
      if (n) { say(P, 'RETURN TO SENDER', '#ffd27a', true); Sfx.whoosh10(); } else P.t_sender = 1;
    }
    if (has(P, 'landlord') && every(P, 'rent', 0.5, dt)) for (const sn of room.snakes.slice()) { if (!foe(sn)) continue; sn.stay15 = (sn.stay15 || 0) + 0.5; if (sn.stay15 === 10) say(sn, 'RENT', '#ffd84a'); if (sn.stay15 >= 10) sn.hurt(sn.maxHp * (sn.isBoss ? 0.005 : 0.03), sn.x, sn.y, true); }
    if (has(P, 'alien') && every(P, 'alien', 16, dt, 6)) {
      let q = null; for (const sn of room.snakes) if (foe(sn) && (!q || (q.isBoss && !sn.isBoss) || (sn.isBoss === q.isBoss && sn.hp < q.hp))) q = sn;
      if (q) { stun(q, 1.4); Sfx.warp(); put(room, { P, icon: 'alien_w', R: 26, up: 46, ufo: 1, x: q.x, y: q.y, r: 10, life: 1.3, on: q, end() { const sn = this.on; if (!sn || !sn.canBeHit()) return; if (sn.isBoss || sn.mini) sn.hurt(dd * 6, sn.x, sn.y); else { say(sn, 'TAKEN', '#8aff8a', true); sn.hurt(sn.hp + 1, sn.x, sn.y, true); } } }); }
    }
  }
  function lasso(P, dt, room, dd, sp) {
    const L = P.rope15 || (P.rope15 = []);
    P.t_rope = (P.t_rope || 0) - dt;
    if (P.t_rope > 0) return;
    P.t_rope = 0.07;
    const last = L[L.length - 1];
    if (last && dist2(last.x, last.y, P.x, P.y) > 60 * 60) L.length = 0;          // teleported: a new rope
    if (sp > 20 && (!last || dist2(last.x, last.y, P.x, P.y) > 16)) L.push({ x: P.x, y: P.y });
    else if (L.length) L.shift();
    if (L.length > 46) L.shift();
    for (let i = 0; i < L.length - 10; i++) {
      if (dist2(L[i].x, L[i].y, P.x, P.y) > 13 * 13) continue;
      const poly = L.slice(i); let A = 0;
      for (let j = 0; j < poly.length; j++) { const a = poly[j], b = poly[(j + 1) % poly.length]; A += a.x * b.y - b.x * a.y; }
      if (Math.abs(A) < 3000) continue;
      const inside = (x, y) => { let c = false; for (let j = 0, k = poly.length - 1; j < poly.length; k = j++) { const a = poly[j], b = poly[k]; if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) c = !c; } return c; };
      let n = 0; for (const sn of room.snakes.slice()) if (foe(sn) && inside(sn.x, sn.y)) { n++; stun(sn, 1); sn.hurt(dd * 3, sn.x, sn.y); }
      put(room, { P, x: P.x, y: P.y, r: 1, life: 0.45, poly });
      if (n) { say(P, 'YEEHAW', '#c89a5a', true); Meta.add('roped15', n); Sfx.whoosh10(); G.shake = Math.max(G.shake, 4); }
      P.rope15 = []; P.t_rope = 0.8;
      return;
    }
  }

  /* ------------------------------------------------------------------ drawing (the shapes are in the wildart chunk) */
  const ART = () => { const A = B.WILD15 && B.WILD15.art; if (!A && typeof CHUNKS14 !== 'undefined' && CHUNKS14.core) CHUNKS14.load('wildart'); return A; };
  /* the icon of a powerup, curse or downgrade of this pack; a plain seed for the moment the art is still loading */
  function icon15(c, id, R) {
    const A = ART(); if (A && A.ICON[id]) { A.shape(c, A.ICON[id], R); return; }
    seedShape(c, 0, 0, R * 0.6, 0.6); c.fillStyle = '#4a2c18'; c.fill(); c.strokeStyle = '#ffd9a0'; c.lineWidth = R * 0.12; c.stroke();
  }
  {
    const di0 = drawItemIcon;
    drawItemIcon = function (c, id, S, t = 0) {
      if (!NEW[id]) return di0.apply(this, arguments);
      const R = S / 2; c.save(); c.translate(0, Math.sin(t * 2.4) * R * 0.03); c.rotate(Math.sin(t * 1.7) * 0.05); safe(() => icon15(c, id, R * 0.95)); c.restore();
    };
  }
  {
    const dv0 = drawVenomBodies;
    drawVenomBodies = function (c, t) {
      dv0(c, t);
      const room = G.room; if (!room) return;
      safe(() => {
        if (room.fx15 && room.fx15.length) { const A = ART(); if (A) for (const f of room.fx15) A.drawFx(c, f, t); }
        for (const sn of room.snakes) if (sn.doll15 && sn.alive) { c.save(); c.translate(sn.x, sn.y - sn.headR - 14 + Math.sin(t * 4) * 2); icon15(c, 'voodoo_w', 8); c.restore(); }
        for (const P of players14()) {
          if (P.dying > 0 || !P.f15) continue;
          for (let i = 0; i < (P.caught15 || 0); i++) { const a = t * 5 + i * TAU / P.caught15, x = P.x + Math.cos(a) * 24, y = P.y - 4 + Math.sin(a) * 18; c.fillStyle = O; circle(c, x, y, 5.4); c.fillStyle = '#d8c454'; circle(c, x, y, 4.2); }
          if (has(P, 'duck')) { const x = P.x - 20, y = P.y + 9 - Math.abs(Math.sin(t * 6)) * 2; c.fillStyle = 'rgba(0,0,0,0.28)'; ell(c, x, P.y + 15, 7, 2.4); c.fill(); c.save(); c.translate(x, y); c.rotate(Math.sin(t * 6) * 0.12); icon15(c, 'duck_w', 9); c.restore(); }
          if (has(P, 'eye') && !(P.inv > 0 && Math.floor(P.inv * 14) % 2 === 0)) { const y = P.y - 13 - (P.hopH || 0); c.fillStyle = O; ell(c, P.x, y, 4.6, 3.2); c.fill(); c.fillStyle = '#f2ecd8'; ell(c, P.x, y, 3.8, 2.4); c.fill(); c.fillStyle = '#b05aff'; circle(c, P.x + (P.lookX || 0) * 1.4, y, 1.5); }
          if (P.walk15 >= 260 && has(P, 'socks')) { c.strokeStyle = '#ffe85a'; c.lineWidth = 1.4; for (let i = 0; i < 3; i++) { const a = Math.floor(t * 14) * 2.4 + i * 2.1; c.beginPath(); c.moveTo(P.x + Math.cos(a) * 13, P.y + Math.sin(a) * 13); c.lineTo(P.x + Math.cos(a + 0.3) * 18, P.y + Math.sin(a + 0.3) * 18); c.lineTo(P.x + Math.cos(a) * 22, P.y + Math.sin(a) * 22); c.stroke(); } }
        }
      });
    };
    // on the floor, under everything: the lit tile and the rope
    const df0 = drawFloorThings;
    drawFloorThings = function (c, room, t) {
      const r = df0.apply(this, arguments);
      safe(() => {
        for (const P of players14()) {
          if (!P.f15 || P.dying > 0) continue;
          if (P.tile15 >= 0 && room.locked && has(P, 'hopscotch')) {
            const x = (P.tile15 % COLS) * T, y = Math.floor(P.tile15 / COLS) * T, h = 0.5 + 0.5 * Math.sin(t * 6);
            c.fillStyle = `rgba(180,255,58,${0.28 + 0.2 * h})`; rrect(c, x + 3, y + 3, T - 6, T - 6, 5); c.fill(); c.strokeStyle = '#e8ffb0'; c.lineWidth = 1.6 + h; c.stroke();
            c.globalCompositeOperation = 'lighter'; glowDot(c, x + T / 2, y + T / 2, 36, '#b4ff3a', 0.3 + 0.15 * h); c.globalCompositeOperation = 'source-over';
          }
          const L = P.rope15;
          if (L && L.length > 2 && has(P, 'lasso')) { c.strokeStyle = 'rgba(200,154,90,0.65)'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(L[0].x, L[0].y + 8); for (const q of L) c.lineTo(q.x, q.y + 8); c.lineTo(P.x, P.y + 8); c.stroke(); }
        }
      });
      return r;
    };
  }

  /* ------------------------------------------------------------------ texts */
  for (const s of ['RED', 'BLACK', 'GREEN', 'REFUND', 'CATCH', 'STRIKE!', 'DOLL', 'KARMA', 'RIP', 'PIÑATA', 'DÉJÀ VU', 'COPY', 'LATE FEE', 'WEALTH', 'HEALTH', 'POWER', 'ZZT', 'HOP!', 'CLANG', 'SPLOSH', 'QUACK', 'FLASH MOB', '*CLICK*', 'RETURN TO SENDER', 'RENT', 'TAKEN', 'YEEHAW'].concat(COOKIE)) if (!TEXT_LIT9.popups.includes(s)) TEXT_LIT9.popups.push(s);
  safe(() => { const V = B.V12; Object.assign(V.CLEAR12.items, CLEAR); V.install(NEW, V.CLEAR12.items); });
    Hooks.layer('Game.startRun', 'v15 wild art', function (next) { safe(ART); return next.apply(this, [].slice.call(arguments, 1)); });
  B.WILD15 = { ITEMS: NEW, IDS, icon15, has, put, fxOf, near, foe, stun, aoe, say, every, nth, art: null };
})();
