// v15: how smooth a guest sees its own apple when the line is uneven. Host and guest over the local transport, every message to the
// guest is held back by a random 0 to JIT ms (order kept). The guest walks up and down; for every drawn frame the distance moved is
// compared with the time passed. Prints the share of bad frames (standing still or jumping while walking) and checks that drawing
// between ticks leaves the simulation alone (lockstep). Usage: node test/netsmooth.js [secs=10] [jitter ms=45] [root] [--mix: some messages change places] [--144: a 144 Hz screen]
const { launch, serve, ROOT } = require('./lib');
(async () => {
  const secs = +(process.argv[2] || 10), jit = +(process.argv[3] || 45), root = process.argv[4] || ROOT, mix = process.argv.includes('--mix'), fast = process.argv.includes('--144');
  const srv = await serve(0, root), url = `http://127.0.0.1:${srv.address().port}/index.html?net=local`;
  const b = await launch(), errs = [], pages = [];
  const ctx = await b.newContext({ viewport: { width: 420, height: 320 } });
  for (let i = 0; i < 2; i++) {
    const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message)); pages.push(p);
    if (i === 1 && fast) await p.addInitScript(() => { let nx = 0; window.requestAnimationFrame = (f) => { nx = Math.max(nx + 1000 / 144, performance.now()); return setTimeout(() => f(performance.now()), nx - performance.now()); }; });
    if (i === 1) await p.addInitScript(([J, MIX]) => {
      const d = Object.getOwnPropertyDescriptor(BroadcastChannel.prototype, 'onmessage'); let last = 0;
      Object.defineProperty(BroadcastChannel.prototype, 'onmessage', { configurable: true, get() { return d.get.call(this); }, set(f) { const q = []; d.set.call(this, (e) => { const at = Math.max(last, performance.now() + Math.random() * J); last = at; q.push(e); setTimeout(() => { if (MIX) f(q.splice(q.length > 1 && Math.random() < 0.3 ? 1 : 0, 1)[0]); else f(q.shift()); }, at - performance.now()); }); } });
    }, [jit, mix]);
    await p.goto(url); await p.waitForFunction(() => window.__bitten && window.__bitten.net14);
    await p.evaluate(() => { const B = window.__bitten; Save.data.settings.fx = false; B.Input.aimVec = () => null; B.Input.moveVec = () => ({ x: 0, y: Math.floor(performance.now() / 1300) % 2 ? 1 : -1 }); });
  }
  const [H, Gs] = pages;
  await H.evaluate(() => { const B = window.__bitten; Save.data.mode = 'arcade'; B.coop14.open(); B.coop14.setTab('online'); B.net14.host(); });
  await H.waitForFunction(() => window.__bitten.net14.S.code && /Waiting/.test(window.__bitten.net14.S.status));
  const code = await H.evaluate(() => window.__bitten.net14.S.code);
  await Gs.evaluate((c) => { const B = window.__bitten; B.coop14.open(); B.coop14.setTab('online'); B.net14.join(c); }, code);
  await H.waitForFunction(() => window.__bitten.net14.S.members.length === 2, null, { timeout: 8000 });
  await H.evaluate(() => window.__bitten.net14.start());
  await Gs.waitForFunction(() => window.__bitten.net14.NET.live, null, { timeout: 8000 });
  await Gs.evaluate(() => { const L = window.__draw = [], d0 = drawPlayer; drawPlayer = function () { const P = G.players[1]; if (G.player === P || !L.length || L[L.length - 1][0] < performance.now() - 2) L.push([performance.now(), P.y, P.vy]); return d0.apply(this, arguments); }; });
  await new Promise((r) => setTimeout(r, secs * 1000));
  const r = await Gs.evaluate(() => { const L = window.__draw, N = window.__bitten.net14.NET; let bad = 0, n = 0; const by = [];
    for (let i = 1; i < L.length; i++) { const dt = (L[i][0] - L[i - 1][0]) / 1000, v = Math.abs(L[i][2]); if (v < 140 || dt <= 0.002 || dt > 0.05 || Math.sign(L[i][2]) !== Math.sign(L[i - 1][2])) continue; const got = Math.abs(L[i][1] - L[i - 1][1]) / dt / v; if (!(L[i][1] > 16 && L[i][1] < RH - 16)) continue; n++; if (got < 0.4 || got > 1.7) bad++; by.push(got); }
    const m = by.reduce((a, c) => a + c, 0) / by.length, sd = Math.sqrt(by.reduce((a, c) => a + (c - m) * (c - m), 0) / by.length);
    return { frames: n, bad: +(100 * bad / n).toFixed(1), mean: +m.toFixed(2), sd: +sd.toFixed(3), buffer: N.buf && +N.buf.toFixed(1), queue: N.queue.length, errors: G.errors, hist: [...N.hist] }; });
  const hm = new Map(await H.evaluate(() => [...window.__bitten.net14.NET.hist])); let same = 0, diff = 0; for (const [n, h] of r.hist) if (hm.has(n)) { if (hm.get(n) === h) same++; else diff++; } delete r.hist;
  console.log(JSON.stringify({ jitter: jit, ...r, same, diff, errs: errs.slice(0, 3) }));
  const ok = r.frames > 100 && r.bad < 12 && !diff && same > 3 && !errs.length && !r.errors;
  console.log(ok ? 'PASS' : 'FAIL'); await b.close(); srv.close(); process.exit(ok ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
