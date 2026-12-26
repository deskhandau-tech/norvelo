// The home page's moving parts: the sample jobs (the visitor says yes), the voice samples, the screenshot row and the
// memory galaxy. All wording is in index.html. Nothing here is the live app.
(() => {
  const jobs = [...document.querySelectorAll('.job')]; if (!jobs.length) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, still ? 0 : ms));

  // ----- sample jobs -----
  let run = 0;
  const chips = [...document.querySelectorAll('.chips button')];
  const reset = (job) => {
    job.dataset.state = 'wait';
    for (const li of job.querySelectorAll('.plan li')) li.className = '';
    for (const x of job.querySelectorAll('.said,.out,.nope,.made')) x.hidden = true;
    for (const x of job.querySelectorAll('.yn,.none')) x.hidden = false;
  };
  async function work(job) {
    const me = ++run; job.dataset.state = 'work';
    const yn = job.querySelector('.yn'), said = job.querySelector('.said'); if (yn) { yn.hidden = true; said.hidden = false; }
    for (const li of job.querySelectorAll('.plan li')) { li.className = 'now'; await wait(850); if (me !== run) return; li.className = 'done'; }
    await wait(250); if (me !== run) return;
    job.querySelector('.none').hidden = true; job.querySelector('.made').hidden = false; job.querySelector('.out').hidden = false; job.dataset.state = 'done';
  }
  function show(id) {
    run++;
    for (const b of chips) b.setAttribute('aria-pressed', String(b.dataset.s === id));
    for (const j of jobs) { reset(j); j.hidden = j.id !== 'job-' + id; }
    const job = document.getElementById('job-' + id); if (!job.querySelector('.yn')) work(job);   // only looking something up: nothing to approve
  }
  for (const b of chips) b.addEventListener('click', () => show(b.dataset.s));
  for (const j of jobs) {
    const yes = j.querySelector('.yes'), no = j.querySelector('.no'); if (!yes) continue;
    const back = () => chips.find((b) => 'job-' + b.dataset.s === j.id).focus({ preventScroll: true });   // the pressed button goes away
    yes.addEventListener('click', () => { back(); work(j); });
    no.addEventListener('click', () => { back(); run++; j.querySelector('.yn').hidden = true; j.querySelector('.nope').hidden = false; j.dataset.state = 'no'; });
  }

  // voices: one at a time. A voice that ends, or is paused because something else started, sets its own button back to Play.
  let audio = null;
  for (const b of document.querySelectorAll('.voices button')) b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') === 'true'; if (audio) audio.stopVoice();
    if (on) return;
    const a = audio = new Audio('/audio/' + b.dataset.v + '.m4a'); const say = (p, t) => { b.setAttribute('aria-pressed', String(p)); b.querySelector('small').textContent = t; };
    a.stopVoice = () => { a.pause(); if (audio === a) { audio = null; say(false, T('Play')); } };
    for (const ev of ['ended', 'pause', 'error']) a.addEventListener(ev, a.stopVoice);
    say(true, T('Stop')); if (window.nvOnlyOne) nvOnlyOne(a); a.play().catch(a.stopVoice);
  });

  // ----- the screenshot row -----
  const row = document.querySelector('.real .shots'), arrows = document.querySelector('.arrows');
  if (row && arrows) {
    const [prev, next] = arrows.children; prev.setAttribute('aria-label', T('Previous picture')); next.setAttribute('aria-label', T('Next picture')); arrows.hidden = false;
    const rtl = document.documentElement.dir === 'rtl' ? -1 : 1;
    arrows.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) row.scrollBy({ left: rtl * b.dataset.d * (row.firstElementChild.offsetWidth + 20), behavior: still ? 'auto' : 'smooth' }); });
  }

  // ----- the memory galaxy: drag to turn it, pick a subject to bring it to the front -----
  const cv = document.getElementById('gx'), ctx = cv && cv.getContext('2d'); if (!ctx) return;
  const picks = [...document.querySelectorAll('.gpick button')], facts = [...document.querySelectorAll('.gknow p')];
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const G = picks.map((b, i) => ({ col: b.style.getPropertyValue('--c').trim(), a: i * Math.PI / 2, y: [-.3, .26, -.16, .34][i], n: [46, 34, 40, 52][i] }));
  const R = .62, pts = [];
  G.forEach((g, i) => { g.x = Math.sin(g.a) * R; g.z = Math.cos(g.a) * R; for (let k = 0; k < g.n; k++) { const u = rnd() * 6.283, v = Math.acos(2 * rnd() - 1), r = .05 + .27 * Math.pow(rnd(), .7); pts.push([g.x + r * Math.sin(v) * Math.cos(u), g.y + r * Math.cos(v) * .8, g.z + r * Math.sin(v) * Math.sin(u), 1 + rnd() * 2.2, i]); } });
  for (let k = 0; k < 150; k++) pts.push([(rnd() - .5) * 3, (rnd() - .5) * 2, (rnd() - .5) * 3, .5 + rnd() * .9, -1]);
  let ang = .35, goal = null, tilt = .16, on = 0, seen = false, frame = 0, W = 0, H = 0, drag = null, last = 0, hubs = [];
  const at = (x, y, z) => { const c = Math.cos(ang), s = Math.sin(ang), x1 = x * c - z * s, z1 = x * s + z * c, ct = Math.cos(tilt), st = Math.sin(tilt), y1 = y * ct - z1 * st, z2 = y * st + z1 * ct, k = 2.4 / (2.9 - z2), u = Math.min(W * .56, H * .78); return [W / 2 + x1 * u * k, H / 2 + y1 * u * k, k, z2]; };
  function paint() {
    ctx.clearRect(0, 0, W, H); hubs = G.map((g) => at(g.x, g.y, g.z));
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.beginPath(); hubs.forEach((h, i) => { const n = hubs[(i + 1) % 4]; ctx.moveTo(h[0], h[1]); ctx.lineTo(n[0], n[1]); }); ctx.stroke();
    for (const p of pts) {
      const q = at(p[0], p[1], p[2]), i = p[4], a = Math.max(.12, Math.min(1, (q[3] + 1.1) / 1.7));
      if (i < 0) { ctx.globalAlpha = a * .55; ctx.fillStyle = '#fff'; }
      else { ctx.globalAlpha = a * (i === on ? 1 : .6); ctx.fillStyle = ctx.strokeStyle = G[i].col; if (i === on) { ctx.globalAlpha = a * .35; ctx.beginPath(); ctx.moveTo(hubs[i][0], hubs[i][1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); ctx.globalAlpha = a; } }
      ctx.beginPath(); ctx.arc(q[0], q[1], p[3] * q[2] * (i === on ? 1.25 : 1), 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.textAlign = 'center'; ctx.font = '600 15px Inter,system-ui,sans-serif';
    hubs.map((h, i) => [h, i]).sort((a, b) => a[0][3] - b[0][3]).forEach(([h, i]) => {
      ctx.fillStyle = G[i].col; ctx.beginPath(); ctx.arc(h[0], h[1], (i === on ? 13 : 8) * h[2], 0, 7); ctx.fill();
      ctx.lineWidth = 5; ctx.strokeStyle = '#070b14'; ctx.fillStyle = i === on ? '#fff' : '#b4c0d4'; const y = h[1] - 24 * h[2]; ctx.strokeText(picks[i].textContent, h[0], y); ctx.fillText(picks[i].textContent, h[0], y);
    });
  }
  function tick(t) {
    frame = 0; const dt = Math.min(50, t - last || 16); last = t;
    if (goal !== null && !drag) { const d = Math.atan2(Math.sin(goal - ang), Math.cos(goal - ang)); if (still || Math.abs(d) < .004) { ang = goal; goal = null; } else ang += d * (1 - Math.pow(.004, dt / 1000)); }
    paint(); if (goal !== null || drag) ask();   // it only draws while something is moving
  }
  const ask = () => { if (!frame && seen) frame = requestAnimationFrame(tick); };
  const pick = (i) => { on = i; goal = G[i].a + .3; picks.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i))); facts.forEach((p, j) => { p.hidden = j !== i; }); ask(); };
  picks.forEach((b, i) => b.addEventListener('click', () => pick(i)));
  cv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, a: ang, t: tilt, far: 0 }; goal = null; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.far = Math.max(drag.far, Math.hypot(dx, dy)); ang = drag.a - dx / W * 3.4; if (e.pointerType === 'mouse') tilt = Math.max(-.5, Math.min(.7, drag.t + dy / H * 1.4)); ask(); });
  cv.addEventListener('pointercancel', () => { drag = null; });
  cv.addEventListener('pointerup', (e) => { if (!drag) return; const tap = drag.far < 6; drag = null; if (!tap) return; const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best = -1, d = 70; hubs.forEach((h, i) => { const k = Math.hypot(h[0] - x, h[1] - y); if (k < d) { d = k; best = i; } }); if (best >= 0) pick(best); });
  new ResizeObserver(() => { const d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); if (W) paint(); }).observe(cv);
  // It turns into place once, the first time it is on screen.
  new IntersectionObserver((l, io) => { seen = l[l.length - 1].isIntersecting; if (seen && goal === null && ang === .35) { ang = still ? .3 : -1.6; goal = .3; } ask(); }, { threshold: .25 }).observe(cv);
})();
