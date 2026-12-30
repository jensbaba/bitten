// v15 wild pack: every new powerup, curse, downgrade, wild room, run rule, daily twist and contract runs in a real fight with drawing on,
// and no error may be caught along the way. Plus the engine fixes of v15: game timers are held while paused, settings survive a reload,
// hook chains, the seed effects that can be measured. Usage: node test/wild15.js [shotdir]
const { launch, open, startRun, ROOT } = require('./lib');
const path = require('path'), fs = require('fs');
const shots = process.argv[2];
let bad = 0;
const ok = (name, v, more) => { if (!v) bad++; console.log(`${v ? 'ok  ' : 'FAIL'} ${name}${more !== undefined && (more !== '' && (!v || more)) ? '  ' + (typeof more === 'string' ? more : JSON.stringify(more)) : ''}`); };
(async () => {
  const b = await launch();
  const pages = [];
  async function setup() {
  // a small screen: the drawing code runs all the same, the software canvas of a test machine is many times faster
  const { page, log } = await open(b, 'file://' + path.join(ROOT, 'index.html'), { ctx: { viewport: shots ? { width: 1280, height: 800 } : { width: 420, height: 320 } } });
  await page.evaluate(() => window.__bitten.CHUNKS14.loadAll());
  await startRun(page);
  await page.evaluate(() => {
    window.requestAnimationFrame = () => 0;                                  // the test drives every step
    const B = window.__bitten, W = B.WILD15;
    window.fresh = (mode = 'arcade', char = 'apple') => { Save.data.char = char; Save.data.unlocks[char] = true; Game.startRun(false, mode); G.trans = null; G.fade = 0; };
    // a fight in the current room: some snakes, spit, coins, a rock, the apple walking in circles and shooting
    window.fight = (o = {}) => {
      const room = G.room; room.type = 'fight'; room.cleared = false; room.locked = true; room.mod = o.mod || null; room.mt15 = 0; room.ta15 = null; room.pan15 = null; room.surv = room.surv || { on: false, len: 0, t: 0 };
      room.snakes = []; G.venom.length = 0; G.seeds.length = 0;
      (o.kinds || ['grub', 'hood', 'lamprey', 'splitter', 'grub']).forEach((k, i) => { const s = new Snake(k, 60 + i * 80, 60 + (i % 2) * 200, { emerge: false }); s.state = 'active'; if (o.hp) s.maxHp = s.hp = o.hp; room.snakes.push(s); });
      const P = G.player; P.x = RW / 2; P.y = RH / 2; P.hp = P.maxHp; P.dying = 0; P.fightT = 0; G.state = 'play';
    };
    // kills, and kills what comes out of them
    window.killAll = () => { for (let k = 0; k < 4; k++) { for (const s of G.room.snakes.slice()) s.kill(false); steps(0.7); } };
    window.steps = (sec, o = {}) => {
      const P = G.player, n0 = Math.round(sec * 60);
      B.Input.moveVec = () => o.move ? o.move(G.t, P) : ({ x: Math.cos(G.t * 1.7), y: Math.sin(G.t * 1.7) });
      B.Input.aimVec = () => { if (o.hold) return null; const s = G.room.snakes.find((q) => q.canBeHit()); if (!s) return { x: 1, y: 0 }; const d = Math.hypot(s.x - P.x, s.y - P.y) || 1; return { x: (s.x - P.x) / d, y: (s.y - P.y) / d }; };
      for (let i = 0; i < n0; i++) {
        if (G.state !== 'play' || G.trans) break;
        if (!o.mortal) { P.hp = Math.max(P.hp, 3); }
        if (o.spit !== false && i % 40 === 0) spawnVenom(20, 20, Math.atan2(P.y - 20, P.x - 20), 150);
        gameRandOn(); try { TIME15.inside(() => Game.update(1 / 60)); } finally { gameRandOff(); }
        TIME15.run(1 / 60);
        if (o.each) o.each(i, P);
        if (o.draw !== false && i % 14 === 0) B.render(1 / 60);
      }
    };
  });
  pages.push(log);
  return { page, log };
  }
  const { page, log } = await setup();
  const run = (fn, arg) => page.evaluate(fn, arg);
  /* long lists are dealt over four pages that run at the same time */
  const spread = async (ids, fn) => (await Promise.all([0, 1, 2, 3].map(async (k) => { const p = (await setup()).page, r = await p.evaluate(fn, ids.filter((_, i) => i % 4 === k)); await p.close(); return r; }))).flat();

  /* ---- registration */
  const reg = await run(() => { const W = WILD(); function WILD() { return window.__bitten.WILD15; } const A = W.art && W.art.ICON, c0 = W.IDS, all = c0.concat(Object.keys(W.CURSES), Object.keys(W.DOWNS));
    return { items: c0.length, curses: Object.keys(W.CURSES).length, downs: Object.keys(W.DOWNS).length, mods: Object.keys(W.MODS).length, rules: W.RULES.length, twists: Object.keys(W.TWISTS).length,
      noIcon: all.filter((id) => !A[id]), dupIds: [ITEM_IDS, CURSE_IDS, DOWN_IDS].map((L) => L.length - new Set(L).size), names: (() => { const s = {}, d = []; for (const id of c0) { const n = ITEMS[id].name; if (s[n]) d.push(n); s[n] = 1; } return d; })() }; });
  ok('at least 50 powerups', reg.items >= 50, reg);
  ok('every piece has an icon, no id twice', !reg.noIcon.length && reg.dupIds.every((n) => n === 0) && !reg.names.length, reg.noIcon.concat(reg.names));

  /* ---- every powerup alone, then all of them together */
  const lists = await run(() => { const W = window.__bitten.WILD15; return { items: W.IDS, bad: Object.keys(W.CURSES).concat(Object.keys(W.DOWNS)), mods: Object.keys(W.MODS) }; });
  const each = await spread(lists.items, (ids) => {
    const out = [];
    for (const id of ids) {
      fresh(); const e0 = ERR14.n; G.run.coins = 40;
      collectItem(id); fight({ hp: 30 }); steps(9);
      G.player.hurt(1, 0, 0); steps(1);
      killAll();
      steps(1.5);
      if (!G.room.cleared) out.push(id + ' room not cleared');
      const sold = sellItem9(G.player, id);
      steps(0.3);
      if (ERR14.n > e0 || !sold) out.push(id + ' ' + (sold ? '' : 'not sold ') + ERR14.log.slice(-1));
      const P = G.player; for (const k of ['x', 'y', 'dmg', 'speed', 'fireDelay', 'range', 'hp', 'maxHp']) if (!isFinite(P[k])) out.push(id + ' ' + k + '=' + P[k]);
    }
    return out;
  });
  ok('every powerup: 9 s of fight, a bite, kills, room clear, sold again', !each.length, each);
  const many = await run(() => { const W = window.__bitten.WILD15; fresh(); const e0 = ERR14.n; for (const id of W.IDS) { ITEMS[id].apply(G.player); G.player.items.push(id); } fight({ hp: 80 }); const t = performance.now(); steps(12, { draw: false }); const ms = (performance.now() - t) / 720; steps(1); return { e: ERR14.n - e0, log: ERR14.log.slice(-2), left: G.room.snakes.length, t: +G.player.fightT.toFixed(1), ms: +ms.toFixed(2), fx: (G.room.fx15 || []).length }; });
  ok('all of them at once', many.e === 0 && many.ms < 8, many);

  /* ---- the ones that can be measured */
  const m = await run(() => {
    const W = window.__bitten.WILD15, o = {}, give = (id) => { fresh(); G.player.items.push(id); ITEMS[id].apply(G.player); };
    give('pacman_w'); fight({ hp: 99, kinds: ['grub'] }); G.player.x = 30; let far = 0; steps(1.5, { hold: 1, spit: false, move: () => ({ x: -1, y: 0 }), each: (i, P) => { far = Math.max(far, P.x); } }); o.wall = far > RW - 40;
    give('lasso_w'); fight({ hp: 99, kinds: ['grub'] }); { const s = G.room.snakes[0]; s.stun = 99; s.moveTo(RW / 2, RH / 2 + 45); G.player.speed = 170; const h = s.hp; steps(3.4, { hold: 1, spit: false, move: (t, P) => { const a = Math.atan2(P.y - s.y, P.x - s.x) + 1.35 + (Math.hypot(P.x - s.x, P.y - s.y) > 48 ? 0.5 : 0); P.inv = 1; return { x: Math.cos(a), y: Math.sin(a) }; } }); o.lasso = h - s.hp; }
    give('juggler_w'); fight({ hp: 99, kinds: ['grub'] }); { const P = G.player; G.room.snakes[0].stun = 99; const h = P.hp; spawnVenom(P.x + 40, P.y, Math.PI, 200); steps(0.5, { hold: 1, spit: false, move: () => ({ x: 0, y: 0 }) }); o.juggle = [P.caught15, P.hp === h]; }
    give('mines_w'); fight({ hp: 99, kinds: ['grub'] }); { G.room.snakes[0].stun = 99; G.player.fire(0, -1); G.player.range = 60; G.player.fire(1, 0); steps(1, { hold: 1, spit: false, move: () => ({ x: 0, y: 0 }) }); o.mines = (G.room.fx15 || []).filter((f) => f.mine).length; }
    give('alien_w'); fight({ hp: 50, kinds: ['grub', 'hood'] }); G.player.t_alien = 0.1; steps(2, { hold: 1, spit: false }); o.alien = G.room.snakes.length;
    give('loan_w'); o.loan = G.run.coins; give('group_w'); fight({ hp: 99 }); { const a = seedDmg(G.player); G.room.snakes.length = 2; o.group = a / seedDmg(G.player); }
    fresh(); giveCurse('overdraft15'); o.over = G.run.coins;
    fresh(); giveCurse('reverse15'); fight({ hp: 99, kinds: ['grub'] }); G.player.rev15 = 1; { const x = G.player.x; steps(0.5, { hold: 1, spit: false, move: () => ({ x: 1, y: 0 }) }); o.reverse = G.player.x < x; }
    return o;
  });
  ok('Open Borders: out on the other side', m.wall); ok('Lasso hurts what is inside', m.lasso > 0, m.lasso); ok('Juggler catches spit', m.juggle[0] === 1 && m.juggle[1], m.juggle); ok('Seed Mines stay on the floor', m.mines >= 1, m.mines);
  ok('Beam Me Up takes a snake', m.alien === 1, m.alien); ok('Loan Shark pays 30, Overdraft 40', m.loan === 30 && m.over === 40, [m.loan, m.over]); ok('Group Discount counts snakes', m.group > 1.05, m.group); ok('Reverse Gear walks the other way', m.reverse);

  /* ---- curses, downgrades, wild rooms */
  const cd = await spread(lists.bad, (ids) => { const W = window.__bitten.WILD15, out = [];
    for (const id of ids) { fresh(); const e0 = ERR14.n; G.run.coins = 2; if (W.CURSES[id]) giveCurse(id); else giveDown(id); if (!G.player.flags[id]) out.push(id + ' flag'); fight({ hp: 30 }); G.player.fightT = 29; steps(12); dropHeart(G.room, G.player.x, G.player.y, 1); G.player.hp = 3; steps(1.5); killAll(); steps(1); if (ERR14.n > e0) out.push(id + ' ' + ERR14.log.slice(-1)); if (!isFinite(G.player.x)) out.push(id + ' x'); }
    return out; });
  ok('every curse and downgrade', !cd.length, cd);
  const md = await spread(lists.mods, (ids) => { const out = []; for (const id of ids) { fresh(); const e0 = ERR14.n; fight({ hp: 40, mod: id }); combat9(G.room); steps(13); if (!roomChip(G.room) || /15/.test(roomChip(G.room)[0])) out.push(id + ' chip'); killAll(); steps(1); if (!G.room.cleared) out.push(id + ' not cleared'); if (ERR14.n > e0) out.push(id + ' ' + ERR14.log.slice(-1)); } return out; });
  ok('every wild room: 13 s, then cleared', !md.length, md);

  /* ---- rules, twists, contracts */
  const ru = await run(() => {
    const B = window.__bitten, W = B.WILD15, out = [], o = {};
    const cust = (p) => { const c = B.cust10.norm(); Object.assign(c.p, B.cust10.PD, p); Save.data.cust = c; fresh('custom'); };
    for (const [k, , opts] of W.RULES) for (const [v] of opts) { const e0 = ERR14.n; cust({ [k]: v }); fight({}); combat9(G.room); steps(1); if (W.rule(k) !== v) out.push(`${k}=${v} reads ${W.rule(k)}`); if (ERR14.n > e0) out.push(`${k}=${v} ${ERR14.log.slice(-1)}`); }
    cust({ gift15: 3, hex15: 2 }); o.start = [G.player.items.length, G.player.curses.length];
    cust({ wild15: 3 }); { const f = G.map.rooms.filter((r) => r.type === 'fight' && !r.cleared); o.wild = [f.length, f.filter((r) => W.MODS[r.mod]).length]; }
    cust({ pool15: 2 }); o.pool = Array.from({ length: 30 }, () => nextItemId(0.1)).every((id) => W.ITEMS[id]);
    cust({ pool15: 0 }); o.poolOff = Array.from({ length: 60 }, () => nextItemId(0.1)).some((id) => W.ITEMS[id]);
    cust({ price15: 0 }); o.price = priceOf({ cost: 15, kind: 'item' });
    cust({});
    const dt0 = dailyTwist; for (const id in W.TWISTS) { const e0 = ERR14.n; dailyTwist = () => DAILY_TWISTS.find((t) => t.id === id); fresh('daily'); fight({}); combat9(G.room); steps(1); if (ERR14.n > e0 || G.run.twist.id !== id) out.push('twist ' + id + ' ' + ERR14.log.slice(-1)); } dailyTwist = dt0;
    return { out, o };
  });
  ok('every rule value and daily twist', !ru.out.length, ru.out);
  ok('rules do what they say', ru.o.start[0] === 3 && ru.o.start[1] === 2 && ru.o.wild[0] > 0 && ru.o.wild[0] === ru.o.wild[1] && ru.o.pool && !ru.o.poolOff && ru.o.price === 0, ru.o);
  const ct = await run(() => { const C = window.__bitten.CT24, out = []; for (const id of ['hoekje', 'eenrichting', 'ratelen', 'marathon', 'apk']) for (const f of ['inflatie', 'vriend', 'spaar']) { fresh(); G.run.coins = 60; const e0 = ERR14.n; fight({ hp: 20 }); const def = C.CL.find((d) => d.id === id); if (!def) { out.push(id + ' missing'); continue; }
      for (let t = 1; t <= 3; t++) { const off = C.build(def, t, C.ctxOf(G.room, G.player), C.FINE.find((x) => x.id === f)); const h = C.cardHTML(off, 0); if (!off.p.text || /undefined|NaN/.test(h)) out.push(id + ' card'); const q = { id: 1, p: off.p, t: 3, bites: 0, shots: 0, kills: 0, idle: 0, out: 0, close: 0, closeK: 0, lx: G.player.x, ly: G.player.y }; const u = def.hud(q, G.room); if (/undefined|NaN/.test(JSON.stringify(u))) out.push(id + ' hud'); if (def.tick) def.tick(q, 1 / 60, G.player, G.room); }
      if (ERR14.n > e0) out.push(id + ' ' + ERR14.log.slice(-1)); } return out; });
  ok('the new contracts and small print', !ct.length, ct);

  /* ---- engine fixes */
  const en = await run(() => {
    const o = {}; fresh(); fight({ hp: 99 });
    let hit = 0; gameRandOn(); TIME15.inside(() => setTimeout(() => { hit++; }, 300)); gameRandOff();
    G.state = 'pause'; for (let i = 0; i < 60; i++) TIME15.run(1 / 60); o.held = hit; G.state = 'play'; for (let i = 0; i < 30; i++) TIME15.run(1 / 60); o.ran = hit;
    let c = 0; const T = { f(x) { return x + 1; } }; Hooks.install(T, 'f', 'test15'); Hooks.layer('test15', 'a', function (next, x) { c++; return next(x * 2); }); o.h1 = T.f(3); Hooks.layer('test15', 'b', (next, x) => next(x + 1)); o.h2 = T.f(3); 
    Object.assign(Save.data.settings, { rq14: 0.75, shakeK15: 1.6, desc12: 'clear', coopNames14: ['Zed', 'Bo'] }); Save.store();
    return o;
  });
  ok('a game timer waits while paused and still fires', en.held === 0 && en.ran === 1, en); ok('hook chain rebuilds when a layer is added', en.h1 === 7 && en.h2 === 9, en);
  if (shots) {
    fs.mkdirSync(shots, { recursive: true });
    await run(() => { window.__pose = (ids, o) => { fresh(); G.levelDef.dark = 0.45; for (const id of ids) { G.player.items.push(id); ITEMS[id].apply(G.player); } fight(o); steps(o.s || 5.2); G.darkA = 0.35; UI.hideOverlays(); View.layout(); window.__bitten.render(1 / 60); }; });
    const S = [['a', ['tornado_w', 'hopscotch_w', 'duck_w', 'mob_w', 'cart15'], { hp: 60 }], ['b', ['anvil_w', 'lamp_w', 'charmer_w', 'eye_w', 'alien_w'], { hp: 60, s: 6.6 }]].concat(await run(() => Object.keys(window.__bitten.WILD15.MODS).map((k) => [k, [], { hp: 40, mod: k, s: 4.6 }])));
    for (const [n, ids, o] of S) { await run(([i, q]) => window.__pose(i, q), [ids, o]); await page.screenshot({ path: path.join(shots, 'wild-' + n + '.png') }); }
    await run(() => { const W = window.__bitten.WILD15, ids = W.IDS.concat(Object.keys(W.CURSES), Object.keys(W.DOWNS)), cv = document.createElement('canvas'); cv.width = 1200; cv.height = 860; cv.style.cssText = 'position:fixed;left:0;top:0;z-index:999999;background:#17110e'; const c = cv.getContext('2d'); c.fillStyle = '#17110e'; c.fillRect(0, 0, 1200, 860); ids.forEach((id, i) => { const x = 60 + (i % 10) * 120, y = 50 + Math.floor(i / 10) * 106; c.save(); c.translate(x, y); drawItemIcon(c, id, 62, 1); c.restore(); c.fillStyle = '#ece2d4'; c.font = '12px sans-serif'; c.textAlign = 'center'; c.fillText(thingInfo(id).name, x, y + 48); }); document.body.appendChild(cv); });
    await page.screenshot({ path: path.join(shots, 'wild-icons.png') });
  }
  await page.reload(); await page.waitForFunction(() => window.__bitten && window.__bitten.Game);
  const st = await run(() => { const s = Save.data.settings; return [s.rq14, s.shakeK15, s.desc12, (s.coopNames14 || []).join()]; });
  ok('number, text and name settings survive a reload', st[0] === 0.75 && st[1] === 1.6 && st[2] === 'clear' && st[3] === 'Zed,Bo', st);
  ok('no page errors', pages.every((l) => !l.errors.length), pages.flatMap((l) => l.errors).slice(0, 3)); ok('no clash tag warnings', !log.console.some((x) => /clash tags/.test(x)), log.console.slice(0, 2));
  await b.close();
  console.log(bad ? `FAIL ${bad}` : 'PASS'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
