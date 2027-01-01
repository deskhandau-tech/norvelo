// Text in other languages: on a translated page, /<language>/t.js fills window.NVT before this file runs.
// T(text, { name: value }) gives the text in the page's language, or the English when there is none.
window.T = (s, v) => { let o = (window.NVT && window.NVT[s]) || s; if (v) for (const k in v) o = o.split('{' + k + '}').join(v[k]); return o; };
window.NVHOME = document.documentElement.getAttribute('data-home') || '/';
// Shows a lower price on each Pro price line (yearly and one-time), with the old one struck through and a short note.
// yearly, if given, replaces the words after the yearly price: an offer that covers the first year only has to say so.
window.nvCut = (cut, note, yearly) => {
  const rows = document.querySelectorAll('.tier.pro .amt');
  for (const amt of rows) amt.innerHTML = amt.innerHTML.replace(/US\$\s*(\d+(?:\.\d+)?)/, (m, n) => '<s style="opacity:.45;font-weight:600">US$' + n + '</s> US$' + String(cut(Number(n))));
  const per = yearly && rows[0] && rows[0].querySelector('small'); if (per) { per.textContent = yearly; per.style.cssText = 'display:block;white-space:normal;margin-top:4px'; }
  if (rows.length && note) rows[rows.length - 1].insertAdjacentHTML('afterend', '<small style="display:block;margin-top:-6px;opacity:.8">' + note + '</small>');
};
window.NVLANG = document.documentElement.lang || 'en';
// The menu button on phones and narrow windows: the top bar stays one row and the links open as a full list.
// With scripts off there is no button and the links show under the bar (see extra.css).
(() => {
  const bar = document.querySelector('.nav'), nav = bar && bar.querySelector('nav'); if (!nav) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'menub'; nav.id = nav.id || 'sitemenu';
  b.setAttribute('aria-label', T('Menu')); b.setAttribute('aria-controls', nav.id); b.setAttribute('aria-expanded', 'false'); b.innerHTML = '<i></i><i></i>';
  bar.querySelector('.wrap').appendChild(b);
  const set = (open) => {
    if (open) nav.style.setProperty('--under', Math.round(bar.getBoundingClientRect().bottom) + 'px');
    bar.classList.toggle('open', open); document.documentElement.classList.toggle('menuopen', open); b.setAttribute('aria-expanded', String(open));
  };
  b.addEventListener('click', () => set(!bar.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  const lang = bar.querySelector('details.lang'); if (lang) lang.addEventListener('toggle', () => { if (lang.open) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && bar.classList.contains('open')) { set(false); b.focus(); } });
  matchMedia('(min-width:901px)').addEventListener('change', () => set(false));
})();
// Screenshots open larger on the same page, with arrows, arrow keys and swipe. Without this they open as a plain picture.
// On a phone the picture is zoomed in until it covers the whole screen: drag to look around, tap to see all of it, tap again to zoom in.
(() => {
  const links = [...document.querySelectorAll('.shots a')]; if (!links.length || !window.HTMLDialogElement) return;
  let box = null, all = null, pan = null, big = null, at = 0, x0 = null, byTurn = false, spot = [.5, .5], size = ''; const rtl = document.documentElement.dir === 'rtl';
  const phone = matchMedia('(pointer:coarse) and (max-width:600px),(pointer:coarse) and (max-height:560px)');
  const zoomed = () => phone.matches && !box.classList.contains('whole');
  // Sizes the picture to cover the screen and keeps the same spot in the middle, also when the phone is turned.
  const fit = () => {
    if (!box.open || !zoomed() || !big.naturalWidth) { big.style.width = big.style.height = ''; return; }
    const w = pan.clientWidth, h = pan.clientHeight; size = w + 'x' + h;
    const k = Math.max(w / big.naturalWidth, h / big.naturalHeight), W = Math.ceil(big.naturalWidth * k), H = Math.ceil(big.naturalHeight * k);
    big.style.width = W + 'px'; big.style.height = H + 'px'; pan.scrollTo({ left: W * spot[0] - w / 2, top: H * spot[1] - h / 2, behavior: 'instant' });
  };
  const show = (i) => {
    at = (i + links.length) % links.length; const a = links[at], im = a.querySelector('img'), cap = a.parentNode.querySelector('figcaption');
    spot = [.5, .5]; big.src = a.href; big.alt = im ? im.alt : ''; box.querySelector('p').textContent = cap ? cap.textContent : ''; fit();
  };
  // Hides the browser's own bars where the phone allows it (Android; an iPhone only allows this for videos). It has to follow a tap.
  const full = () => { const p = phone.matches && !document.fullscreenElement && all.requestFullscreen && all.requestFullscreen({ navigationUI: 'hide' }); if (p) p.catch(() => {}); return !!p; };
  // While a picture is open the page may also use the strips beside the camera, so no empty edge is left there.
  const view = document.querySelector('meta[name=viewport]'), plain = view && view.content;
  const make = () => {
    box = document.createElement('dialog'); box.className = 'viewer';
    const btn = (k, label, d) => '<button type="button" data-k="' + k + '" aria-label="' + label + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg></button>';
    box.innerHTML = '<div class="all">' + btn('close', T('Close'), 'M6 6l12 12M18 6L6 18') + '<div class="pan"><img alt=""></div>' + '<div class="bar">' + btn('prev', T('Previous picture'), 'M15 5l-7 7 7 7') + '<p aria-live="polite"></p>' + btn('next', T('Next picture'), 'M9 5l7 7-7 7') + '</div></div>';
    document.body.appendChild(box); all = box.firstChild; pan = box.querySelector('.pan'); big = pan.firstChild;
    big.addEventListener('load', fit); new ResizeObserver(fit).observe(pan);
    // Turning the phone scrolls too, before the picture has its new size: only a drag may move the spot.
    pan.addEventListener('scroll', () => { if (zoomed() && big.style.width && size === pan.clientWidth + 'x' + pan.clientHeight) spot = [(Math.abs(pan.scrollLeft) + pan.clientWidth / 2) / big.offsetWidth, (pan.scrollTop + pan.clientHeight / 2) / big.offsetHeight]; }, { passive: true });
    box.addEventListener('click', (e) => {
      const k = e.target.closest('button'); if (k && k.dataset.k === 'close') return box.close();
      if (k) return show(at + (k.dataset.k === 'next' ? 1 : -1));
      if (!phone.matches) return;
      byTurn = false; if (full()) box.classList.remove('whole'); else box.classList.toggle('whole'); fit();
    });
    box.addEventListener('close', () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); if (view) view.content = plain; });
    box.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) show(at + (rtl ? -d : d)); });
    // Swiping changes the picture when all of it is showing; zoomed in, a drag looks around instead.
    box.addEventListener('touchstart', (e) => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    box.addEventListener('touchend', (e) => { if (x0 === null || zoomed() || (window.visualViewport && visualViewport.scale > 1.05)) return; const d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 50) show(at + ((d < 0) === !rtl ? 1 : -1)); });
  };
  const open = (i) => { if (!box) make(); box.classList.remove('whole'); if (view && phone.matches) view.content = plain + ',viewport-fit=cover'; box.showModal(); show(i); };
  links.forEach((a, i) => a.addEventListener('click', (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); byTurn = false; open(i); full(); }));
  // Turning a phone on its side while a screenshot is on screen opens it over the whole screen; turning it back closes it again.
  // The pictures on screen are noted before the turn, because the page moves as it turns.
  if (!window.IntersectionObserver) return;
  const seen = links.map(() => 0);
  const io = new IntersectionObserver((l) => { for (const x of l) seen[links.indexOf(x.target)] = x.intersectionRatio; }, { threshold: [0, .25, .5, .75, .95] });
  links.forEach((a) => io.observe(a));
  matchMedia('(orientation:landscape) and (max-height:560px) and (pointer:coarse)').addEventListener('change', (e) => {
    if (!e.matches) { if (byTurn && box.open) box.close(); byTurn = false; return; }
    const most = Math.max(...seen); if (most < .75 || document.querySelector('dialog[open],.nav.open') || document.fullscreenElement) return;
    byTurn = true; open(seen.indexOf(most));
  });
})();
// Only one video or voice plays at a time: starting one pauses whatever was playing (it keeps its place).
// Players on the page are caught as they start; a player made in a script (the voice samples) calls nvOnlyOne itself.
(() => {
  let now = null;
  window.nvOnlyOne = (m) => { if (now && now !== m && !now.paused) now.pause(); now = m; for (const x of document.querySelectorAll('video,audio')) if (x !== m && !x.paused) x.pause(); };
  document.addEventListener('play', (e) => nvOnlyOne(e.target), true);   // "play" does not bubble, so listen on the way down
})();
// Shared by every page: the buttons' links, the contact address, the review form, public reviews and the admin page.
(() => {
  const C = window.NORVELO || {}; const api = String(C.api || '').replace(/\/+$/, '');
  const LINKS = { download: /\.exe$/.test(C.setup || '') ? C.setup : '', buy: C.buy, repo: 'https://github.com/' + C.repo + '/releases' };
  // A Buy button with data-cycle opens checkout on that choice: annual (yearly) or lifetime (one-time).
  for (const a of document.querySelectorAll('a[data-link]')) { const u = LINKS[a.dataset.link]; if (/^https:\/\//.test(u || '')) { a.href = u + (a.dataset.link === 'buy' && a.dataset.cycle ? '?billing_cycle=' + a.dataset.cycle : ''); a.rel = 'noopener'; } }
  // While checkout is not open, a Buy button says so instead of going to a checkout that cannot take payment.
  if (C.checkoutOpen === false) {
    const say = (a) => {
      let n = a.parentNode && a.parentNode.querySelector('.soonnote');
      if (!n) { n = document.createElement('p'); n.className = 'soonnote'; n.setAttribute('role', 'status'); n.style.cssText = 'margin:10px 0 0;font-size:14px;opacity:.85;flex-basis:100%'; a.insertAdjacentElement('afterend', n); }
      n.textContent = T('Pro checkout is not open yet. Every new install includes a free Pro trial, so you can try everything now.');
    };
    for (const a of document.querySelectorAll('a[data-link="buy"]')) { a.href = '#'; a.removeAttribute('target'); a.addEventListener('click', (e) => { e.preventDefault(); e.stopImmediatePropagation(); say(a); }, true); }
  }
  // The Download buttons fetch the installer itself, so nobody leaves this site. This moves them to the newest version;
  // if the lookup fails they keep the one in config.js.
  if (C.repo) fetch('https://api.github.com/repos/' + C.repo + '/releases/latest').then((r) => r.ok ? r.json() : null).then((rel) => {
    const f = rel && (rel.assets || []).find((x) => /^Norvelo-Setup-[\w.]+\.exe$/.test(x.name)); const u = f && f.browser_download_url;
    if (!/^https:\/\/github\.com\//.test(u || '')) return;
    for (const a of document.querySelectorAll('a[data-link="download"]')) { a.href = u; a.removeAttribute('target'); }
  }).catch(() => { /* the installer from config.js stays */ });
  // In the page text the link shows the address itself. On translated pages the wording stays and the address follows it.
  for (const a of document.querySelectorAll('a[data-mail]')) { a.href = 'mailto:' + C.email; if (!a.closest('main')) continue; if (window.NVT) a.textContent = a.textContent.trim() + ' (' + C.email + ')'; else if (/^(email us|contact)$/i.test(a.textContent.trim())) a.textContent = C.email; }
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const stars = (n) => '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n);
  const day = (t) => { try { return new Date(t).toLocaleDateString(window.NVT ? NVLANG : undefined, { year: 'numeric', month: 'short', day: 'numeric' }); } catch { return ''; } };

  // ----- the review form -----
  const fb = document.getElementById('fb');
  if (fb) {
    let picked = 0; const pick = document.getElementById('pick'), msg = document.getElementById('fbmsg');
    for (let i = 1; i <= 5; i++) { const b = document.createElement('button'); b.type = 'button'; b.textContent = '★'; b.setAttribute('aria-label', window.NVT ? T('{n} out of 5 stars', { n: i }) : i + (i === 1 ? ' star' : ' stars')); b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => { picked = picked === i ? 0 : i; [...pick.children].forEach((x, j) => x.setAttribute('aria-pressed', String(j < picked))); }); pick.appendChild(b); }
    // The app opens this page with ?v=0.9.44 (and &kind=problem): the version goes with the message, so a problem or idea can be found faster (a public review never gets it).
    let ver = '', pre = '';
    try { const q = new URLSearchParams(location.search); ver = (q.get('v') || '').replace(/[^\w. -]/g, '').trim().slice(0, 24); pre = q.get('kind') || ''; } catch (e) { /* no query */ }
    if (/^(review|problem|idea)$/.test(pre) && fb.elements.kind) fb.elements.kind.value = pre;
    const withVer = (t, k) => (ver && k !== 'review' ? t.slice(0, 1960) + '\n\n(Norvelo ' + ver + ')' : t);
    fb.addEventListener('submit', async (e) => {
      e.preventDefault(); const f = new FormData(fb); const text = String(f.get('text') || '').trim();
      msg.className = 'msgline';
      if (text.length < 5) { msg.textContent = T('Please write a few words first.'); msg.classList.add('bad'); return; }
      const body = { kind: f.get('kind'), stars: picked, text: withVer(text, f.get('kind')), name: String(f.get('name') || '').trim(), email: String(f.get('email') || '').trim(), public: !!f.get('public'), website: f.get('website') };
      if (!api) { location.href = 'mailto:' + C.email + '?subject=' + encodeURIComponent('Norvelo ' + body.kind + (picked ? ' (' + picked + ' stars)' : '')) + '&body=' + encodeURIComponent(withVer(text, body.kind) + (body.name ? '\n\n' + body.name : '')); msg.textContent = T('Your email app should open with the message ready to send.'); return; }
      msg.textContent = T('Sending…');
      try { const r = await fetch(api + '/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error((!window.NVT && j.error) || T('It could not be sent.'));
        fb.reset(); picked = 0; [...pick.children].forEach((x) => x.setAttribute('aria-pressed', 'false')); msg.textContent = T('Sent. Thank you.'); msg.classList.add('ok');
      } catch (err) { msg.textContent = (window.NVT ? T('It could not be sent.') : String(err.message || 'It could not be sent.')) + ' ' + T('You can also email {email}.', { email: C.email }); msg.classList.add('bad'); }
    });
  }

  // ----- public reviews on the home page -----
  const revs = document.getElementById('reviews');
  if (revs && api) fetch(api + '/reviews').then((r) => r.json()).then((j) => {
    const list = (j && j.reviews) || []; if (!list.length) return;
    revs.querySelector('.avg').innerHTML = '<span class="stars" aria-hidden="true">' + stars(Math.round(j.average)) + '</span> ' + (window.NVT ? Number(j.average).toFixed(1) + ' · ' + T('Reviews: {n}', { n: j.count }) : Number(j.average).toFixed(1) + ' from ' + j.count + (j.count === 1 ? ' review' : ' reviews'));
    revs.querySelector('.rgrid').innerHTML = list.slice(0, 6).map((x) => '<article><div class="stars" role="img" aria-label="' + T('{n} out of 5 stars', { n: x.stars }) + '">' + stars(x.stars) + '</div><p>' + esc(x.text) + '</p><div class="who">' + esc(x.name || T('A Norvelo user')) + ' · ' + day(x.at) + '</div></article>').join('');
    revs.hidden = false;
  }).catch(() => {});

  // ----- the admin page -----
  const dash = document.getElementById('dash');
  if (dash) {
    const $ = (id) => document.getElementById(id); let key = ''; let items = [];
    try { key = sessionStorage.getItem('nvk') || ''; } catch { /* no storage */ }
    const call = async (path, body) => { const r = await fetch(api + path, { method: body ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + key, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || ('Error ' + r.status)); return j; };
    const asText = (list) => list.map((x) => '[' + String(x.kind).toUpperCase() + (x.stars ? ' ' + x.stars + '/5' : '') + '] ' + day(x.at) + (x.name ? ' · ' + x.name : '') + (x.email ? ' · ' + x.email : '') + '\n' + x.text).join('\n\n---\n\n');
    const copy = async (list, what) => { try { await navigator.clipboard.writeText(asText(list)); $('amsg').textContent = 'Copied ' + list.length + ' ' + what + '. Paste them to Claude.'; } catch { $('amsg').textContent = 'Could not copy. Select the text and copy it by hand.'; } };
    const draw = () => { $('list').innerHTML = items.length ? items.map((x) => '<article style="border:1px solid var(--line);border-radius:12px;padding:16px;display:grid;gap:8px"><div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center"><b>' + esc(x.kind) + '</b>' + (x.stars ? '<span class="stars">' + stars(x.stars) + '</span>' : '') + '<span class="note">' + day(x.at) + (x.name ? ' · ' + esc(x.name) : '') + (x.email ? ' · ' + esc(x.email) : '') + (x.public ? ' · may be shown' : ' · private') + '</span><span style="margin-left:auto;display:flex;gap:8px">' + (x.kind === 'review' && x.public ? '<button class="btn b2" style="min-height:36px;padding:0 12px" data-act="publish" data-id="' + esc(x.id) + '">' + (x.published ? 'Hide from site' : 'Show on site') + '</button>' : '') + '<button class="btn b2" style="min-height:36px;padding:0 12px" data-act="delete" data-id="' + esc(x.id) + '">Delete</button></span></div><p style="white-space:pre-wrap">' + esc(x.text) + '</p></article>').join('') : '<p class="note">Nothing yet.</p>'; };
    const load = async () => { items = (await call('/admin/list')).items || []; draw(); };
    const downloads = async () => { try { const r = await fetch('https://api.github.com/repos/' + C.repo + '/releases?per_page=30'); const j = await r.json(); let total = 0; const rows = j.map((rel) => { const n = (rel.assets || []).reduce((s, a) => s + (a.download_count || 0), 0); total += n; return '<tr><td style="padding:6px 18px 6px 0">' + esc(rel.tag_name) + '</td><td style="padding:6px 18px 6px 0">' + day(rel.published_at) + '</td><td style="text-align:right">' + n + '</td></tr>'; }).join('');
        $('dl').innerHTML = '<p style="font:700 44px Sora,sans-serif;color:var(--ink)">' + total + '</p><p>Setup downloads in total, counted by GitHub. This includes updates fetched by the app.</p><table style="margin-top:12px;border-collapse:collapse">' + rows + '</table>'; } catch { $('dl').textContent = 'GitHub did not answer. Try again in a minute.'; } };
    const open = async () => { if (!api) { $('kmsg').textContent = 'The reviews service is not connected yet, so only downloads are shown.'; downloads(); dash.hidden = false; $('list').innerHTML = ''; return; }
      try { await load(); try { sessionStorage.setItem('nvk', key); } catch { /* fine */ } $('keybox').style.display = 'none'; dash.hidden = false; downloads(); refs(); } catch (e) { $('kmsg').textContent = /401|403|key/i.test(e.message) ? 'That key is not right.' : e.message; $('kmsg').className = 'msgline bad'; } };
    // Refer a friend: who shares, which friends bought, what was paid and what needs the owner.
    const ST = { pending: 'Waiting for 14 days', paying: 'Paying', paid: 'US$5 paid', refunded: 'Friend refunded: nothing paid', self: 'Own link: refused', duplicate: 'Same friend twice: refused', capped: 'Over the 3-friend cap', void: 'Referrer was refunded', manual: 'Needs you: pay by hand or cancel', cancelled: 'Cancelled' };
    let refData = null;
    const td = (t, r) => '<td style="padding:7px 14px 7px 0;border-bottom:1px solid var(--line);vertical-align:top' + (r ? ';text-align:right' : '') + '">' + t + '</td>';
    const th = (t) => '<th style="text-align:left;padding:7px 14px 7px 0;border-bottom:1px solid var(--line);font-weight:600">' + t + '</th>';
    const refs = async () => { if (!api || !$('refs')) return; try { refData = await call('/admin/referrals'); } catch (e) { $('refs').textContent = e.message; return; }
      const d = refData; const f = d.friends || []; const cnt = (s) => f.filter((x) => x.s === s).length; const paidC = f.filter((x) => x.s === 'paid').reduce((a, x) => a + (x.paidCents || d.rewardCents), 0);
      const btn = (x, act, t) => '<button class="btn b2" style="min-height:32px;padding:0 10px;font-size:13.5px" data-ref="' + esc(act) + '" data-order="' + esc(x.order) + '">' + t + '</button>';
      $('refs').innerHTML = '<p class="note" style="font-size:15px">' + (d.on ? 'On.' : '<b>Ended</b> (REF_ON is 0).') + ' ' + (d.referrers || []).length + ' people sharing · ' + f.filter((x) => ['pending', 'paying', 'paid', 'capped', 'manual'].includes(x.s)).length + ' friends bought · ' + cnt('paid') + ' rewards paid (US$' + (paidC / 100).toFixed(2) + ') · ' + cnt('pending') + ' waiting · <b>' + cnt('manual') + ' need you</b></p>' +
        '<h3 style="margin-top:18px">People sharing</h3><table style="border-collapse:collapse;margin-top:6px;font-size:14.5px"><tr>' + th('Code') + th('Email') + th('Visits') + th('Checkouts') + th('Friends bought') + th('Paid back') + '</tr>' +
        (d.referrers || []).map((r) => '<tr>' + td('<code>' + esc(r.code) + '</code>') + td(esc(r.email)) + td(r.clicks, 1) + td(r.checkouts, 1) + td(r.friends, 1) + td(esc(r.back), 1) + '</tr>').join('') + '</table>' +
        '<h3 style="margin-top:22px">Friends\' purchases</h3><table style="border-collapse:collapse;margin-top:6px;font-size:14.5px"><tr>' + th('Bought') + th('Code') + th('Friend') + th('Status') + th('Pay date') + th('') + '</tr>' +
        f.map((x) => '<tr>' + td(day(x.paidAt)) + td('<code>' + esc(x.code) + '</code>') + td(esc(x.email)) + td('<b>' + esc(ST[x.s] || x.s) + '</b>' + (x.note || x.error ? '<br><span class="note">' + esc(x.error || x.note) + '</span>' : '')) + td(x.s === 'paid' ? day(x.paidOut) : x.s === 'pending' || x.s === 'paying' ? day(x.due) : '—') +
          td(x.s === 'manual' ? btn(x, 'paid', 'Mark paid by hand') + ' ' + btn(x, 'retry', 'Try again') + ' ' + btn(x, 'cancel', 'Cancel') : x.s === 'pending' || x.s === 'capped' ? btn(x, 'cancel', 'Cancel') : x.s === 'void' ? btn(x, 'retry', 'Try again') : '') + '</tr>').join('') + '</table>' +
        '<details style="margin-top:18px"><summary>Payout log (latest 100)</summary><pre style="white-space:pre-wrap;font-size:13px">' + esc((d.logs || []).map((l) => new Date(l.at).toISOString().slice(0, 16).replace('T', ' ') + '  ' + l.kind + '  ' + (l.code || '') + ' ' + (l.order || '') + (l.msg ? '  ' + l.msg : '') + (l.done ? '  ' + JSON.stringify(l.done) : '')).join('\n')) + '</pre></details>'; };
    if ($('refs')) $('refs').addEventListener('click', async (e) => { const b = e.target.closest('button[data-ref]'); if (!b) return;
      if (b.dataset.ref !== 'retry' && b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Sure?'; return; }
      try { await call('/admin/ref-action', { order: b.dataset.order, act: b.dataset.ref }); $('refmsg').textContent = 'Done.'; } catch (err) { $('refmsg').textContent = err.message; } refs(); });
    if ($('refrun')) $('refrun').addEventListener('click', async () => { $('refmsg').textContent = 'Paying…'; try { const r = await call('/admin/ref-run', {}); $('refmsg').textContent = r.due ? 'Due: ' + r.due + '. Done: ' + JSON.stringify(r.done) : 'Nothing is due today.'; } catch (err) { $('refmsg').textContent = err.message; } refs(); });
    if ($('refcopy')) $('refcopy').addEventListener('click', async () => { const list = ((refData && refData.friends) || []).filter((x) => x.s === 'manual'); const t = list.map((x) => 'US$5 to the owner of code ' + x.code + ' (friend order ' + x.order + ', bought ' + day(x.paidAt) + ')' + (x.error ? ' - ' + x.error : '')).join('\n');
      try { await navigator.clipboard.writeText(t || 'Nothing to pay by hand.'); $('refmsg').textContent = 'Copied ' + list.length + '.'; } catch { $('refmsg').textContent = t || 'Nothing to pay by hand.'; } });
    // Phone allowance (the relay's daily fair-use limit for one PC): look up, give extra, take it away. Same admin key.
    const RELAY_API = 'https://relay.norvelo.app/v1/admin/room/';
    const paCall = async (body) => { const code = $('pacode').value.trim(); if (!code) throw new Error('Paste the support code first.');
      const r = await fetch(RELAY_API + encodeURIComponent(code), { method: body ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + key, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
      const x = await r.json().catch(() => ({})); if (!r.ok) throw new Error(x.error || ('Error ' + r.status)); return x; };
    const paShow = (x) => { $('pares').style.color = ''; $('pares').textContent = 'Today: ' + x.today + ' of ' + x.limit + ' requests. ' + (x.extra ? 'Extra: ' + x.extra + ' a day until ' + x.extraUntil + '. ' : 'No extra. ') + 'Phones paired: ' + x.phones + '. PC last seen: ' + (x.lastSeen || 'never') + '.'; };
    if ($('palook')) {
      $('palook').addEventListener('click', async () => { $('pamsg').textContent = ''; $('pares').style.color = ''; $('pares').textContent = 'Looking…'; try { paShow(await paCall()); } catch (err) { $('pares').style.color = '#f5a524'; $('pares').textContent = err.message + (/admin key/i.test(err.message) ? ' The phone service needs the same admin key as this page (the ADMIN_KEY step).' : ''); } });
      $('pasave').addEventListener('click', async () => { $('pamsg').textContent = ''; try { paShow(await paCall({ extra: Number($('paextra').value) || 0, days: Number($('padays').value) || 30 })); $('pamsg').textContent = 'Saved.'; } catch (err) { $('pares').style.color = '#f5a524'; $('pares').textContent = err.message; } });
      $('paclear').addEventListener('click', async () => { $('pamsg').textContent = ''; try { paShow(await paCall({ extra: 0 })); $('pamsg').textContent = 'Extra taken away.'; } catch (err) { $('pares').style.color = '#f5a524'; $('pares').textContent = err.message; } });
    }
    $('go').addEventListener('click', () => { key = $('k').value.trim(); open(); });
    $('k').addEventListener('keydown', (e) => { if (e.key === 'Enter') { key = $('k').value.trim(); open(); } });
    $('copyall').addEventListener('click', () => copy(items, 'items'));
    $('copynew').addEventListener('click', () => copy(items.filter((x) => x.kind !== 'review'), 'problems and ideas'));
    $('list').addEventListener('click', async (e) => { const b = e.target.closest('button[data-act]'); if (!b) return; const it = items.find((x) => x.id === b.dataset.id); if (!it) return;
      try { if (b.dataset.act === 'delete') { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Really delete?'; return; } await call('/admin/delete', { id: it.id }); } else await call('/admin/publish', { id: it.id, published: !it.published }); await load(); } catch (err) { $('amsg').textContent = err.message; } });
    if (key || !api) open();
  }
})();

// Phones and tablets see the phone app instead of the Windows download; PCs see the Windows download as before.
// The phone app's file is offered once /phone/latest.json is published; until then a "coming soon" line shows.
(() => {
  const ua = navigator.userAgent || '';
  const ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const android = /Android/i.test(ua);
  const mobile = ios || android || (navigator.userAgentData && navigator.userAgentData.mobile) || /Mobile|Silk|Kindle/i.test(ua);
  // An iPhone cannot install the Android app (.apk): it only sees the iPhone way; an Android phone only sees its own.
  if (ios) document.querySelectorAll('a[href$="norvelo.apk"]').forEach((a) => { const p = a.closest('[data-android]') || a.closest('p,li'); if (p) p.hidden = true; else a.hidden = true; });
  if (android) document.querySelectorAll('a[href$="#iphone"]').forEach((a) => { const p = a.closest('p'); if (p) p.hidden = true; });
  // On a PC the Setup file starts downloading; say what to do with it, as people often lose track of it here.
  if (!mobile) {
    let next = null;
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[data-link="download"]'); if (!a || e.defaultPrevented || !/\.exe$/.test(a.href)) return;
      if (!next) {
        next = document.createElement('dialog'); next.className = 'nextup'; next.setAttribute('aria-labelledby', 'nx-t');
        next.innerHTML = '<h2 id="nx-t">' + T('Your download has started') + '</h2><ol><li>' + T('Open the file you just downloaded. Its name starts with Norvelo-Setup.') + '</li><li><b>' + T('If Windows warns you when installing') + '</b><br>' + T('Click <b>More info</b>, then <b>Run anyway</b>.') + '</li><li>' +
          T('Follow the steps on screen. The first start downloads what it needs, so it can take a while.') + '</li></ol><div class="cta"><button type="button" class="btn b1">' + T('Close') + '</button><a class="btn b2">' + T('Download again') + '</a></div>';
        next.addEventListener('click', (ev) => { if (ev.target === next || ev.target.closest('button')) next.close(); });
        document.body.appendChild(next);
      }
      next.querySelector('a').href = a.href; if (next.showModal && !next.open) next.showModal();
    });
    return;
  }
  const pcLink = 'https://norvelo.app' + NVHOME;
  let apk = '';   // filled in when the phone app is published
  const links = [...document.querySelectorAll('a[data-link="download"]')];
  for (const a of links) a.textContent = a.closest('.hero') ? T('Get the phone app') : T('Phone app');
  if (android) fetch('/phone/latest.json', { cache: 'no-store' }).then((r) => r.ok ? r.json() : null).then((j) => { if (j && /^https:\/\/norvelo\.app\//.test(j.url || '')) apk = j.url; }).catch(() => {});
  let box = null;
  const css = 'max-width:min(420px,92vw);overflow-wrap:anywhere;border:1px solid var(--line);border-radius:18px;padding:26px 22px;background:var(--bg);color:var(--ink);font:16px/1.55 Inter,system-ui,sans-serif';
  function show() {
    if (!box) { box = document.createElement('dialog'); box.setAttribute('aria-labelledby', 'mdl-t'); box.style.cssText = css; document.body.appendChild(box);
      box.addEventListener('click', async (e) => {
        if (e.target === box) return box.close();
        const b = e.target.closest('[data-m]'); if (!b) return;
        if (b.dataset.m === 'close') return box.close();
        if (b.dataset.m === 'send') {
          if (navigator.share) { try { await navigator.share({ title: T('Norvelo for Windows'), text: T('Download Norvelo on my PC:'), url: pcLink }); return; } catch (err) { if (err && err.name === 'AbortError') return; } }
          location.href = 'mailto:?subject=' + encodeURIComponent(T('Norvelo for Windows')) + '&body=' + encodeURIComponent(T('Download Norvelo on my PC:') + ' ' + pcLink);
        }
      });
    }
    // iPhone: nothing to install from a store; the app opens in Safari and is added to the Home Screen
    const getApp = ios ? '<a class="btn b1" href="https://app.norvelo.app/">' + T('Open the iPhone app') + '</a><a href="' + NVHOME + 'help/phone/#iphone" style="text-align:center;padding:4px">' + T('How to add it to your Home Screen') + '</a>'
      : android && apk ? '<a class="btn b1" data-m="apk" href="' + apk + '">' + T('Download the phone app') + '</a>'
      : '<p style="margin:0;padding:12px 14px;border:1px solid var(--line);border-radius:12px">' + T('The phone app is coming very soon.') + '</p>';
    box.innerHTML = '<h2 id="mdl-t" style="font:700 22px Sora,Inter,sans-serif;margin:0 0 10px">' + T('The Norvelo phone app') + '</h2>' +
      '<p style="margin:0 0 18px;color:var(--dim)">' + T('Talk to Norvelo and check on its work from anywhere. The app connects to Norvelo on your Windows PC, so install it there first.') + '</p>' +
      '<div style="display:grid;gap:10px">' + getApp +
      '<button type="button" class="btn ' + ((android && apk) || ios ? 'b2' : 'b1') + '" data-m="send">' + T('Send the PC download to my computer') + '</button>' +
      '<button type="button" class="btn b2" data-m="close">' + T('Close') + '</button></div>';
    if (box.showModal) box.showModal(); else box.setAttribute('open', '');
  }
  document.addEventListener('click', (e) => { const a = e.target.closest('a[data-link="download"]'); if (!a) return; e.preventDefault(); show(); }, true);
})();

// Refer a friend: norvelo.app/?r=CODE (or norvelo.app/r/CODE, which 404.html sends here) remembers the friend's code
// for 60 days, and every Buy button then goes to checkout with the friend's 20% off already applied.
// While referral is false in config.js the code is still remembered, but no lower price is shown and the buttons stay as they are.
(() => {
  const C = window.NORVELO || {}; const api = String(C.api || '').replace(/\/+$/, ''); if (!api) return;
  const KEY = 'nv_ref', KEEP = 60 * 86400000; const ok = (c) => /^[A-Z0-9]{4,12}$/.test(c || '');
  let saved = null; try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { saved = null; }
  if (saved && (!ok(saved.code) || !(Date.now() - saved.at < KEEP))) { saved = null; try { localStorage.removeItem(KEY); } catch { /* fine */ } }
  const u = new URL(location.href); const fresh = String(u.searchParams.get('r') || '').trim().toUpperCase();
  if (u.searchParams.has('r')) { u.searchParams.delete('r'); history.replaceState(null, '', u.pathname + u.search + u.hash); }
  function paint(code) {
    const full = Number(C.price) || 29; const off = (Math.round(full * 80) / 100).toFixed(2);
    for (const a of document.querySelectorAll('a[data-link="buy"]')) {
      if (a.classList.contains('has-ref')) continue;
      a.href = api + '/ref/go/' + code; a.rel = 'noopener'; a.removeAttribute('target');
      a.textContent = T('Buy Pro, {price}', { price: 'US$' + off });
      a.classList.add('has-ref'); a.setAttribute('aria-label', a.textContent + ', ' + T('20% off from your friend'));
      const pill = document.createElement('span'); pill.className = 'refpill'; pill.setAttribute('aria-hidden', 'true'); pill.textContent = T('20% off from your friend'); a.appendChild(pill);
    }
    nvCut((n) => Math.round(n * 80) / 100, T('20% off from your friend') + '.');   // every Pro price (yearly and one-time)
    if (!document.getElementById('refcss')) { const st = document.createElement('style'); st.id = 'refcss';
      st.textContent = 'a.btn.has-ref{position:relative;overflow:visible}.refpill{position:absolute;top:-11px;inset-inline-end:-8px;background:#16a34a;color:#fff;font:600 11.5px/1 Inter,sans-serif;padding:5px 8px;border-radius:999px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.18);pointer-events:none}.nav .refpill{display:none}';
      document.head.appendChild(st); }
  }
  // After the page's own scripts: index.html sets the Buy links again in an inline script that runs after this file.
  const apply = (code) => { if (C.referral === false) return; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => paint(code)); else paint(code); };
  if (ok(fresh) && (!saved || saved.code !== fresh)) {
    fetch(api + '/ref/click', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: fresh }) }).then((r) => r.json()).then((j) => {
      if (j && j.valid) { try { localStorage.setItem(KEY, JSON.stringify({ code: fresh, at: Date.now() })); } catch { /* private window: works for this visit */ } apply(fresh); }
      else if (saved) apply(saved.code);
    }).catch(() => { if (saved) apply(saved.code); });
  } else if (saved) apply(saved.code);
})();

// The offer bar: a thin line across the top of every page while an offer is switched on in config.js.
// Buy buttons then open checkout with the code filled in. A friend's referral price takes priority.
(() => {
  const C = window.NORVELO || {}; const o = C.offer || {};
  if (!o.on || !o.code || !o.price || C.checkoutOpen === false) return;   // no offer while checkout is not open
  const end = new Date(String(o.until || '') + 'T23:59:59');
  if (!(end > new Date())) return;
  const full = Number(C.price) || 29;
  const when = end.toLocaleDateString(window.NVT ? NVLANG : undefined, { day: 'numeric', month: 'long' });
  const name = T(String(o.text || 'Offer'));
  const st = document.createElement('style');
  st.textContent = '.offerbar{background:var(--ink);color:var(--bg);font:500 14px/1.4 Inter,system-ui,sans-serif;text-align:center;padding:8px 16px;padding-inline-end:44px;position:relative}' +
    '.offerbar b{font-weight:700}.offerbar code{font:700 13px ui-monospace,monospace;background:color-mix(in srgb,var(--bg) 18%,transparent);padding:2px 7px;border-radius:6px;margin:0 2px}' +
    '.offerbar a{color:inherit;text-underline-offset:3px}.offerbar s{opacity:.6}.offerbar button{position:absolute;inset-inline-end:8px;top:50%;transform:translateY(-50%);background:none;border:0;color:inherit;font-size:18px;opacity:.7;cursor:pointer;padding:4px 8px}';
  document.head.appendChild(st);
  const go = () => {
    let shut = false; try { shut = sessionStorage.getItem('offerClosed') === o.code; } catch { /* fine */ }
    if (!shut) {
      const bar = document.createElement('div'); bar.className = 'offerbar'; bar.setAttribute('role', 'note');
      bar.innerHTML = '<b>' + T('{name} until {date}.', { name: name, date: when }) + '</b> ' + T('Norvelo Pro yearly is <b>{price}</b> for the first year, then {full} a year. Code <code>{code}</code>', { price: 'US$' + o.price, full: 'US$' + full, code: String(o.code) }) + ' <a href="' + NVHOME + '#pricing">' + T('Get it') + '</a>' +
        '<button type="button" aria-label="' + T('Hide this offer') + '">×</button>';
      bar.querySelector('button').addEventListener('click', () => { bar.remove(); try { sessionStorage.setItem('offerClosed', o.code); } catch { /* fine */ } });
      document.body.prepend(bar);
    }
    for (const a of document.querySelectorAll('a[data-link="buy"]')) {
      if (a.classList.contains('has-ref')) continue;
      // the checkout takes the code as ?coupon=; a button's own choice (yearly or one-time) is kept
      try { const u = new URL(/^https:\/\//.test(a.href) && a.href.indexOf(C.buy) === 0 ? a.href : C.buy); u.searchParams.set('coupon', o.code); a.href = u.toString(); } catch { /* keep the normal link */ }
      // the same amount comes off whichever price the button shows
      if (/US\$\s*\d/.test(a.textContent)) a.textContent = a.textContent.replace(/US\$\s*([\d.]+)/, (m, n) => 'US$' + Math.max(0, Number(n) - (full - Number(o.price))));
    }
    if (!document.querySelector('a.has-ref')) nvCut((n) => Math.max(0, n - (full - Number(o.price))), T('{name} until {date}.', { name: name, date: when }), T('first year, then {full} a year', { full: 'US$' + full }));   // the same amount off each Pro price
  };
  // After index.html's own inline script sets the Buy links.
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
})();
