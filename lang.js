// The language picker in the top bar, and the one-line "also in your language" suggestion.
// The picker itself is plain links inside <details>, so it works with scripts switched off. This file only adds:
//   - remembering the visitor's choice (so the same language opens next time),
//   - closing the list on Escape or a click elsewhere,
//   - on a first visit, a thin line offering the browser's language when the page is in another one.
// The table between DATA and END is written by i18n/build.py: code -> [name, direction, line, button, close].
(function () {
  var L = /*DATA*/{"id":["Bahasa Indonesia","ltr","Situs ini juga tersedia dalam Bahasa Indonesia.","Lihat dalam Bahasa Indonesia","Tutup"],"de":["Deutsch","ltr","Diese Website gibt es auch auf Deutsch.","Auf Deutsch ansehen","Schließen"],"en":["English","ltr","This site is also available in English.","View in English","Close"],"es":["Español","ltr","Este sitio también está disponible en español.","Ver en español","Cerrar"],"fr":["Français","ltr","Ce site est aussi disponible en français.","Voir en français","Fermer"],"it":["Italiano","ltr","Questo sito è disponibile anche in italiano.","Vedi in italiano","Chiudi"],"nl":["Nederlands","ltr","Deze site is er ook in het Nederlands.","Bekijk in het Nederlands","Sluiten"],"pl":["Polski","ltr","Ta witryna jest też dostępna po polsku.","Zobacz po polsku","Zamknij"],"pt-BR":["Português (Brasil)","ltr","Este site também está disponível em português.","Ver em português","Fechar"],"vi":["Tiếng Việt","ltr","Trang web này cũng có bằng tiếng Việt.","Xem bằng tiếng Việt","Đóng"],"tr":["Türkçe","ltr","Bu site Türkçe olarak da kullanılabilir.","Türkçe görüntüle","Kapat"],"ru":["Русский","ltr","Этот сайт доступен и на русском языке.","Открыть на русском","Закрыть"],"uk":["Українська","ltr","Цей сайт доступний і українською мовою.","Відкрити українською","Закрити"],"he":["עברית","rtl","האתר הזה זמין גם בעברית.","לצפייה בעברית","סגירה"],"ar":["العربية","rtl","هذا الموقع متاح أيضًا باللغة العربية.","عرض بالعربية","إغلاق"],"hi":["हिन्दी","ltr","यह साइट हिन्दी में भी उपलब्ध है।","हिन्दी में देखें","बंद करें"],"th":["ไทย","ltr","เว็บไซต์นี้มีภาษาไทยด้วย","ดูเป็นภาษาไทย","ปิด"],"ko":["한국어","ltr","이 사이트는 한국어로도 볼 수 있어요.","한국어로 보기","닫기"],"zh-CN":["简体中文","ltr","本网站也提供简体中文版。","查看简体中文版","关闭"],"ja":["日本語","ltr","このサイトは日本語でもご覧いただけます。","日本語で見る","閉じる"]}/*END*/;
  var KEY = 'nvLang', here = document.documentElement.lang || 'en';
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* private window: the links still work */ } }
  // The section in the address (#faq) goes along only while it is on screen. A section clicked earlier and then
  // scrolled away from used to make the new language's page jump down to it.
  function hashHere() {
    if (!location.hash) return '';
    var el = null; try { el = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) { el = null; }
    if (!el) return '';
    var r = el.getBoundingClientRect();
    return (r.top < window.innerHeight && r.bottom > 0) ? location.hash : '';
  }

  var box = document.querySelector('details.lang');
  if (box) {
    box.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[data-l]') : null; if (!a) return;
      set(a.getAttribute('data-l'));
      var h = hashHere(); if (h && a.getAttribute('href').indexOf('#') < 0) a.setAttribute('href', a.getAttribute('href') + h);
    });
    document.addEventListener('click', function (e) { if (box.open && !box.contains(e.target)) box.open = false; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.open) { box.open = false; box.querySelector('summary').focus(); } });
  }

  // Reading a page in a language counts as choosing it, however the visitor got here (a shared link, the app, typing
  // the address), so norvelo.app opens in that language next time. English is remembered when it is picked (the
  // picker, or "View in English" on the line below). The line is still offered once, on this first page.
  var had = get();
  if (here !== 'en' && had !== here && L[here]) set(here);

  if (had || !box) return;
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
  var go = document.createElement('a'); go.href = link.getAttribute('href'); go.addEventListener('mousedown', function () { go.href = link.getAttribute('href') + hashHere(); }); go.textContent = d[3];
  var shut = document.createElement('button'); shut.type = 'button'; shut.textContent = '×'; shut.setAttribute('aria-label', d[4]);
  go.addEventListener('click', function () { set(want); });
  shut.addEventListener('click', function () { set(here); bar.remove(); });
  bar.appendChild(text); bar.appendChild(go); bar.appendChild(shut);
  document.body.insertBefore(bar, document.body.firstChild);
})();
