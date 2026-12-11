// Shared by every page: the buttons' links, the contact address, the review form, public reviews and the admin page.
(() => {
  const C = window.NORVELO || {}; const api = String(C.api || '').replace(/\/+$/, '');
  const LINKS = { download: 'https://github.com/' + C.repo + '/releases/latest', buy: C.buy, repo: 'https://github.com/' + C.repo + '/releases' };
  for (const a of document.querySelectorAll('a[data-link]')) { const u = LINKS[a.dataset.link]; if (/^https:\/\//.test(u || '')) { a.href = u; a.rel = 'noopener'; } }
  // The Download buttons start the Setup download straight away. If GitHub does not answer, they keep opening the release page.
  if (C.repo) fetch('https://api.github.com/repos/' + C.repo + '/releases/latest').then((r) => r.ok ? r.json() : null).then((rel) => {
    const f = rel && (rel.assets || []).find((x) => /^Norvelo-Setup-[\w.]+\.exe$/.test(x.name)); const u = f && f.browser_download_url;
    if (!/^https:\/\/github\.com\//.test(u || '')) return;
    for (const a of document.querySelectorAll('a[data-link="download"]')) { a.href = u; a.removeAttribute('target'); }
  }).catch(() => { /* the release page link stays */ });
  for (const a of document.querySelectorAll('a[data-mail]')) { a.href = 'mailto:' + C.email; if (/^(email us|contact)$/i.test(a.textContent.trim()) && a.closest('main')) a.textContent = C.email; }
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const stars = (n) => '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n);
  const day = (t) => { try { return new Date(t).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }); } catch { return ''; } };

  // ----- the review form -----
  const fb = document.getElementById('fb');
  if (fb) {
    let picked = 0; const pick = document.getElementById('pick'), msg = document.getElementById('fbmsg');
    for (let i = 1; i <= 5; i++) { const b = document.createElement('button'); b.type = 'button'; b.textContent = '★'; b.setAttribute('aria-label', i + (i === 1 ? ' star' : ' stars')); b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => { picked = picked === i ? 0 : i; [...pick.children].forEach((x, j) => x.setAttribute('aria-pressed', String(j < picked))); }); pick.appendChild(b); }
    fb.addEventListener('submit', async (e) => {
      e.preventDefault(); const f = new FormData(fb); const text = String(f.get('text') || '').trim();
      msg.className = 'msgline';
      if (text.length < 5) { msg.textContent = 'Please write a few words first.'; msg.classList.add('bad'); return; }
      const body = { kind: f.get('kind'), stars: picked, text, name: String(f.get('name') || '').trim(), email: String(f.get('email') || '').trim(), public: !!f.get('public'), website: f.get('website') };
      if (!api) { location.href = 'mailto:' + C.email + '?subject=' + encodeURIComponent('Norvelo ' + body.kind + (picked ? ' (' + picked + ' stars)' : '')) + '&body=' + encodeURIComponent(text + (body.name ? '\n\n' + body.name : '')); msg.textContent = 'Your email app should open with the message ready to send.'; return; }
      msg.textContent = 'Sending…';
      try { const r = await fetch(api + '/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || 'It could not be sent.');
        fb.reset(); picked = 0; [...pick.children].forEach((x) => x.setAttribute('aria-pressed', 'false')); msg.textContent = 'Sent. Thank you.'; msg.classList.add('ok');
      } catch (err) { msg.textContent = String(err.message || 'It could not be sent.') + ' You can also email ' + C.email + '.'; msg.classList.add('bad'); }
    });
  }

  // ----- public reviews on the home page -----
  const revs = document.getElementById('reviews');
  if (revs && api) fetch(api + '/reviews').then((r) => r.json()).then((j) => {
    const list = (j && j.reviews) || []; if (!list.length) return;
    revs.querySelector('.avg').innerHTML = '<span class="stars" aria-hidden="true">' + stars(Math.round(j.average)) + '</span> ' + Number(j.average).toFixed(1) + ' from ' + j.count + (j.count === 1 ? ' review' : ' reviews');
    revs.querySelector('.rgrid').innerHTML = list.slice(0, 6).map((x) => '<article><div class="stars" role="img" aria-label="' + x.stars + ' out of 5 stars">' + stars(x.stars) + '</div><p>' + esc(x.text) + '</p><div class="who">' + esc(x.name || 'A Norvelo user') + ' · ' + day(x.at) + '</div></article>').join('');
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
      try { await load(); try { sessionStorage.setItem('nvk', key); } catch { /* fine */ } $('keybox').style.display = 'none'; dash.hidden = false; downloads(); } catch (e) { $('kmsg').textContent = /401|403|key/i.test(e.message) ? 'That key is not right.' : e.message; $('kmsg').className = 'msgline bad'; } };
    $('go').addEventListener('click', () => { key = $('k').value.trim(); open(); });
    $('k').addEventListener('keydown', (e) => { if (e.key === 'Enter') { key = $('k').value.trim(); open(); } });
    $('copyall').addEventListener('click', () => copy(items, 'items'));
    $('copynew').addEventListener('click', () => copy(items.filter((x) => x.kind !== 'review'), 'problems and ideas'));
    $('list').addEventListener('click', async (e) => { const b = e.target.closest('button[data-act]'); if (!b) return; const it = items.find((x) => x.id === b.dataset.id); if (!it) return;
      try { if (b.dataset.act === 'delete') { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Really delete?'; return; } await call('/admin/delete', { id: it.id }); } else await call('/admin/publish', { id: it.id, published: !it.published }); await load(); } catch (err) { $('amsg').textContent = err.message; } });
    if (key || !api) open();
  }
})();

// On a phone or tablet, the Download buttons don't fetch the Windows installer (a large file that can't run there).
// Instead a short note explains it's for Windows PCs and offers to send the link to their PC.
(() => {
  const ua = navigator.userAgent || '';
  const mobile = (navigator.userAgentData && navigator.userAgentData.mobile) || /Android|iPhone|iPad|iPod|Mobile|Silk|Kindle/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (!mobile) return;
  const link = 'https://norvelo.app/';
  let box = null;
  function show() {
    if (!box) {
      box = document.createElement('dialog');
      box.setAttribute('aria-labelledby', 'mdl-t');
      box.style.cssText = 'max-width:min(420px,92vw);border:1px solid var(--line);border-radius:18px;padding:26px 22px;background:var(--bg);color:var(--ink);font:16px/1.55 Inter,system-ui,sans-serif';
      box.innerHTML = '<h2 id="mdl-t" style="font:700 22px Sora,Inter,sans-serif;margin:0 0 10px">Norvelo runs on a Windows PC</h2>' +
        '<p style="margin:0 0 18px;color:var(--dim)">This download is for your computer, not your phone. Open <b style="color:var(--ink)">norvelo.app</b> on your Windows PC to get it.</p>' +
        '<div style="display:grid;gap:10px"><button type="button" class="btn b1" data-m="send">Send the link to my PC</button>' +
        '<button type="button" class="btn b2" data-m="copy">Copy the link</button>' +
        '<button type="button" class="btn b2" data-m="close">Close</button></div>' +
        '<p class="note" data-m="msg" style="margin:12px 0 0;min-height:1.4em"></p>';
      document.body.appendChild(box);
      const say = (t) => { box.querySelector('[data-m="msg"]').textContent = t; };
      box.addEventListener('click', async (e) => {
        if (e.target === box) return box.close();
        const b = e.target.closest('button[data-m]'); if (!b) return;
        if (b.dataset.m === 'close') return box.close();
        if (b.dataset.m === 'send') {
          if (navigator.share) { try { await navigator.share({ title: 'Norvelo for Windows', text: 'Download Norvelo on my PC:', url: link }); return; } catch (err) { if (err && err.name === 'AbortError') return; } }
          location.href = 'mailto:?subject=' + encodeURIComponent('Norvelo for my PC') + '&body=' + encodeURIComponent('Download Norvelo on my Windows PC: ' + link);
          return;
        }
        if (b.dataset.m === 'copy') { try { await navigator.clipboard.writeText(link); say('Copied. Paste it into a browser on your PC.'); } catch { say(link); } }
      });
    }
    box.querySelector('[data-m="msg"]').textContent = '';
    if (box.showModal) box.showModal(); else box.setAttribute('open', '');
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-link="download"]'); if (!a) return;
    e.preventDefault(); show();
  }, true);
  for (const a of document.querySelectorAll('a[data-link="download"]')) if (/Download free for Windows/.test(a.textContent)) a.textContent = 'Get it for your Windows PC';
})();
