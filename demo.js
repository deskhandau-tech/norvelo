// The "Try a sample" block on the home page: three scripted examples and a voice player. Nothing here is the live app.
(() => {
  const stage = document.getElementById('stage'); if (!stage) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches; let run = 0;
  const SAMPLES = {
    poster: { ask: 'Make a poster for my garage sale this Saturday, 8 am to 1 pm.', plan: ['Write the wording: date, times, address line', 'Make a picture of a table of bargains', 'Lay it out as an A4 PDF in your Documents'], out: 'Done. "Garage sale poster.pdf" is in your Documents, ready to print. Want a second version in black and white?' },
    tidy: { ask: 'My Downloads folder is a mess. Can you tidy it?', plan: ['Look at what is in Downloads (412 files)', 'Suggest folders: Invoices, Photos, Installers, Other', 'Move the files once you say yes'], out: 'All sorted into four folders. Nothing was deleted, and the list of what moved is saved in case you want it undone.' },
    recall: { ask: 'What did the plumber quote us last month?', plan: ['Search past chats for "plumber" and "quote"', 'Check the notes it keeps about your home'], out: 'On the 14th you told me he quoted $1,850 for the hot water system, and you were waiting on a second quote from the other firm. Shall I draft a reply to him?' }
  };
  const wait = (ms) => new Promise((r) => setTimeout(r, still ? 0 : ms));
  const add = (cls, text) => { const d = document.createElement('div'); d.className = cls; d.textContent = text; stage.appendChild(d); return d; };
  async function play(id) {
    const me = ++run, s = SAMPLES[id]; stage.textContent = '';
    for (const b of document.querySelectorAll('.chips button')) b.setAttribute('aria-pressed', String(b.dataset.s === id));
    add('me', s.ask); await wait(700); if (me !== run) return;
    add('hint', "Here's my plan. Say yes and I'll start."); const plan = add('plan', ''); const rows = s.plan.map((t) => { const r = document.createElement('div'); r.textContent = t; plan.appendChild(r); return r; });
    await wait(900); if (me !== run) return; add('me', 'Yes, go ahead.');
    for (const r of rows) { await wait(950); if (me !== run) return; r.className = 'done'; }
    await wait(600); if (me !== run) return; add('out', s.out);
  }
  for (const b of document.querySelectorAll('.chips button')) b.addEventListener('click', () => play(b.dataset.s));
  // voices
  let audio = null;
  for (const b of document.querySelectorAll('.voices button')) b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') === 'true'; if (audio) { audio.pause(); audio = null; }
    for (const x of document.querySelectorAll('.voices button')) { x.setAttribute('aria-pressed', 'false'); x.querySelector('small').textContent = 'Play'; }
    if (on) return; audio = new Audio('audio/' + b.dataset.v + '.m4a'); b.setAttribute('aria-pressed', 'true'); b.querySelector('small').textContent = 'Stop';
    audio.addEventListener('ended', () => { b.setAttribute('aria-pressed', 'false'); b.querySelector('small').textContent = 'Play'; }); audio.play().catch(() => {});
  });
})();
