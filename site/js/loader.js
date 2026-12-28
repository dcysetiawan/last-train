// Runs before everything else. A station board flaps through letters, and settles as the train is made ready.
const loader = (() => {
  const $ = (id) => document.getElementById(id), box = $('load'), board = $('board'), FILES = 9, born = performance.now();
  const ROWS = ['LAST', 'TRAIN', 'TO DONE'], WIDE = 7, ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', LINES = [[0, 'Laying the rails'], [.3, 'Pouring the tea'], [.6, 'Waking the driver'], [.86, 'Asking the cat to move'], [1, 'All aboard']];
  let goal = .08, shown = 0, seen = 0, over = false, last = born, line = -1, flap = 0; const cells = [];
  ROWS.forEach((w, r) => { const row = document.createElement('div'); for (let i = 0; i < WIDE; i++) { const c = document.createElement('i'); row.append(c); cells.push({ c, end: w[i] || ' ', at: .12 + .8 * ((r * WIDE + i * 1.0) / (ROWS.length * WIDE)) + ((i * 7 + r * 3) % 5) * .02 }); } board.append(row); });
  const files = new PerformanceObserver((l) => { seen += l.getEntries().filter((e) => /\.js(\?|$)/.test(e.name) && !/loader\.js/.test(e.name)).length; api.set(.08 + .6 * Math.min(1, seen / FILES)); }); try { files.observe({ type: 'resource', buffered: true }); } catch {}
  const put = (q, s) => { if (q.s === s) return; q.s = s; q.c.textContent = s; q.c.classList.remove('f'); void q.c.offsetWidth; q.c.classList.add('f'); };
  function step(now) {
    if (over) return; requestAnimationFrame(step); const dt = Math.min(.1, (now - last) / 1000); last = now; shown = Math.min(goal, shown + Math.max(0, dt) * .46); flap += dt; if (flap < .075) return; flap = 0;
    for (const q of cells) put(q, shown >= q.at ? q.end : q.end === ' ' && Math.random() < .6 ? ' ' : ABC[Math.random() * 26 | 0]);
    const n = LINES.findLastIndex((l) => shown >= l[0]); if (n !== line) { line = n; $('loadText').textContent = LINES[n][1]; }
  }
  requestAnimationFrame(step);
  const api = {
    set(v) { goal = Math.max(goal, v); },
    fail(t = 'The train could not load. Check your connection.') { if (over) return; over = true; for (const q of cells) put(q, q.end); $('loadText').textContent = t; $('reload').hidden = false; $('reload').onclick = () => location.reload(); },
    async full() { goal = 1; while (!over && shown < 1) await new Promise((r) => setTimeout(r, 40)); await new Promise((r) => setTimeout(r, 750)); },
    open(now) { if (over) return; over = true; files.disconnect(); if (now) return box.remove(); box.classList.add('open'); setTimeout(() => box.remove(), 1300); }, skip() { over = true; box.remove(); },
  };
  const ours = (s) => /cdn\.jsdelivr\.net/.test(s) || String(s).includes(location.host), sorry = () => api.fail('This browser could not start the 3D train. Try again, or open it in another browser.');
  addEventListener('error', (e) => { if (e.target?.tagName === 'SCRIPT') api.fail(); else if (ours(e.filename || e.error?.stack || '')) sorry(); }, true); addEventListener('unhandledrejection', (e) => { if (ours(e.reason?.stack || '')) sorry(); });
  return api;
})();
