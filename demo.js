// The "Try a sample" block on the home page: three scripted examples and a voice player. Nothing here is the live app.
(() => {
  const stage = document.getElementById('stage'); if (!stage) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches; let run = 0;
  const SAMPLES = {
    poster: { ask: T('Make a poster for my garage sale this Saturday, 8 am to 1 pm.'), plan: [T('Write the wording: date, times, address line'), T('Make a picture of a table of bargains'), T('Lay it out as an A4 PDF in your Documents')], out: T('Done. "Garage sale poster.pdf" is in your Documents, ready to print. Want a second version in black and white?') },
    tidy: { ask: T('My Downloads folder is a mess. Can you tidy it?'), plan: [T('Look at what is in Downloads (412 files)'), T('Suggest folders: Invoices, Photos, Installers, Other'), T('Move the files once you say yes')], out: T('All sorted into four folders. Nothing was deleted, and the list of what moved is saved in case you want it undone.') },
    recall: { ask: T('What did the plumber quote us last month?'), plan: [T('Search past chats for "plumber" and "quote"'), T('Check the notes it keeps about your home')], out: T('On the 14th you told me he quoted $1,850 for the hot water system, and you were waiting on a second quote from the other firm. Shall I draft a reply to him?') }
  };
  const wait = (ms) => new Promise((r) => setTimeout(r, still ? 0 : ms));
  const add = (cls, text) => { const d = document.createElement('div'); d.className = cls; d.textContent = text; stage.appendChild(d); return d; };
  async function play(id) {
    const me = ++run, s = SAMPLES[id]; stage.textContent = '';
    for (const b of document.querySelectorAll('.chips button')) b.setAttribute('aria-pressed', String(b.dataset.s === id));
    add('me', s.ask); await wait(700); if (me !== run) return;
    add('hint', T("Here's my plan. Say yes and I'll start.")); const plan = add('plan', ''); const rows = s.plan.map((t) => { const r = document.createElement('div'); r.textContent = t; plan.appendChild(r); return r; });
    await wait(900); if (me !== run) return; add('me', T('Yes, go ahead.'));
    for (const r of rows) { await wait(950); if (me !== run) return; r.className = 'done'; }
    await wait(600); if (me !== run) return; add('out', s.out);
  }
  for (const b of document.querySelectorAll('.chips button')) b.addEventListener('click', () => { stage.setAttribute('aria-live', 'polite'); play(b.dataset.s); });
  // The first sample starts by itself once the box is on screen. Not for people who ask for less movement, and screen readers are not interrupted.
  if (!still && window.IntersectionObserver) {
    const io = new IntersectionObserver((seen) => { if (!seen.some((x) => x.isIntersecting)) return; io.disconnect(); if (run) return; stage.setAttribute('aria-live', 'off'); play('poster'); }, { threshold: .5 });
    io.observe(stage);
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
})();
