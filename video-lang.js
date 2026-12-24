// The narration of the how-to videos.
// The site's language picker (top right of every page) chooses the video language: each translated page already
// points at its own language's video, set by i18n/build.py, so nothing is needed here for those pages.
// This file only adds one small choice on the English pages: the British/Australian voice or the American one.
// It starts with the one that matches the visitor's region (UK, Australia, NZ, Ireland, South Africa, India).
(function () {
  // 24 Dec 2026: the English pages play one narrator for now (the UK/AU track says the name differently).
  // Take the next line out to bring the voice choice back.
  return;
  if ((document.documentElement.lang || 'en') !== 'en') return;
  var VOICES = [['en-GB', 'English (UK/AU)'], ['en', 'English (US)']];
  function pick() {
    try { var s = localStorage.getItem('videoLang'); if (s === 'en' || s === 'en-GB') return s; } catch (e) { /* private mode */ }
    var list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || 'en'];
    for (var i = 0; i < list.length; i++) {
      var l = String(list[i] || '').toLowerCase();
      if (l.split('-')[0] === 'en') return /^en-(au|nz|gb|ie|za|in)\b/.test(l) ? 'en-GB' : 'en';
    }
    return 'en';
  }
  var players = [];
  document.querySelectorAll('.vid video').forEach(function (v) {
    var src = v.querySelector('source'); if (!src) return;
    var m = /^(.*video\/)([a-z]+)\.mp4$/.exec(src.getAttribute('src') || ''); if (!m) return;
    var wrap = v.closest('.vid');
    var bar = document.createElement('div'); bar.className = 'vlang';
    var lab = document.createElement('span'); lab.className = 'vlang-l'; lab.textContent = 'Voice'; bar.appendChild(lab);
    VOICES.forEach(function (l) {
      var b = document.createElement('button'); b.type = 'button'; b.dataset.lang = l[0]; b.textContent = l[1];
      b.addEventListener('click', function () { set(l[0], true); });
      bar.appendChild(b);
    });
    var box = document.createElement('div'); box.className = 'vbox';
    wrap.parentNode.insertBefore(box, wrap); box.appendChild(wrap); box.appendChild(bar);
    players.push({ v: v, src: src, root: m[1], name: m[2], bar: bar });
  });
  function set(voice, chosen) {
    if (chosen) { try { localStorage.setItem('videoLang', voice); } catch (e) { /* fine */ } }
    players.forEach(function (p) {
      var base = p.root + (voice === 'en' ? '' : voice + '/');
      var want = base + p.name + '.mp4';
      if (p.src.getAttribute('src') !== want) {
        var playing = !p.v.paused;
        p.src.setAttribute('src', want); p.v.setAttribute('poster', base + p.name + '.jpg'); p.v.load();
        if (playing && chosen) p.v.play().catch(function () {});
      }
      p.bar.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === voice)); });
    });
  }
  if (players.length) set(pick(), false);
})();
