#!/usr/bin/env python3
"""Builds the website in every language.

The English pages in the top folder are the source: edit those as usual, then run

    python3 i18n/build.py

It reads the wording from the English pages and scripts, looks each piece up in i18n/tr/<language>.json,
and writes a full copy of the site for each language into its own folder (/de/, /ja/ ...), each with the right
<html lang>, text direction, links that stay inside that language, and that language's video where there is one.
It also refreshes three things in the English pages themselves (between marker comments, so running it twice
changes nothing): the list of language links in <head>, the language picker in the header, and sitemap.xml.

    python3 i18n/build.py --check     report missing or broken translations and change nothing
    python3 i18n/build.py --keys      print the numbered list of English texts (for translators)

Only Python's standard library is used. No text is fetched from anywhere.
"""
import html, json, os, posixpath, re, shutil, sys, datetime

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SITE = 'https://norvelo.app'
PAGES = ['index.html', 'ways-to-use.html', 'help.html', 'help/phone/index.html', 'guide.html', 'about.html', 'feedback.html',
         'privacy.html', 'terms.html', 'whats-new.html', '404.html']
LEGAL = {'privacy.html', 'terms.html'}
SCRIPTS = ['site.js', 'demo.js']          # files whose T('...') texts are translated
LANGS = json.load(open(os.path.join(HERE, 'langs.json'), encoding='utf-8'))
KEEP = set(json.load(open(os.path.join(HERE, 'keep.json'), encoding='utf-8')))   # texts that stay as they are
CODES = [l['code'] for l in LANGS]
BYCODE = {l['code']: l for l in LANGS}

# Texts that are not in the English pages as such: added notes, the picker, the "also in your language" bar.
NOTE_LEGAL = 'This translation is here to help you. If it differs from the English version, the <1>English version</1> is the one that applies.'
NOTE_NEWS = 'The update notes below are in English.'
NOTE_VIDEO = 'This video is in English.'
NOTE_SILENT = 'This video has captions but no voice.'
BAR_TEXT = 'This site is also available in English.'
BAR_GO = 'View in English'
EXTRA_JS = ['Launch offer', 'Offer']
EXTRA = ['Language', 'Close', BAR_TEXT, BAR_GO]

INLINE = {'a', 'b', 'i', 'em', 'strong', 'code', 'span', 'small', 'sup', 'sub', 's', 'u', 'br', 'kbd'}
VOID = {'br', 'img', 'input', 'meta', 'link', 'source', 'hr'}
TOK = re.compile(r'<!--.*?-->|<(script|style)\b[^>]*>.*?</\1\s*>|<[^>]+>|[^<]+', re.S)
TAG = re.compile(r'<(/?)([a-zA-Z][\w-]*)')
LETTER = re.compile(r'[A-Za-z]')


def page_url(page, code):
    """The public address of a page in a language, as a path: /de/help.html, /de/, /help/phone/."""
    p = '/' + page
    if p.endswith('/index.html'):
        p = p[:-len('index.html')]
    return p if code == 'en' else '/' + code + p


PAGE_PATHS = {}
for _p in PAGES:
    PAGE_PATHS['/' + _p] = _p
    if _p.endswith('index.html'):
        PAGE_PATHS['/' + _p[:-len('index.html')]] = _p


def esc(t):
    return t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


def esc_attr(t):
    return esc(t).replace('"', '&quot;')


class Page:
    """Walks one English page and either collects its texts or writes it out in another language."""

    def __init__(self, page, lang=None, tr=None, seen=None, problems=None):
        self.page, self.lang, self.tr = page, lang, tr or {}
        self.seen = seen if seen is not None else []
        self.problems = problems if problems is not None else []
        self.ctx = ''

    # ----- looking a text up -----
    def t(self, key):
        if not key or not LETTER.search(key):
            return key
        if key.endswith(' · Norvelo'):                       # page titles: "About · Norvelo"
            return self.t(key[:-10]) + ' · Norvelo'
        if key not in self.seen:
            self.seen.append(key)
        if self.lang is None or key in KEEP:
            return key
        got = (self.ctx and self.tr.get(self.ctx + '|' + key)) or self.tr.get(key)
        if got is None:
            self.problems.append(('missing', key))
            return key
        bad = check_pair(key, got)
        if bad:
            self.problems.append((bad, key))
            return key
        return got

    # ----- addresses -----
    def url(self, u):
        if self.lang is None or not u or re.match(r'^(https?:|mailto:|tel:|data:|#|//)', u):
            return u
        path, _, frag = u.partition('#')
        if not path.startswith('/'):
            ends = path.endswith('/')
            path = posixpath.normpath(posixpath.join('/' + posixpath.dirname(self.page), path))
            if ends and not path.endswith('/'):
                path += '/'
        if path in PAGE_PATHS:
            path = page_url(PAGE_PATHS[path], self.lang['code'])
        else:
            m = re.match(r'^/video/([a-z]+\.(?:mp4|jpg))$', path)
            if m and self.lang.get('video'):
                path = '/video/' + self.lang['video'] + '/' + m.group(1)
            m = re.match(r'^/img/(app-[a-z]+\.webp|share\.jpg)(\?[^#]*)?$', path)
            if m and self.lang.get('img'):
                path = '/img/' + self.lang['img'] + '/' + m.group(1) + (m.group(2) or '')
        return path + ('#' + frag if frag else '')

    def tag(self, raw):
        """A tag as it should be written: its readable attributes translated and its addresses corrected."""
        m = TAG.match(raw)
        if not m or m.group(1):
            return raw
        name = m.group(2).lower()

        def words(mm):
            return mm.group(1) + '="' + esc_attr(self.t(html.unescape(mm.group(2)))) + '"'
        raw = re.sub(r'(\s(?:alt|aria-label|placeholder|title))="([^"]*)"', words, raw)
        if name == 'meta' and re.search(r'(name="description"|property="og:(title|description|image:alt)")', raw):
            raw = re.sub(r'(\scontent)="([^"]*)"', words, raw)
        if self.lang is not None:
            if (name == 'link' and 'rel="canonical"' in raw) or (name == 'meta' and 'property="og:url"' in raw):
                def canon(mm):
                    path = mm.group(2)[len(SITE):] or '/'
                    return mm.group(1) + '="' + SITE + (page_url(PAGE_PATHS[path], self.lang['code']) if path in PAGE_PATHS else path) + '"'
                raw = re.sub(r'(\s(?:href|content))="(' + re.escape(SITE) + r'[^"]*)"', canon, raw)
            if name == 'meta' and self.lang.get('img'):
                raw = raw.replace(SITE + '/img/share.jpg', SITE + '/img/' + self.lang['img'] + '/share.jpg')
            raw = re.sub(r'(\s(?:href|src|poster))="([^"]*)"', lambda mm: mm.group(1) + '="' + self.url(mm.group(2)) + '"', raw)
            if name == 'html':
                raw = re.sub(r'\slang="[^"]*"', '', raw)[:-1] + ' lang="%s" dir="%s" data-home="/%s/">' % (self.lang['code'], self.lang['dir'], self.lang['code'])
        return raw

    # ----- the page -----
    def run(self, src):
        out, run = [], []
        for m in TOK.finditer(src):
            tok = m.group(0)
            if tok.startswith('<!--') or m.group(1):
                self.flush(run, out); run = []
                out.append(self.script(tok) if m.group(1) == 'script' else tok)
                continue
            if tok.startswith('<'):
                tm = TAG.match(tok)
                name = tm.group(2).lower() if tm else ''
                if name in INLINE:
                    run.append(tok)
                    continue
                self.flush(run, out); run = []
                if name == 'header':
                    self.ctx = '' if tm.group(1) else 'hdr'
                out.append(self.tag(tok))
                continue
            run.append(tok)
        self.flush(run, out)
        return ''.join(out)

    def script(self, tok):
        if self.lang is not None and re.match(r'<script\b[^>]*\ssrc=', tok):
            end = tok.index('>') + 1
            return self.tag(tok[:end]) + tok[end:]
        if self.lang is None or 'application/ld+json' not in tok:
            if 'application/ld+json' in tok:
                m = re.match(r'(<script[^>]*>)(.*)(</script\s*>)$', tok, re.S)
                d = json.loads(m.group(2))
                if d.get('@type') == 'SoftwareApplication':
                    self.t(d['description'])
            return tok
        m = re.match(r'(<script[^>]*>)(.*)(</script\s*>)$', tok, re.S)
        d = json.loads(m.group(2))
        if d.get('@type') == 'SoftwareApplication':
            d['description'] = self.t(d['description'])
            d['url'] = SITE + page_url('index.html', self.lang['code'])
            d['inLanguage'] = self.lang['code']
        return m.group(1) + json.dumps(d, ensure_ascii=False) + m.group(3)

    def flush(self, run, out):
        """A run is text and inline tags between two block tags. Tags that open or close outside it are set aside."""
        if not run:
            return
        stack, loose = [], set()
        for i, tok in enumerate(run):
            m = TAG.match(tok) if tok.startswith('<') else None
            if not m or m.group(2).lower() in VOID:
                continue
            if not m.group(1):
                stack.append(i)
            elif stack and TAG.match(run[stack[-1]]).group(2).lower() == m.group(2).lower():
                stack.pop()
            else:
                loose.add(i)
        loose |= set(stack)
        seg = []
        for i, tok in enumerate(run):
            if i in loose:
                self.piece(seg, out); seg = []
                out.append(self.tag(tok))
            else:
                seg.append(tok)
        self.piece(seg, out)

    def piece(self, seg, out):
        if not seg:
            return
        if not any(LETTER.search(html.unescape(t)) for t in seg if not t.startswith('<')):
            out.extend(self.tag(t) if t.startswith('<') else t for t in seg)
            return
        # Does it have words of its own, outside any inline tag? Then it is one text. Otherwise look inside each tag.
        depth, own, parts, start = 0, False, [], 0
        for i, tok in enumerate(seg):
            m = TAG.match(tok) if tok.startswith('<') else None
            if m and m.group(2).lower() not in VOID:
                if not m.group(1):
                    if depth == 0:
                        start = i
                    depth += 1
                else:
                    depth -= 1
                    if depth == 0:
                        parts.append((start, i))
            elif depth == 0 and not tok.startswith('<') and LETTER.search(html.unescape(tok)):
                own = True
        if not own:
            pos = 0
            for a, b in parts:
                out.extend(self.tag(t) if t.startswith('<') else t for t in seg[pos:a])
                out.append(self.tag(seg[a]))
                self.piece(seg[a + 1:b], out)
                out.append(seg[b])
                pos = b + 1
            out.extend(self.tag(t) if t.startswith('<') else t for t in seg[pos:])
            return
        # One text. Tags with attributes become <1>…</1> so translators never touch addresses or styles.
        lead = re.match(r'\s*', seg[0]).group(0) if not seg[0].startswith('<') else ''
        trail = re.search(r'\s*$', seg[-1]).group(0) if not seg[-1].startswith('<') else ''
        key, tags, n, opened = '', {}, 0, []
        for tok in seg:
            if not tok.startswith('<'):
                key += html.unescape(tok)
                continue
            m = TAG.match(tok)
            name = m.group(2).lower()
            if m.group(1):
                key += '</%s>' % opened.pop()
            elif re.fullmatch(r'<[a-zA-Z]+\s*/?>', tok):
                key += '<%s>' % name
                if name not in VOID:
                    opened.append(name)
            else:
                n += 1
                tags[str(n)] = tok
                key += '<%d>' % n
                opened.append(str(n))
        key = re.sub(r'\s+', ' ', key).strip()
        got = self.t(key)
        res = ''
        for bit in re.split(r'(</?\w+>)', got):
            mm = re.fullmatch(r'<(/?)(\w+)>', bit)
            if not mm:
                res += esc(bit)
            elif mm.group(2) in tags:
                raw = tags[mm.group(2)]
                res += '</%s>' % TAG.match(raw).group(2) if mm.group(1) else self.tag(raw)
            else:
                res += bit
        out.append(lead + res + trail)


def marks(text):
    """The parts of a text that a translation must keep exactly: tags, {names} and prices."""
    return sorted(re.findall(r'</?\w+>|\{\w+\}|US\$\d+|\$[\d,]+', text))


def check_pair(key, got):
    if not isinstance(got, str) or not got.strip():
        return 'empty'
    if marks(key) != marks(got):
        return 'tags, {names} or prices differ'
    if 'Norvelo' in key and 'Norvelo' not in got:
        return 'the name Norvelo is missing'
    return ''


# ----- the English source, without the parts this script adds -----
BLOCK = re.compile(r'<!--i18n-->.*?<!--/i18n-->\n?|<!--lang-->.*?<!--/lang-->', re.S)


def source(page):
    s = open(os.path.join(ROOT, page), encoding='utf-8').read()
    s = BLOCK.sub('', s)
    return re.sub(r'<script src="(?:[^"]*/)?lang\.js"></script>', '', s)


def foreign(s):
    """The page as other languages see it. <!--en-->...<!--/en--> is left out of translated pages (such as a video that only
    exists in English), and <!--other ... /other--> is a block that only translated pages show."""
    s = re.sub(r'<!--en-->.*?<!--/en-->', '', s, flags=re.S)
    return re.sub(r'<!--other\n(.*?)/other-->', lambda m: m.group(1), s, flags=re.S)


def with_notes(s, page, lang):
    """Adds the small notes that only translated pages carry. With lang None (collecting) all of them are added."""
    s = foreign(s)
    if page in LEGAL:
        note = '<p class="note trnote">' + NOTE_LEGAL.replace('<1>', '<a href="%s/%s" hreflang="en" lang="en">' % (SITE, page)).replace('</1>', '</a>') + '</p>'
        s, n = re.subn(r'(<p class="lead">.*?</p>)', lambda m: m.group(1) + '\n' + note, s, count=1, flags=re.S)
        assert n == 1, page
    if page == 'whats-new.html':
        s, n = re.subn(r'(<p class="lead">.*?</p>)', lambda m: m.group(1) + '\n<p class="note trnote">' + NOTE_NEWS + '</p>', s, count=1, flags=re.S)
        assert n == 1, page
    if lang is None or not lang.get('video'):
        s = re.sub(r'(<div class="vid"><video\b.*?</video></div>)', lambda m: '<div>' + m.group(1) + '<p class="note vnote">' + NOTE_VIDEO + '</p></div>', s, flags=re.S)
    elif lang.get('silent'):
        s = re.sub(r'<p class="note vnote ainote">.*?</p>', '', s, flags=re.S)   # no voice, so no note about the voice
        s = re.sub(r'(<div class="vid"><video\b.*?</video></div>)', lambda m: '<div>' + m.group(1) + '<p class="note vnote">' + NOTE_SILENT + '</p></div>', s, flags=re.S)
    return s


def js_texts():
    found = []
    blobs = [open(os.path.join(ROOT, f), encoding='utf-8').read() for f in SCRIPTS]
    for p in PAGES:
        blobs += re.findall(r'<script>(.*?)</script>', source(p), re.S)
    for b in blobs:
        for m in re.finditer(r"""\bT\(\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")""", b):
            t = m.group(1) if m.group(1) is not None else m.group(2)
            t = re.sub(r'\\(.)', r'\1', t)
            if t not in found:
                found.append(t)
    return found + [t for t in EXTRA_JS if t not in found]


def all_keys():
    seen = []
    for p in PAGES:
        Page(p, None, seen=seen).run(with_notes(source(p), p, None))
    for t in js_texts() + EXTRA:
        if t not in seen:
            seen.append(t)
    return seen


# ----- the parts added to every page -----
GLOBE = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.9 5.6 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.6-3.9-9s1.3-6.4 3.9-9z"/></svg>'


def picker(page, code, label):
    cur = BYCODE[code]
    rows = ''.join('<li><a href="%s" lang="%s" hreflang="%s" data-l="%s"%s>%s</a></li>' % (
        page_url(page, l['code']), l['code'], l['code'], l['code'], ' aria-current="true"' if l['code'] == code else '', l['name']) for l in LANGS)
    return ('<!--lang--><details class="lang"><summary aria-label="%s" title="%s">%s<span lang="%s">%s</span></summary><ul>%s</ul></details><!--/lang-->'
            % (esc_attr(label), esc_attr(label), GLOBE, code, cur['name'], rows))


def head_block(page, code):
    out = ['<!--i18n-->']
    if page != '404.html':
        for l in LANGS:
            out.append('<link rel="alternate" hreflang="%s" href="%s%s">' % (l['code'], SITE, page_url(page, l['code'])))
        out.append('<link rel="alternate" hreflang="x-default" href="%s%s">' % (SITE, page_url(page, 'en')))
    others = '|'.join(c for c in CODES if c != 'en')
    if code != 'en':
        out.append('<meta property="og:locale" content="%s">' % BYCODE[code]['og'])
    elif page == '404.html':
        # A missing page inside a language folder (or for a visitor who chose a language) shows that language's page.
        out.append('<script>(function(){try{var m=/^\\/(%s)\\//.exec(location.pathname),l=m?m[1]:localStorage.getItem("nvLang");'
                   'if(l&&/^(%s)$/.test(l))location.replace("/"+l+"/404.html")}catch(e){}})()</script>' % (others, others))
    else:
        # A visitor who chose a language earlier and arrives from outside the site goes to that language's page.
        out.append('<script>(function(){try{var l=localStorage.getItem("nvLang");if(l&&/^(%s)$/.test(l)&&document.referrer.indexOf(location.origin+"/")!==0)'
                   'location.replace("/"+l+"%s"+location.search+location.hash)}catch(e){}})()</script>' % (others, page_url(page, 'en')))
    out.append('<!--/i18n-->\n')
    return '\n'.join(out)


def finish(s, page, code, label):
    """Adds the language links, the picker and lang.js to a page (English or translated)."""
    s = s.replace('</head>', head_block(page, code) + '</head>', 1)
    end = s.index('</header>')
    at = s.rfind('<a class="btn', 0, end)
    assert at > 0, page
    s = s[:at] + picker(page, code, label) + s[at:]
    s, n = re.subn(r'(<script src="([^"]*)site\.js(?:\?[^"]*)?"></script>)', lambda m: m.group(1) + '<script src="%slang.js"></script>' % m.group(2), s, count=1)
    assert n == 1, page
    return s


def load_tr(code):
    path = os.path.join(HERE, 'tr', code + '.json')
    return json.load(open(path, encoding='utf-8')) if os.path.exists(path) else {}


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write(text)


def main():
    keys = all_keys()
    if '--keys' in sys.argv:
        for i, k in enumerate(k for k in keys if k not in KEEP):
            print('%d\t%s' % (i + 1, k))
        return 0
    check = '--check' in sys.argv
    jskeys = js_texts()
    failed = 0
    bar = {}
    for lang in LANGS:
        code = lang['code']
        if code == 'en':
            bar[code] = [lang['name'], lang['dir'], BAR_TEXT, BAR_GO, 'Close']
            continue
        tr = load_tr(code)
        problems = []
        pages = {}
        for p in PAGES:
            pg = Page(p, lang, tr, problems=problems)
            body = pg.run(with_notes(source(p), p, lang))
            body = re.sub(r'<script src="[^"]*video-lang\.js"></script>', '', body)
            body = body.replace('<script src="/config.js">', '<script src="/%s/t.js"></script><script src="/config.js">' % code, 1)
            pg.ctx = ''
            pages[p] = finish(body, p, code, pg.t('Language'))
        pg = Page('index.html', lang, tr, problems=problems)
        table = {k: pg.t(k) for k in jskeys if k not in KEEP}
        bar[code] = [lang['name'], lang['dir'], pg.t(BAR_TEXT), pg.t(BAR_GO), pg.t('Close')]
        extra = sorted(k for k in tr if k.split('|', 1)[-1] not in keys)
        seenp = []
        for kind, key in problems:
            if (kind, key) not in seenp:
                seenp.append((kind, key))
        if seenp or extra:
            failed += len(seenp)
            print('%s: %d problems, %d unused' % (code, len(seenp), len(extra)))
            for kind, key in seenp[:40]:
                print('   %s: %s' % (kind, key[:110]))
            for key in extra[:10]:
                print('   unused: %s' % key[:110])
        if check:
            continue
        folder = os.path.join(ROOT, code)
        if os.path.isdir(folder):
            shutil.rmtree(folder)
        for p, text in pages.items():
            write(os.path.join(folder, p), text)
        write(os.path.join(folder, 't.js'), '// Made by i18n/build.py. Do not edit: change i18n/tr/%s.json instead.\nwindow.NVT=%s;\n' % (code, json.dumps(table, ensure_ascii=False, separators=(',', ':'))))
    if check:
        print('Check finished: %d problems.' % failed)
        return 1 if failed else 0
    # the English pages, in place
    for p in PAGES:
        write(os.path.join(ROOT, p), finish(source(p), p, 'en', 'Language'))
    # lang.js carries the "also in your language" line for every language
    path = os.path.join(ROOT, 'lang.js')
    js = open(path, encoding='utf-8').read()
    js, n = re.subn(r'/\*DATA\*/.*?/\*END\*/', lambda m: '/*DATA*/' + json.dumps(bar, ensure_ascii=False, separators=(',', ':')) + '/*END*/', js, count=1, flags=re.S)
    assert n == 1, 'lang.js has no /*DATA*/ … /*END*/ marker'
    write(path, js)
    # sitemap.xml: the English lines are kept, every other language gets the same pages
    path = os.path.join(ROOT, 'sitemap.xml')
    old = dict(re.findall(r'<url><loc>([^<]+)</loc>(.*?)</url>', open(path, encoding='utf-8').read()))
    today = datetime.date.today().isoformat()
    rows = []
    for p in PAGES:
        if p == '404.html':
            continue
        en = SITE + page_url(p, 'en')
        rest = old.get(en, '<lastmod>%s</lastmod><priority>0.5</priority>' % today)
        pri = re.search(r'<priority>[^<]+</priority>', rest)
        for l in sorted(LANGS, key=lambda l: l['code'] != 'en'):
            loc = SITE + page_url(p, l['code'])
            rows.append('  <url><loc>%s</loc>%s</url>' % (loc, rest if l['code'] == 'en' else old.get(loc, '<lastmod>%s</lastmod>%s' % (today, pri.group(0) if pri else ''))))
    write(path, '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + '\n'.join(rows) + '\n</urlset>\n')
    print('Built %d languages, %d pages each. %d problems.' % (len(LANGS) - 1, len(PAGES), failed))
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())
