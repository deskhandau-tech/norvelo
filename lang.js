// The language picker in the top bar, and the one-line "also in your language" suggestion.
// The picker itself is plain links inside <details>, so it works with scripts switched off. This file only adds:
//   - remembering the visitor's choice (so the same language opens next time),
//   - closing the list on Escape or a click elsewhere,
//   - on a first visit, a thin line offering the browser's language when the page is in another one.
// The table between DATA and END is written by i18n/build.py: code -> [name, direction, line, button, close].
(function () {
  var L = /*DATA*/{"id":["Bahasa Indonesia","ltr","This site is also available in English.","View in English","Close"],"de":["Deutsch","ltr","Diese Website gibt es auch auf Deutsch.","Auf Deutsch ansehen","Schließen"],"en":["English","ltr","This site is also available in English.","View in English","Close"],"es":["Español","ltr","This site is also available in English.","View in English","Close"],"fr":["Français","ltr","This site is also available in English.","View in English","Close"],"it":["Italiano","ltr","This site is also available in English.","View in English","Close"],"nl":["Nederlands","ltr","This site is also available in English.","View in English","Close"],"pl":["Polski","ltr","This site is also available in English.","View in English","Close"],"pt-BR":["Português (Brasil)","ltr","This site is also available in English.","View in English","Close"],"vi":["Tiếng Việt","ltr","This site is also available in English.","View in English","Close"],"tr":["Türkçe","ltr","This site is also available in English.","View in English","Close"],"ru":["Русский","ltr","This site is also available in English.","View in English","Close"],"uk":["Українська","ltr","This site is also available in English.","View in English","Close"],"he":["עברית","rtl","This site is also available in English.","View in English","Close"],"ar":["العربية","rtl","This site is also available in English.","View in English","Close"],"hi":["हिन्दी","ltr","This site is also available in English.","View in English","Close"],"th":["ไทย","ltr","This site is also available in English.","View in English","Close"],"ko":["한국어","ltr","This site is also available in English.","View in English","Close"],"zh-CN":["简体中文","ltr","This site is also available in English.","View in English","Close"],"ja":["日本語","ltr","This site is also available in English.","View in English","Close"]}/*END*/;
  var KEY = 'nvLang', here = document.documentElement.lang || 'en';
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* private window: the links still work */ } }

  var box = document.querySelector('details.lang');
  if (box) {
    box.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[data-l]') : null; if (!a) return;
      set(a.getAttribute('data-l'));
      if (location.hash && a.getAttribute('href').indexOf('#') < 0) a.setAttribute('href', a.getAttribute('href') + location.hash);
    });
    document.addEventListener('click', function (e) { if (box.open && !box.contains(e.target)) box.open = false; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.open) { box.open = false; box.querySelector('summary').focus(); } });
  }

  if (get() || !box) return;
  function match(tag) {
    var l = String(tag || '').toLowerCase(), base = l.split('-')[0];
    if (base === 'zh') return /^zh(-(cn|sg|hans.*))?$/.test(l) ? 'zh-CN' : null;
    if (base === 'pt') return 'pt-BR';
    if (base === 'iw') return 'he';
    if (base === 'in') return 'id';
    return L[base] ? base : null;
  }
  var list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ''];
  var want = null;
  for (var i = 0; i < list.length && !want; i++) want = match(list[i]);
  var link = want && box.querySelector('a[data-l="' + want + '"]');
  if (!want || want === here || !L[want] || !link) return;
  var d = L[want], bar = document.createElement('div');
  bar.className = 'langbar'; bar.lang = want; bar.dir = d[1]; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', d[0]);
  var text = document.createElement('span'); text.textContent = d[2];
  var go = document.createElement('a'); go.href = link.getAttribute('href') + location.hash; go.textContent = d[3];
  var shut = document.createElement('button'); shut.type = 'button'; shut.textContent = '×'; shut.setAttribute('aria-label', d[4]);
  go.addEventListener('click', function () { set(want); });
  shut.addEventListener('click', function () { set(here); bar.remove(); });
  bar.appendChild(text); bar.appendChild(go); bar.appendChild(shut);
  document.body.insertBefore(bar, document.body.firstChild);
})();
